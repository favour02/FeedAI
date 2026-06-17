import json
import os
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KB_PATH = os.path.join(BASE_DIR, "knowledge_base", "knowledge_base.json")
EMB_PATH = os.path.join(BASE_DIR, "knowledge_base", "embeddings.npy")

MODEL_NAME = "all-MiniLM-L6-v2"
THRESHOLD = 0.5
TOP_K = 2

_model = None
_embeddings = None
_entries = None


def _load():
    global _model, _embeddings, _entries
    if _model is None:
        _model = SentenceTransformer(MODEL_NAME)
    if _embeddings is None:
        _embeddings = np.load(EMB_PATH)
    if _entries is None:
        with open(KB_PATH, "r", encoding="utf-8") as f:
            _entries = json.load(f)


def retrieve(student_code: str, task_statement: str) -> list[dict]:
    """Embed the combined query and return top K knowledge base entries above threshold."""
    _load()
    query = f"Task: {task_statement}\n\nStudent code:\n{student_code}"
    query_vec = _model.encode([query], convert_to_numpy=True)
    sims = cosine_similarity(query_vec, _embeddings)[0]

    ranked = sorted(enumerate(sims), key=lambda x: x[1], reverse=True)
    results = []
    for idx, score in ranked[:TOP_K]:
        if score >= THRESHOLD:
            entry = dict(_entries[idx])
            entry["_similarity"] = float(score)
            results.append(entry)
    return results
