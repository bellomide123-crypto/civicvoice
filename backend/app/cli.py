import argparse
from getpass import getpass
from email_validator import validate_email, EmailNotValidError
from sqlalchemy import select
from app.core.database import Base, SessionLocal, engine
from app.core.security import password_hash
from app.models import User
def main():
    parser = argparse.ArgumentParser(description="Create invite-only CivicVoice users")
    sub = parser.add_subparsers(dest="command", required=True)
    create = sub.add_parser("create-user")
    create.add_argument("--role", choices=("observer", "reviewer"), default="observer")
    role = parser.parse_args().role
    try:
        email = validate_email(input("Invitee email: ").strip(), check_deliverability=False).normalized.lower()
    except EmailNotValidError as exc:
        raise SystemExit(f"Invalid email: {exc}") from exc
    password = getpass("Password (12+ characters): ")
    if len(password) < 12 or password != getpass("Confirm password: "):
        raise SystemExit("Passwords must match and be at least 12 characters")
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        if db.scalar(select(User).where(User.email == email)):
            raise SystemExit("Account already exists")
        db.add(User(email=email, password_hash=password_hash.hash(password), role=role))
        db.commit()
    print(f"Created {role} account for {email}")
if __name__ == "__main__":
    main()
