"""Train the bilingual (English/Hindi/Hinglish) TF-IDF + LogisticRegression scam classifier."""

from __future__ import annotations

import csv
import re
from pathlib import Path
from typing import Any

import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import FeatureUnion

BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "dataset" / "messages.csv"
ARTIFACTS_DIR = BASE_DIR / "artifacts"
MODEL_PATH = ARTIFACTS_DIR / "scam_model.pkl"
VECTORIZER_PATH = ARTIFACTS_DIR / "vectorizer.pkl"

URL_PATTERN = re.compile(r"https?://\S+|www\.\S+", re.IGNORECASE)
WHITESPACE_PATTERN = re.compile(r"\s+")


def normalize_text(text: str) -> str:
    """Normalize text while preserving Devanagari, Hinglish, and URL tokens."""
    cleaned = text.strip().lower()
    cleaned = URL_PATTERN.sub(" __url_token__ ", cleaned)
    cleaned = re.sub(r"\d{4,}", " __long_num__ ", cleaned)
    cleaned = WHITESPACE_PATTERN.sub(" ", cleaned)
    return cleaned.strip()


def load_dataset(path: Path = DATASET_PATH) -> tuple[list[str], list[int]]:
    """Load labeled scam/safe text samples from CSV."""
    texts: list[str] = []
    labels: list[int] = []
    with path.open("r", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            raw_text = (row.get("text") or "").strip()
            raw_label = (row.get("label") or "").strip().lower()
            if not raw_text or raw_label not in {"scam", "safe"}:
                continue
            texts.append(normalize_text(raw_text))
            labels.append(1 if raw_label == "scam" else 0)
    return texts, labels


def build_vectorizer() -> FeatureUnion:
    """Combine word and character n-grams to support English, Hinglish, and Hindi."""
    word_vec = TfidfVectorizer(
        ngram_range=(1, 2),
        min_df=1,
        sublinear_tf=True,
        token_pattern=r"(?u)\b[\w_]+\b",
    )
    char_vec = TfidfVectorizer(
        analyzer="char_wb",
        ngram_range=(3, 5),
        min_df=2,
        sublinear_tf=True,
    )
    return FeatureUnion([("word", word_vec), ("char", char_vec)])


def train_and_save(dataset_path: Path = DATASET_PATH) -> dict[str, Any]:
    """Train the classifier on the dataset, evaluate holdout metrics, and save artifacts."""
    texts, labels = load_dataset(dataset_path)
    if len(texts) < 10:
        raise ValueError("Dataset must contain at least 10 samples to train.")

    x_train, x_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.2, random_state=42, stratify=labels
    )

    vectorizer = build_vectorizer()
    x_train_vec = vectorizer.fit_transform(x_train)
    x_test_vec = vectorizer.transform(x_test)

    eval_model = LogisticRegression(C=2.5, max_iter=1000, class_weight="balanced", random_state=42)
    eval_model.fit(x_train_vec, y_train)
    preds = eval_model.predict(x_test_vec)
    accuracy = round(float(accuracy_score(y_test, preds)), 4)
    f1 = round(float(f1_score(y_test, preds)), 4)

    # Refit on the full dataset for maximum runtime coverage
    full_vectorizer = build_vectorizer()
    x_full = full_vectorizer.fit_transform(texts)
    final_model = LogisticRegression(C=2.5, max_iter=1000, class_weight="balanced", random_state=42)
    final_model.fit(x_full, labels)

    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(final_model, MODEL_PATH)
    joblib.dump(full_vectorizer, VECTORIZER_PATH)

    return {
        "samples": len(texts),
        "scam_samples": sum(labels),
        "safe_samples": len(labels) - sum(labels),
        "holdout_accuracy": accuracy,
        "holdout_f1": f1,
        "model_path": str(MODEL_PATH),
    }


if __name__ == "__main__":
    metrics = train_and_save()
    print("Trained Cyber Shield ML model:", metrics)
