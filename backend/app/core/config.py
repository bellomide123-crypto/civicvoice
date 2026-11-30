from pydantic_settings import BaseSettings, SettingsConfigDict
class Settings(BaseSettings):
    app_name: str = "CivicVoice"
    api_version: str = "1.0.0"
    database_url: str = "sqlite:///./civicvoice.db"
    cors_origins: list[str] = ["http://localhost:5173"]
    jwt_secret_key: str = ""
    access_token_minutes: int = 60
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")
settings = Settings()
