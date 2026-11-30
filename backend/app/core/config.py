from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_name: str = "CivicVoice"
    api_version: str = "1.0.0"
    database_url: str = "sqlite:///./civicvoice.db"
    cors_origins: list[str] = ["http://localhost:5173"]
    jwt_secret_key: str = ""
    access_token_minutes: int = 60
    public_base_url: str = ""
    twilio_auth_token: str = ""
    google_cloud_project: str = ""
    google_cloud_location: str = "europe-west4"
    gemini_text_model: str = "gemini-3.5-flash"
    azure_speech_key: str = ""
    azure_speech_region: str = ""
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

settings = Settings()
