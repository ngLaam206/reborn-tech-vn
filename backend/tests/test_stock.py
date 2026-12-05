"""Tests for stock management."""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from backend.models import metadata, products, orders, order_lines
import backend.database as db_module
from backend.main import app

TEST_DB_URL = "sqlite:///./test_stock.db"


@pytest.fixture(scope="module")
def client():
    engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
    db_module.engine = engine
    metadata.create_all(engine)
    # Insert a test product
    with engine.connect() as conn:
        conn.execute(products.insert().values(
            id="test-p1",
            name="Test Laptop",
            category="laptop",
            grade="A",
            battery=90,
            price=10_000_000,
            stock=3,
            image=None,
            description="Test product",
        ))
        conn.commit()
    with TestClient(app) as c:
        yield c
    import os
    try:
        os.remove("test_stock.db")
    except FileNotFoundError:
        pass


def test_stock_decreases_on_order(client):
    engine = db_module.engine
    before = engine.connect().execute(
        select(products.c.stock).where(products.c.id == "test-p1")
    ).scalar()

    client.post("/api/orders", json={
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test St",
        "lines": [{"product_id": "test-p1", "quantity": 1}],
    })

    after = engine.connect().execute(
        select(products.c.stock).where(products.c.id == "test-p1")
    ).scalar()
    assert after == before - 1


def test_cannot_order_more_than_stock(client):
    response = client.post("/api/orders", json={
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test St",
        "lines": [{"product_id": "test-p1", "quantity": 999}],
    })
    assert response.status_code == 400
