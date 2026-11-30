from typing import Annotated, Literal
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.api.auth import current_user, reviewer
from app.core.database import get_db
from app.models import Observation, ReviewDecision, User
from app.schemas.observation import ObservationCategory, ObservationCreate, ObservationRead
router = APIRouter(prefix="/api/observations", tags=["observations"])
class ReviewPayload(BaseModel):
    status: Literal["verified", "rejected"]
    note: str = Field(min_length=5, max_length=1000)
@router.get("", response_model=list[ObservationRead])
def list_observations(db: Annotated[Session, Depends(get_db)], user: Annotated[User, Depends(current_user)], state: str | None = Query(default=None, max_length=80), category: ObservationCategory | None = None, limit: int = Query(default=50, ge=1, le=100)):
    statement = select(Observation).order_by(Observation.created_at.desc()).limit(limit)
    if state and state.strip():
        statement = statement.where(Observation.state.ilike("%" + state.strip() + "%"))
    if category:
        statement = statement.where(Observation.category == category)
    return list(db.scalars(statement).all())
@router.post("", response_model=ObservationRead, status_code=status.HTTP_201_CREATED)
def create_observation(payload: ObservationCreate, db: Annotated[Session, Depends(get_db)], user: Annotated[User, Depends(current_user)]):
    values = payload.model_dump()
    values["observed_at"] = payload.observed_at.isoformat()
    observation = Observation(**values, status="unverified")
    db.add(observation); db.commit(); db.refresh(observation)
    return observation
@router.post("/{observation_id}/review", response_model=ObservationRead)
def review_observation(observation_id: int, payload: ReviewPayload, db: Annotated[Session, Depends(get_db)], user: Annotated[User, Depends(reviewer)]):
    observation = db.get(Observation, observation_id)
    if observation is None:
        raise HTTPException(status_code=404, detail="Observation not found")
    db.add(ReviewDecision(observation_id=observation.id, reviewer_id=user.id, status=payload.status, note=payload.note.strip()))
    observation.status = payload.status
    db.commit(); db.refresh(observation)
    return observation
