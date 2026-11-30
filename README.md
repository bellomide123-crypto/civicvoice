# CivicVoice

CivicVoice is a phase-one foundation for an AI-powered election observation and citizen information platform in Nigeria.

## Phase 1 scope

- FastAPI backend with health endpoint and SQLite/SQLAlchemy setup
- React, TypeScript, Vite, Tailwind CSS, and Lucide frontend
- API connection status in a professional dashboard shell
- Modular structure prepared for future observer, reviewer, and citizen features

## Repository structure

```text
civicvoice/
├── backend/
├── frontend/
├── docs/
├── .gitignore
└── README.md
```

## Prerequisites

- Python 3.11+
- Node.js 20+
- npm 10+

## Backend setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Health endpoint: `http://localhost:8000/api/health`

Run backend tests:

```bash
cd backend
pytest
```

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

## Environment variables

Backend values are in `backend/.env.example`. The frontend API URL is `VITE_API_BASE_URL` in `frontend/.env.example`.

## Architectural decisions

- Pydantic Settings provides typed environment loading.
- SQLAlchemy uses SQLite for development and exposes a session dependency for future APIs.
- FastAPI routers keep system and domain endpoints modular.
- Tailwind CSS v4 is integrated through the official Vite plugin.
- No authentication or fake election data is included in this phase.
