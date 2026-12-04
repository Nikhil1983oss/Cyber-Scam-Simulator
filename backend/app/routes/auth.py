"""Authentication endpoints for Cyber Shield."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status

from app.database.connection import get_connection
from app.routes.deps import resolve_current_user_id
from app.schemas.models import LoginRequest, RegisterRequest
from app.services.auth_service import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _serialize_user(row) -> dict:
    return {
        "id": int(row["id"]),
        "name": row["name"],
        "email": row["email"],
        "language": row["language"],
        "role": row["role"],
        "xp": int(row["xp"]),
        "level": int(row["level"]),
    }


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(payload: RegisterRequest) -> dict:
    """Register a new community learner account."""
    normalized_email = payload.email.strip().lower()
    if "@" not in normalized_email:
        raise HTTPException(status_code=400, detail="Please provide a valid email address.")

    with get_connection() as conn:
        existing = conn.execute(
            "SELECT id FROM users WHERE email = ?", (normalized_email,)
        ).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="An account with this email already exists.")

        cursor = conn.execute(
            """
            INSERT INTO users (name, email, password_hash, language, role, xp, level)
            VALUES (?, ?, ?, ?, 'learner', 0, 1)
            """,
            (
                payload.name.strip(),
                normalized_email,
                hash_password(payload.password),
                payload.language,
            ),
        )
        user_id = int(cursor.lastrowid)
        user_row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()

    token = create_access_token(user_id, normalized_email)
    return {"access_token": token, "token_type": "bearer", "user": _serialize_user(user_row)}


@router.post("/login")
def login_user(payload: LoginRequest) -> dict:
    """Authenticate an existing learner and issue a signed token."""
    normalized_email = payload.email.strip().lower()
    with get_connection() as conn:
        user_row = conn.execute(
            "SELECT * FROM users WHERE email = ?", (normalized_email,)
        ).fetchone()

    if not user_row or not verify_password(payload.password, user_row["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_access_token(int(user_row["id"]), normalized_email)
    return {"access_token": token, "token_type": "bearer", "user": _serialize_user(user_row)}


@router.get("/me")
def get_me(user_id: int = Depends(resolve_current_user_id)) -> dict:
    """Return the active learner profile (authenticated user or guest)."""
    with get_connection() as conn:
        user_row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    if not user_row:
        raise HTTPException(status_code=404, detail="Learner profile not found.")
    return {"user": _serialize_user(user_row)}
