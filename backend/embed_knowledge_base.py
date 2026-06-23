"""
Generate Google text-embedding-004 embeddings for every knowledge base entry.
Run once after editing knowledge_base.json:
    GEMINI_API_KEY=your_key python embed_knowledge_base.py
"""
import json
import os
import numpy as np
from google import genai

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
KB_PATH = os.path.join(BASE_DIR, "knowledge_base", "knowledge_base.json")
EMB_PATH = os.path.join(BASE_DIR, "knowledge_base", "embeddings.npy")

EMBEDDING_MODEL = "gemini-embedding-001"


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
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("Set GEMINI_API_KEY environment variable first.")

    client = genai.Client(api_key=api_key)

    with open(KB_PATH, "r", encoding="utf-8") as f:
        entries = json.load(f)
    print(f"Loaded {len(entries)} entries from {KB_PATH}")

    texts = [build_text(e) for e in entries]
    print(f"Embedding {len(texts)} entries with {EMBEDDING_MODEL} ...")

    embeddings = []
    for i, text in enumerate(texts):
        result = client.models.embed_content(model=EMBEDDING_MODEL, contents=text)
        embeddings.append(result.embeddings[0].values)
        if (i + 1) % 10 == 0:
            print(f"  {i + 1}/{len(texts)} done")

    embeddings_array = np.array(embeddings)
    np.save(EMB_PATH, embeddings_array)
    print(f"Saved {embeddings_array.shape} embeddings to {EMB_PATH}")


if __name__ == "__main__":
    main()
