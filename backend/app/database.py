import json
import os
from pathlib import Path
from datetime import datetime, timezone

from sqlalchemy import create_engine, select, insert
from .models import metadata, products, orders, order_lines

DB_PATH = Path(__file__).parent.parent.parent / "data.db"
SEED_PATH = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"

_env_url = os.environ.get("DATABASE_URL")
DATABASE_URL = _env_url if _env_url else f"sqlite:///{DB_PATH}"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})


def get_engine(url: str | None = None):
    if url is None:
        return engine
    return create_engine(url, connect_args={"check_same_thread": False})


def init_db(eng=None):
    if eng is None:
        eng = engine
    force_seed = os.environ.get("SEED_ON_STARTUP") == "1"
    metadata.create_all(eng)
    with eng.connect() as conn:
        if force_seed:
            # Drop and recreate for E2E test isolation
            metadata.drop_all(eng)
            metadata.create_all(eng)
            _seed(conn)
            conn.commit()
        else:
            row = conn.execute(select(products).limit(1)).fetchone()
            if row is None:
                _seed(conn)
                conn.commit()


def _seed(conn):
    with open(SEED_PATH, encoding="utf-8") as f:
        data = json.load(f)
    for p in data["products"]:
        conn.execute(insert(products).values(
            id=p["id"],
            name=p["name"],
            category=p["category"],
            grade=p["grade"],
            battery=p.get("battery"),
            price=p["price"],
            stock=p["stock"],
            image=p.get("image"),
            description=p.get("description"),
        ))


def reset_db(eng=None):
    if eng is None:
        eng = engine
    metadata.drop_all(eng)
    metadata.create_all(eng)
    with eng.connect() as conn:
        _seed(conn)
        conn.commit()
