# Observation intake

## Workflow

Observers can submit a short, factual report. The API stores the geographic context, category, observed time, summary, and details. It deliberately does not collect reporter name, phone, voter ID, or precise coordinates.

New submissions always receive the `unverified` status. A later human review workflow must be implemented before reports can be treated or displayed as official findings.

## API

- `GET /api/observations?state=Lagos&category=voting_process&limit=50` lists recent reports.
- `POST /api/observations` creates a report; category and length constraints are validated by Pydantic.

## Prototype safety

The current endpoints do not authenticate callers and have no abuse controls. Keep the service local during development. Before public deployment, add sign-in, authorization for reviewers, rate limiting, moderation and retention rules, and operational monitoring. Report text should not contain personal or identifying information.
