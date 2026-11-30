# CivicVoice

CivicVoice is a phase-one foundation for an AI-powered election observation and citizen information platform in Nigeria.

## Phase 1 scope

- FastAPI backend with a health endpoint and SQLite/SQLAlchemy setup
- React, TypeScript, Vite, Tailwind CSS v4, and Lucide frontend
- API connection status in a professional dashboard shell
- Modular structure prepared for later observer, reviewer, and citizen features

No authentication, election reports, fabricated information, or AI processing is implemented in this phase.

## Prerequisites

- Python 3.11+
- Node.js 20+
- npm

## Run the backend

From the repository root in GitHub Codespaces:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Health endpoint: `http://localhost:8000/api/health` (or open port 8000 in Codespaces).

In another terminal, run backend tests:

```bash
cd backend
source .venv/bin/activate
pytest -q
```

## Run the frontend

In another terminal from the repository root:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev -- --host 0.0.0.0
```

Open the forwarded port 5173 from the Codespaces Ports tab. The default API URL is `http://localhost:8000`; update `VITE_API_BASE_URL` in `frontend/.env` if your environment needs a different backend URL. Restart Vite after changing environment variables.

Verify the frontend production build with:

```bash
cd frontend
npm run build
```

## Configuration

- Backend: `backend/.env.example` documents `APP_NAME`, `API_VERSION`, `DATABASE_URL`, and `CORS_ORIGINS`.
- Frontend: `frontend/.env.example` documents `VITE_API_BASE_URL`.
- Never commit local `.env` files or secrets.

## Architecture notes

- Pydantic Settings loads typed configuration from environment variables and `.env`.
- SQLAlchemy provides a SQLite engine, declarative base, and session dependency for future database-backed endpoints.
- Health is an independent FastAPI router under `/api`; future routers can be included in `app/main.py`.
- Tailwind CSS v4 uses its official Vite integration (`@tailwindcss/vite`) and `@import "tailwindcss";`.
- React UI code is split across page, layout, component, service, hook, and type modules.
