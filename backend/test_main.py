"""Basic API tests. Run with: ADMIN_KEY=test DATABASE_URL=<db url> pytest
Auth and validation tests don't modify data."""
import os

os.environ.setdefault("ADMIN_KEY", "test-key")

from fastapi.testclient import TestClient  # noqa: E402

from main import app  # noqa: E402

client = TestClient(app)
VALID = {"name": "Test User", "email": "test@example.com", "department": "CS", "year": 2}


def test_update_requires_admin_key():
    assert client.put("/api/students/1", json=VALID).status_code == 401


def test_update_rejects_wrong_key():
    r = client.put("/api/students/1", json=VALID, headers={"X-Admin-Key": "wrong"})
    assert r.status_code == 403


def test_delete_requires_admin_key():
    assert client.delete("/api/students/1").status_code == 401


def test_delete_rejects_wrong_key():
    r = client.delete("/api/students/1", headers={"X-Admin-Key": "wrong"})
    assert r.status_code == 403


def test_add_validates_email():
    r = client.post("/api/students", json={**VALID, "email": "not-an-email"})
    assert r.status_code == 422


def test_add_validates_year():
    r = client.post("/api/students", json={**VALID, "year": 99})
    assert r.status_code == 422
