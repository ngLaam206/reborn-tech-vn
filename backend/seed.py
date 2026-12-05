"""Reset DB to seed data. Run with: uv run python -m backend.seed"""
from sqlalchemy import text
from .database import engine, _load_seed
from .models import metadata, products, orders, order_lines


def reset():
    metadata.create_all(engine)
    with engine.connect() as conn:
        conn.execute(order_lines.delete())
        conn.execute(orders.delete())
        conn.execute(products.delete())
        _load_seed(conn)
        conn.commit()
    print("Database reset to seed data.")


if __name__ == "__main__":
    reset()
