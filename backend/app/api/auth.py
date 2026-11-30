from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import issue_token, password_hash, token_user_id
from app.models import User
router = APIRouter(prefix="/api/auth", tags=["authentication"])
bearer = HTTPBearer(auto_error=False)
class Credentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=256)
class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    role: str
def current_user(auth: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)], db: Annotated[Session, Depends(get_db)]) -> User:
    if auth is None:
        raise HTTPException(status_code=401, detail="Sign in required", headers={"WWW-Authenticate":"Bearer"})
    user = db.get(User, token_user_id(auth.credentials))
    if user is None or not user.is_active:
        raise HTTPException(status_code=401, detail="Account unavailable")
    return user
def reviewer(user: Annotated[User, Depends(current_user)]) -> User:
    if user.role != "reviewer":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Reviewer access required")
    return user
@router.post("/token")
def login(payload: Credentials, db: Annotated[Session, Depends(get_db)]):
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if user is None or not user.is_active or not password_hash.verify(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    token, expires = issue_token(user.id)
    return {"access_token": token, "token_type": "bearer", "expires_at": expires.isoformat(), "user": UserRead.model_validate(user)}
@router.get("/me", response_model=UserRead)
def me(user: Annotated[User, Depends(current_user)]):
    return user
