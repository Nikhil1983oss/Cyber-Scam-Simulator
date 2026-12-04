"""Runtime inference wrapper for the Cyber Shield ML scam classifier."""

from __future__ import annotations

from functools import lru_cache
import json
from typing import Any

import joblib
import sklearn

from app.ml.train_model import METRICS_PATH, MODEL_PATH, VECTORIZER_PATH, normalize_text, train_and_save


@lru_cache(maxsize=1)
def _load_artifacts() -> tuple[Any, Any, float]:
    needs_train = not MODEL_PATH.exists() or not VECTORIZER_PATH.exists()
    threshold = 0.48
    if METRICS_PATH.exists():
        try:
            meta = json.loads(METRICS_PATH.read_text(encoding="utf-8"))
            threshold = float(meta.get("decision_threshold", 0.48))
            trained_ver = meta.get("sklearn_version")
            if trained_ver and trained_ver != sklearn.__version__:
                needs_train = True
        except Exception:
            needs_train = True

    if needs_train:
        meta = train_and_save()
        threshold = float(meta.get("decision_threshold", threshold))

    try:
        model = joblib.load(MODEL_PATH)
        vectorizer = joblib.load(VECTORIZER_PATH)
    except Exception:
        meta = train_and_save()
        threshold = float(meta.get("decision_threshold", threshold))
        model = joblib.load(MODEL_PATH)
        vectorizer = joblib.load(VECTORIZER_PATH)
    return model, vectorizer, threshold


def reload_artifacts() -> None:
    """Clear cached model artifacts so updated weights load immediately."""
    _load_artifacts.cache_clear()


def _extract_linear_coefs(model: Any) -> Any:
    """Extract linear word feature weights from either VotingClassifier or LogisticRegression."""
    if hasattr(model, "named_estimators_") and "logreg" in model.named_estimators_:
        return model.named_estimators_["logreg"].coef_[0]
    if hasattr(model, "coef_"):
        return model.coef_[0]
    return None


def predict_message_ml(text: str) -> dict[str, Any]:
    """Return scam probability (0-1), predicted label, and top weighted signals."""
    model, vectorizer, threshold = _load_artifacts()
    normalized = normalize_text(text)
    features = vectorizer.transform([normalized])
    proba = float(model.predict_proba(features)[0][1])

    top_terms: list[str] = []
    coefs = _extract_linear_coefs(model)
    if coefs is not None:
        word_vec = vectorizer.transformer_list[0][1]
        word_names = word_vec.get_feature_names_out()
        word_dim = len(word_names)

        row = features.tocoo()
        contributions: list[tuple[float, str]] = []
        for col_idx, val in zip(row.col, row.data):
            if col_idx < word_dim:
                score = float(val * coefs[col_idx])
                if score > 0.04:
                    token = str(word_names[col_idx])
                    if not token.startswith("__"):
                        contributions.append((score, token))

        contributions.sort(reverse=True)
        top_terms = [term for _, term in contributions[:5]]

    return {
        "scam_probability": round(proba, 4),
        "ml_score": round(proba * 100),
        "predicted_label": "scam" if proba >= threshold else "safe",
        "top_terms": top_terms,
    }
