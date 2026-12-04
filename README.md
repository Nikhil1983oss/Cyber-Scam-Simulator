# Cyber Shield — Cyber Scam Simulator & Detection Platform

**Detect. Understand. Prevent.**  
Built by **Team Alpha**

## Live Deployment
- **Web App (Vercel):** https://cyber-scam-simulator.vercel.app
- **AI & API Backend (Render):** https://cyber-scam-simulator-dvns.onrender.com

## Key Features
1. **Hybrid AI Scam & Static URL Detector** (`backend/app/services/`, `backend/app/ml/`):
   - Combines a calibrated **TF-IDF Voting Ensemble** (`LogisticRegression` + `CalibratedClassifierCV(LinearSVC)` + `ComplementNB`) trained on **237** English, Hindi, and Hinglish samples (`94.09%` 5-fold CV accuracy, `97.91%` ROC-AUC) with rule-based fraud signatures.
   - **Static-only URL scanner** (`threat_patterns.py`, `url_analyzer.py`) checks typosquatting/leetspeak lookalikes (`amaz0n.in`), harmful downloads (`.apk`, `.exe`, `.zip`, `.msi`, `.bat`), curated phishing blacklists, ephemeral campaign domains, HTTP credential forms, Punycode (`xn--`), raw IP hosts, and URL shorteners without ever fetching external targets (SSRF-safe).
   - **Offline / Standalone Fallback (`offlineFallback.js`):** Full browser fallback with `localStorage` persistence for XP, safety score, and badges when running without a live backend.
   - Privacy-first: raw message text, OTPs, and UPI PINs are never saved to the database.
2. **Interactive Scam Simulator & Virtual Phone Lab**:
   - **Virtual Phone Lab** (`VirtualLab.jsx`) with interactive Scam X-Ray hotspots and background guard simulation.
   - **10 bilingual scenarios** (English + Hindi) across KYC phishing, UPI/QR traps, Telegram job scams, parcel/digital arrest calls, and safe control alerts, plus **Safety Bot** (`SafetyBot.jsx`).
3. **Cyber Shield Learning Center (LMS)**:
   - 4 structured bilingual modules (Phishing & Fake KYC, UPI/QR/OTP Fraud, Job & Internship Scams, Social & Parcel Impersonation) with quizzes and unlockable badges (*First Threat Scan*, *Phishing Detective*, *UPI Guardian*, *Scam Spotter*, *Cyber Guardian*).
4. **Community Awareness & Reporting Hub**:
   - Interactive Recharts analytics + official Indian cybercrime reporting guide (`1930`, `cybercrime.gov.in`, `sancharsaathi.gov.in`).

## Running Locally (Windows PowerShell)

### 1. Backend (FastAPI + SQLite + Scikit-learn)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m app.ml.train_model
uvicorn app.main:app --reload
```
Backend runs at `http://127.0.0.1:8000` (Swagger docs at `/docs`).

### 2. Frontend (React + Vite + Tailwind CSS v4)
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```
Frontend runs at `http://localhost:5173`.

### 3. Run Backend Tests
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### 4. Browser Extension (`extension/`)
1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select `cyber-scam-simulator/extension`.
4. Browse normally — right-click any text/link → **Check with Cyber Shield**, or click the toolbar icon to scan the active screen and copy a safe reply.

### 5. Background Windows Screen Guard (`desktop-guard/`)
Double-click `desktop-guard\launch_guard.bat` or run:
```powershell
.\backend\.venv\Scripts\python.exe desktop-guard\cyber_shield_guard.py
```
Runs a floating always-on-top guard that monitors copied text (`Ctrl+C`) and active window titles (such as AnyDesk/TeamViewer or phishing domains), shows fraud verdicts + DOs/DON'Ts, and provides 1-click safe replies. Supports `CYBER_SHIELD_API_URL` for cloud backends.

### 6. Android 10+ Companion App (`android-app/`)
- Kotlin Android app with Accessibility Service live screen monitoring, on-device scam detection (`ScamEngine.kt`), audible alert playback, simulator drills, and chatbot.
- Run unit tests in Android Studio or via Gradle (`ScamEngineTest.kt`).

### 7. Cloud Deployment (`render.yaml` & `frontend/vercel.json`)
- **Backend:** Deployed via Render (`rootDir: backend`, `CYBER_SHIELD_DB_PATH=/tmp/cyber_shield.db`) with automatic cross-version `scikit-learn` retrain recovery.
- **Frontend:** Deployed via Vercel (`Root Directory: frontend`, `VITE_API_BASE` pointing to the Render API URL).
