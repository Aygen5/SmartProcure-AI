"""Basic health endpoint test for Phase 1 verification."""

from fastapi.testclient import TestClient

from app.main import app


def test_health_check() -> None:
    """Verify the /health endpoint responds with HTTP 200 and expected payload."""
    client = TestClient(app)
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": "smartprocure-ai-service",
        "version": "0.1.0",
    }

