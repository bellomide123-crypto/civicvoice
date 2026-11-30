from fastapi import APIRouter
from pydantic import BaseModel

from app.core.config import settings

router = APIRouter(prefix="/api", tags=["system"])


class HealthResponse(BaseModel):
    application_name: str
    status: str
    api_version: str


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(
        application_name=settings.app_name,
        status="healthy",
        api_version=settings.api_version,
    )
