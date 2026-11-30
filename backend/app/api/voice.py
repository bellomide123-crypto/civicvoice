import asyncio
import base64
import html
import json
import queue
import threading
import time
from typing import Any

import httpx
from fastapi import APIRouter, Request, Response, WebSocket, WebSocketDisconnect
from google import genai
from google.api_core.client_options import ClientOptions
from google.cloud import speech_v2
from google.cloud.speech_v2.types import cloud_speech
from pydantic import ValidationError
from sqlalchemy.orm import Session
from twilio.request_validator import RequestValidator
from twilio.twiml.voice_response import Connect, Gather, VoiceResponse

from app.core.config import settings
from app.core.database import SessionLocal
from app.models import Observation
from app.schemas.observation import ObservationCreate

router = APIRouter(prefix="/api/voice", tags=["voice"])

LANGUAGES = {
    "1": {"key": "yoruba", "stt": "yo-NG", "tts": "yo-NG"},
    "2": {"key": "igbo", "stt": "ig-NG", "tts": "ig-NG"},
    "3": {"key": "hausa", "stt": "ha-NG", "tts": "ha-NG"},
    "4": {"key": "pidgin", "stt": "en-US", "tts": "en-NG"},
    "5": {"key": "english", "stt": "en-US", "tts": "en-NG"},
}
DISPLAY_LANGUAGE = {"yoruba": "Yoruba", "igbo": "Igbo", "hausa": "Hausa", "pidgin": "Nigerian Pidgin", "english": "English"}
VOICE_CACHE: dict[str, str] = {}
MAX_CALL_SECONDS = 300
VOICE_NOTICE = (
    "This is CivicVoice, an automated AI assistant. Your speech will be processed by Google and Microsoft services "
    "so the assistant can understand and reply. We do not record the call. If you choose to submit an observation, "
    "the report details will be saved for review. Press 1 to agree and continue. Otherwise, hang up now."
)
VOICE_SYSTEM = """You are CivicVoice, a careful Nigerian election-observation phone assistant.
Speak only in the caller's selected language: {language}. For Nigerian Pidgin, use natural Nigerian Pidgin,
not formal English. Be concise and warm. Explain CivicVoice is independent and is not INEC.
Help callers create a first-hand observation report. Ask one short question at a time for state,
LGA, ward, time observed, category (ballot_materials, voting_process, accessibility, security,
information, other), a short factual summary, and details. Never ask for a name, phone number,
voter ID, party affiliation, or any personal identifier. Tell callers not to say personal details.
Do not invent missing facts or claim a report is verified. When fields are complete, read back the
report and ask whether it is correct. Return a non-null report only after the caller clearly confirms
the read-back. The server will then offer keypad confirmation before saving.
If asked for official voter guidance, direct the caller to INEC and avoid inventing schedules or rules.
Return only JSON: {{"reply":"spoken response","report":null}} or {{"reply":"confirmation request","report":{{...ObservationCreate fields...}}}}.
When report is non-null, include an ISO-8601 observed_at timestamp with timezone, an allowed category,
and all required text fields. Do not include reporter identity fields."""

def _base_url() -> str:
    value = settings.public_base_url.rstrip("/")
    if not value.startswith("https://"):
        raise RuntimeError("PUBLIC_BASE_URL must be the public HTTPS origin")
    return value

def _valid_signature(url: str, form: dict[str, Any], signature: str | None) -> bool:
    return bool(settings.twilio_auth_token and signature and RequestValidator(settings.twilio_auth_token).validate(url, form, signature))

def _xml(response: VoiceResponse) -> Response:
    return Response(content=str(response), media_type="application/xml")

def _voice_ready() -> bool:
    return bool(settings.twilio_auth_token and settings.google_cloud_project and settings.azure_speech_key and settings.azure_speech_region and settings.public_base_url)

@router.post("/incoming")
async def incoming_call(request: Request):
    if not _voice_ready():
        return Response("Voice service is not configured", status_code=503)
    form = dict(await request.form())
    if not _valid_signature(_base_url() + request.url.path, form, request.headers.get("x-twilio-signature")):
        return Response("Invalid Twilio signature", status_code=403)
    response = VoiceResponse()
    gather = Gather(input="dtmf", num_digits=1, timeout=12, action=_base_url() + "/api/voice/language", method="POST")
    gather.say(
        "Welcome to CivicVoice, an AI-assisted election observation service, independent of INEC. "
        "For Yoruba press 1, Igbo press 2, Hausa press 3, Nigerian Pidgin press 4, or English press 5. "
        "You will hear a privacy notice before the assistant processes speech."
    )
    response.append(gather)
    response.say("We did not receive a valid choice. Goodbye.")
    response.hangup()
    return _xml(response)

@router.post("/language")
async def choose_language(request: Request):
    form = dict(await request.form())
    if not _valid_signature(_base_url() + request.url.path, form, request.headers.get("x-twilio-signature")):
        return Response("Invalid Twilio signature", status_code=403)
    lang = LANGUAGES.get(str(form.get("Digits", "")))
    response = VoiceResponse()
    if lang is None:
        response.say("That selection was not recognized. Please call again and choose a language.")
        response.hangup()
        return _xml(response)
    connect = Connect()
    stream = connect.stream(url=_base_url().replace("https://", "wss://") + "/api/voice/stream")
    stream.parameter(name="language", value=lang["key"])
    response.append(connect)
    return _xml(response)

async def _tts(text: str, locale: str) -> bytes:
    endpoint = f"https://{settings.azure_speech_region}.tts.speech.microsoft.com"
    headers = {"Ocp-Apim-Subscription-Key": settings.azure_speech_key}
    async with httpx.AsyncClient(timeout=25) as client:
        voice = VOICE_CACHE.get(locale)
        if voice is None:
            voices_response = await client.get(endpoint + "/cognitiveservices/voices/list", headers=headers)
            voices_response.raise_for_status()
            voice = next((item["ShortName"] for item in voices_response.json() if item.get("Locale") == locale), None)
            if voice is None:
                raise RuntimeError(f"Azure Speech has no voice for {locale}")
            VOICE_CACHE[locale] = voice
        ssml = f'<speak version="1.0" xml:lang="{locale}" xmlns="http://www.w3.org/2001/10/synthesis"><voice name="{voice}">{html.escape(text)}</voice></speak>'
        result = await client.post(
            endpoint + "/cognitiveservices/v1",
            content=ssml.encode("utf-8"),
            headers={**headers, "Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "raw-8khz-8bit-mono-mulaw"},
        )
        result.raise_for_status()
        return result.content

async def _localized_text(text: str, language: str) -> str:
    client = genai.Client(vertexai=True, project=settings.google_cloud_project, location=settings.google_cloud_location)
    prompt = f"Translate this short phone notice into {language}. Preserve its meaning exactly. Output only the translation:\n{text}"
    result = await asyncio.to_thread(client.models.generate_content, model=settings.gemini_text_model, contents=prompt)
    translated = (result.text or "").strip()
    if not translated:
        raise RuntimeError("Translation returned no text")
    return translated

async def _agent_turn(history: list[dict[str, str]], language: str) -> dict[str, Any]:
    client = genai.Client(vertexai=True, project=settings.google_cloud_project, location=settings.google_cloud_location)
    prompt = VOICE_SYSTEM.format(language=language) + "\nConversation:\n" + "\n".join(
        f'{item["role"]}: {item["text"]}' for item in history[-16:]
    )
    result = await asyncio.to_thread(
        client.models.generate_content,
        model=settings.gemini_text_model,
        contents=prompt,
        config={"response_mime_type": "application/json"},
    )
    payload = json.loads(result.text or "{}")
    if not isinstance(payload.get("reply"), str):
        raise RuntimeError("Invalid assistant response")
    return payload

def _start_transcriber(language_code: str, transcripts: asyncio.Queue, loop: asyncio.AbstractEventLoop):
    audio_queue: queue.Queue[bytes | None] = queue.Queue(maxsize=200)
    location = settings.google_cloud_location
    client = speech_v2.SpeechClient(client_options=ClientOptions(api_endpoint=f"{location}-speech.googleapis.com"))
    recognizer = f"projects/{settings.google_cloud_project}/locations/{location}/recognizers/_"
    decoding = cloud_speech.ExplicitDecodingConfig(
        encoding=cloud_speech.ExplicitDecodingConfig.AudioEncoding.MULAW,
        sample_rate_hertz=8000,
        audio_channel_count=1,
    )
    config = cloud_speech.RecognitionConfig(explicit_decoding_config=decoding, language_codes=[language_code], model="chirp_2")
    stream_config = cloud_speech.StreamingRecognitionConfig(
        config=config,
        streaming_features=cloud_speech.StreamingRecognitionFeatures(enable_voice_activity_events=True),
    )
    def requests():
        yield cloud_speech.StreamingRecognizeRequest(recognizer=recognizer, streaming_config=stream_config)
        while True:
            chunk = audio_queue.get()
            if chunk is None:
                return
            yield cloud_speech.StreamingRecognizeRequest(audio=chunk)
    def run():
        try:
            for response in client.streaming_recognize(requests=requests()):
                for result in response.results:
                    if result.is_final and result.alternatives:
                        loop.call_soon_threadsafe(transcripts.put_nowait, result.alternatives[0].transcript)
        except Exception:
            loop.call_soon_threadsafe(transcripts.put_nowait, None)
    worker = threading.Thread(target=run, daemon=True)
    worker.start()
    return audio_queue, worker

async def _send_audio(websocket: WebSocket, audio: bytes, stream_sid: str):
    payload = base64.b64encode(audio).decode("ascii")
    await websocket.send_text(json.dumps({"event": "media", "streamSid": stream_sid, "media": {"payload": payload}}))

def _save_observation(report: ObservationCreate) -> int:
    values = report.model_dump()
    values["observed_at"] = report.observed_at.isoformat()
    with SessionLocal() as db:
        observation = Observation(**values, status="unverified")
        db.add(observation)
        db.commit()
        db.refresh(observation)
        return observation.id

@router.websocket("/stream")
async def voice_stream(websocket: WebSocket):
    signature = websocket.headers.get("x-twilio-signature")
    stream_url = _base_url().replace("https://", "wss://") + websocket.url.path
    if not _valid_signature(stream_url, {}, signature) or not _voice_ready():
        await websocket.close(code=1008)
        return
    await websocket.accept()
    call_started = time.monotonic()
    audio_queue = None
    worker = None
    reader_task = None
    transcript_task = None
    try:
        start = json.loads(await websocket.receive_text())
        if start.get("event") != "start":
            await websocket.close(code=1008)
            return
        custom = start.get("start", {}).get("customParameters", {})
        key = custom.get("language")
        lang = next((item for item in LANGUAGES.values() if item["key"] == key), None)
        if lang is None:
            await websocket.close(code=1008)
            return
        stream_sid = start["start"]["streamSid"]
        label = DISPLAY_LANGUAGE[key]
        notice = await _localized_text(VOICE_NOTICE, label)
        await _send_audio(websocket, await _tts(notice, lang["tts"]), stream_sid)
        await _send_audio(websocket, await _tts("Press 1 if you agree to continue. Press 2 or hang up to end the call.", lang["tts"]), stream_sid)
        loop = asyncio.get_running_loop()
        transcripts: asyncio.Queue[str | None] = asyncio.Queue()
        audio_queue, worker = _start_transcriber(lang["stt"], transcripts, loop)
        history: list[dict[str, str]] = []
        pending_report: ObservationCreate | None = None
        consented = False
        reader_task = asyncio.create_task(websocket.receive_text())
        transcript_task = asyncio.create_task(transcripts.get())
        while True:
            remaining = MAX_CALL_SECONDS - (time.monotonic() - call_started)
            if remaining <= 0:
                await _send_audio(websocket, await _tts("This call has reached its time limit. Goodbye.", lang["tts"]), stream_sid)
                break
            done, _ = await asyncio.wait((reader_task, transcript_task), timeout=remaining, return_when=asyncio.FIRST_COMPLETED)
            if not done:
                await _send_audio(websocket, await _tts("This call has reached its time limit. Goodbye.", lang["tts"]), stream_sid)
                break
            if reader_task in done:
                event = json.loads(reader_task.result())
                reader_task = asyncio.create_task(websocket.receive_text())
                if event.get("event") == "stop":
                    break
                if event.get("event") == "dtmf":
                    digit = event.get("dtmf", {}).get("digit")
                    if not consented and digit == "1":
                        consented = True
                        await _send_audio(websocket, await _tts("Thank you. Tell me what you observed. I will ask for the location, time, and a short factual description.", lang["tts"]), stream_sid)
                    elif not consented:
                        await _send_audio(websocket, await _tts("Consent is required to continue. Goodbye.", lang["tts"]), stream_sid)
                        break
                    elif pending_report is not None and digit == "1":
                        _save_observation(pending_report)
                        pending_report = None
                        await _send_audio(websocket, await _tts("Your observation has been submitted for human review. Thank you.", lang["tts"]), stream_sid)
                    elif pending_report is not None and digit == "2":
                        pending_report = None
                        history.append({"role": "user", "text": "I want to change or add details to the report."})
                        await _send_audio(websocket, await _tts("Please tell me what needs to change.", lang["tts"]), stream_sid)
                elif event.get("event") == "media" and consented and pending_report is None and audio_queue is not None:
                    payload = event.get("media", {}).get("payload")
                    if payload:
                        try:
                            audio_queue.put_nowait(base64.b64decode(payload))
                        except queue.Full:
                            pass
            if transcript_task in done:
                transcript = transcript_task.result()
                transcript_task = asyncio.create_task(transcripts.get())
                if transcript is None:
                    await _send_audio(websocket, await _tts("Sorry, I cannot hear you right now. Please call again later.", lang["tts"]), stream_sid)
                    break
                if not consented or pending_report is not None:
                    continue
                history.append({"role": "user", "text": transcript})
                try:
                    turn = await _agent_turn(history, label)
                    reply = turn["reply"]
                    if turn.get("report"):
                        pending_report = ObservationCreate.model_validate(turn["report"])
                        reply += " Press 1 to submit this report for human review, or press 2 to make changes."
                    history.append({"role": "assistant", "text": reply})
                    await _send_audio(websocket, await _tts(reply, lang["tts"]), stream_sid)
                except (json.JSONDecodeError, ValidationError, RuntimeError):
                    await _send_audio(websocket, await _tts("I could not prepare that report safely. Please tell me the details again.", lang["tts"]), stream_sid)
    except WebSocketDisconnect:
        pass
    except Exception:
        try:
            await websocket.close(code=1011)
        except Exception:
            pass
    finally:
        for task in (reader_task, transcript_task):
            if task is not None and not task.done():
                task.cancel()
        if audio_queue is not None:
            try:
                audio_queue.put_nowait(None)
            except queue.Full:
                pass
        if worker is not None:
            await asyncio.to_thread(worker.join, 1)
