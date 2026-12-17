"""Run the labelled multilingual retrieval benchmark and write CSV results."""
import csv
import json
from collections import defaultdict
from datetime import datetime
from pathlib import Path

from search import search

ROOT = Path(__file__).resolve().parents[1]
QUERIES_FILE = Path(__file__).with_name("evaluation_queries.json")
RESULTS_DIR = Path(__file__).with_name("results")


def evaluate():
    queries = json.loads(QUERIES_FILE.read_text(encoding="utf-8"))
    rows = []
    grouped = defaultdict(list)
    for item in queries:
        response = search(item["query"], item["language"], k=3)
        ranked = [scheme["id"] for scheme in response["results"]]
        relevant = set(item["relevant_ids"])
        positions = [rank for rank, scheme_id in enumerate(ranked, 1) if scheme_id in relevant]
        reciprocal_rank = 1 / min(positions) if positions else 0.0
        hit = int(bool(positions))
        rows.append({
            "query_id": item["id"], "language": item["language"], "query": item["query"],
            "expected_ids": "|".join(item["relevant_ids"]), "top_3_ids": "|".join(ranked),
            "hit_at_3": hit, "reciprocal_rank": round(reciprocal_rank, 4),
            "latency_ms": response["latency_ms"],
        })
        grouped[item["language"]].append((hit, reciprocal_rank, response["latency_ms"]))

    RESULTS_DIR.mkdir(exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    csv_file = RESULTS_DIR / f"run_{timestamp}.csv"
    with csv_file.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)

    print(f"Queries: {len(rows)} | Recall@3: {sum(r['hit_at_3'] for r in rows) / len(rows):.3f} | MRR: {sum(r['reciprocal_rank'] for r in rows) / len(rows):.3f}")
    for language, values in sorted(grouped.items()):
        print(f"{language}: Recall@3={sum(v[0] for v in values) / len(values):.3f}, MRR={sum(v[1] for v in values) / len(values):.3f}, avg latency={sum(v[2] for v in values) / len(values):.0f} ms")
    print(f"Details: {csv_file.relative_to(ROOT)}")


if __name__ == "__main__":
    evaluate()
