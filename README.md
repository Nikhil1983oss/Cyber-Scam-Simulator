# Cyber Shield — Cyber Scam Simulator & Detection Platform

**Detect. Understand. Prevent.**  
Built by **Team Alpha**:
- Nikhil Kumar Sharma (`2501730349`)
- Mayank Jaggi (`2501730351`)
- Kartik Dalal (`2501730298`)
- Yashveer Singh (`2501730499`)

## Key Features
1. **Hybrid AI Scam & Static URL Detector** (`backend/app/services/`, `backend/app/ml/`):
   - Combines **TF-IDF (word + char_wb n-grams) + Logistic Regression** trained on English, Hindi, and Hinglish messages with rule-based fraud signatures.
   - **Static-only URL scanner** checks domains, TLDs, Punycode, IP hosts, shorteners, and brand lookalikes without ever fetching external targets (SSRF-safe).
   - Privacy-first: raw message text, OTPs, and UPI PINs are never saved to the database.
2. **Interactive Scam Simulator**:
   - 10 bilingual (English + Hindi) scenarios across KYC phishing, UPI/QR traps, Telegram job scams, parcel/digital arrest calls, and safe control alerts.
   - Two-step challenge: *Safe or Scam?* + *Find the Red Flags* with XP rewards and explanations.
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
Runs a floating always-on-top guard that monitors copied text (`Ctrl+C`) and active window titles (such as AnyDesk/TeamViewer or phishing domains), shows fraud verdicts + DOs/DON'Ts, and provides 1-click safe replies.
