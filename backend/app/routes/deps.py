"""Shared request dependencies for resolving authenticated or guest learner."""

from __future__ import annotations

from fastapi import Header

from app.database.connection import get_connection
from app.services.auth_service import decode_access_token


def resolve_current_user_id(authorization: str | None = Header(default=None)) -> int:
    """Resolve user ID from Bearer token, falling back to seeded guest learner."""
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
        payload = decode_access_token(token)
        if payload and payload.get("sub"):
            try:
                candidate_id = int(payload["sub"])
                with get_connection() as conn:
                    exists = conn.execute(
                        "SELECT id FROM users WHERE id = ?", (candidate_id,)
                    ).fetchone()
                    if exists:
                        return int(exists["id"])
            except ValueError:
                pass

    with get_connection() as conn:
        guest = conn.execute(
            "SELECT id FROM users WHERE email = ?", ("guest@cybershield.local",)
        ).fetchone()
        if guest:
            return int(guest["id"])
    return 1
