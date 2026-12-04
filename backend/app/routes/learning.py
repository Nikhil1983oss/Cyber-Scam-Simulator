"""Cyber Shield Learning Management System (LMS) routes."""

from __future__ import annotations

import json

from fastapi import APIRouter, Depends, HTTPException

from app.database.connection import get_connection
from app.database.seed import award_xp_and_badges
from app.routes.deps import resolve_current_user_id
from app.schemas.models import LearningCompleteRequest
from app.services.risk_engine import dos_donts_for_category

router = APIRouter(prefix="/api/learning", tags=["learning"])


@router.get("")
def get_learning_modules(user_id: int = Depends(resolve_current_user_id)) -> dict:
    """List all 4 awareness modules with lesson content, quizzes, and user progress."""
    with get_connection() as conn:
        rows = conn.execute("SELECT * FROM learning_modules ORDER BY id ASC").fetchall()
        progress_rows = conn.execute(
            "SELECT * FROM lesson_progress WHERE user_id = ?", (user_id,)
        ).fetchall()

    progress_map = {int(r["module_id"]): dict(r) for r in progress_rows}
    modules = []
    for row in rows:
        mid = int(row["id"])
        prog = progress_map.get(mid)
        guidance = dos_donts_for_category(row["category"])
        modules.append(
            {
                "id": mid,
                "slug": row["slug"],
                "title_en": row["title_en"],
                "title_hi": row["title_hi"],
                "description_en": row["description_en"],
                "description_hi": row["description_hi"],
                "category": row["category"],
                "difficulty": row["difficulty"],
                "duration_mins": int(row["duration_mins"]),
                "xp_reward": int(row["xp_reward"]),
                "content": json.loads(row["content_json"]),
                "quiz": json.loads(row["quiz_json"]),
                "dos": guidance["dos"],
                "donts": guidance["donts"],
                "completed": bool(prog and prog["completed"]),
                "best_quiz_score": int(prog["quiz_score"]) if prog else 0,
            }
        )

    completed_count = sum(1 for m in modules if m["completed"])
    return {
        "modules": modules,
        "completed_count": completed_count,
        "total_modules": len(modules),
    }


@router.post("/{module_id}/complete")
def complete_learning_module(
    module_id: int,
    payload: LearningCompleteRequest,
    user_id: int = Depends(resolve_current_user_id),
) -> dict:
    """Grade a module quiz, record completion, and award XP and badges."""
    with get_connection() as conn:
        mod = conn.execute(
            "SELECT * FROM learning_modules WHERE id = ?", (module_id,)
        ).fetchone()
        if not mod:
            raise HTTPException(status_code=404, detail="Learning module not found.")

        quiz = json.loads(mod["quiz_json"])
        if len(payload.answers) != len(quiz):
            raise HTTPException(
                status_code=400,
                detail=f"Expected {len(quiz)} quiz answers, got {len(payload.answers)}.",
            )

        correct_count = sum(
            1 for idx, q in enumerate(quiz) if int(payload.answers[idx]) == int(q["correct_index"])
        )
        quiz_score = round((correct_count / len(quiz)) * 100) if quiz else 100
        passed = quiz_score >= 60

        existing = conn.execute(
            "SELECT completed, quiz_score FROM lesson_progress WHERE user_id = ? AND module_id = ?",
            (user_id, module_id),
        ).fetchone()

        already_completed = bool(existing and existing["completed"])
        xp_earned = int(mod["xp_reward"]) if (passed and not already_completed) else (10 if passed else 5)
        best_score = max(quiz_score, int(existing["quiz_score"]) if existing else 0)
        final_completed = 1 if (passed or already_completed) else 0

        conn.execute(
            """
            INSERT INTO lesson_progress (user_id, module_id, completed, quiz_score, xp_earned)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(user_id, module_id) DO UPDATE SET
                completed = MAX(lesson_progress.completed, excluded.completed),
                quiz_score = MAX(lesson_progress.quiz_score, excluded.quiz_score),
                xp_earned = lesson_progress.xp_earned + excluded.xp_earned,
                completed_at = datetime('now')
            """,
            (user_id, module_id, final_completed, best_score, xp_earned),
        )
        unlocked = award_xp_and_badges(conn, user_id, xp_delta=xp_earned)

    return {
        "module_id": module_id,
        "correct_count": correct_count,
        "total_questions": len(quiz),
        "quiz_score": quiz_score,
        "passed": passed,
        "xp_earned": xp_earned,
        "newly_unlocked_badges": unlocked,
        "correct_indices": [int(q["correct_index"]) for q in quiz],
    }
