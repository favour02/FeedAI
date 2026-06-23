import json
import os
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KB_PATH = os.path.join(BASE_DIR, "knowledge_base", "knowledge_base.json")

THRESHOLD = 0.1
TOP_K = 2

_vectorizer = None
_matrix = None
_entries = None


def _build_text(entry: dict) -> str:
    return " ".join(filter(None, [
        entry.get("topic", ""),
        entry.get("category", ""),
        entry.get("error_category", ""),
        entry.get("explanation", ""),
        entry.get("likely_cause", ""),
        entry.get("debugging_hint", ""),
        entry.get("conceptual_reminder", ""),
    ]))


def _load():
    global _vectorizer, _matrix, _entries
    if _entries is None:
        with open(KB_PATH, "r", encoding="utf-8") as f:
            _entries = json.load(f)
        texts = [_build_text(e) for e in _entries]
        _vectorizer = TfidfVectorizer(stop_words="english")
        _matrix = _vectorizer.fit_transform(texts)


def retrieve(student_code: str, task_statement: str) -> list[dict]:
    _load()
    query = f"Task: {task_statement}\n\nStudent code:\n{student_code}"
    query_vec = _vectorizer.transform([query])
    sims = cosine_similarity(query_vec, _matrix)[0]

    ranked = sorted(enumerate(sims), key=lambda x: x[1], reverse=True)
    results = []
    for idx, score in ranked[:TOP_K]:
        if score >= THRESHOLD:
            entry = dict(_entries[idx])
            entry["_similarity"] = float(score)
            results.append(entry)
    return results
