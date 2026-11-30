from typing import Annotated

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Observation
from app.schemas.observation import ObservationCategory, ObservationCreate, ObservationRead

router = APIRouter(prefix="/api/observations", tags=["observations"])


@router.get("", response_model=list[ObservationRead])
def list_observations(
    db: Annotated[Session, Depends(get_db)],
    state: str | None = Query(default=None, max_length=80),
    category: ObservationCategory | None = None,
    limit: int = Query(default=50, ge=1, le=100),
) -> list[Observation]:
    statement = select(Observation).order_by(Observation.created_at.desc()).limit(limit)
    if state and state.strip():
        statement = statement.where(Observation.state.ilike("%" + state.strip() + "%"))
    if category:
        statement = statement.where(Observation.category == category)
    return list(db.scalars(statement).all())


@router.post("", response_model=ObservationRead, status_code=status.HTTP_201_CREATED)
def create_observation(
    payload: ObservationCreate,
    db: Annotated[Session, Depends(get_db)],
) -> Observation:
    values = payload.model_dump()
    values["observed_at"] = payload.observed_at.isoformat()
    observation = Observation(**values, status="unverified")
    db.add(observation)
    db.commit()
    db.refresh(observation)
    return observation
