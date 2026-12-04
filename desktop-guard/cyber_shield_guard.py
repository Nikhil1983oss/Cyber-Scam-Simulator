"""Cyber Shield Background Screen Guard — lightweight Windows desktop assistant.

Monitors active window context (e.g., remote-access apps or suspicious titles)
and automatically checks copied messages/URLs via the local Cyber Shield API
(with built-in offline fallback) to show fraud verdicts, DOs/DON'Ts, and safe replies.
"""

from __future__ import annotations

import ctypes
import json
import os
import re
import threading
import tkinter as tk
from tkinter import ttk
import urllib.error
import urllib.request

API_BASE = os.environ.get("CYBER_SHIELD_API_URL", "http://127.0.0.1:8000").rstrip("/")

REMOTE_APP_WINDOW_RE = re.compile(r"\b(anydesk|teamviewer|quicksupport|rustdesk)\b", re.IGNORECASE)
SUSPICIOUS_WINDOW_RE = re.compile(
    r"(\.xyz|\.top|\.click|\.online|\.icu|kyc-update|amaz0n|paypa1|digital arrest|online poker|poker sites|real money|casino|betting|welcome bonus|instant cash|jackpot|rummy|teen patti|aviator|1xbet)",
    re.IGNORECASE,
)


def get_active_window_title() -> str:
    """Read the active foreground window title using Win32 API."""
    try:
        user32 = ctypes.windll.user32
        hwnd = user32.GetForegroundWindow()
        if not hwnd:
            return ""
        length = user32.GetWindowTextLengthW(hwnd)
        if length <= 0:
            return ""
        buf = ctypes.create_unicode_buffer(length + 1)
        user32.GetWindowTextW(hwnd, buf, length + 1)
        return buf.value.strip()
    except Exception:
        return ""


def local_analyze(raw_text: str) -> dict:
    """Fast offline heuristic fallback when the FastAPI backend is not running."""
    text = raw_text.strip()
    lower = text.lower()
    score = 0
    reasons: list[str] = []

    is_url = bool(re.match(r"^(https?://|www\.)\S+$", text, re.IGNORECASE))
    if re.search(r"\.(xyz|top|click|tk|buzz|online|site|icu)(\/|$|\?)", lower):
        score += 38
        reasons.append("Suspicious domain extension (.xyz / .top / .click / .online)")
    if re.search(r"(amaz0n|paypa1|hdfcbankk|sbi-kyc-update|indiapost-track|wa-security-check|paytm-limit-boost)", lower):
        score += 65
        reasons.append("Typosquatting or known blacklisted phishing domain detected")
    if re.search(r"[\w.-]+\.(?:apk|exe|zip|msi|bat|scr)(?:$|[?#\s])", lower):
        score += 36
        reasons.append("Potentially harmful downloadable file (.apk / .exe / .zip) detected")
    if lower.startswith("http://"):
        score += 20
        reasons.append("Unencrypted HTTP link")
    if re.search(r"(urgent|blocked|suspended|turant|band ho jayega)", lower):
        score += 24
        reasons.append("Urgency or account block threat")
    if re.search(r"(kyc|pan|aadhaar|customs|digital arrest)", lower):
        score += 22
        reasons.append("Unverified KYC or authority impersonation claim")
    if re.search(r"(qr|upi pin|mpin|otp|cvv|anydesk|teamviewer)", lower):
        if not re.search(r"(do not share|never share)", lower):
            score += 34
            reasons.append("Requests sensitive OTP, CVV, UPI PIN, QR scan, or AnyDesk")
    if re.search(r"(registration fee|laptop.*deposit|vip task|lottery|won rs)", lower):
        score += 30
        reasons.append("Upfront job fee or fake prize/lottery lure")
    if re.search(r"(online poker|poker sites|real money|casino|betting|jackpot|teen patti|rummy|aviator)", lower):
        score += 42
        reasons.append("High-risk real-money gambling / poker / betting site or ad detected")
    if re.search(r"(welcome bonus|instant cash|million guaranteed|\d{2,3}%\s*up to\s*[\$₹]|standard terms and conditions apply)", lower):
        score += 35
        reasons.append("Predatory bonus/cash ad banner or hidden T&C wagering trap")
    if re.search(r"(online poker|casino|betting)", lower) and re.search(r"(real money|bonus|cash)", lower):
        score = max(score, 72)

    score = min(100, score)
    if not reasons:
        reasons.append("No obvious scam patterns detected locally.")

    safe_reply = (
        "I never share OTP, CVV, or UPI PIN, never scan QR codes to receive money, and only verify through official apps."
        if score >= 60
        else "Looks low risk — still verify sender identity on official apps before sharing personal details."
    )
    return {
        "scan_type": "url" if is_url else "message",
        "risk_score": score,
        "risk_level": "very_high" if score >= 80 else "high" if score >= 60 else "medium" if score >= 30 else "low",
        "reasons": reasons,
        "safe_reply": safe_reply,
        "dos": [
            "Open your official bank/courier/government app directly.",
            "Call 1930 or report at cybercrime.gov.in if scammed.",
        ] if score >= 60 else ["Keep 2FA enabled and verify official domain spellings."],
        "donts": [
            "Do NOT click links, enter UPI PIN, or share OTPs.",
            "Do NOT install AnyDesk/TeamViewer on a caller's request.",
        ] if score >= 60 else ["Do NOT share OTPs or PINs with anyone."],
        "source": "Local Guard",
    }


def query_backend_or_local(raw_text: str) -> dict:
    """Analyze text or URL via local FastAPI backend, falling back to local_analyze."""
    cleaned = raw_text.strip()
    local_res = local_analyze(cleaned)
    is_url = bool(re.match(r"^(https?://|www\.)\S+$", cleaned, re.IGNORECASE))
    endpoint = "/api/detection/url" if is_url else "/api/detection/message"
    payload = {"url": cleaned} if is_url else {"text": cleaned[:2000], "channel": "desktop_guard"}

    try:
        req = urllib.request.Request(
            f"{API_BASE}{endpoint}",
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=2.5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            score = max(int(data.get("risk_score", 0)), int(local_res["risk_score"]))
            reasons = [ind.get("en", "") for ind in data.get("indicators", [])[:3] if ind.get("en")]
            for r in local_res["reasons"]:
                if r not in reasons and "No obvious scam" not in r:
                    reasons.append(r)
            return {
                "scan_type": data.get("scan_type", "message"),
                "risk_score": score,
                "risk_level": "very_high" if score >= 80 else "high" if score >= 60 else "medium" if score >= 30 else "low",
                "reasons": reasons[:4],
                "safe_reply": (
                    "I never share OTP, CVV, or UPI PIN, never deposit into unverified bonus/gambling ads, and only verify through official apps."
                    if score >= 60
                    else "No major scam flags found by Cyber Shield AI. Stay alert before sharing sensitive info."
                ),
                "dos": [d.get("en", "") for d in data.get("dos", [])[:2]] or local_res["dos"],
                "donts": [d.get("en", "") for d in data.get("donts", [])[:2]] or local_res["donts"],
                "source": "Cyber Shield AI",
            }
    except (urllib.error.URLError, TimeoutError, ValueError):
        return local_res


class CyberShieldGuardApp:
    """Floating always-on-top background screen & clipboard monitor."""

    def __init__(self, root: tk.Tk) -> None:
        self.root = root
        self.root.title("Cyber Shield Guard")
        self.root.configure(bg="#080d18")
        self.root.attributes("-topmost", True)
        self.root.resizable(False, False)

        # Position in bottom-right corner
        width, height = 390, 470
        screen_w = self.root.winfo_screenwidth()
        screen_h = self.root.winfo_screenheight()
        self.root.geometry(f"{width}x{height}+{max(20, screen_w - width - 24)}+{max(20, screen_h - height - 70)}")

        self.last_clipboard = ""
        self.last_active_title = ""
        self.last_window_alert = ""
        self.watching = True
        self.current_reply = ""
        self.pulse_mode = "green"
        self.pulse_phase = False
        self.switch_flash_ticks = 0

        self._build_ui()
        self._animate_pulse()
        self._poll_screen_and_clipboard()

    def _build_ui(self) -> None:
        header = tk.Frame(self.root, bg="#0f172a", padx=12, pady=10)
        header.pack(fill="x")

        self.led_canvas = tk.Canvas(header, width=16, height=16, bg="#0f172a", highlightthickness=0)
        self.led_canvas.pack(side="left", padx=(0, 8))
        self.led_dot = self.led_canvas.create_oval(3, 3, 13, 13, fill="#10b981", outline="")

        tk.Label(
            header,
            text="Cyber Shield Screen Guard",
            bg="#0f172a",
            fg="#22d3ee",
            font=("Segoe UI", 11, "bold"),
        ).pack(side="left")

        self.watch_btn = tk.Button(
            header,
            text="Watching: ON",
            bg="#065f46",
            fg="#ecfdf5",
            relief="flat",
            font=("Segoe UI", 8, "bold"),
            padx=8,
            pady=3,
            command=self._toggle_watch,
        )
        self.watch_btn.pack(side="right")

        self.window_label = tk.Label(
            self.root,
            text="Active Screen: Ready",
            bg="#080d18",
            fg="#94a3b8",
            font=("Segoe UI", 8),
            anchor="w",
            padx=12,
        )
        self.window_label.pack(fill="x", pady=(6, 2))

        self.status_frame = tk.Frame(self.root, bg="#0f172a", padx=12, pady=10, highlightthickness=1, highlightbackground="#1e293b")
        self.status_frame.pack(fill="x", padx=12, pady=6)

        self.verdict_label = tk.Label(
            self.status_frame,
            text="Copy any SMS / WhatsApp / URL (Ctrl+C) to auto-check",
            bg="#0f172a",
            fg="#e2e8f0",
            font=("Segoe UI", 9, "bold"),
            wraplength=340,
            justify="left",
        )
        self.verdict_label.pack(anchor="w")

        self.reasons_label = tk.Label(
            self.status_frame,
            text="Background guard also alerts if AnyDesk/TeamViewer or phishing titles open.",
            bg="#0f172a",
            fg="#94a3b8",
            font=("Segoe UI", 8),
            wraplength=340,
            justify="left",
        )
        self.reasons_label.pack(anchor="w", pady=(4, 0))

        # Suggested Safe Reply
        reply_frame = tk.Frame(self.root, bg="#0f172a", padx=12, pady=8, highlightthickness=1, highlightbackground="#1e293b")
        reply_frame.pack(fill="x", padx=12, pady=4)

        tk.Label(
            reply_frame,
            text="SUGGESTED SAFE REPLY",
            bg="#0f172a",
            fg="#38bdf8",
            font=("Segoe UI", 8, "bold"),
        ).pack(anchor="w")

        self.reply_label = tk.Label(
            reply_frame,
            text="Safe reply appears here when a message is checked.",
            bg="#0f172a",
            fg="#a7f3d0",
            font=("Segoe UI", 8),
            wraplength=340,
            justify="left",
        )
        self.reply_label.pack(anchor="w", pady=(2, 6))

        tk.Button(
            reply_frame,
            text="Copy Safe Reply",
            bg="#1e293b",
            fg="#f8fafc",
            relief="flat",
            font=("Segoe UI", 8, "bold"),
            padx=8,
            pady=4,
            command=self._copy_reply,
        ).pack(anchor="e")

        # Manual Check Box
        manual_frame = tk.Frame(self.root, bg="#080d18", padx=12, pady=6)
        manual_frame.pack(fill="both", expand=True)

        tk.Label(
            manual_frame,
            text="Paste text or link manually:",
            bg="#080d18",
            fg="#94a3b8",
            font=("Segoe UI", 8, "bold"),
        ).pack(anchor="w")

        self.input_box = tk.Text(
            manual_frame,
            height=4,
            bg="#0f172a",
            fg="#f8fafc",
            insertbackground="#22d3ee",
            relief="flat",
            font=("Segoe UI", 9),
            wrap="word",
        )
        self.input_box.pack(fill="x", pady=(4, 6))

        tk.Button(
            manual_frame,
            text="Analyze Now (Fraud or Safe?)",
            bg="#22d3ee",
            fg="#020617",
            relief="flat",
            font=("Segoe UI", 9, "bold"),
            pady=6,
            command=self._manual_check,
        ).pack(fill="x")

    def _toggle_watch(self) -> None:
        self.watching = not self.watching
        if self.watching:
            self.watch_btn.config(text="Watching: ON", bg="#065f46", fg="#ecfdf5")
        else:
            self.watch_btn.config(text="Watching: OFF", bg="#334155", fg="#cbd5e1")

    def _copy_reply(self) -> None:
        if not self.current_reply:
            return
        self.root.clipboard_clear()
        self.root.clipboard_append(self.current_reply)
        self.last_clipboard = self.current_reply

    def _manual_check(self) -> None:
        text = self.input_box.get("1.0", "end").strip()
        if text:
            self._run_async_analysis(text)

    def _run_async_analysis(self, text: str) -> None:
        def worker() -> None:
            result = query_backend_or_local(text)
            self.root.after(0, lambda: self._apply_result(result))

        threading.Thread(target=worker, daemon=True).start()

    def _animate_pulse(self) -> None:
        self.pulse_phase = not self.pulse_phase
        if not self.watching:
            self.led_canvas.itemconfig(self.led_dot, fill="#64748b")
            self.status_frame.config(highlightbackground="#334155")
        elif self.pulse_mode == "red":
            dot_color = "#f43f5e" if self.pulse_phase else "#881337"
            border_color = "#f43f5e" if self.pulse_phase else "#9f1239"
            self.led_canvas.itemconfig(self.led_dot, fill=dot_color)
            self.status_frame.config(highlightbackground=border_color)
        else:
            if self.switch_flash_ticks > 0:
                self.switch_flash_ticks -= 1
                dot_color = "#34d399" if self.pulse_phase else "#065f46"
                border_color = "#10b981" if self.pulse_phase else "#1e293b"
                self.status_frame.config(highlightbackground=border_color)
            else:
                dot_color = "#10b981" if self.pulse_phase else "#064e3b"
            self.led_canvas.itemconfig(self.led_dot, fill=dot_color)

        interval_ms = 320 if (self.pulse_mode == "red" or self.switch_flash_ticks > 0) else 750
        self.root.after(interval_ms, self._animate_pulse)

    def _apply_result(self, res: dict) -> None:
        score = int(res.get("risk_score", 0))
        source = res.get("source", "Guard")
        if score >= 60:
            self.pulse_mode = "red"
            border = "#f43f5e"
            fg = "#fda4af"
            verdict = f"FRAUD ALERT ({score}/100) • {source}"
        elif score >= 30:
            self.pulse_mode = "green"
            border = "#f59e0b"
            fg = "#fcd34d"
            verdict = f"CAUTION ({score}/100) • {source}"
        else:
            self.pulse_mode = "green"
            border = "#10b981"
            fg = "#6ee7b7"
            verdict = f"SAFE / LOW RISK ({score}/100) • {source}"

        self.status_frame.config(highlightbackground=border)
        self.verdict_label.config(text=verdict, fg=fg)

        reasons = res.get("reasons", [])
        dos = res.get("dos", [])
        donts = res.get("donts", [])
        lines = [f"• {r}" for r in reasons[:2]]
        if dos:
            lines.append(f"DO: {dos[0]}")
        if donts:
            lines.append(f"DON'T: {donts[0]}")
        self.reasons_label.config(text="\n".join(lines))

        self.current_reply = res.get("safe_reply", "")
        self.reply_label.config(text=f'"{self.current_reply}"')

    def _poll_screen_and_clipboard(self) -> None:
        if self.watching:
            title = get_active_window_title()
            if title and "Cyber Shield Guard" not in title:
                short_title = (title[:42] + "...") if len(title) > 42 else title
                if title != self.last_active_title:
                    self.last_active_title = title
                    self.switch_flash_ticks = 8
                    if not (REMOTE_APP_WINDOW_RE.search(title) or SUSPICIOUS_WINDOW_RE.search(title)):
                        self.pulse_mode = "green"
                    self.window_label.config(text=f"Switched App -> {short_title}", fg="#34d399")
                else:
                    self.window_label.config(text=f"Active Screen: {short_title}", fg="#94a3b8")

                if REMOTE_APP_WINDOW_RE.search(title) and title != self.last_window_alert:
                    self.last_window_alert = title
                    self._apply_result(
                        {
                            "risk_score": 90,
                            "source": "Screen Monitor",
                            "reasons": [
                                f"Remote-access app detected ({short_title}). Scammers use this to steal banking OTPs."
                            ],
                            "dos": ["Close AnyDesk/TeamViewer immediately if a stranger asked you to open it."],
                            "donts": ["Do NOT share the 9-digit connection code or open UPI/banking apps."],
                            "safe_reply": "I will not share screen-access codes. Disconnecting now.",
                        }
                    )
                elif SUSPICIOUS_WINDOW_RE.search(title) and title != self.last_window_alert:
                    self.last_window_alert = title
                    self._run_async_analysis(title)

            try:
                clip = self.root.clipboard_get().strip()
                if clip and clip != self.last_clipboard and len(clip) >= 12 and clip != self.current_reply:
                    self.last_clipboard = clip
                    self._run_async_analysis(clip)
            except tk.TclError:
                pass

        self.root.after(1500, self._poll_screen_and_clipboard)


def main() -> None:
    root = tk.Tk()
    CyberShieldGuardApp(root)
    root.mainloop()


if __name__ == "__main__":
    main()
