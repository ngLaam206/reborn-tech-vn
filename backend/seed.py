"""Reset the database to seed data. Run via: uv run python backend/seed.py"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
from backend.app.database import reset_db

if __name__ == "__main__":
    reset_db()
    print("Database reset and seeded successfully.")
