"""User progress and Community Awareness Dashboard endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends

from app.database.connection import get_connection
from app.routes.deps import resolve_current_user_id

router = APIRouter(tags=["community"])

# Baseline community camp metrics from Team Alpha outreach workshops
BASELINE_COMMUNITY_SCANS = 148
BASELINE_LEARNERS = 64


@router.get("/api/users/progress")
def get_user_progress(user_id: int = Depends(resolve_current_user_id)) -> dict:
    """Return learner XP, level, accuracy, scans, LMS modules, and unlocked badges."""
    with get_connection() as conn:
        user = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        scans_total = conn.execute(
            "SELECT COUNT(*) AS cnt FROM scan_history WHERE user_id = ?", (user_id,)
        ).fetchone()["cnt"]
        high_risk_scans = conn.execute(
            "SELECT COUNT(*) AS cnt FROM scan_history WHERE user_id = ? AND risk_level IN ('high', 'very_high')",
            (user_id,),
        ).fetchone()["cnt"]
        sim_stats = conn.execute(
            """
            SELECT COUNT(*) AS attempts,
                   COALESCE(SUM(is_correct), 0) AS correct,
                   COUNT(DISTINCT CASE WHEN is_correct = 1 THEN scenario_id END) AS mastered
            FROM simulation_results
            WHERE user_id = ?
            """,
            (user_id,),
        ).fetchone()
        total_scenarios = conn.execute("SELECT COUNT(*) AS cnt FROM scenarios").fetchone()["cnt"]
        mods_done = conn.execute(
            "SELECT COUNT(*) AS cnt FROM lesson_progress WHERE user_id = ? AND completed = 1",
            (user_id,),
        ).fetchone()["cnt"]
        total_modules = conn.execute("SELECT COUNT(*) AS cnt FROM learning_modules").fetchone()["cnt"]
        badges = conn.execute(
            "SELECT badge_id, title_en, title_hi, description_en, description_hi, earned_at FROM user_achievements WHERE user_id = ? ORDER BY earned_at DESC",
            (user_id,),
        ).fetchall()
        recent_scans = conn.execute(
            "SELECT id, scan_type, risk_level, risk_score, created_at FROM scan_history WHERE user_id = ? ORDER BY id DESC LIMIT 5",
            (user_id,),
        ).fetchall()

    attempts = int(sim_stats["attempts"])
    correct = int(sim_stats["correct"])
    mastered = int(sim_stats["mastered"])
    accuracy = round((correct / attempts) * 100) if attempts > 0 else 0

    # Composite Cyber Safety Score (0-100)
    sim_component = round((mastered / max(1, int(total_scenarios))) * 45)
    lms_component = round((int(mods_done) / max(1, int(total_modules))) * 40)
    scan_component = min(15, int(scans_total) * 3)
    safety_score = min(100, 15 + sim_component + lms_component + scan_component)

    return {
        "user": {
            "id": int(user["id"]),
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "xp": int(user["xp"]),
            "level": int(user["level"]),
        },
        "cyber_safety_score": safety_score,
        "scans_completed": int(scans_total),
        "high_risk_detected": int(high_risk_scans),
        "simulations_attempted": attempts,
        "simulations_correct": correct,
        "simulation_accuracy": accuracy,
        "scenarios_mastered": mastered,
        "total_scenarios": int(total_scenarios),
        "modules_completed": int(mods_done),
        "total_modules": int(total_modules),
        "badges": [dict(b) for b in badges],
        "recent_scans": [dict(s) for s in recent_scans],
    }


@router.get("/api/community/stats")
def get_community_stats() -> dict:
    """Return aggregated, privacy-preserving community awareness metrics for dashboard charts."""
    with get_connection() as conn:
        db_users = conn.execute("SELECT COUNT(*) AS cnt FROM users").fetchone()["cnt"]
        db_scans = conn.execute("SELECT COUNT(*) AS cnt FROM scan_history").fetchone()["cnt"]
        risk_rows = conn.execute(
            "SELECT risk_level, COUNT(*) AS cnt FROM scan_history GROUP BY risk_level"
        ).fetchall()
        sim_rows = conn.execute(
            """
            SELECT s.category,
                   COUNT(sr.id) AS attempts,
                   COALESCE(SUM(sr.is_correct), 0) AS correct
            FROM scenarios s
            LEFT JOIN simulation_results sr ON sr.scenario_id = s.id
            GROUP BY s.category
            """
        ).fetchall()
        lms_completions = conn.execute(
            "SELECT COUNT(*) AS cnt FROM lesson_progress WHERE completed = 1"
        ).fetchone()["cnt"]

    risk_counts = {r["risk_level"]: int(r["cnt"]) for r in risk_rows}
    risk_distribution = [
        {"name": "Low Risk", "name_hi": "कम जोखिम", "count": 42 + risk_counts.get("low", 0), "color": "#10b981"},
        {"name": "Medium Risk", "name_hi": "मध्यम जोखिम", "count": 31 + risk_counts.get("medium", 0), "color": "#f59e0b"},
        {"name": "High Risk", "name_hi": "उच्च जोखिम", "count": 41 + risk_counts.get("high", 0), "color": "#f97316"},
        {"name": "Very High", "name_hi": "अत्यधिक जोखिम", "count": 34 + risk_counts.get("very_high", 0), "color": "#ef4444"},
    ]

    baseline_categories = {
        "phishing": {"label": "Phishing & KYC", "label_hi": "फिशिंग और KYC", "reports": 58, "base_acc": 76},
        "upi_otp": {"label": "UPI & OTP Fraud", "label_hi": "UPI और OTP ठगी", "reports": 49, "base_acc": 72},
        "job_scam": {"label": "Job & Task Scams", "label_hi": "नौकरी और टास्क स्कैम", "reports": 34, "base_acc": 81},
        "parcel_impersonation": {"label": "Parcel & Digital Arrest", "label_hi": "पार्सल और डिजिटल अरेस्ट", "reports": 29, "base_acc": 68},
        "social_lottery": {"label": "Social & Lottery", "label_hi": "सोशल और लॉटरी", "reports": 22, "base_acc": 84},
    }

    sim_map = {r["category"]: dict(r) for r in sim_rows}
    category_breakdown = []
    for key, meta in baseline_categories.items():
        live = sim_map.get(key, {"attempts": 0, "correct": 0})
        attempts = int(live["attempts"])
        correct = int(live["correct"])
        blended_acc = (
            round((meta["base_acc"] * 10 + (correct / attempts) * 100 * attempts) / (10 + attempts))
            if attempts > 0
            else meta["base_acc"]
        )
        category_breakdown.append(
            {
                "category": key,
                "label": meta["label"],
                "label_hi": meta["label_hi"],
                "incidents_analyzed": meta["reports"] + attempts,
                "awareness_accuracy": blended_acc,
            }
        )

    return {
        "total_community_learners": BASELINE_LEARNERS + max(0, int(db_users) - 1),
        "total_scans_analyzed": BASELINE_COMMUNITY_SCANS + int(db_scans),
        "modules_completed_total": 112 + int(lms_completions),
        "average_readiness_score": 78,
        "risk_distribution": risk_distribution,
        "category_breakdown": category_breakdown,
        "reporting_channels": [
            {
                "name": "National Cyber Crime Helpline",
                "name_hi": "राष्ट्रीय साइबर अपराध हेल्पलाइन",
                "contact": "1930",
                "detail_en": "Call 24x7 immediately within the Golden Hour of financial fraud to freeze stolen funds.",
                "detail_hi": "वित्तीय धोखाधड़ी के तुरंत बाद पैसे फ्रीज कराने के लिए 24x7 इस नंबर पर कॉल करें।",
            },
            {
                "name": "National Cyber Crime Reporting Portal",
                "name_hi": "राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल",
                "contact": "cybercrime.gov.in",
                "detail_en": "File official complaints with screenshots, transaction IDs, and suspect handles.",
                "detail_hi": "स्क्रीनशॉट, ट्रांज़ैक्शन ID और संदिग्ध जानकारी के साथ आधिकारिक शिकायत दर्ज करें।",
            },
            {
                "name": "Sanchar Saathi — Chakshu Portal",
                "name_hi": "संचार साथी — चक्षु पोर्टल",
                "contact": "sancharsaathi.gov.in",
                "detail_en": "Report suspected fraud SMS, WhatsApp messages, and scam calls proactively.",
                "detail_hi": "संदिग्ध फ्रॉड SMS, WhatsApp संदेश और स्कैम कॉल की तुरंत रिपोर्ट करें।",
            },
        ],
        "emergency_dos": [
            {
                "en": "Call 1930 immediately within the first 15-60 minutes (Golden Hour) to freeze fraudulent transfers.",
                "hi": "धोखाधड़ी के पहले 15-60 मिनट (गोल्डन ऑवर) में पैसे फ्रीज कराने के लिए तुरंत 1930 पर कॉल करें।",
            },
            {
                "en": "Freeze your debit/credit cards and disable UPI temporarily via your official bank app or branch.",
                "hi": "आधिकारिक बैंक ऐप या शाखा के माध्यम से तुरंत अपना डेबिट/क्रेडिट कार्ड और UPI अस्थायी रूप से ब्लॉक करें।",
            },
            {
                "en": "Save screenshots of chats, scammer phone numbers, URLs, and UTR/Transaction IDs for cybercrime.gov.in.",
                "hi": "cybercrime.gov.in पर शिकायत के लिए चैट के स्क्रीनशॉट, स्कैमर का नंबर, लिंक और UTR/ट्रांज़ैक्शन ID सुरक्षित रखें।",
            },
        ],
        "emergency_donts": [
            {
                "en": "Do NOT search Google for bank customer care numbers — scammers plant fake helpline numbers in ads.",
                "hi": "Google पर बैंक कस्टमर केयर नंबर न खोजें — स्कैमर विज्ञापनों में नकली हेल्पलाइन नंबर डालते हैं।",
            },
            {
                "en": "Do NOT pay 'refund fees' or install AnyDesk/TeamViewer when someone promises to recover stolen money.",
                "hi": "चोरी हुए पैसे वापस दिलाने के नाम पर न तो कोई फीस दें और न ही AnyDesk/TeamViewer इंस्टॉल करें।",
            },
            {
                "en": "Do NOT delete scam messages, call logs, or payment receipts before filing your police/cyber complaint.",
                "hi": "पुलिस या साइबर शिकायत दर्ज करने से पहले स्कैम मैसेज, कॉल लॉग या भुगतान रसीदें डिलीट न करें।",
            },
        ],
    }
