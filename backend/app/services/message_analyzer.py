"""Hybrid English/Hindi/Hinglish message scam analyzer combining rules, URL string check, and ML."""

from __future__ import annotations

import re
from typing import Any

from app.ml.predict import predict_message_ml
from app.services.risk_engine import build_dos_and_donts, build_recommendations, classify_risk
from app.services.url_analyzer import analyze_url_string

URL_EXTRACT_RE = re.compile(r"(?:https?://|www\.)[^\s<>\"']+", re.IGNORECASE)

PROTECTIVE_OTP_RE = re.compile(
    r"(?:do not share|never share|don't share|mat batayein|साझा न करें|मत बताएं).{0,40}(?:otp|pin|code)",
    re.IGNORECASE,
)

RULE_GROUPS: list[dict[str, Any]] = [
    {
        "code": "urgency_threat",
        "category": "urgency",
        "points": 22,
        "severity": "high",
        "patterns": [
            r"\b(?:urgent|immediately|today|within \d+ hours?|tonight|suspended|blocked|freeze|deactivated|disconnected|arrest|seized)\b",
            r"\b(?:turant|aaj hi|band ho jayega|kat jayegi|pakda gaya|freeze ho jayega)\b",
            r"(?:तुरंत|आज ही|बंद हो जाएगा|कट जाएगी|गिरफ्तारी)",
        ],
        "en": "Urgency or fear tactic threatening account suspension, disconnection, or legal action.",
        "hi": "खाता बंद होने, कनेक्शन कटने या कानूनी कार्रवाई की धमकी देकर जल्दबाजी का दबाव बनाया जा रहा है।",
    },
    {
        "code": "kyc_impersonation",
        "category": "impersonation",
        "points": 22,
        "severity": "high",
        "patterns": [
            r"\b(?:kyc|pan card|aadhaar|netbanking|reward points|e-kyc|fastag)\b.{0,45}\b(?:update|verify|link|expired|pending|reactivate|redeem)\b",
            r"\b(?:kyc update|pan link|khata|bijli bill|customs|trai|cbi|fedex)\b",
            r"(?:केवाईसी|आधार|पैन कार्ड|बिजली बिल|कस्टम्स)",
        ],
        "en": "Unverified KYC, tax, utility, or authority impersonation request.",
        "hi": "अनाधिकारिक केवाईसी (KYC), बिल, टैक्स या सरकारी/कूरियर एजेंसी के नाम पर फर्जी अनुरोध।",
    },
    {
        "code": "upi_deception",
        "category": "upi_deception",
        "points": 28,
        "severity": "high",
        "patterns": [
            r"\b(?:scan|accept|approve)\b.{0,40}\b(?:qr|collect|request)\b.{0,40}\b(?:receive|get|refund|cashback|paise)\b",
            r"\b(?:qr\s*code|qr|collect\s*request)\b.{0,45}\b(?:scan|accept|approve|kar|karein|karke)\b.{0,45}\b(?:receive|refund|cashback|paise|mil|aa)\b",
            r"\b(?:enter|daalein|dalo|daalna)\b.{0,30}\b(?:upi pin|mpin)\b.{0,35}\b(?:receive|refund|cashback|aa jayenge)\b",
            r"\b(?:upi pin|mpin)\b.{0,25}\b(?:daalein|dalo|enter)\b.{0,35}\b(?:receive|refund|cashback|lene|paane|aa jayenge)\b",
            r"(?:क्यूआर|ओटीपी बताएं|रिक्वेस्ट स्वीकार करें|पिन डालें)",
        ],
        "en": "UPI deception: tricks victim into entering UPI PIN or scanning QR under the pretext of receiving money.",
        "hi": "UPI धोखाधड़ी: पैसे मिलने या रिफंड के बहाने QR स्कैन करने या UPI PIN डालने को कहा जा रहा है।",
    },
    {
        "code": "credential_solicitation",
        "category": "credential_otp",
        "points": 26,
        "severity": "high",
        "patterns": [
            r"\b(?:share|send|enter|update|batayein|bhejein)\b.{0,30}\b(?:otp|cvv|pin|mpin|password|card number|bank detail)\b",
            r"\b(?:otp|cvv|upi pin|mpin|password|bank detail)\b.{0,25}\b(?:share|send|batayein|bhejein|daalein|dalo)\b",
            r"(?:ओटीपी|सीवीवी|पिन|पासवर्ड).{0,20}(?:बताएं|भेजें|डालें)",
        ],
        "en": "Requests sensitive credentials (OTP, CVV, PIN, or password).",
        "hi": "संवेदनशील जानकारी (OTP, CVV, PIN या पासवर्ड) मांगी जा रही है।",
    },
    {
        "code": "remote_access",
        "category": "remote_access",
        "points": 30,
        "severity": "high",
        "patterns": [
            r"\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen shar)\b",
            r"\b[\w.-]+\.(?:apk|exe|zip|msi|bat|scr)\b|\b(?:apk|exe|zip)\s+(?:file|download|installer|setup)\b",
        ],
        "en": "Asks to install remote-access apps or harmful downloadable files (.apk, .exe, .zip).",
        "hi": "रिमोट-एक्सेस ऐप (AnyDesk/TeamViewer) या संदिग्ध फ़ाइल (.apk/.exe/.zip) डाउनलोड करने को कहा जा रहा है।",
    },
    {
        "code": "job_lure",
        "category": "job_lure",
        "points": 24,
        "severity": "high",
        "patterns": [
            r"\b(?:work from home|part[- ]?time job|liking youtube|telegram task|registration (?:fee|deposit)|security deposit|joining fee|daily \d{3,5})\b",
            r"\b(?:ghar baithe|kamayein|task complete|guaranteed \d+%)\b",
            r"(?:घर बैठे|रुपये कमाएं|टेलीग्राम|टास्क पूरे)",
        ],
        "en": "Too-good-to-be-true job/investment promise or upfront registration fee demand.",
        "hi": "अवास्तविक कमाई वाली नौकरी/निवेश का लालच या रजिस्ट्रेशन/जॉइनिंग फीस की मांग।",
    },
    {
        "code": "lottery_lure",
        "category": "lottery_lure",
        "points": 25,
        "severity": "high",
        "patterns": [
            r"\b(?:congratulations|badhai ho|lucky draw|won rs|winner|free iphone|giveaway|processing fee|gst registration)\b",
            r"(?:बधाई हो|लॉटरी|इनाम|प्रोसेसिंग फीस)",
        ],
        "en": "Fake lottery, prize, or giveaway demanding a processing/shipping fee.",
        "hi": "फर्जी लॉटरी या इनाम का झांसा देकर प्रोसेसिंग/शिपिंग फीस की मांग।",
    },
    {
        "code": "gambling_real_money",
        "category": "gambling_ad",
        "points": 35,
        "severity": "high",
        "patterns": [
            r"\b(?:online poker|real money|casino|betting|jackpot|sportsbook|teen patti|rummy cash|aviator|poker sites)\b",
        ],
        "en": "Real-money gambling, online poker, casino, or betting promotion detected.",
        "hi": "रियल-मनी गैंबलिंग, ऑनलाइन पोकर, कसीनो या सट्टेबाजी का प्रचार मिला है।",
    },
    {
        "code": "predatory_bonus_ads",
        "category": "gambling_ad",
        "points": 34,
        "severity": "high",
        "patterns": [
            r"\b(?:welcome bonus|instant cash|deposit bonus|million guaranteed|\d{2,3}%\s*up to\s*[\$₹]|standard terms and conditions apply)\b",
        ],
        "en": "Aggressive bonus/cash ad banner ('300% bonus', 'instant cash', 'guaranteed') with fine-print T&C trap.",
        "hi": "'300% बोनस', 'इंस्टेंट कैश' या 'गारंटीड' जैसे आक्रामक विज्ञापन और छिपी हुई शर्तें।",
    },
]


def analyze_message_text(text: str, channel: str = "sms") -> dict[str, Any]:
    """Combine rule indicators, embedded URL analysis, and ML probability."""
    cleaned = text.strip()
    rule_score = 0
    indicators: list[dict[str, str]] = []
    categories: set[str] = set()
    highlighted_phrases: list[str] = []

    is_protective_alert = bool(PROTECTIVE_OTP_RE.search(cleaned))

    for rule in RULE_GROUPS:
        if rule["code"] == "credential_solicitation" and is_protective_alert:
            continue
        matched_snippet: str | None = None
        for pattern in rule["patterns"]:
            match = re.search(pattern, cleaned, re.IGNORECASE)
            if match:
                matched_snippet = match.group(0).strip()
                break
        if matched_snippet:
            rule_score += int(rule["points"])
            categories.add(str(rule["category"]))
            highlighted_phrases.append(matched_snippet)
            indicators.append(
                {
                    "code": str(rule["code"]),
                    "en": str(rule["en"]),
                    "hi": str(rule["hi"]),
                    "severity": str(rule["severity"]),
                    "matched_text": matched_snippet,
                }
            )

    # Analyze embedded URLs statically if present
    embedded_urls = URL_EXTRACT_RE.findall(cleaned)
    url_reports: list[dict[str, Any]] = []
    max_url_score = 0
    for url in embedded_urls[:3]:
        report = analyze_url_string(url)
        url_reports.append(
            {
                "url": url,
                "host": report["analyzed_host"],
                "risk_score": report["risk_score"],
                "risk_level": report["risk_level"],
            }
        )
        max_url_score = max(max_url_score, int(report["risk_score"]))
        if report["risk_score"] >= 30:
            categories.add("url_threat")
            highlighted_phrases.append(url)
            indicators.append(
                {
                    "code": "suspicious_embedded_url",
                    "en": f"Contains suspicious link ({report['analyzed_host']}) with URL risk {report['risk_score']}/100.",
                    "hi": f"मैसेज में संदिग्ध लिंक ({report['analyzed_host']}) शामिल है (URL जोखिम {report['risk_score']}/100)।",
                    "severity": "high" if report["risk_score"] >= 60 else "medium",
                    "matched_text": url,
                }
            )

    ml_result = predict_message_ml(cleaned)
    ml_score = int(ml_result["ml_score"])

    # Protective security alerts from real banks/services shouldn't be inflated by keyword presence alone
    capped_rule_score = min(100, rule_score)
    if is_protective_alert and capped_rule_score == 0 and max_url_score < 30:
        combined_score = min(25, round(ml_score * 0.35))
    elif capped_rule_score > 0 or max_url_score >= 50:
        combined_score = round(0.55 * max(capped_rule_score, max_url_score) + 0.45 * ml_score)
        if capped_rule_score >= 45:
            combined_score = max(combined_score, 68)
    else:
        combined_score = round(0.65 * ml_score + 0.35 * max_url_score)

    final_score = max(0, min(100, combined_score))
    band = classify_risk(final_score)
    guidance = build_dos_and_donts(band.level, categories)

    if not indicators and final_score < 30:
        indicators.append(
            {
                "code": "no_red_flags",
                "en": "No urgent threats, fake links, or credential requests found.",
                "hi": "कोई धमकी, फर्जी लिंक या संवेदनशील कोड मांगने का संकेत नहीं मिला।",
                "severity": "safe",
            }
        )

    return {
        "scan_type": "message",
        "channel": channel,
        "risk_score": final_score,
        "risk_level": band.level,
        "risk_label_en": band.label_en,
        "risk_label_hi": band.label_hi,
        "summary_en": band.summary_en,
        "summary_hi": band.summary_hi,
        "ml_analysis": ml_result,
        "rule_score": capped_rule_score,
        "embedded_urls": url_reports,
        "highlighted_phrases": list(dict.fromkeys(highlighted_phrases)),
        "indicators": indicators,
        "recommendations": build_recommendations(band.level, categories),
        "dos": guidance["dos"],
        "donts": guidance["donts"],
    }
