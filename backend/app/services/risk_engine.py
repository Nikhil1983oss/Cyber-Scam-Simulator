"""Shared risk band classification and safety guidance."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class RiskBand:
    """Normalized risk band metadata."""

    level: str
    label_en: str
    label_hi: str
    summary_en: str
    summary_hi: str


def classify_risk(score: int) -> RiskBand:
    """Map a 0-100 risk score into the 4 Cyber Shield bands."""
    clamped = max(0, min(100, int(score)))
    if clamped >= 80:
        return RiskBand(
            level="very_high",
            label_en="Very High Risk",
            label_hi="अत्यधिक जोखिम",
            summary_en="Strong scam signatures detected. Do not click links, pay, or share codes.",
            summary_hi="धोखाधड़ी के गंभीर संकेत मिले हैं। किसी लिंक पर क्लिक न करें, पैसे न भेजें और कोड साझा न करें।",
        )
    if clamped >= 60:
        return RiskBand(
            level="high",
            label_en="High Risk",
            label_hi="उच्च जोखिम",
            summary_en="Multiple suspicious patterns found. Treat this as a likely scam until verified.",
            summary_hi="कई संदिग्ध संकेत मिले हैं। आधिकारिक पुष्टि होने तक इसे संभावित स्कैम मानें।",
        )
    if clamped >= 30:
        return RiskBand(
            level="medium",
            label_en="Medium Risk",
            label_hi="मध्यम जोखिम",
            summary_en="Some caution signals detected. Verify through an official app or helpline.",
            summary_hi="कुछ चेतावनी संकेत मिले हैं। आधिकारिक ऐप या हेल्पलाइन से सत्यापित करें।",
        )
    return RiskBand(
        level="low",
        label_en="Low Risk",
        label_hi="कम जोखिम",
        summary_en="No major scam patterns detected, though standard digital caution always applies.",
        summary_hi="कोई बड़ा स्कैम संकेत नहीं मिला, फिर भी सामान्य डिजिटल सावधानी बनाए रखें।",
    )


def build_recommendations(level: str, categories: set[str]) -> list[dict[str, str]]:
    """Return bilingual preventive actions tailored to risk level and detected categories."""
    actions: list[dict[str, str]] = []

    if level in {"high", "very_high"}:
        actions.append(
            {
                "en": "Do NOT click any links, scan QR codes, or reply to the sender.",
                "hi": "किसी भी लिंक पर क्लिक न करें, QR कोड स्कैन न करें और भेजने वाले को जवाब न दें।",
            }
        )

    if "credential_otp" in categories or "upi_deception" in categories:
        actions.append(
            {
                "en": "Never enter your UPI PIN or share an OTP to RECEIVE money — PINs are only for paying.",
                "hi": "पैसे प्राप्त करने के लिए कभी भी UPI PIN या OTP साझा न करें — PIN केवल पैसे भेजने के लिए होता है।",
            }
        )

    if "remote_access" in categories:
        actions.append(
            {
                "en": "Never install screen-sharing apps (AnyDesk, TeamViewer, RustDesk) on a caller's request.",
                "hi": "किसी कॉलर के कहने पर स्क्रीन-शेयरिंग ऐप (AnyDesk, TeamViewer, RustDesk) कभी इंस्टॉल न करें।",
            }
        )

    if "url_threat" in categories or "impersonation" in categories:
        actions.append(
            {
                "en": "Open your bank, government, or shopping app directly instead of trusting message links.",
                "hi": "मैसेज में आए लिंक पर भरोसा करने के बजाय सीधे आधिकारिक ऐप या वेबसाइट खोलें।",
            }
        )

    if "job_lure" in categories or "lottery_lure" in categories:
        actions.append(
            {
                "en": "Legitimate jobs and prizes never ask for registration deposits, GST, or processing fees.",
                "hi": "असली नौकरी या इनाम कभी भी रजिस्ट्रेशन फीस, GST या प्रोसेसिंग शुल्क नहीं मांगते।",
            }
        )

    if "gambling_ad" in categories:
        actions.append(
            {
                "en": "Avoid depositing money into unverified online poker, casino, or betting ads promising '300% bonus' or 'guaranteed cash'.",
                "hi": "'300% बोनस' या 'गारंटीड कैश' का लालच देने वाले अनजान ऑनलाइन पोकर, कसीनो या सट्टेबाजी विज्ञापनों में पैसे जमा न करें।",
            }
        )

    if level in {"high", "very_high"}:
        actions.append(
            {
                "en": "If money or credentials were shared, immediately call 1930 or report at cybercrime.gov.in.",
                "hi": "यदि पैसे या जानकारी साझा हो गई है, तो तुरंत 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट करें।",
            }
        )
    elif level == "medium":
        actions.append(
            {
                "en": "Verify the sender independently using the official website or customer care number.",
                "hi": "आधिकारिक वेबसाइट या कस्टमर केयर नंबर से भेजने वाले की स्वतंत्र रूप से पुष्टि करें।",
            }
        )
    else:
        actions.append(
            {
                "en": "Stay alert: always verify unexpected requests before sharing personal details.",
                "hi": "सतर्क रहें: व्यक्तिगत जानकारी साझा करने से पहले किसी भी अनपेक्षित अनुरोध की जांच जरूर करें।",
            }
        )

    return actions


def build_dos_and_donts(level: str, categories: set[str]) -> dict[str, list[dict[str, str]]]:
    """Return structured bilingual 'What To Do' and 'What NOT To Do' lists."""
    dos: list[dict[str, str]] = []
    donts: list[dict[str, str]] = []

    if level in {"high", "very_high", "medium"}:
        dos.append(
            {
                "en": "Verify directly through your official bank, courier, or government app/website.",
                "hi": "सीधे अपने आधिकारिक बैंक, कूरियर या सरकारी ऐप/वेबसाइट से पुष्टि करें।",
            }
        )
        donts.append(
            {
                "en": "Do NOT click embedded links, call numbers inside the message, or reply to the sender.",
                "hi": "मैसेज में दिए गए लिंक पर क्लिक न करें, उसमें लिखे नंबर पर कॉल न करें और जवाब न दें।",
            }
        )

    if "credential_otp" in categories or "upi_deception" in categories:
        dos.append(
            {
                "en": "Check your actual bank balance inside your official app before believing any refund/credit claim.",
                "hi": "किसी भी रिफंड या पैसे आने के दावे पर भरोसा करने से पहले अपने बैंक ऐप में असली बैलेंस जांचें।",
            }
        )
        donts.append(
            {
                "en": "Do NOT enter your UPI PIN, scan a QR code, or share an OTP to 'receive' money.",
                "hi": "पैसे 'प्राप्त' करने के लिए कभी भी UPI PIN न डालें, QR कोड स्कैन न करें और OTP न बताएं।",
            }
        )

    if "remote_access" in categories:
        dos.append(
            {
                "en": "Uninstall any screen-sharing app immediately if someone pressured you to download it.",
                "hi": "यदि किसी के दबाव में स्क्रीन-शेयरिंग ऐप डाउनलोड किया है, तो उसे तुरंत अनइंस्टॉल करें।",
            }
        )
        donts.append(
            {
                "en": "Do NOT install AnyDesk, TeamViewer, RustDesk, or unknown APK files for 'verification'.",
                "hi": "'सत्यापन' के नाम पर AnyDesk, TeamViewer, RustDesk या कोई अनजान APK कभी इंस्टॉल न करें।",
            }
        )

    if "job_lure" in categories or "lottery_lure" in categories:
        dos.append(
            {
                "en": "Confirm job or internship offers strictly on the company's official career portal.",
                "hi": "नौकरी या इंटर्नशिप ऑफर की जांच केवल कंपनी के आधिकारिक करियर पोर्टल पर ही करें।",
            }
        )
        donts.append(
            {
                "en": "Do NOT pay registration fees, laptop deposits, GST, or 'refundable' task charges.",
                "hi": "रजिस्ट्रेशन फीस, लैपटॉप डिपॉजिट, GST या 'रिफंडेबल' टास्क शुल्क कभी न भरें।",
            }
        )

    if "gambling_ad" in categories:
        dos.append(
            {
                "en": "Check whether the platform is licensed and read hidden wagering/withdrawal terms before any deposit.",
                "hi": "किसी भी भुगतान से पहले प्लेटफॉर्म का लाइसेंस और छिपी हुई निकासी शर्तें (T&C) जांचें।",
            }
        )
        donts.append(
            {
                "en": "Do NOT fall for '300% Welcome Bonus', 'Instant Cash', or 'Million Guaranteed' betting/poker ad banners.",
                "hi": "'300% वेलकम बोनस', 'इंस्टेंट कैश' या 'मिलियन गारंटीड' वाले कसीनो/पोकर विज्ञापनों के झांसे में न आएं।",
            }
        )

    if level in {"high", "very_high"}:
        dos.append(
            {
                "en": "Take a screenshot as evidence, block the sender, and report at 1930 or cybercrime.gov.in / Chakshu.",
                "hi": "सबूत के लिए स्क्रीनशॉट लें, भेजने वाले को ब्लॉक करें और 1930 या cybercrime.gov.in पर रिपोर्ट करें।",
            }
        )
        donts.append(
            {
                "en": "Do NOT panic under 'today/tonight' or 'digital arrest' threats — legitimate agencies never do this.",
                "hi": "'आज रात बंद' या 'डिजिटल अरेस्ट' की धमकी से घबराएं नहीं — असली एजेंसियां ऐसा कभी नहीं करतीं।",
            }
        )

    if not dos:
        dos.extend(
            [
                {
                    "en": "Keep using official apps and verify sender domains carefully.",
                    "hi": "आधिकारिक ऐप का उपयोग जारी रखें और भेजने वाले का डोमेन ध्यान से जांचें।",
                },
                {
                    "en": "Enable 2-factor authentication and transaction SMS alerts on all banking accounts.",
                    "hi": "सभी बैंक खातों पर 2-फैक्टर ऑथेंटिकेशन और ट्रांज़ैक्शन SMS अलर्ट चालू रखें।",
                },
            ]
        )

    if not donts:
        donts.extend(
            [
                {
                    "en": "Do NOT share OTPs, passwords, CVV, or UPI PINs — even if someone claims to be support.",
                    "hi": "OTP, पासवर्ड, CVV या UPI PIN कभी साझा न करें — भले ही सामने वाला सपोर्ट स्टाफ होने का दावा करे।",
                },
                {
                    "en": "Do NOT forward unverified offers or suspicious links to family or WhatsApp groups.",
                    "hi": "अपुष्ट ऑफर्स या संदिग्ध लिंक को परिवार या WhatsApp ग्रुप में फॉरवर्ड न करें।",
                },
            ]
        )

    return {"dos": dos, "donts": donts}


CATEGORY_SIGNAL_MAP: dict[str, set[str]] = {
    "phishing": {"url_threat", "impersonation", "remote_access"},
    "upi_otp": {"upi_deception", "credential_otp"},
    "job_scam": {"job_lure"},
    "parcel_impersonation": {"impersonation", "url_threat"},
    "social_lottery": {"lottery_lure", "impersonation"},
}


def dos_donts_for_category(category: str, safe_only: bool = False) -> dict[str, list[dict[str, str]]]:
    """Return bilingual Do/Don't lists for a scenario or learning module category."""
    if safe_only:
        return build_dos_and_donts("low", set())
    return build_dos_and_donts("very_high", CATEGORY_SIGNAL_MAP.get(category, {"impersonation"}))


