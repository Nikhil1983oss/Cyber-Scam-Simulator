"""Static string-only URL analyzer (never fetches external targets)."""

from __future__ import annotations

import ipaddress
import re
from typing import Any
from urllib.parse import urlparse

from app.services.risk_engine import build_dos_and_donts, build_recommendations, classify_risk

SUSPICIOUS_TLDS = {
    "xyz", "top", "click", "tk", "ml", "ga", "cf", "gq", "loan", "win", "work", "vip", "buzz", "support",
}
URL_SHORTENERS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly", "cutt.ly", "rb.gy", "shorturl.at",
}
TRUSTED_INDIAN_DOMAINS = {
    "sbi.co.in", "onlinesbi.sbi", "hdfcbank.com", "icicibank.com", "axisbank.com", "npci.org.in",
    "uidai.gov.in", "myaadhaar.uidai.gov.in", "cybercrime.gov.in", "irctc.co.in", "incometax.gov.in",
    "amazon.in", "flipkart.com", "paytm.com", "phonepe.com", "google.com", "gov.in",
}
BRAND_TOKENS = (
    "sbi", "hdfc", "icici", "axis", "kotak", "paytm", "phonepe", "gpay", "googlepay",
    "npci", "uidai", "aadhaar", "pan", "irctc", "indiapost", "fedex", "amazon", "flipkart",
    "netflix", "instagram", "whatsapp", "incometax", "fastag",
)
PHISHING_PATH_WORDS = (
    "kyc", "verify", "update", "login", "signin", "suspend", "block", "claim", "reward",
    "refund", "prize", "appeal", "wallet", "mpin", "otp", "pan-link",
)


def _is_official_domain(host: str) -> bool:
    return any(host == dom or host.endswith("." + dom) for dom in TRUSTED_INDIAN_DOMAINS)


def _has_ip_host(host: str) -> bool:
    try:
        ipaddress.ip_address(host.strip("[]"))
        return True
    except ValueError:
        return False


def analyze_url_string(raw_url: str) -> dict[str, Any]:
    """Analyze a URL purely as a string without making any network requests."""
    cleaned = raw_url.strip()
    candidate = cleaned if re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*://", cleaned) else f"http://{cleaned}"
    parsed = urlparse(candidate)

    host = (parsed.hostname or "").lower()
    scheme = (parsed.scheme or "").lower()
    path_and_query = f"{parsed.path or ''}?{parsed.query or ''}".lower()

    score = 0
    indicators: list[dict[str, str]] = []
    categories: set[str] = {"url_threat"}

    def add_indicator(points: int, code: str, en: str, hi: str, severity: str = "medium") -> None:
        nonlocal score
        score += points
        indicators.append({"code": code, "en": en, "hi": hi, "severity": severity})

    if not host or "." not in host:
        add_indicator(
            35,
            "malformed_url",
            "Malformed or incomplete domain name detected.",
            "अधूरा या अमान्य डोमेन नाम पाया गया।",
            "high",
        )

    official = _is_official_domain(host) if host else False

    if cleaned.lower().startswith("http://") and not official:
        add_indicator(
            18,
            "insecure_http",
            "Uses unencrypted HTTP instead of HTTPS.",
            "यह HTTPS के बजाय असुरक्षित HTTP का उपयोग करता है।",
            "medium",
        )

    if "@" in (parsed.netloc or ""):
        add_indicator(
            32,
            "at_symbol_trick",
            "Contains '@' in URL authority, a classic technique to mask the real destination host.",
            "URL में '@' का उपयोग है, जो असली वेबसाइट को छिपाने की तकनीक हो सकती है।",
            "high",
        )

    if host and _has_ip_host(host):
        add_indicator(
            35,
            "ip_host",
            "Uses a raw IP address instead of a legitimate domain name.",
            "वैध डोमेन नाम के बजाय सीधे IP एड्रेस का उपयोग किया गया है।",
            "high",
        )

    if "xn--" in host:
        add_indicator(
            28,
            "punycode",
            "Uses Punycode ('xn--'), which can disguise lookalike characters (homograph attack).",
            "Punycode ('xn--') पाया गया, जिसका उपयोग नकली दिखने वाले डोमेन बनाने में होता है।",
            "high",
        )

    if host in URL_SHORTENERS:
        add_indicator(
            25,
            "url_shortener",
            "Shortened URL hides the true destination domain.",
            "शॉर्ट लिंक असली वेबसाइट का पता छिपाता है।",
            "medium",
        )

    tld = host.rsplit(".", 1)[-1] if "." in host else ""
    if tld in SUSPICIOUS_TLDS:
        add_indicator(
            24,
            "suspicious_tld",
            f"High-abuse top-level domain (.{tld}) frequently seen in phishing campaigns.",
            f"संदिग्ध डोमेन एक्सटेंशन (.{tld}) मिला, जिसका उपयोग अक्सर फिशिंग में होता है।",
            "high",
        )

    subdomain_count = len([part for part in host.split(".") if part]) - 2
    if subdomain_count >= 2:
        add_indicator(
            16,
            "excessive_subdomains",
            "Excessive subdomains used to mimic trusted brands.",
            "असली ब्रांड जैसा दिखने के लिए अत्यधिक सब-डोमेन का उपयोग किया गया है।",
            "medium",
        )

    if "-" in host and not official:
        matched_brands = [b for b in BRAND_TOKENS if b in host]
        if matched_brands:
            categories.add("impersonation")
            add_indicator(
                32,
                "brand_impersonation",
                f"Hyphenated non-official domain impersonating known brand ({', '.join(matched_brands)}).",
                f"अनाधिकारिक डोमेन में प्रसिद्ध ब्रांड ({', '.join(matched_brands)}) का नाम नकल के लिए जुड़ा है।",
                "high",
            )
    elif host and not official:
        matched_brands = [b for b in BRAND_TOKENS if b in host]
        if matched_brands:
            categories.add("impersonation")
            add_indicator(
                28,
                "lookalike_brand",
                f"Domain contains trusted brand keyword ({', '.join(matched_brands)}) outside its official domain.",
                f"डोमेन में आधिकारिक वेबसाइट के बाहर ब्रांड शब्द ({', '.join(matched_brands)}) शामिल है।",
                "high",
            )

    matched_paths = [kw for kw in PHISHING_PATH_WORDS if kw in path_and_query or kw in host]
    if matched_paths and not official:
        add_indicator(
            min(26, 10 + len(matched_paths) * 5),
            "phishing_keywords",
            f"Sensitive action keywords in URL ({', '.join(matched_paths[:4])}).",
            f"URL में संवेदनशील शब्द ({', '.join(matched_paths[:4])}) पाए गए।",
            "high",
        )

    if len(cleaned) > 90:
        add_indicator(
            10,
            "long_url",
            "Unusually long URL often used to obscure tracking or redirect parameters.",
            "असामान्य रूप से लंबा URL, जो असली लक्ष्य को छिपाने के लिए हो सकता है।",
            "low",
        )

    if official and score == 0:
        indicators.append(
            {
                "code": "official_domain",
                "en": f"Matches known official domain pattern ({host}).",
                "hi": f"यह ज्ञात आधिकारिक डोमेन ({host}) से मेल खाता है।",
                "severity": "safe",
            }
        )

    final_score = max(0, min(100, score))
    band = classify_risk(final_score)
    guidance = build_dos_and_donts(band.level, categories)

    return {
        "scan_type": "url",
        "analyzed_host": host or "invalid",
        "scheme": scheme or "unknown",
        "tld": tld or "none",
        "is_official_domain": official,
        "static_only_notice": "Analyzed locally as text only — Cyber Shield never fetches or visits scanned URLs.",
        "risk_score": final_score,
        "risk_level": band.level,
        "risk_label_en": band.label_en,
        "risk_label_hi": band.label_hi,
        "summary_en": band.summary_en,
        "summary_hi": band.summary_hi,
        "indicators": indicators,
        "recommendations": build_recommendations(band.level, categories),
        "dos": guidance["dos"],
        "donts": guidance["donts"],
    }
