import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from backend.models import metadata
from backend import database as db_module
from backend.main import app

TEST_DB = "sqlite:///./test_take_ownership.db"


@pytest.fixture(scope="session", autouse=True)
def test_engine():
    engine = create_engine(TEST_DB, connect_args={"check_same_thread": False})
    db_module.engine = engine
    metadata.create_all(engine)
    yield engine
    import os
    os.remove("test_take_ownership.db")


@pytest.fixture
def client(test_engine):
    with TestClient(app) as c:
        yield c
