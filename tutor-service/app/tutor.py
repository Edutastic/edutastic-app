"""The tutor service: scripted core, optional wording, safety check, fallback.

respond(request) -> TutorResponse. See Design document, section 12.
"""
from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Optional

from .content import find_exercise, is_correct_answer
from .dialogue import GENERIC_HINTS, line
from .mastery import ProgressStore
from .models import (Confidence, Event, Expression, MessageType, NextStep,
                     TutorRequest, TutorResponse)
from .profiles import PROFILES
from .safety import check
from .wording import Wording


class TutorService:
    def __init__(self, wording: Optional[Wording] = None,
                 store: Optional[ProgressStore] = None,
                 log_path: Optional[str] = None) -> None:
        self.wording = wording
        self.store = store or ProgressStore()
        self.log_path = log_path
        self.log: list[dict] = []

    # ------------------------------------------------------------ public
    def respond(self, req: TutorRequest) -> TutorResponse:
        base, protect = self._build(req)
        final = self._finalise(req, base, protect)
        self._record(req, final)
        return final

    # ----------------------------------------------------------- building
    def _resp(self, req: TutorRequest, message: str, mtype: MessageType,
              expression: Expression, **kw) -> TutorResponse:
        return TutorResponse(
            message=message, message_type=mtype, expression=expression,
            read_aloud=PROFILES[req.age_group or req.age_profile].read_aloud, **kw)

    def _build(self, req: TutorRequest) -> tuple[TutorResponse, Optional[str]]:
        p, name = req.age_group or req.age_profile, req.child_first_name
        ev = req.event

        if ev in (Event.session_start, Event.diagnostic_start, Event.return_after_break):
            key = {Event.session_start: "greeting",
                   Event.diagnostic_start: "diagnostic_start",
                   Event.return_after_break: "return_after_break"}[ev]
            step = NextStep.refresh_topic if ev == Event.return_after_break else NextStep.stay
            return self._resp(req, line(key, p, name), MessageType.greeting,
                              Expression.wave, next_step=step), None

        if ev == Event.lesson_end:
            return self._resp(req, line("lesson_end", p, name), MessageType.summary,
                              Expression.cheer, next_step=NextStep.end_lesson), None

        if ev == Event.off_topic_question:
            return self._resp(req, line("off_topic", p, name), MessageType.redirect,
                              Expression.calm), None

        if ev == Event.child_message:
            if not req.child_message.strip():
                return self._resp(req, GENERIC_HINTS[p][0], MessageType.hint,
                                  Expression.think), None
            return self._resp(req, line("explain_generic", p, name), MessageType.redirect,
                              Expression.calm), req.correct_answer or None

        ex = find_exercise(req.exercise, p)
        protect = ex.answer if ex else req.correct_answer or None

        if ev == Event.hint_requested:
            level = min(req.hints_used + 1, 2)
            hints = ex.hints if ex else GENERIC_HINTS[p]
            hint = req.hint_text or hints[level - 1]
            return self._resp(req, hint, MessageType.hint, Expression.think,
                              hint_level=level, show_hint_button=level < 2), protect

        # answer_submitted
        if req.is_correct is not None:
            correct = req.is_correct
        elif ex is not None:
            correct = is_correct_answer(ex, req.child_answer)
        else:
            raise ValueError("is_correct is required when the exercise is not in the content bank")

        topic = req.math_topic or (ex.topic if ex else "math")
        prob = state = None
        if req.attempt_number == 1:
            prob, state = self.store.update(req.child_id, topic, correct, req.confidence)
        else:
            prob, state = self.store.get(req.child_id, topic)

        note = ""
        if correct:
            msg = ex.explanation if ex else req.success_text or line("explain_generic", p, name)
            step = NextStep.next_exercise
            if req.confidence == Confidence.guessing:
                msg = f"{msg} {line('guess_followup', p, name)}"
                step = NextStep.stay
                note = "Correct but guessing: follow-up with new numbers needed"
            resp = self._resp(req, msg, MessageType.explanation, Expression.cheer,
                              next_step=step, progress_note=note)
        else:
            msg = line("encourage", p, name)
            show = req.attempt_number >= 2
            if show:
                msg = f"{msg} {line('hint_offer', p, name)}"
            if req.confidence == Confidence.sure:
                note = f"Confident but wrong: possible misconception in {topic}"
            elif req.attempt_number >= 2:
                note = f"Repeated misses on {topic}"
            step = NextStep.easier_exercise if req.attempt_number >= 4 else NextStep.stay
            resp = self._resp(req, msg, MessageType.encouragement, Expression.encourage,
                              show_hint_button=show, next_step=step, progress_note=note)
        resp.mastery_probability = round(prob, 3)
        resp.mastery_state = state
        return resp, (protect if not correct else None)

    # --------------------------------------------------------- finalising
    def _finalise(self, req: TutorRequest, base: TutorResponse,
                  protect: Optional[str]) -> TutorResponse:
        # Hints and encouragement never reveal the answer. Explanations (after a
        # correct answer) may state it, so protect is None for those.
        if self.wording is None:
            return base
        try:
            text = self.wording.rewrite(self._wording_context(req, base.message),
                                        profile=req.age_profile,
                                        event=req.event.value, name=req.child_first_name)
        except Exception:
            return self._fallback(req, base)
        safety_profile = req.age_group or req.age_profile
        if not check(text, safety_profile, protect if req.event != Event.child_message else None).ok:
            return self._fallback(req, base)
        return base.model_copy(update={"message": text, "message_type": base.message_type})

    def _wording_context(self, req: TutorRequest, message: str) -> str:
        if req.event == Event.hint_requested:
            return f"Exercise: {req.exercise}. Give this hint without the answer: {message}"
        if req.event == Event.answer_submitted:
            result = "The child selected the correct choice." if req.is_correct else "The child selected an incorrect choice."
            return f"Exercise: {req.exercise}. {result} Respond using this lesson feedback: {message}"
        if req.event == Event.child_message:
            return (
                f"Current syllabus topic: {req.math_topic}. Current exercise: {req.exercise}. "
                f"Lesson hint: {req.hint_text}. "
                f"Child says: {req.child_message}. Reply as Felix to the child's question, stay within this lesson, "
                "and guide without stating the correct choice. "
                f"Do not use these answer choices in your reply: {req.correct_answer}."
            )
        return message

    def _fallback(self, req: TutorRequest, base: TutorResponse) -> TutorResponse:
        return base.model_copy(update={"message_type": MessageType.fallback})

    # ------------------------------------------------------------ logging
    def _record(self, req: TutorRequest, resp: TutorResponse) -> None:
        entry = {
            "time": datetime.now(timezone.utc).isoformat(),
            "child_id": req.child_id,
            "age_profile": (req.age_group or req.age_profile).value,
            "event": req.event.value,
            "message_type": resp.message_type.value,
            "message": resp.message,
        }
        self.log.append(entry)
        if self.log_path:
            with open(self.log_path, "a", encoding="utf-8") as f:
                f.write(json.dumps(entry) + "\n")
