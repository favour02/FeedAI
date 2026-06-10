"""
Generate sentence-transformer embeddings for every knowledge base entry.
Run once after editing knowledge_base.json:
    python embed_knowledge_base.py
"""
import json
import os
import numpy as np
from sentence_transformers import SentenceTransformer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
KB_PATH = os.path.join(BASE_DIR, "knowledge_base", "knowledge_base.json")
EMB_PATH = os.path.join(BASE_DIR, "knowledge_base", "embeddings.npy")

MODEL_NAME = "all-MiniLM-L6-v2"


def build_text(entry: dict) -> str:
    return " ".join([
        entry.get("topic", ""),
        entry.get("category", ""),
        entry.get("error_category", ""),
        entry.get("explanation", ""),
        entry.get("likely_cause", ""),
        entry.get("debugging_hint", ""),
        entry.get("conceptual_reminder", ""),
    ])


def main():
    with open(KB_PATH, "r", encoding="utf-8") as f:
        entries = json.load(f)
    print(f"Loaded {len(entries)} entries from {KB_PATH}")

    print(f"Loading model {MODEL_NAME} ...")
    model = SentenceTransformer(MODEL_NAME)

    texts = [build_text(e) for e in entries]
    print("Encoding ...")
    embeddings = model.encode(texts, convert_to_numpy=True, show_progress_bar=True)

    np.save(EMB_PATH, embeddings)
    print(f"Saved {embeddings.shape} embeddings to {EMB_PATH}")


if __name__ == "__main__":
    main()
