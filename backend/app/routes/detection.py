"""Message and static URL scam detection endpoints."""

from __future__ import annotations

import json

from fastapi import APIRouter, Depends

from app.database.connection import get_connection
from app.database.seed import award_xp_and_badges
from app.routes.deps import resolve_current_user_id
from app.schemas.models import MessageScanRequest, UrlScanRequest
from app.services.message_analyzer import analyze_message_text
from app.services.url_analyzer import analyze_url_string

router = APIRouter(prefix="/api/detection", tags=["detection"])


def _record_scan(user_id: int, scan_type: str, result: dict) -> list[dict[str, str]]:
    """Persist privacy-safe scan metadata (never stores raw message content, OTPs, or PINs)."""
    indicator_codes = [str(ind.get("code", "unknown")) for ind in result.get("indicators", [])]
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO scan_history (user_id, scan_type, risk_level, risk_score, indicators_json)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                user_id,
                scan_type,
                result["risk_level"],
                int(result["risk_score"]),
                json.dumps(indicator_codes),
            ),
        )
        unlocked = award_xp_and_badges(conn, user_id, xp_delta=10)
    return unlocked


@router.post("/message")
def detect_message(
    payload: MessageScanRequest,
    user_id: int = Depends(resolve_current_user_id),
) -> dict:
    """Analyze suspicious SMS/WhatsApp/Email text using hybrid rules + ML."""
    result = analyze_message_text(payload.text, channel=payload.channel)
    unlocked = _record_scan(user_id, f"message:{payload.channel}", result)
    result["xp_earned"] = 10
    result["newly_unlocked_badges"] = unlocked
    return result


@router.post("/url")
def detect_url(
    payload: UrlScanRequest,
    user_id: int = Depends(resolve_current_user_id),
) -> dict:
    """Analyze a URL statically as text without fetching or opening it."""
    result = analyze_url_string(payload.url)
    unlocked = _record_scan(user_id, "url", result)
    result["xp_earned"] = 10
    result["newly_unlocked_badges"] = unlocked
    return result
