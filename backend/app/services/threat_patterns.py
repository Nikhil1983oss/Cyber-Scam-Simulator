"""Shared static threat-intelligence patterns for URL inspection and ML normalization."""

from __future__ import annotations

from difflib import SequenceMatcher
import re

SUSPICIOUS_TLDS = {
    "xyz", "top", "click", "tk", "ml", "ga", "cf", "gq", "loan", "win",
    "work", "vip", "buzz", "support", "icu", "cfd", "online", "site", "shop",
}

URL_SHORTENERS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly",
    "cutt.ly", "rb.gy", "shorturl.at", "rebrand.ly", "tiny.cc", "v.gd", "short.link",
}

TRUSTED_DOMAINS = {
    "sbi.co.in", "onlinesbi.sbi", "hdfcbank.com", "icicibank.com", "axisbank.com",
    "kotak.com", "npci.org.in", "uidai.gov.in", "myaadhaar.uidai.gov.in",
    "cybercrime.gov.in", "sancharsaathi.gov.in", "irctc.co.in", "incometax.gov.in",
    "indiapost.gov.in", "passportindia.gov.in", "digilocker.gov.in", "amazon.in",
    "flipkart.com", "paytm.com", "phonepe.com", "google.com", "apple.com",
    "microsoft.com", "github.com", "tcs.com", "gov.in", "edu.in", "nic.in",
}

CANONICAL_BRAND_SLD = {
    "sbi": "sbi",
    "onlinesbi": "onlinesbi",
    "hdfc": "hdfcbank",
    "hdfcbank": "hdfcbank",
    "icici": "icicibank",
    "icicibank": "icicibank",
    "axisbank": "axisbank",
    "kotak": "kotak",
    "paytm": "paytm",
    "phonepe": "phonepe",
    "amazon": "amazon",
    "flipkart": "flipkart",
    "irctc": "irctc",
    "uidai": "uidai",
    "aadhaar": "uidai",
    "indiapost": "indiapost",
    "google": "google",
    "whatsapp": "whatsapp",
    "netflix": "netflix",
    "paypal": "paypal",
    "fedex": "fedex",
}

BRAND_TOKENS = (
    "sbi", "hdfc", "icici", "axis", "kotak", "paytm", "phonepe", "gpay", "googlepay",
    "npci", "uidai", "aadhaar", "pan", "irctc", "indiapost", "fedex", "amazon", "flipkart",
    "netflix", "instagram", "whatsapp", "incometax", "fastag", "paypal", "epfo",
)

PHISHING_PATH_WORDS = (
    "kyc", "verify", "update", "login", "signin", "suspend", "block", "claim", "reward",
    "refund", "prize", "appeal", "wallet", "mpin", "upi", "pin", "otp", "cvv",
    "aadhaar", "pan-link", "netbanking", "password", "payment", "card",
)

DANGEROUS_FILE_RE = re.compile(
    r"(?:/[^/?#\s]+\.(?:apk|exe|zip|msi|bat|scr|dmg|iso|jar|cmd|vbs)(?:$|[?#])|\b(?:download|attachment)=[^&\s]*\.(?:apk|exe|zip|msi|bat|scr)\b)",
    re.IGNORECASE,
)

TEXT_DANGEROUS_FILE_RE = re.compile(
    r"\b[\w.-]+\.(?:apk|exe|zip|msi|bat|scr)\b|\b(?:apk|exe|zip)\s+(?:file|download|installer|setup)\b",
    re.IGNORECASE,
)

# Curated local threat-intel database (PhishTank / CERT-In style static patterns; zero network calls)
LOCAL_THREAT_BLACKLIST = {
    "sbi-kyc-update.xyz",
    "sbi-kyc-update.com",
    "amaz0n.in",
    "hdfc-rewards-redeem.top",
    "indiapost-track.xyz",
    "wa-security-check.xyz",
    "paytm-limit-boost.xyz",
    "pan-link-verify.top",
    "incometax-refund-claim.xyz",
    "fastag-kyc-online.click",
    "ig-appeal-support.xyz",
    "customs-parcel-pay.xyz",
    "epfo-uan-update.xyz",
    "free-gift-claim.top",
    "tcs-hiring-portal.xyz",
    "icici-card-unlock.top",
    "pnb-kyc-help.click",
    "yono-sbi-protect.icu",
    "sbi-online-help.click",
    "pan-aadhaar-fast.xyz",
    "passport-seva-help.top",
    "bhim-upi-reward.xyz",
    "bluedart-rebook.xyz",
    "tata-gift-bonus.click",
    "pm-laptop-apply.top",
    "netflix-billing-fix.top",
    "axis-points-cash.xyz",
    "prize-win.top",
    "kotak-kyc-help.xyz",
}

LEET_TRANS = str.maketrans({"0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a"})
EPHEMERAL_CAMPAIGN_RE = re.compile(
    r"(?:-(?:kyc|verify|update|login|claim|refund|help|bonus|2025|2026)\b|\d{4,})",
    re.IGNORECASE,
)


def is_official_domain(host: str) -> bool:
    clean = host.lower().strip(".")
    return any(clean == dom or clean.endswith("." + dom) for dom in TRUSTED_DOMAINS)


def normalize_leetspeak(text: str) -> str:
    norm = text.lower().translate(LEET_TRANS)
    norm = norm.replace("rn", "m").replace("vv", "w")
    return norm


def find_typosquatted_brands(host: str) -> list[str]:
    """Detect leetspeak (amaz0n.in) and near-spelling brand lookalikes on non-official domains."""
    clean = host.lower().strip(".")
    if not clean or is_official_domain(clean):
        return []

    parts = [p for p in clean.split(".") if p]
    if len(parts) < 2:
        return []

    # Primary domain label (handles .co.in / .gov.in vs .com / .in)
    sld = parts[-3] if len(parts) >= 3 and parts[-2] in {"co", "gov", "edu", "nic", "org"} and parts[-1] == "in" else parts[-2]
    norm_host = normalize_leetspeak(clean)
    norm_sld = normalize_leetspeak(sld)

    hits: list[str] = []
    # Check leetspeak conversion difference (e.g. amaz0n -> amazon, sb1 -> sbi)
    if norm_sld != sld:
        for token in BRAND_TOKENS:
            if token in norm_sld or token in norm_host:
                hits.append(token)

    # Check edit-distance similarity against canonical brand SLDs (e.g. hdfcbankk, amazoon, paypa1)
    for canonical in set(CANONICAL_BRAND_SLD.values()):
        if len(canonical) >= 4 and len(norm_sld) >= 4:
            ratio = SequenceMatcher(None, norm_sld, canonical).ratio()
            if ratio >= 0.80 and norm_sld != canonical:
                hits.append(canonical)
            elif clean != f"{canonical}.com" and clean != f"{canonical}.in" and norm_sld == canonical:
                # e.g., amaz0n.in normalized to amazon.in when raw was amaz0n.in
                if norm_sld != sld:
                    hits.append(canonical)

    return list(dict.fromkeys(hits))


def find_dangerous_download(path_and_query: str) -> str | None:
    match = DANGEROUS_FILE_RE.search(path_and_query)
    return match.group(0) if match else None


def match_local_blacklist(host: str) -> bool:
    clean = host.lower().strip(".")
    return clean in LOCAL_THREAT_BLACKLIST or any(clean.endswith("." + blk) for blk in LOCAL_THREAT_BLACKLIST)


def has_ephemeral_domain_pattern(host: str) -> bool:
    clean = host.lower().strip(".")
    if not clean or is_official_domain(clean):
        return False
    tld = clean.rsplit(".", 1)[-1] if "." in clean else ""
    return tld in SUSPICIOUS_TLDS or bool(EPHEMERAL_CAMPAIGN_RE.search(clean))
