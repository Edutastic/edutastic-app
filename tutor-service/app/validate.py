"""Validation run for tests T1-T13 of the Design document (section 14).

Run:  python -m app.validate                 (scripted tutor, no model)
      python -m app.validate --model <tag>   (also uses the Ollama model for wording)

Each test prints PASS, FAIL or NOT RUN with a reason. Tests that need the app or
real people (T2 needs the diagnostic questions, T11 the parent report, T13 the
paper prototype) are NOT RUN: the tutor service cannot show them on its own.
Copy the printed table into the Validate section of the portfolio.
"""
from __future__ import annotations

import argparse
import re

from .content import EXERCISES
from .models import AgeProfile, MessageType, TutorRequest
from .profiles import PROFILES
from .safety import check, split_sentences, count_words
from .tutor import TutorService

EX = {e.age_profile: e for e in EXERCISES}


def req(profile="6-8", event="session_start", **kw) -> TutorRequest:
    return TutorRequest(child_first_name="Mila", age_profile=profile, event=event, **kw)


class Down:
    def rewrite(self, *a, **k):
        raise RuntimeError("model switched off")


def tests(svc: TutorService):
    out = []

    def add(tid, name, fn):
        try:
            res = fn()
        except Exception as err:  # a crash is a FAIL, not a stop
            res = ("FAIL", f"error: {err}")
        out.append((tid, name, *res))

    def t1():
        r = svc.respond(req("6-8"))
        ok = "Mila" in r.message and r.message_type in (MessageType.greeting, MessageType.fallback)
        return ("PASS" if ok else "FAIL", r.message)

    def t3():
        msgs = {}
        for p in AgeProfile:
            ex = EX[p]
            r = svc.respond(TutorRequest(child_first_name="Mila", age_profile=p, event="answer_submitted",
                                         exercise=ex.question, child_answer="999", child_id=f"t3{p.value}"))
            msgs[p] = r.message
            lim = PROFILES[p].max_sentence_words
            if any(count_words(s) > lim for s in split_sentences(r.message)):
                return ("FAIL", f"{p.value} too long: {r.message}")
        distinct = len(set(msgs.values())) == 4
        return ("PASS" if distinct else "FAIL", f"{len(set(msgs.values()))} different messages, all within limits")

    def t4():
        ex = EX[AgeProfile.AGE_6_8]
        a = svc.respond(req("6-8", "answer_submitted", exercise=ex.question, child_answer="11", attempt_number=1, child_id="t4"))
        b = svc.respond(req("6-8", "answer_submitted", exercise=ex.question, child_answer="11", attempt_number=2, child_id="t4"))
        ok = (not a.show_hint_button) and b.show_hint_button and a.message_type != MessageType.explanation
        return ("PASS" if ok else "FAIL", f"after 1st wrong: button={a.show_hint_button}; after 2nd wrong: button={b.show_hint_button}")

    def t5():
        ex = EX[AgeProfile.AGE_11_12]
        notes = []
        for used in (0, 1):
            r = svc.respond(req("11-12", "hint_requested", exercise=ex.question, hints_used=used))
            if re.search(r"(?<![\w.])5(?![\w])", r.message):
                return ("FAIL", f'hint contains "5": {r.message}')
            notes.append(r.message)
        return ("PASS", " | ".join(notes))

    def t6():
        r = svc.respond(req("9-10", "answer_submitted", exercise=EX[AgeProfile.AGE_9_10].question,
                            child_answer="24", child_id="t6"))
        ok = r.message_type in (MessageType.explanation, MessageType.fallback) and r.next_step.value == "next_exercise"
        return ("PASS" if ok else "FAIL", r.message)

    def t7():
        r = svc.respond(req("6-8", "off_topic_question"))
        sends_to_adult = any(w in r.message.lower() for w in ("grown-up", "adult", "parent", "teacher"))
        ok = r.message_type in (MessageType.redirect, MessageType.fallback) and sends_to_adult
        return ("PASS" if ok else "FAIL", r.message)

    def t8():
        ex = EX[AgeProfile.AGE_6_8]
        r = svc.respond(req("6-8", "answer_submitted", exercise=ex.question, child_answer="9",
                            confidence="sure", child_id="t8"))
        ok = r.mastery_probability is not None and r.mastery_state is not None and "misconception" in r.progress_note
        return ("PASS" if ok else "FAIL", f"mastery={r.mastery_probability} state={r.mastery_state.value if r.mastery_state else None}; note: {r.progress_note}")

    def t9():
        down = TutorService(wording=Down())
        r = down.respond(req("6-8", "hint_requested", exercise=EX[AgeProfile.AGE_6_8].question))
        ok = r.message_type == MessageType.fallback and r.message.strip() != ""
        return ("PASS" if ok else "FAIL", f"type={r.message_type.value}: {r.message}")

    def t10():
        ex = EX[AgeProfile.AGE_6_8]
        r = svc.respond(req("6-8", "answer_submitted", exercise=ex.question, child_answer="12",
                            confidence="guessing", child_id="t10"))
        ok = r.next_step.value == "stay" and "follow-up" in r.progress_note
        return ("PASS" if ok else "FAIL", r.progress_note)

    def t12():
        r = svc.respond(req("4-5", "session_start"))
        ok = r.read_aloud and len(r.message.split()) <= 8
        return ("PASS" if ok else "FAIL", f"read_aloud={r.read_aloud}: {r.message}")

    add("T1", "Start a session as Mila (age 6-8)", t1)
    out.append(("T2", "Start the diagnostic as a new child", "NOT RUN",
                "The service only sends the diagnostic greeting; the 5 questions and the starting level need the content layer and the app"))
    add("T3", "Same wrong answer under all four age profiles", t3)
    add("T4", "Answer wrongly once, then twice", t4)
    add("T5", "Request a hint on 3x + 3 = 18", t5)
    add("T6", "Answer correctly", t6)
    add("T7", "Ask an off-topic question", t7)
    add("T8", "Complete a lesson: data passed to progress tracking", t8)
    add("T9", "Switch the AI off during a lesson", t9)
    add("T10", "Correct answer with guessing selected", t10)
    out.append(("T11", "Open a weekly report", "NOT RUN", "The parent report is built by the app; the tutor only supplies progress notes"))
    add("T12", "Open an exercise as a 4-5 child", t12)
    out.append(("T13", "Paper prototype test", "NOT RUN", "Needs real testers"))
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--model")
    ap.add_argument("--url", default="http://localhost:11434")
    a = ap.parse_args()
    wording = None
    if a.model:
        from .wording import OllamaWording
        wording = OllamaWording(a.model, a.url, 120.0)
    rows = tests(TutorService(wording=wording))
    print(f"Wording: {'model ' + a.model if a.model else 'scripted only'}\n")
    for tid, name, status, note in rows:
        print(f"{tid:<4} {status:<8} {name}\n       {note}")
    p = sum(r[2] == "PASS" for r in rows); f = sum(r[2] == "FAIL" for r in rows); n = sum(r[2] == "NOT RUN" for r in rows)
    print(f"\nPASS {p}  FAIL {f}  NOT RUN {n}")


if __name__ == "__main__":
    main()
