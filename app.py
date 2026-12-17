from flask import Flask, jsonify, render_template, request

from search import search

app = Flask(__name__)


@app.get("/")
def home():
    return render_template("index.html")


@app.post("/api/search")
def api_search():
    payload = request.get_json(silent=True) or {}
    query = payload.get("query", "")
    language = payload.get("language", "English")
    if not isinstance(query, str) or not query.strip():
        return jsonify({"error": "Enter a search query."}), 400
    if language not in {"English", "Hindi", "Marathi", "Gujarati"}:
        return jsonify({"error": "Choose English, Hindi, Marathi, or Gujarati."}), 400
    try:
        return jsonify(search(query, language, k=3))
    except (RuntimeError, ValueError) as exc:
        return jsonify({"error": str(exc)}), 503


if __name__ == "__main__":
    app.run(debug=True)
