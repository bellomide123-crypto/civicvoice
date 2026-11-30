# CivicVoice phone pilot

This branch adds an international Twilio number call path for the five-language competition prototype.

1. Twilio presents a keypad language menu.
2. A bidirectional Media Stream carries the selected call to the backend.
3. The caller hears an AI processing notice and must press 1 before speech is sent to recognition.
4. Google Cloud Speech-to-Text transcribes; Gemini generates short intake responses; Azure Speech speaks the replies in 8 kHz mu-law audio.
5. The assistant gathers location, time, category, summary, and details. A report is stored as unverified only after the read-back and the caller presses 1 to confirm.

Raw call audio and transcripts are not stored. The report omits caller identity. Nigerian Pidgin uses English speech recognition and is experimental. The language prompt translations and speech recognition quality need fluent-speaker review before a public trial.

## Configure
1. Deploy the FastAPI backend with public HTTPS and WSS access.
2. Set the Twilio number's incoming Voice webhook to POST https://YOUR_HOST/api/voice/incoming.
3. Add the variables in backend/.env.example to the deployment secret manager.
4. Configure Google Cloud application credentials, Speech-to-Text v2, Vertex AI, and an Azure Speech resource.
5. Test the number can receive calls from Nigerian networks before sharing it.

International numbers may cause callers to pay international rates. Twilio numbers and minutes, Google Cloud Speech and Gemini, and Azure Speech can all incur charges.
