# JanSahayak minimal embedding search

## Setup

1. Create and activate a Python virtual environment, then install dependencies:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

2. Copy `.env.example` to `.env` and set `PARAM_API_KEY` to your BharatGen key.
3. Build the scheme vectors once, then start the app:

   ```powershell
   python search.py
   python app.py
   ```

Open `http://127.0.0.1:5000`. Scheme vectors are cached in `data/scheme_embeddings.json`; rebuild with `python search.py` after changing the scheme data.

## Evaluate retrieval

Run `python -m evaluation.evaluate_search`. The benchmark uses manually labelled sample queries in English, Hindi, Marathi, and Gujarati. It prints Recall@3 and MRR overall and per language, and writes query rankings and latency to `evaluation/results/`.

`POST /api/search` accepts `{"query":"...", "language":"English"}` and returns the top three schemes with cosine similarity scores. Similarity is a ranking signal, not an eligibility decision.
# Param-Embedding-BharatGen
