# CivicVoice

CivicVoice is a phase-one foundation for an AI-powered election observation and citizen information platform in Nigeria.

## Invite-only observation workflow
- Invited observers submit reports; all reports start as `unverified`.
- Reviewers may verify or reject a report with a required note. Decisions are stored in an append-only review table.
- The reporting form does not ask for names, phone numbers, voter IDs, or reporter accounts.
- Citizen resources stay public and link to official INEC pages.
- No self-registration exists. The frontend keeps the expiring access token in memory; refreshing or signing out clears it.

## API
- `POST /api/auth/token`, `GET /api/auth/me`
- Signed-in users: `GET /api/observations`, `POST /api/observations`
- Reviewers: `POST /api/observations/{id}/review` with a decision and note
- `GET /api/health`

## Phone pilot
The Twilio call entry and multilingual voice prototype is described in [backend/voice.md](backend/voice.md). It uses Twilio bidirectional Media Streams, Google Cloud Speech-to-Text and Gemini, and Azure Speech. It is configured through deployment secrets and needs provider accounts plus a public HTTPS/WSS backend. Use a number that callers in Nigeria can reach; an international Twilio number may incur international call charges. The five language workflows and speech quality require fluent-speaker testing before a public trial.

## Invite accounts
From `backend` with `JWT_SECRET_KEY` configured:
```bash
python -m app.cli create-user --role observer
python -m app.cli create-user --role reviewer
```
The CLI securely prompts for email and password (minimum 12 characters). Share credentials through a secure channel. Email delivery and password reset are not part of this hackathon prototype.

## Run locally
Requirements: Python 3.11+, Node 20+, npm 10+.
Backend: install `backend/requirements.txt`, copy `backend/.env.example` to `backend/.env`, replace the JWT secret with a random value, then from `backend` run `uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`.
Frontend: from `frontend`, run `npm install`, copy `.env.example` to `.env`, then `npm run dev`. Citizen resources are public; observations require sign-in.

Before public deployment, add production-grade rate limiting, account recovery, managed secrets, database migrations, and a security review. Avoid personal details in report text.
