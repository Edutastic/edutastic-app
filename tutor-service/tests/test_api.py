import pytest

pytest.importorskip("fastapi")
pytest.importorskip("httpx")

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

client = TestClient(app)


def test_health():
    assert client.get("/health").json()["status"] == "ok"


def test_respond_greeting():
    r = client.post("/tutor/respond", json={
        "child_first_name": "Mila", "age_profile": "4-5", "event": "session_start"})
    assert r.status_code == 200 and "Mila" in r.json()["message"]


def test_unknown_exercise_without_is_correct_is_422():
    r = client.post("/tutor/respond", json={
        "child_first_name": "Mila", "age_profile": "6-8", "event": "answer_submitted",
        "exercise": "9 + 9 = ?", "child_answer": "18"})
    assert r.status_code == 422


def test_bad_name_is_422():
    r = client.post("/tutor/respond", json={
        "child_first_name": "Mila123", "age_profile": "6-8", "event": "session_start"})
    assert r.status_code == 422
