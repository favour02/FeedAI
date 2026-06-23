import json
import os
import numpy as np
from google import genai
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KB_PATH = os.path.join(BASE_DIR, "knowledge_base", "knowledge_base.json")
EMB_PATH = os.path.join(BASE_DIR, "knowledge_base", "embeddings.npy")

EMBEDDING_MODEL = "gemini-embedding-001"
THRESHOLD = 0.5
TOP_K = 2

_client = None
_embeddings = None
_entries = None


def _get_client():
    global _client
    if _client is None:
        _client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    return _client


def _load():
    global _embeddings, _entries
    if _embeddings is None:
        _embeddings = np.load(EMB_PATH)
    if _entries is None:
        with open(KB_PATH, "r", encoding="utf-8") as f:
            _entries = json.load(f)


def retrieve(student_code: str, task_statement: str) -> list[dict]:
    _load()
    query = f"Task: {task_statement}\n\nStudent code:\n{student_code}"
    result = _get_client().models.embed_content(
        model=EMBEDDING_MODEL,
        contents=query,
    )
    query_vec = np.array(result.embeddings[0].values).reshape(1, -1)
    sims = cosine_similarity(query_vec, _embeddings)[0]

    ranked = sorted(enumerate(sims), key=lambda x: x[1], reverse=True)
    results = []
    for idx, score in ranked[:TOP_K]:
        if score >= THRESHOLD:
            entry = dict(_entries[idx])
            entry["_similarity"] = float(score)
            results.append(entry)
    return results
