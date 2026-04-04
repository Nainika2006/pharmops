"""
Basic API tests for PharmaOps backend.
Run: pytest tests/ -v
"""
import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "healthy"

def test_login_invalid():
    r = client.post("/api/v1/auth/login", json={"username": "wrong", "password": "wrong"})
    assert r.status_code == 401

def test_protected_route_no_token():
    r = client.get("/api/v1/inventory/products")
    assert r.status_code == 401

# Add more tests after seeding the database
