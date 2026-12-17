"""Backward-compatible development entry point."""
from app import app

if __name__ == "__main__":
    app.run(debug=True)
