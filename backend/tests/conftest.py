import pytest
from sqlalchemy import create_engine
from fastapi.testclient import TestClient
from backend.app.models import metadata
from backend.app.database import _seed
from backend.app import main as app_module
from backend.app.routers.products import get_engine as products_get_engine
from backend.app.routers.orders import get_engine as orders_get_engine


@pytest.fixture
def test_engine():
    eng = create_engine("sqlite:///./test.db", connect_args={"check_same_thread": False})
    metadata.drop_all(eng)
    metadata.create_all(eng)
    with eng.connect() as conn:
        _seed(conn)
        conn.commit()
    yield eng
    metadata.drop_all(eng)


@pytest.fixture
def client(test_engine):
    def override():
        return test_engine

    app_module.app.dependency_overrides[products_get_engine] = override
    app_module.app.dependency_overrides[orders_get_engine] = override

    with TestClient(app_module.app) as c:
        yield c

    app_module.app.dependency_overrides.clear()
