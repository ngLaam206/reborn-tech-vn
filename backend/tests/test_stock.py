"""Tests for stock rules: stock decreases on order, can't order more than stock."""
import pytest
from sqlalchemy import create_engine, select
from fastapi.testclient import TestClient
from backend.app.models import metadata, products
from backend.app.database import _seed
from backend.app.routers.products import get_engine as products_get_engine
from backend.app.routers.orders import get_engine as orders_get_engine
from backend.app import main as app_module

TEST_URL = "sqlite:///./test_stock.db"


@pytest.fixture
def stock_client():
    eng = create_engine(TEST_URL, connect_args={"check_same_thread": False})
    metadata.drop_all(eng)
    metadata.create_all(eng)
    with eng.connect() as conn:
        _seed(conn)
        conn.commit()

    def override():
        return eng

    app_module.app.dependency_overrides[products_get_engine] = override
    app_module.app.dependency_overrides[orders_get_engine] = override

    with TestClient(app_module.app) as c:
        yield c, eng

    app_module.app.dependency_overrides.clear()
    metadata.drop_all(eng)


def test_stock_decreases_on_order(stock_client):
    client, eng = stock_client
    # d04: iPhone 13 Pro, stock=3
    before = get_stock(eng, "d04")
    resp = client.post("/api/orders", json={
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test Street",
        "lines": [{"product_id": "d04", "quantity": 2}]
    })
    assert resp.status_code == 201
    after = get_stock(eng, "d04")
    assert after == before - 2


def test_cannot_order_more_than_stock(stock_client):
    client, eng = stock_client
    # d04: stock=3, try ordering 5
    resp = client.post("/api/orders", json={
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test Street",
        "lines": [{"product_id": "d04", "quantity": 10}]
    })
    assert resp.status_code == 400


def test_cannot_order_sold_out_product(stock_client):
    client, eng = stock_client
    # d03: Dell XPS 13, stock=0
    resp = client.post("/api/orders", json={
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test Street",
        "lines": [{"product_id": "d03", "quantity": 1}]
    })
    assert resp.status_code == 400


def test_stock_restored_on_cancel(stock_client):
    client, eng = stock_client
    # Place order for d05 (Pixel 6, stock=8)
    resp = client.post("/api/orders", json={
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test Street",
        "lines": [{"product_id": "d05", "quantity": 2}]
    })
    assert resp.status_code == 201
    order_id = resp.json()["id"]
    before_cancel = get_stock(eng, "d05")
    # Cancel
    resp2 = client.patch(f"/api/orders/{order_id}/status", json={"status": "Cancelled"})
    assert resp2.status_code == 200
    after_cancel = get_stock(eng, "d05")
    assert after_cancel == before_cancel + 2


def get_stock(eng, product_id: str) -> int:
    with eng.connect() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).fetchone()
    return row._mapping["stock"]
