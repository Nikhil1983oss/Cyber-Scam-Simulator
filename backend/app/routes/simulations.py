"""Interactive scam simulation endpoints."""

from __future__ import annotations

import json

from fastapi import APIRouter, Depends, HTTPException, Query

from app.database.connection import get_connection
from app.database.seed import award_xp_and_badges
from app.routes.deps import resolve_current_user_id
from app.schemas.models import SimulationSubmitRequest
from app.services.risk_engine import dos_donts_for_category

router = APIRouter(tags=["simulations"])


@router.get("/api/scenarios")
def list_scenarios(
    category: str | None = Query(default=None),
    difficulty: str | None = Query(default=None),
    user_id: int = Depends(resolve_current_user_id),
) -> dict:
    """Return bilingual scam simulation scenarios and learner completion flags."""
    query = "SELECT * FROM scenarios WHERE 1=1"
    params: list[str] = []
    if category and category != "all":
        query += " AND category = ?"
        params.append(category)
    if difficulty and difficulty != "all":
        query += " AND difficulty = ?"
        params.append(difficulty)
    query += " ORDER BY id ASC"

    with get_connection() as conn:
        rows = conn.execute(query, params).fetchall()
        solved_rows = conn.execute(
            """
            SELECT scenario_id, MAX(is_correct) AS ever_correct
            FROM simulation_results
            WHERE user_id = ?
            GROUP BY scenario_id
            """,
            (user_id,),
        ).fetchall()

    solved_map = {int(r["scenario_id"]): bool(r["ever_correct"]) for r in solved_rows}
    scenarios = []
    for row in rows:
        sid = int(row["id"])
        red_flags = json.loads(row["red_flags_json"])
        scenarios.append(
            {
                "id": sid,
                "slug": row["slug"],
                "title_en": row["title_en"],
                "title_hi": row["title_hi"],
                "category": row["category"],
                "difficulty": row["difficulty"],
                "channel": row["channel"],
                "sender": row["sender"],
                "message_en": row["message_en"],
                "message_hi": row["message_hi"],
                "red_flags": red_flags,
                "xp_reward": int(row["xp_reward"]),
                "completed": sid in solved_map,
                "mastered": solved_map.get(sid, False),
            }
        )

    return {"scenarios": scenarios, "total": len(scenarios)}


@router.post("/api/simulations/submit")
def submit_simulation(
    payload: SimulationSubmitRequest,
    user_id: int = Depends(resolve_current_user_id),
) -> dict:
    """Evaluate a learner's Safe/Scam decision and identified red flags."""
    with get_connection() as conn:
        scenario = conn.execute(
            "SELECT * FROM scenarios WHERE id = ?", (payload.scenario_id,)
        ).fetchone()
        if not scenario:
            raise HTTPException(status_code=404, detail="Scenario not found.")

        is_correct = payload.selected_answer == scenario["correct_answer"]
        red_flags = json.loads(scenario["red_flags_json"])
        expected_ids = {flag["id"] for flag in red_flags}
        chosen_ids = set(payload.flagged_clues)
        matched_clues = len(expected_ids & chosen_ids)
        clue_ratio = (matched_clues / len(expected_ids)) if expected_ids else 1.0

        score = (70 if is_correct else 15) + round(30 * clue_ratio)
        already_mastered = conn.execute(
            "SELECT 1 FROM simulation_results WHERE user_id = ? AND scenario_id = ? AND is_correct = 1",
            (user_id, payload.scenario_id),
        ).fetchone()

        if is_correct and not already_mastered:
            xp_earned = int(scenario["xp_reward"]) + (10 if matched_clues == len(expected_ids) else 0)
        elif is_correct:
            xp_earned = 5
        else:
            xp_earned = 5

        conn.execute(
            """
            INSERT INTO simulation_results (
                user_id, scenario_id, selected_answer, flagged_clues_json, is_correct, score, xp_earned
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                payload.scenario_id,
                payload.selected_answer,
                json.dumps(list(chosen_ids)),
                1 if is_correct else 0,
                score,
                xp_earned,
            ),
        )
        unlocked = award_xp_and_badges(conn, user_id, xp_delta=xp_earned)

    guidance = dos_donts_for_category(
        scenario["category"], safe_only=(scenario["correct_answer"] == "safe")
    )

    return {
        "scenario_id": payload.scenario_id,
        "is_correct": is_correct,
        "correct_answer": scenario["correct_answer"],
        "score": score,
        "matched_clues": matched_clues,
        "total_clues": len(red_flags),
        "red_flags": red_flags,
        "explanation_en": scenario["explanation_en"],
        "explanation_hi": scenario["explanation_hi"],
        "safety_tip_en": scenario["safety_tip_en"],
        "safety_tip_hi": scenario["safety_tip_hi"],
        "dos": guidance["dos"],
        "donts": guidance["donts"],
        "xp_earned": xp_earned,
        "newly_unlocked_badges": unlocked,
    }
