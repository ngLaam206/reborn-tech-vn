import json
import os
from pathlib import Path
from sqlalchemy import create_engine, text
from .models import metadata, products, orders, order_lines

DB_PATH = Path(__file__).parent.parent / "take_ownership.db"
DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})


def init_db():
    metadata.create_all(engine)
    _seed_if_empty()


def _seed_if_empty():
    with engine.connect() as conn:
        count = conn.execute(text("SELECT COUNT(*) FROM products")).scalar()
        if count == 0:
            _load_seed(conn)
            conn.commit()


def _load_seed(conn):
    seed_path = Path(__file__).parent.parent / "seed" / "seed-products.json"
    data = json.loads(seed_path.read_text(encoding="utf-8"))
    for p in data["products"]:
        conn.execute(products.insert().values(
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


def get_engine():
    return engine
