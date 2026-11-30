# CivicVoice

CivicVoice is a phase-one foundation for an AI-powered election observation and citizen information platform in Nigeria.

## Current workflow: observation intake

The dashboard now supports a first human-reviewed reporting workflow:

- Submit an observation with state, local government area, ward, optional public polling-unit reference, category, observed time, summary, and details.
- Read the latest submitted observations from the SQLite-backed API.
- Every report is marked `unverified`; the dashboard does not present submissions as official findings.
- The form does not ask for a reporter's name, phone number, voter ID, or account.

API endpoints:

- `GET /api/observations` returns the latest reports. Optional filters: `state`, `category`, and `limit`.
- `POST /api/observations` stores a report with the initial `unverified` status.
- `GET /api/health` reports backend status.

## Citizen resources

The Citizen resources page links directly to INEC voter education, polling unit lookup, voter status, election calendar, and regulations pages. It does not collect or store voter identification details. See [docs/citizen-resources.md](docs/citizen-resources.md) for the source list.

## Prototype boundary

This prototype has no sign-in, reviewer permissions, or abuse controls yet. Run it locally during development and do not expose observation intake to the public internet until authentication, rate limiting, and review permissions are in place. Do not enter personal or identifying details in report text.

## Repository structure

civicvoice/
├── backend/
├── frontend/
├── docs/
├── .gitignore
└── README.md

## Prerequisites

- Python 3.11+
- Node.js 20+
- npm 10+

## Backend setup

From the repository root:

1. Enter `backend` and create/activate a Python virtual environment.
2. Install dependencies with `pip install -r requirements.txt`.
3. Copy `.env.example` to `.env`.
4. Run `uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`.

The health endpoint is `http://localhost:8000/api/health`.

## Frontend setup

From the repository root, enter `frontend`, run `npm install`, copy `.env.example` to `.env`, and run `npm run dev`.

Open `http://localhost:5173`.

## Environment variables

Backend values are in `backend/.env.example`. The frontend API URL is `VITE_API_BASE_URL` in `frontend/.env.example`.

## Architectural decisions

- Pydantic Settings provides typed environment loading.
- SQLAlchemy uses SQLite for development and exposes a session dependency.
- FastAPI routers keep system and domain endpoints modular.
- Tailwind CSS v4 is integrated through the official Vite plugin.
- Reports start unverified, and no sample election reports are seeded.
- Authentication and reviewer controls remain future work before public deployment.
