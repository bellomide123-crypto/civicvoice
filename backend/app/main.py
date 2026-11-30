from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.auth import router as auth_router
from app.api.health import router as health_router
from app.api.observations import router as observations_router
from app.api.voice import router as voice_router
from app.core.config import settings
from app.core.database import engine
from app.models import Base
app = FastAPI(title=settings.app_name, version=settings.api_version)
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.include_router(health_router)
app.include_router(auth_router)
app.include_router(observations_router)
app.include_router(voice_router)
Base.metadata.create_all(bind=engine)
