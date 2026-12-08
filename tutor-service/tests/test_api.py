import pytest

pytest.importorskip("fastapi")
pytest.importorskip("httpx")

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    assert client.get("/health").json()["status"] == "ok"


def test_respond_greeting():
    response = client.post("/tutor/respond", json={
        "child_first_name": "Mila", "age_profile": "4-5", "event": "session_start",
    })
    assert response.status_code == 200 and "Mila" in response.json()["message"]


def test_unknown_exercise_without_is_correct_is_422():
    response = client.post("/tutor/respond", json={
        "child_first_name": "Mila", "age_profile": "6-8", "event": "answer_submitted",
        "exercise": "9 + 9 = ?", "child_answer": "18",
    })
    assert response.status_code == 422


def test_bad_name_is_422():
    response = client.post("/tutor/respond", json={
        "child_first_name": "Mila123", "age_profile": "6-8", "event": "session_start",
    })
    assert response.status_code == 422


def test_child_message_uses_lesson_context():
    response = client.post("/tutor/respond", json={
        "child_first_name": "Mila", "age_profile": "4-5", "age_group": "11-12",
        "event": "child_message", "math_topic": "Algebra Arcade",
        "exercise": "Solve x + 7 = 19.", "child_message": "I am stuck",
        "correct_answer": "12",
    })
    assert response.status_code == 200
    assert response.json()["read_aloud"] is False
