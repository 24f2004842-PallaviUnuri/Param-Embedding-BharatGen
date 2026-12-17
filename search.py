"""Param2 embeddings and cosine search for the scheme dataset."""
import json
import hashlib
import os
from pathlib import Path
import time

import numpy as np
import requests
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / "data" / "schemes_v1.json"
INDEX_FILE = ROOT / "data" / "scheme_embeddings.json"
API_URL = "https://api-3cf4b59f.bharatgen.com/v1/embeddings"
MODEL = "param2-embedding"
_index = None
_schemes = None


def load_schemes():
    global _schemes
    if _schemes is None:
        _schemes = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    return _schemes


def embed(text):
    key = os.getenv("PARAM_API_KEY")
    if not key:
        raise RuntimeError("PARAM_API_KEY is not set. Add your BharatGen API key to the environment.")
    try:
        response = requests.post(
            API_URL,
            headers={"Authorization": f"Bearer {key}"},
            json={"model": MODEL, "input": text},
            timeout=60,
        )
    except requests.RequestException as exc:
        raise RuntimeError(f"Could not reach the BharatGen embedding API: {exc}") from exc
    if not response.ok:
        raise RuntimeError(f"Embedding API returned HTTP {response.status_code}: {response.text[:250]}")
    try:
        return np.asarray(response.json()["data"][0]["embedding"], dtype=np.float32)
    except (KeyError, IndexError, TypeError, ValueError) as exc:
        raise RuntimeError("Embedding API response did not contain an embedding vector.") from exc


def searchable_text(scheme):
    return " ".join(str(scheme.get(field, "")) for field in ("name", "category", "benefits", "eligibility", "search_text"))


def build_index(force=False):
    """Embed each scheme once and cache vectors on disk."""
    global _index
    schemes = load_schemes()
    if not force and INDEX_FILE.exists():
        saved = json.loads(INDEX_FILE.read_text(encoding="utf-8"))
        dataset_hash = hashlib.sha256(DATA_FILE.read_bytes()).hexdigest()
        if (saved.get("model") == MODEL and saved.get("ids") == [s["id"] for s in schemes]
                and saved.get("dataset_hash") == dataset_hash):
            _index = np.asarray(saved["vectors"], dtype=np.float32)
            return _index
    vectors = [embed(searchable_text(s)) for s in schemes]
    if len({len(v) for v in vectors}) != 1:
        raise RuntimeError("Embedding API returned inconsistent vector dimensions.")
    _index = np.stack(vectors)
    dataset_hash = hashlib.sha256(DATA_FILE.read_bytes()).hexdigest()
    INDEX_FILE.write_text(json.dumps({
        "model": MODEL,
        "dataset_hash": dataset_hash,
        "ids": [s["id"] for s in schemes],
        "vectors": _index.tolist(),
    }), encoding="utf-8")
    return _index


def search(query, language="English", k=3):
    query = query.strip()
    if not query:
        raise ValueError("Query cannot be empty.")
    started = time.perf_counter()
    matrix = _index if _index is not None else build_index()
    vector = embed(query)
    if vector.shape[0] != matrix.shape[1]:
        raise RuntimeError("Query and scheme embeddings have different dimensions; rebuild the index.")
    matrix_norms = np.linalg.norm(matrix, axis=1)
    scores = (matrix @ vector) / np.maximum(matrix_norms * np.linalg.norm(vector), 1e-12)
    order = np.argsort(-scores)[:max(1, min(int(k), len(scores)))]
    schemes = load_schemes()
    results = []
    for i in order:
        scheme = schemes[int(i)]
        results.append({
            "id": scheme["id"], "name": scheme["name"], "category": scheme["category"],
            "benefits": scheme["benefits"], "eligibility": scheme["eligibility"],
            "documents": scheme["documents_required"], "official_url": scheme["official_url"],
            "score": float(scores[i]),
        })
    return {"query": query, "language": language, "results": results,
            "latency_ms": round((time.perf_counter() - started) * 1000, 1), "status": "success"}


if __name__ == "__main__":
    build_index(force=True)
    print(f"Built embedding index for {len(load_schemes())} schemes: {INDEX_FILE}")
