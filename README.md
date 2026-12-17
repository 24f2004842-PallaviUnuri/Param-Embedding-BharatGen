# JanSahayak: Government Scheme Finder

JanSahayak helps people discover Indian government schemes by describing the support they need in their own words. It ranks relevant schemes with semantic embeddings and presents the benefit, eligibility summary, similarity score, and official website so users can continue their research.

The interface supports queries in English, Hindi, Marathi, and Gujarati. Search results are suggestions; they do not determine eligibility or replace official scheme guidance.

## Live demo

Try JanSahayak at [param-embedding-bharatgen.onrender.com](https://param-embedding-bharatgen.onrender.com/). Search functionality depends on the BharatGen-provided Param2 Embedding API being available and properly configured for the deployment; without API access, searches may not work.

## Screenshots

### Search experience

Choose a language, describe a need, and search. Example prompts make it easy to try common topics such as farmer, health, and education support.

![JanSahayak search form with a Gujarati healthcare query](docs/images/jansahayak-search.png)

### Matching schemes

The results show ranked scheme cards with a short benefit summary, similarity score, details link, and official website link.

![JanSahayak ranked scheme search results](docs/images/jansahayak-results.png)

## How it works

1. The app loads scheme records from `data/schemes.json` (currently 100 schemes).
2. `search.py` combines each scheme's name, category, benefits, eligibility, and search text, then requests an embedding from the BharatGen Param2 Embedding API.
3. Scheme vectors are cached in `data/scheme_embeddings.json`. The cache is reused when its model, scheme IDs, and dataset hash match the current dataset.
4. For each search, the user's query is embedded, cosine similarity ranks the schemes, and the top three are returned to the browser.
5. The web page displays the matches and links users to the official scheme sites for verification.

The language selector records the selected language with the query, while semantic matching is performed on the query text as entered.

## Features

- Natural-language search for support across agriculture, healthcare, education, business, and other scheme categories.
- English, Hindi, Marathi, and Gujarati query options.
- Ranked top-three results with similarity scores, benefit and eligibility summaries, required documents, and official links.
- Search examples and a scheme details dialog.
- JSON API for integrating the search capability with another client.
- Labeled multilingual retrieval benchmark with Recall@3, mean reciprocal rank (MRR), and latency reporting.

## Tech stack

- Python and Flask for the web app and JSON endpoint.
- BharatGen Param2 Embedding API for text vectors.
- NumPy for cosine similarity and ranking.
- HTML, CSS, and JavaScript for the interface.
- Gunicorn and Render Blueprint configuration for deployment.

## Run locally

### Requirements

- Python 3.10 or newer.
- A BharatGen API key with access to the Param2 Embedding API.

### Install and start

From the project directory:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` and set `PARAM_API_KEY` to your API key. Then build the scheme embedding cache and start the Flask app:

```powershell
python search.py
python app.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000). `python search.py` refreshes the cached vectors; run it again after changing scheme records. The first index build calls the embedding API once per scheme. Later searches use the saved scheme vectors and make an API call for the query.

## Search API

`POST /api/search` accepts a JSON body:

```json
{
  "query": "My family needs help paying for hospital treatment",
  "language": "English"
}
```

The `language` field accepts `English`, `Hindi`, `Marathi`, or `Gujarati` and defaults to `English`. A successful response includes the original query, selected language, up to three results, elapsed time in milliseconds, and a success status. Each result includes its scheme ID, name, category, benefits, eligibility, required documents, official URL, and cosine similarity score. An empty query or unsupported language returns HTTP 400; an embedding service or search failure returns HTTP 503 with an error message.

Similarity is a ranking signal, not a probability or eligibility decision.

## Scheme data

`data/schemes.json` is the source dataset. Each scheme record contains:

- `id`, `name`, and `category`
- `eligibility` and `benefits`
- `documents_required`
- `official_url`
- `search_text`, which supplies additional language and topic context for semantic matching

Keep scheme information and official links current. After editing the dataset, run `python validate_dataset.py` to check required fields and duplicates, then run `python search.py` to regenerate the embedding cache.

## Evaluate search

The labeled sample queries are in `evaluation/evaluation_queries.json`. Run the benchmark from the project directory:

```powershell
python -m evaluation.evaluate_search
```

It reports Recall@3 and MRR overall and by language, along with average latency, and saves query rankings and latency to a timestamped CSV in `evaluation/results/`. The benchmark uses the configured embedding API and a valid cache; it is not an offline-only test.

## Deploy on Render

This repository includes `render.yaml` for a Render Blueprint deployment. Create the service from that Blueprint and set `PARAM_API_KEY` in the service environment. The deployment uses Gunicorn bound to Render's public interface and assigned port. If no matching embedding cache is included in the deployed repository, the first search builds one using the configured API key.

## Project layout

```text
app.py                         Flask routes and JSON API
search.py                      Embedding, cache, and similarity ranking
data/schemes.json              Scheme source data
data/scheme_embeddings.json    Cached scheme vectors
templates/index.html           Search page markup
static/style.css               Page styling
static/script.js               Search interaction and result rendering
evaluation/                    Labeled queries and benchmark
render.yaml                    Render deployment configuration
docs/images/                   README screenshots
```

