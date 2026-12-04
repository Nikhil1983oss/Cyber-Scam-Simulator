"""Runtime inference wrapper for the Cyber Shield ML scam classifier."""

from __future__ import annotations

from functools import lru_cache
from typing import Any

import joblib

from app.ml.train_model import MODEL_PATH, VECTORIZER_PATH, normalize_text, train_and_save


@lru_cache(maxsize=1)
def _load_artifacts() -> tuple[Any, Any]:
    if not MODEL_PATH.exists() or not VECTORIZER_PATH.exists():
        train_and_save()
    model = joblib.load(MODEL_PATH)
    vectorizer = joblib.load(VECTORIZER_PATH)
    return model, vectorizer


def predict_message_ml(text: str) -> dict[str, Any]:
    """Return scam probability (0-1), predicted label, and top weighted signals."""
    model, vectorizer = _load_artifacts()
    normalized = normalize_text(text)
    features = vectorizer.transform([normalized])
    proba = float(model.predict_proba(features)[0][1])

    # Extract top positive contributing word features for explainability
    word_vec = vectorizer.transformer_list[0][1]
    word_names = word_vec.get_feature_names_out()
    word_dim = len(word_names)
    coefs = model.coef_[0]

    row = features.tocoo()
    contributions: list[tuple[float, str]] = []
    for col_idx, val in zip(row.col, row.data):
        if col_idx < word_dim:
            score = float(val * coefs[col_idx])
            if score > 0.05:
                token = str(word_names[col_idx])
                if not token.startswith("__"):
                    contributions.append((score, token))

    contributions.sort(reverse=True)
    top_terms = [term for _, term in contributions[:5]]

    return {
        "scam_probability": round(proba, 4),
        "ml_score": round(proba * 100),
        "predicted_label": "scam" if proba >= 0.5 else "safe",
        "top_terms": top_terms,
    }
