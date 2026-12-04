"""Cyber Shield FastAPI application entry point."""

from __future__ import annotations

from contextlib import asynccontextmanager
import io
import os
from pathlib import Path
import zipfile

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, Response

from app.database.connection import init_db
from app.database.seed import seed_database
from app.ml.predict import _load_artifacts
from app.routes import auth, community, detection, learning, simulations


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize SQLite schema, seed bilingual content, and warm up ML artifacts."""
    init_db()
    seed_database()
    _load_artifacts()
    yield


app = FastAPI(
    title="Cyber Shield API",
    description="Cyber Scam Simulator & Detection Platform — Team Alpha",
    version="2.0.0",
    lifespan=lifespan,
)

_EXTRA_ORIGINS = [
    o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "").split(",") if o.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        *_EXTRA_ORIGINS,
    ],
    allow_origin_regex=r"^(https://.*\.vercel\.app|chrome-extension://.*|extension://.*)$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(detection.router)
app.include_router(simulations.router)
app.include_router(learning.router)
app.include_router(community.router)


@app.get("/")
def read_root() -> dict[str, str]:
    return {
        "project": "Cyber Shield — Cyber Scam Simulator & Detection Platform",
        "team": "Team Alpha",
        "status": "running",
    }


@app.get("/api/health")
def health_check() -> dict[str, object]:
    return {
        "status": "online",
        "project": "Cyber Shield",
        "version": "2.0.0",
        "ml_engine": "TF-IDF VotingEnsemble (LogReg + LinearSVC + ComplementNB, EN/HI/Hinglish)",
        "team": "Team Alpha",
    }


@app.get("/api/extension/download")
def download_extension_zip() -> Response:
    """Package the Manifest V3 Chrome/Edge extension into a downloadable ZIP."""
    ext_dir = Path(__file__).resolve().parents[2] / "extension"
    if not ext_dir.exists():
        raise HTTPException(status_code=404, detail="Extension folder not found.")

    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for file_path in sorted(ext_dir.rglob("*")):
            if file_path.is_file():
                zf.write(file_path, arcname=f"cyber-shield-extension/{file_path.relative_to(ext_dir)}")

    return Response(
        content=buffer.getvalue(),
        media_type="application/zip",
        headers={"Content-Disposition": 'attachment; filename="cyber-shield-extension.zip"'},
    )


@app.get("/demo-scam-test", response_class=HTMLResponse)
def demo_scam_test_page() -> str:
    """Safe local test page to demonstrate Green Safe Pulse -> Red Danger Pulse while scrolling."""
    safe_padding = " ".join(
        [
            "Cyber Shield Safe Zone: Scroll down slowly to test live scam detection on links, messages, and QR traps."
            for _ in range(18)
        ]
    )
    return f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Cyber Shield Safe Test Page</title>
    <style>
      body {{ margin:0; font-family:system-ui,sans-serif; background:#080d18; color:#f8fafc; }}
      .section {{ min-height:110vh; padding:48px 24px; max-width:760px; margin:0 auto; }}
      .card {{ background:#0f172a; border:1px solid #1e293b; border-radius:16px; padding:24px; }}
      .danger {{ border-color:#f43f5e; background:#1f0d16; }}
      a {{ color:#fda4af; font-family:monospace; }}
    </style>
  </head>
  <body>
    <section class="section">
      <div class="card">
        <h1>Step 1: Safe Zone (Green Pulse)</h1>
        <p>Right now the Cyber Shield extension shows a <strong>Green Safe Pulse</strong>.</p>
        <p style="color:#94a3b8;font-size:14px;line-height:1.7;">{safe_padding}</p>
        <h2>Scroll down to trigger the Red Danger Pulse...</h2>
      </div>
    </section>
    <section class="section">
      <div class="card danger">
        <h2>Step 2: Simulated Scam Content (Triggers Red Pulse)</h2>
        <p>URGENT: Your SBI bank account will be blocked today! Update your KYC immediately and enter OTP and UPI PIN:</p>
        <p><a href="http://sbi-kyc-update.xyz/verify" onclick="return false;">http://sbi-kyc-update.xyz/verify</a></p>
        <p>Scan QR to receive Rs 5,000 cashback immediately.</p>
      </div>
    </section>
  </body>
</html>"""
