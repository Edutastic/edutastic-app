import pytest

from app.mastery import ProgressStore
from app.models import Confidence, TutorRequest
from app.store_sqlite import SqliteProgressStore
from app.tutor import TutorService


def test_progress_survives_restart(tmp_path):
    path = str(tmp_path / "p.db")
    first = SqliteProgressStore(path)
    p1, _ = first.update("kid", "Addition to 20", True, Confidence.none)
    second = SqliteProgressStore(path)  # a "restart"
    p2, _ = second.get("kid", "Addition to 20")
    assert p2 == pytest.approx(p1)


def test_same_numbers_as_memory_store(tmp_path):
    mem, db = ProgressStore(), SqliteProgressStore(str(tmp_path / "p.db"))
    for correct in (True, False, True, True):
        a = mem.update("k", "t", correct, Confidence.not_sure)[0]
        b = db.update("k", "t", correct, Confidence.not_sure)[0]
        assert a == pytest.approx(b)


def test_tutor_service_accepts_sqlite_store(tmp_path):
    svc = TutorService(store=SqliteProgressStore(str(tmp_path / "p.db")))
    r = svc.respond(TutorRequest(
        child_first_name="Mila", age_profile="6-8", event="answer_submitted",
        exercise="7 + 5 = ?", child_answer="12"))
    assert r.mastery_probability == pytest.approx(0.71, abs=0.01)
