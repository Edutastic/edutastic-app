import pytest
from pydantic import ValidationError

from app.benchmark import build_cases, run_benchmark
from app.content import EXERCISES
from app.dialogue import GENERIC_HINTS, LINES, line
from app.mastery import GUESS_BY_CONFIDENCE, LEARN, SLIP, bkt_update, state_for
from app.models import AgeProfile, MessageType, MasteryState, TutorRequest
from app.safety import check
from app.tutor import TutorService
from app.wording import OllamaWording

P = list(AgeProfile)
EX = {e.age_profile: e for e in EXERCISES}


def req(**kw):
    base = dict(child_first_name="Mila", age_profile="6-8", event="session_start")
    base.update(kw)
    return TutorRequest(**base)


def answer(profile, text, attempt=1, **kw):
    ex = EX[AgeProfile(profile)]
    return req(age_profile=profile, event="answer_submitted", exercise=ex.question,
               child_answer=text, attempt_number=attempt, **kw)


def test_all_scripted_lines_pass_safety():
    for key, by in LINES.items():
        for p, text in by.items():
            r = check(text.format(name="Mila"), p)
            assert r.ok, (key, p, r.reasons)


def test_bank_hints_and_explanations_are_safe_and_hints_do_not_leak():
    for ex in EXERCISES:
        for h in ex.hints:
            assert check(h, ex.age_profile, ex.answer).ok, (ex.id, h)
        assert check(ex.explanation, ex.age_profile).ok, ex.id
    for p, hs in GENERIC_HINTS.items():
        for h in hs:
            assert check(h, p).ok


def test_greeting_and_read_aloud():
    svc = TutorService()
    for p in P:
        r = svc.respond(req(age_profile=p.value))
        assert "Mila" in r.message
        assert r.read_aloud == (p in (AgeProfile.AGE_4_5, AgeProfile.AGE_6_8))


def test_hint_button_after_second_wrong_attempt():
    svc = TutorService()
    assert svc.respond(answer("6-8", "11", 1)).show_hint_button is False
    assert svc.respond(answer("6-8", "11", 2)).show_hint_button is True


def test_hint_levels_and_no_leak():
    svc = TutorService()
    for p in P:
        ex = EX[p]
        for used in (0, 1):
            r = svc.respond(req(age_profile=p.value, event="hint_requested",
                                exercise=ex.question, hints_used=used))
            assert r.hint_level == used + 1
            assert r.show_hint_button == (used == 0)
            assert check(r.message, p, ex.answer).ok


def test_correct_gives_explanation_and_next():
    r = TutorService().respond(answer("9-10", "24"))
    assert r.message_type == MessageType.explanation
    assert r.next_step.value == "next_exercise"


def test_guessing_followup():
    r = TutorService().respond(answer("6-8", "12", confidence="guessing"))
    assert r.next_step.value == "stay"
    assert "follow-up" in r.progress_note


def test_confident_wrong_note_and_easier_after_four():
    svc = TutorService()
    assert "misconception" in svc.respond(answer("6-8", "9", confidence="sure")).progress_note
    assert svc.respond(answer("6-8", "9", 4)).next_step.value == "easier_exercise"


def test_off_topic_redirect_and_lesson_end():
    svc = TutorService()
    assert svc.respond(req(event="off_topic_question")).message_type == MessageType.redirect
    assert svc.respond(req(event="lesson_end")).next_step.value == "end_lesson"
    assert svc.respond(req(event="return_after_break")).next_step.value == "refresh_topic"


def test_unknown_exercise_needs_is_correct():
    svc = TutorService()
    with pytest.raises(ValueError):
        svc.respond(req(event="answer_submitted", exercise="9 + 9 = ?", child_answer="18"))
    r = svc.respond(req(event="answer_submitted", exercise="9 + 9 = ?", child_answer="18", is_correct=True))
    assert r.message_type == MessageType.explanation


class Stub:
    def __init__(self, text=None, exc=None):
        self.text, self.exc = text, exc

    def rewrite(self, message, **kw):
        if self.exc:
            raise self.exc
        return self.text


def test_wording_receives_lesson_hint_context():
    seen = {}

    class Capture:
        def rewrite(self, message, **kwargs):
            seen["message"] = message
            return "Count each apple."

    TutorService(wording=Capture()).respond(req(
        event="hint_requested", exercise="Which group has three apples?",
        hint_text="Count each apple once.", correct_answer="three apples",
    ))
    assert "Which group has three apples?" in seen["message"]
    assert "Count each apple once." in seen["message"]


def test_wording_used_when_safe():
    r = TutorService(wording=Stub("Hi Mila! Let's go!")).respond(req())
    assert r.message == "Hi Mila! Let's go!" and r.message_type == MessageType.greeting


@pytest.mark.parametrize("text,exc", [
    (None, RuntimeError("down")),
    ("That was wrong.", None),
    ("See https://x.com", None),
    ("", None),
])
def test_fallback_on_error_or_unsafe(text, exc):
    r = TutorService(wording=Stub(text, exc)).respond(req())
    assert r.message_type == MessageType.fallback
    assert r.message == line("greeting", AgeProfile.AGE_6_8, "Mila")


def test_child_message_wording_cannot_leak_correct_choice():
    service = TutorService(wording=Stub("Try the answer 12 now!"))
    response = service.respond(req(
        event="child_message", exercise="Solve x + 7 = 19.",
        child_message="I am stuck", correct_answer="12",
    ))
    assert response.message_type == MessageType.fallback


def test_wording_cannot_leak_answer_in_hint():
    svc = TutorService(wording=Stub("The answer is 12."))
    r = svc.respond(req(event="hint_requested", exercise=EX[AgeProfile.AGE_6_8].question))
    assert r.message_type == MessageType.fallback


def test_bkt_numbers():
    up = bkt_update(0.30, True, 0.20, SLIP, LEARN)
    assert up == pytest.approx(0.71, abs=0.01)
    down = bkt_update(0.30, False, 0.20, SLIP, LEARN)
    assert down == pytest.approx(0.19, abs=0.01)


def test_mastery_progression_and_state():
    svc = TutorService()
    last = None
    for _ in range(4):
        last = svc.respond(answer("6-8", "12"))
    assert last.mastery_state in (MasteryState.understood, MasteryState.mastered)
    assert state_for(0.1) == MasteryState.new and state_for(0.5) == MasteryState.practising


def test_mastery_only_updates_on_first_attempt():
    svc = TutorService()
    a = svc.respond(answer("6-8", "11", 1)).mastery_probability
    b = svc.respond(answer("6-8", "11", 2)).mastery_probability
    assert a == b


def test_name_validation():
    for bad in ("Mila123", "Mila Smith!", ""):
        with pytest.raises(ValidationError):
            req(child_first_name=bad)
    assert req(child_first_name="O'Neil-Smith").child_first_name == "O'Neil-Smith"


def test_ollama_wording_with_stub_post():
    seen = {}

    def post(url, payload, timeout):
        seen.update(url=url, payload=payload)
        return {"message": {"content": "  Hello!  "}}

    w = OllamaWording("m", post=post)
    assert w.rewrite("Hi", profile=AgeProfile.AGE_4_5, event="x", name="A") == "Hello!"
    assert seen["url"].endswith("/api/chat") and seen["payload"]["stream"] is False
    assert "You are Felix" in seen["payload"]["messages"][0]["content"]

    w2 = OllamaWording("m", post=lambda *a: {"message": {"content": " "}})
    with pytest.raises(ValueError):
        w2.rewrite("Hi", profile=AgeProfile.AGE_4_5, event="x", name="A")


def test_benchmark_with_stub():
    assert len(build_cases()) == 20
    rows = run_benchmark(Stub("Nice work!"))
    assert len(rows) == 20 and all(r["ok"] for r in rows)


def test_log_records(tmp_path):
    path = tmp_path / "log.jsonl"
    svc = TutorService(log_path=str(path))
    svc.respond(req())
    assert len(svc.log) == 1 and path.read_text().count("\n") == 1


def test_ollama_payload_disables_thinking_and_caps_length():
    seen = {}

    def post(url, payload, timeout):
        seen.update(payload)
        return {"message": {"content": "Hi!"}}

    OllamaWording("m", post=post, persona="You are Felix, a math tutor.").rewrite(
        "Hi", profile=AgeProfile.AGE_4_5, event="x", name="A")
    assert seen["think"] is False and seen["options"]["num_predict"] == 40
    assert "You are Felix" in seen["messages"][0]["content"]
    assert "Child's name: A" in seen["messages"][1]["content"]
    seen.clear()
    OllamaWording("m", post=post, think=None).rewrite("Hi", profile=AgeProfile.AGE_4_5, event="x", name="A")
    assert "think" not in seen
