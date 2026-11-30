from datetime import datetime, timedelta, timezone
import jwt
from fastapi import HTTPException, status
from pwdlib import PasswordHash
from app.core.config import settings
password_hash = PasswordHash.recommended()
def secret() -> str:
    value = settings.jwt_secret_key
    if len(value) < 32 or value.startswith("replace-with-"):
        raise RuntimeError("Configure JWT_SECRET_KEY with a random value of at least 32 characters")
    return value
def issue_token(user_id: int) -> tuple[str, datetime]:
    expires = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_minutes)
    token = jwt.encode({"sub": str(user_id), "iat": datetime.now(timezone.utc), "exp": expires}, secret(), algorithm="HS256")
    return token, expires
def token_user_id(token: str) -> int:
    try:
        return int(jwt.decode(token, secret(), algorithms=["HS256"], options={"require": ["sub", "iat", "exp"]})["sub"])
    except (jwt.InvalidTokenError, ValueError, RuntimeError) as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token", headers={"WWW-Authenticate": "Bearer"}) from exc
