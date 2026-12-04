"""Train the bilingual (English/Hindi/Hinglish) TF-IDF + calibrated VotingEnsemble scam classifier."""

from __future__ import annotations

import csv
import json
from pathlib import Path
import re
from typing import Any
import unicodedata
from urllib.parse import urlparse

import joblib
import sklearn
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import VotingClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import StratifiedKFold, train_test_split
from sklearn.naive_bayes import ComplementNB
from sklearn.pipeline import FeatureUnion
from sklearn.svm import LinearSVC

from app.services.threat_patterns import (
    SUSPICIOUS_TLDS,
    TEXT_DANGEROUS_FILE_RE,
    URL_SHORTENERS,
    find_dangerous_download,
    find_typosquatted_brands,
    has_ephemeral_domain_pattern,
    is_official_domain,
    match_local_blacklist,
)

BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "dataset" / "messages.csv"
ARTIFACTS_DIR = BASE_DIR / "artifacts"
MODEL_PATH = ARTIFACTS_DIR / "scam_model.pkl"
VECTORIZER_PATH = ARTIFACTS_DIR / "vectorizer.pkl"
METRICS_PATH = ARTIFACTS_DIR / "metrics.json"

URL_PATTERN = re.compile(r"(?:https?://|www\.)\S+", re.IGNORECASE)
RAW_IP_RE = re.compile(r"(?:\d{1,3}\.){3}\d{1,3}")
PHONE_RE = re.compile(r"(?:\+?\d{1,3}[-\s]?)?[6-9]\d{4}[-\s]?\d{5}\b")
UPI_ID_RE = re.compile(r"\b[a-z0-9._-]+@(?:ybl|okaxis|okicici|oksbi|paytm|upi|ibl|axl)\b", re.IGNORECASE)
MONEY_RE = re.compile(r"(?:rs\.?|inr|₹|\$)\s?[\d,]+(?:\.\d+)?", re.IGNORECASE)
PERCENT_RE = re.compile(r"\b\d{1,3}%", re.IGNORECASE)
WHITESPACE_PATTERN = re.compile(r"\s+")


def _replace_url(match: re.Match[str]) -> str:
    """Convert embedded URLs into structural risk markers plus preserved host/path words."""
    raw_url = match.group(0)
    lower = raw_url.lower()
    candidate = lower if re.match(r"^[a-z][a-z0-9+.-]*://", lower) else f"http://{lower}"
    parsed = urlparse(candidate)
    host = (parsed.hostname or "").lower()
    path_and_query = f"{parsed.path or ''}?{parsed.query or ''}".lower()
    tld = host.rsplit(".", 1)[-1] if "." in host else ""

    tokens = ["__url_token__"]
    if lower.startswith("http://") and not is_official_domain(host):
        tokens.append("__http_insecure__")
    elif lower.startswith("https://"):
        tokens.append("__https_scheme__")
    if host in URL_SHORTENERS:
        tokens.append("__url_shortener__")
    if tld in SUSPICIOUS_TLDS:
        tokens.append("__suspicious_tld__")
    if RAW_IP_RE.search(host):
        tokens.append("__raw_ip_url__")
    if is_official_domain(host):
        tokens.append("__official_gov_edu__")
    if find_typosquatted_brands(host):
        tokens.append("__typosquat_brand__")
    if find_dangerous_download(path_and_query):
        tokens.append("__dangerous_file__")
    if match_local_blacklist(host):
        tokens.append("__blacklisted_domain__")
    if has_ephemeral_domain_pattern(host):
        tokens.append("__ephemeral_domain__")

    slug_words = re.sub(r"https?://|www\.", " ", lower)
    slug_words = re.sub(r"[^a-z0-9\u0900-\u097f]+", " ", slug_words).strip()
    return f" {' '.join(tokens)} {slug_words} "


def normalize_text(text: str) -> str:
    """Normalize text while preserving Devanagari, Hinglish, and smart URL/entity tokens."""
    cleaned = unicodedata.normalize("NFKC", text).strip().lower()
    cleaned = URL_PATTERN.sub(_replace_url, cleaned)
    cleaned = TEXT_DANGEROUS_FILE_RE.sub(" __dangerous_file__ ", cleaned)
    cleaned = UPI_ID_RE.sub(" __upi_id_token__ ", cleaned)
    cleaned = PHONE_RE.sub(" __phone_token__ ", cleaned)
    cleaned = MONEY_RE.sub(" __money_token__ ", cleaned)
    cleaned = PERCENT_RE.sub(" __percent_token__ ", cleaned)
    cleaned = re.sub(r"\d{4,}", " __long_num__ ", cleaned)
    cleaned = WHITESPACE_PATTERN.sub(" ", cleaned)
    return cleaned.strip()


def load_dataset(path: Path = DATASET_PATH) -> tuple[list[str], list[int]]:
    """Load deduplicated labeled scam/safe text samples from CSV."""
    texts: list[str] = []
    labels: list[int] = []
    seen: set[str] = set()
    with path.open("r", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            raw_text = (row.get("text") or "").strip()
            raw_label = (row.get("label") or "").strip().lower()
            if not raw_text or raw_label not in {"scam", "safe"}:
                continue
            norm = normalize_text(raw_text)
            if norm in seen:
                continue
            seen.add(norm)
            texts.append(norm)
            labels.append(1 if raw_label == "scam" else 0)
    return texts, labels


def build_vectorizer() -> FeatureUnion:
    """Combine word and character n-grams to support English, Hinglish, and Hindi."""
    word_vec = TfidfVectorizer(
        ngram_range=(1, 2),
        min_df=2,
        max_df=0.95,
        sublinear_tf=True,
        token_pattern=r"(?u)\b[\w_]+\b",
    )
    char_vec = TfidfVectorizer(
        analyzer="char_wb",
        ngram_range=(3, 5),
        min_df=2,
        max_df=0.95,
        sublinear_tf=True,
    )
    return FeatureUnion([("word", word_vec), ("char", char_vec)])


def build_classifier() -> VotingClassifier:
    """Build a soft-voting ensemble of LogisticRegression, calibrated LinearSVC, and ComplementNB."""
    logreg = LogisticRegression(
        C=3.0,
        max_iter=2000,
        class_weight="balanced",
        random_state=42,
    )
    svm = CalibratedClassifierCV(
        LinearSVC(C=1.0, class_weight="balanced", random_state=42),
        cv=3,
        method="sigmoid",
    )
    cnb = CalibratedClassifierCV(
        ComplementNB(alpha=0.5),
        cv=3,
        method="sigmoid",
    )
    return VotingClassifier(
        estimators=[("logreg", logreg), ("svm", svm), ("cnb", cnb)],
        voting="soft",
        weights=[2, 2, 1],
    )


def _compute_metrics(y_true: list[int], y_pred: Any, y_prob: Any) -> dict[str, float]:
    tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()
    fpr = float(fp / max(1, fp + tn))
    return {
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "precision": round(float(precision_score(y_true, y_pred, zero_division=0)), 4),
        "recall": round(float(recall_score(y_true, y_pred, zero_division=0)), 4),
        "f1": round(float(f1_score(y_true, y_pred, zero_division=0)), 4),
        "roc_auc": round(float(roc_auc_score(y_true, y_prob)), 4),
        "false_positive_rate": round(fpr, 4),
    }


def train_and_save(dataset_path: Path = DATASET_PATH) -> dict[str, Any]:
    """Evaluate via 5-fold CV and 80/20 holdout, refit on full data, and save artifacts."""
    texts, labels = load_dataset(dataset_path)
    if len(texts) < 20:
        raise ValueError("Dataset must contain at least 20 samples to train.")

    # 1. 5-fold Stratified Cross-Validation & leak-free threshold selection
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    oof_probs = [0.0] * len(texts)

    for train_idx, val_idx in skf.split(texts, labels):
        tr_x = [texts[i] for i in train_idx]
        tr_y = [labels[i] for i in train_idx]
        va_x = [texts[i] for i in val_idx]

        vec = build_vectorizer()
        tr_vec = vec.fit_transform(tr_x)
        va_vec = vec.transform(va_x)

        clf = build_classifier()
        clf.fit(tr_vec, tr_y)
        probs = clf.predict_proba(va_vec)[:, 1]
        for idx, prob in zip(val_idx, probs):
            oof_probs[idx] = float(prob)

    best_thr = 0.50
    best_score = (-1.0, -1.0)
    for thr in (0.48, 0.50, 0.52, 0.55, 0.57, 0.60):
        cand_preds = [1 if p >= thr else 0 for p in oof_probs]
        cand_f1 = float(f1_score(labels, cand_preds, zero_division=0))
        cand_prec = float(precision_score(labels, cand_preds, zero_division=0))
        if (round(cand_f1, 4), round(cand_prec, 4)) > best_score:
            best_score = (round(cand_f1, 4), round(cand_prec, 4))
            best_thr = thr

    oof_preds = [1 if p >= best_thr else 0 for p in oof_probs]
    cv_m = _compute_metrics(labels, oof_preds, oof_probs)

    # 2. 80/20 Stratified Holdout Evaluation
    x_train, x_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.2, random_state=42, stratify=labels
    )
    holdout_vec = build_vectorizer()
    x_train_vec = holdout_vec.fit_transform(x_train)
    x_test_vec = holdout_vec.transform(x_test)

    holdout_clf = build_classifier()
    holdout_clf.fit(x_train_vec, y_train)
    holdout_probs = holdout_clf.predict_proba(x_test_vec)[:, 1]
    holdout_preds = [1 if p >= best_thr else 0 for p in holdout_probs]
    holdout_m = _compute_metrics(y_test, holdout_preds, holdout_probs)

    # 3. Refit on full dataset for production inference
    full_vectorizer = build_vectorizer()
    x_full = full_vectorizer.fit_transform(texts)
    final_model = build_classifier()
    final_model.fit(x_full, labels)

    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(final_model, MODEL_PATH)
    joblib.dump(full_vectorizer, VECTORIZER_PATH)

    summary: dict[str, Any] = {
        "model_type": "VotingEnsemble(LogReg + CalibratedLinearSVC + ComplementNB)",
        "sklearn_version": sklearn.__version__,
        "samples": len(texts),
        "scam_samples": sum(labels),
        "safe_samples": len(labels) - sum(labels),
        "decision_threshold": best_thr,
        "cv_5fold_accuracy": cv_m["accuracy"],
        "cv_5fold_precision": cv_m["precision"],
        "cv_5fold_recall": cv_m["recall"],
        "cv_5fold_f1": cv_m["f1"],
        "cv_5fold_roc_auc": cv_m["roc_auc"],
        "cv_5fold_fpr": cv_m["false_positive_rate"],
        "holdout_accuracy": holdout_m["accuracy"],
        "holdout_precision": holdout_m["precision"],
        "holdout_recall": holdout_m["recall"],
        "holdout_f1": holdout_m["f1"],
        "holdout_roc_auc": holdout_m["roc_auc"],
        "holdout_fpr": holdout_m["false_positive_rate"],
        "model_path": str(MODEL_PATH),
    }
    METRICS_PATH.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


if __name__ == "__main__":
    metrics = train_and_save()
    print("Trained Cyber Shield ML model:", json.dumps(metrics, indent=2))
