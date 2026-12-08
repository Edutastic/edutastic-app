"""Request and response models.

They follow the interface tables in the Design document, section 12.
Fields marked "addition" are not in that document yet and need to be agreed
with the group (see README, "Changes to propose to the group").
"""
from __future__ import annotations

import re
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field, field_validator


class AgeProfile(str, Enum):
    AGE_4_5 = "4-5"
    AGE_6_8 = "6-8"
    AGE_9_10 = "9-10"
    AGE_11_12 = "11-12"


class Event(str, Enum):
    session_start = "session_start"
    diagnostic_start = "diagnostic_start"
    answer_submitted = "answer_submitted"
    hint_requested = "hint_requested"
    lesson_end = "lesson_end"
    off_topic_question = "off_topic_question"
    return_after_break = "return_after_break"
    child_message = "child_message"


class Confidence(str, Enum):
    sure = "sure"
    not_sure = "not_sure"
    guessing = "guessing"
    none = "none"


class MessageType(str, Enum):
    greeting = "greeting"
    encouragement = "encouragement"
    hint = "hint"
    explanation = "explanation"
    summary = "summary"
    redirect = "redirect"
    fallback = "fallback"


class Expression(str, Enum):
    wave = "wave"
    think = "think"
    cheer = "cheer"
    encourage = "encourage"
    calm = "calm"


class NextStep(str, Enum):
    stay = "stay"
    next_exercise = "next_exercise"
    easier_exercise = "easier_exercise"
    refresh_topic = "refresh_topic"
    end_lesson = "end_lesson"


class MasteryState(str, Enum):
    new = "new"
    practising = "practising"
    understood = "understood"
    mastered = "mastered"


_NAME = re.compile(r"[^\W\d_](?:[^\W\d_]|[' -])*")


class TutorRequest(BaseModel):
    child_first_name: str = Field(min_length=1, max_length=30)
    age_profile: AgeProfile
    event: Event
    math_topic: str = Field("", max_length=80)
    math_level: int = Field(1, ge=1, le=5)
    exercise: str = Field("", max_length=200)
    child_answer: str = Field("", max_length=100)
    is_correct: Optional[bool] = None
    attempt_number: int = Field(1, ge=1)
    confidence: Confidence = Confidence.none
    last_session_summary: str = Field("", max_length=300)
    # additions
    child_id: str = Field("demo", max_length=64, pattern=r"^[A-Za-z0-9_-]+$")
    hints_used: int = Field(0, ge=0, le=2)
    age_group: Optional[AgeProfile] = None
    hint_text: str = Field("", max_length=300)
    success_text: str = Field("", max_length=300)
    correct_answer: str = Field("", max_length=100)
    child_message: str = Field("", max_length=300)


    @field_validator("child_first_name")
    @classmethod
    def _first_name_only(cls, value: str) -> str:
        value = value.strip()
        if not _NAME.fullmatch(value):
            raise ValueError("first name may only contain letters, spaces, hyphens and apostrophes")
        return value


class TutorResponse(BaseModel):
    message: str
    message_type: MessageType
    hint_level: int = 0
    show_hint_button: bool = False
    expression: Expression
    read_aloud: bool = False
    next_step: NextStep = NextStep.stay
    progress_note: str = ""
    # additions
    mastery_state: Optional[MasteryState] = None
    mastery_probability: Optional[float] = None
