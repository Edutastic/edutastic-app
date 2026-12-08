"""Scripted, age-aware tutor with optional safe Ollama wording."""
from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Optional

from .content import find_exercise, is_correct_answer
from .dialogue import GENERIC_HINTS, line
from .mastery import ProgressStore
from .models import Confidence, Event, Expression, MessageType, NextStep, TutorRequest, TutorResponse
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

    def respond(self, req: TutorRequest) -> TutorResponse:
        base, protect = self._build(req)
        final = self._finalise(req, base, protect)
        self._record(req, final)
        return final

    @staticmethod
    def _profile(req: TutorRequest):
        return req.age_group or req.age_profile

    def _resp(self, req: TutorRequest, message: str, mtype: MessageType,
              expression: Expression, **kw) -> TutorResponse:
        return TutorResponse(
            message=message, message_type=mtype, expression=expression,
            read_aloud=PROFILES[self._profile(req)].read_aloud, **kw,
        )

    def _build(self, req: TutorRequest) -> tuple[TutorResponse, Optional[str]]:
        profile, name, event = self._profile(req), req.child_first_name, req.event
        if event in (Event.session_start, Event.diagnostic_start, Event.return_after_break):
            key = {
                Event.session_start: "greeting",
                Event.diagnostic_start: "diagnostic_start",
                Event.return_after_break: "return_after_break",
            }[event]
            step = NextStep.refresh_topic if event == Event.return_after_break else NextStep.stay
            return self._resp(req, line(key, profile, name), MessageType.greeting,
                              Expression.wave, next_step=step), None

        if event == Event.lesson_end:
            return self._resp(req, line("lesson_end", profile, name), MessageType.summary,
                              Expression.cheer, next_step=NextStep.end_lesson), None

        if event == Event.off_topic_question:
            return self._resp(req, line("off_topic", profile, name), MessageType.redirect,
                              Expression.calm), None

        exercise = find_exercise(req.exercise, profile)
        protect = exercise.answer if exercise else req.correct_answer or None

        if event == Event.child_message:
            return self._resp(req, line("explain_generic", profile, name),
                              MessageType.redirect, Expression.calm), protect

        if event == Event.hint_requested:
            level = min(req.hints_used + 1, 2)
            hints = exercise.hints if exercise else GENERIC_HINTS[profile]
            hint = req.hint_text or hints[level - 1]
            return self._resp(req, hint, MessageType.hint, Expression.think,
                              hint_level=level, show_hint_button=level < 2), protect

        if req.is_correct is not None:
            correct = req.is_correct
        elif exercise is not None:
            correct = is_correct_answer(exercise, req.child_answer)
        else:
            raise ValueError("is_correct is required when the exercise is not in the content bank")

        topic = req.math_topic or (exercise.topic if exercise else "math")
        if req.attempt_number == 1:
            probability, state = self.store.update(req.child_id, topic, correct, req.confidence)
        else:
            probability, state = self.store.get(req.child_id, topic)

        note = ""
        if correct:
            message = exercise.explanation if exercise else req.success_text or line("explain_generic", profile, name)
            step = NextStep.next_exercise
            if req.confidence == Confidence.guessing:
                message = f"{message} {line('guess_followup', profile, name)}"
                step = NextStep.stay
                note = "Correct but guessing: follow-up with new numbers needed"
            response = self._resp(req, message, MessageType.explanation, Expression.cheer,
                                  next_step=step, progress_note=note)
        else:
            message = line("encourage", profile, name)
            show_hint = req.attempt_number >= 2
            if show_hint:
                message = f"{message} {line('hint_offer', profile, name)}"
            if req.confidence == Confidence.sure:
                note = f"Confident but wrong: possible misconception in {topic}"
            elif req.attempt_number >= 2:
                note = f"Repeated misses on {topic}"
            step = NextStep.easier_exercise if req.attempt_number >= 4 else NextStep.stay
            response = self._resp(req, message, MessageType.encouragement, Expression.encourage,
                                  show_hint_button=show_hint, next_step=step, progress_note=note)

        response.mastery_probability = round(probability, 3)
        response.mastery_state = state
        return response, protect if not correct else None

    def _finalise(self, req: TutorRequest, base: TutorResponse,
                  protect: Optional[str]) -> TutorResponse:
        if self.wording is None:
            return base
        try:
            text = self.wording.rewrite(
                self._wording_context(req, base.message),
                profile=self._profile(req), event=req.event.value,
                name=req.child_first_name,
            )
        except Exception:
            return self._fallback(base)
        if not check(text, self._profile(req), protect).ok:
            return self._fallback(base)
        return base.model_copy(update={"message": text, "message_type": base.message_type})

    @staticmethod
    def _fallback(base: TutorResponse) -> TutorResponse:
        return base.model_copy(update={"message_type": MessageType.fallback})

    def _wording_context(self, req: TutorRequest, message: str) -> str:
        if req.event == Event.hint_requested:
            return f"Exercise: {req.exercise}. Give this hint without the answer: {message}"
        if req.event == Event.answer_submitted:
            result = "The child selected the correct choice." if req.is_correct else "The child selected an incorrect choice."
            return f"Exercise: {req.exercise}. {result} Respond using this lesson feedback: {message}"
        if req.event == Event.child_message:
            return (
                f"Current syllabus topic: {req.math_topic}. Current exercise: {req.exercise}. "
                f"Lesson hint: {req.hint_text}. Child says: {req.child_message}. "
                "Reply as Felix to the child's question, stay within this lesson, and guide without stating the correct choice. "
                f"Do not use the correct choice in your reply: {req.correct_answer}."
            )
        return message

    def _record(self, req: TutorRequest, response: TutorResponse) -> None:
        entry = {
            "time": datetime.now(timezone.utc).isoformat(),
            "child_id": req.child_id,
            "age_profile": self._profile(req).value,
            "event": req.event.value,
            "message_type": response.message_type.value,
            "message": response.message,
        }
        self.log.append(entry)
        if self.log_path:
            with open(self.log_path, "a", encoding="utf-8") as file:
                file.write(json.dumps(entry) + "\n")
