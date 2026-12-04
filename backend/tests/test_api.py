"""End-to-end API tests for Cyber Shield backend."""

from __future__ import annotations

import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))


@pytest.fixture()
def client(tmp_path: Path):
    db_file = tmp_path / "test_cyber_shield.db"
    os.environ["CYBER_SHIELD_DB_PATH"] = str(db_file)
    from app.main import app

    with TestClient(app) as test_client:
        yield test_client


def test_health_endpoint(client: TestClient) -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "online"
    assert body["project"] == "Cyber Shield"

    zip_res = client.get("/api/extension/download")
    assert zip_res.status_code == 200
    assert zip_res.headers["content-type"] == "application/zip"
    assert len(zip_res.content) > 500

    demo_res = client.get("/demo-scam-test")
    assert demo_res.status_code == 200
    assert "sbi-kyc-update.xyz" in demo_res.text


def test_message_detection_scam_and_safe(client: TestClient) -> None:
    scam_res = client.post(
        "/api/detection/message",
        json={
            "text": "URGENT: Your SBI bank account will be blocked today! Update KYC at http://sbi-kyc-update.xyz/verify",
            "channel": "sms",
        },
    )
    assert scam_res.status_code == 200
    scam_data = scam_res.json()
    assert scam_data["risk_score"] >= 65
    assert scam_data["risk_level"] in {"high", "very_high"}
    assert len(scam_data["indicators"]) >= 2
    assert len(scam_data["dos"]) >= 1
    assert len(scam_data["donts"]) >= 1

    hinglish_res = client.post(
        "/api/detection/message",
        json={
            "text": "Badhai ho! Aapne lottery jeeti hai. QR scan karke UPI PIN daalein refund lene ke liye.",
            "channel": "whatsapp",
        },
    )
    assert hinglish_res.status_code == 200
    assert hinglish_res.json()["risk_score"] >= 60

    safe_res = client.post(
        "/api/detection/message",
        json={
            "text": "Your OTP for login to SBI NetBanking is 482910. Do not share this OTP with anyone.",
            "channel": "sms",
        },
    )
    assert safe_res.status_code == 200
    assert safe_res.json()["risk_score"] <= 30

    ad_res = client.post(
        "/api/detection/message",
        json={
            "text": "Best Online Poker Sites for Real Money. Welcome Bonus 300% up to $2,000 + 20% Instant Cash. Standard terms and conditions apply.",
            "channel": "browser_live",
        },
    )
    assert ad_res.status_code == 200
    assert ad_res.json()["risk_score"] >= 65


def test_url_detection_static_only(client: TestClient) -> None:
    bad_url = client.post("/api/detection/url", json={"url": "http://sbi-kyc-update.xyz/login"})
    assert bad_url.status_code == 200
    assert bad_url.json()["risk_score"] >= 60
    assert bad_url.json()["is_official_domain"] is False
    assert len(bad_url.json()["dos"]) >= 1
    assert len(bad_url.json()["donts"]) >= 1

    good_url = client.post("/api/detection/url", json={"url": "https://onlinesbi.sbi"})
    assert good_url.status_code == 200
    assert good_url.json()["risk_score"] < 30
    assert good_url.json()["is_official_domain"] is True

    typo_url = client.post("/api/detection/url", json={"url": "https://amaz0n.in/login"})
    assert typo_url.status_code == 200
    assert typo_url.json()["risk_score"] >= 60
    typo_codes = {ind["code"] for ind in typo_url.json()["indicators"]}
    assert "typosquatting_homoglyph" in typo_codes
    assert "known_blacklist_match" in typo_codes

    exe_url = client.post("/api/detection/url", json={"url": "http://docs-verify.online/download/update.exe"})
    assert exe_url.status_code == 200
    assert exe_url.json()["risk_score"] >= 60
    exe_codes = {ind["code"] for ind in exe_url.json()["indicators"]}
    assert "harmful_file_download" in exe_codes

    safe_amazon = client.post("/api/detection/url", json={"url": "https://amazon.in"})
    assert safe_amazon.status_code == 200
    assert safe_amazon.json()["risk_score"] < 30
    assert safe_amazon.json()["is_official_domain"] is True


def test_auth_simulation_and_lms_flow(client: TestClient) -> None:
    reg = client.post(
        "/api/auth/register",
        json={
            "name": "Nikhil Sharma",
            "email": "nikhil@teamalpha.edu",
            "password": "StrongPassword123",
            "language": "en",
        },
    )
    assert reg.status_code == 201
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    scenarios = client.get("/api/scenarios", headers=headers).json()["scenarios"]
    assert len(scenarios) >= 8
    first = scenarios[0]

    sim_res = client.post(
        "/api/simulations/submit",
        headers=headers,
        json={
            "scenario_id": first["id"],
            "selected_answer": "scam",
            "flagged_clues": [flag["id"] for flag in first["red_flags"]],
        },
    )
    assert sim_res.status_code == 200
    assert sim_res.json()["is_correct"] is True
    assert sim_res.json()["xp_earned"] > 0
    assert len(sim_res.json()["dos"]) >= 1
    assert len(sim_res.json()["donts"]) >= 1

    modules = client.get("/api/learning", headers=headers).json()["modules"]
    assert len(modules) == 4
    first_mod = modules[0]
    assert len(first_mod["dos"]) >= 1
    assert len(first_mod["donts"]) >= 1
    correct_answers = [q["correct_index"] for q in first_mod["quiz"]]

    complete_res = client.post(
        f"/api/learning/{first_mod['id']}/complete",
        headers=headers,
        json={"answers": correct_answers},
    )
    assert complete_res.status_code == 200
    assert complete_res.json()["passed"] is True
    assert complete_res.json()["quiz_score"] == 100

    progress = client.get("/api/users/progress", headers=headers).json()
    assert progress["user"]["name"] == "Nikhil Sharma"
    assert progress["modules_completed"] == 1
    assert progress["scenarios_mastered"] == 1
    assert any(b["badge_id"] == "phishing_detective" for b in progress["badges"])

    community = client.get("/api/community/stats").json()
    assert len(community["risk_distribution"]) == 4
    assert len(community["category_breakdown"]) == 5
    assert len(community["emergency_dos"]) >= 1
    assert len(community["emergency_donts"]) >= 1
