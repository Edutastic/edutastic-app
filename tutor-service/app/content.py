"""A tiny stand-in for the group's content layer.

In the real app, exercises, correct answers and hints come from the content
layer that a teammate builds. Until that exists, this bank lets the tutor be
tested. Replace find_exercise() with a call to the real content layer later.
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Optional

from .models import AgeProfile as A


@dataclass(frozen=True)
class Exercise:
    id: str
    age_profile: A
    topic: str
    question: str
    answer: str
    hints: tuple[str, str]  # level 1 nudge, level 2 bigger nudge; never the answer
    explanation: str  # shown after a correct answer


EXERCISES = [
    Exercise(
        "c45-1", A.AGE_4_5, "Counting to 10", "3 apples and 2 apples. How many?", "5",
        ("Count each apple.", "Start at 3. Count 2 more."),
        "Yes! 3 plus 2 is 5!",
    ),
    Exercise(
        "a67-1", A.AGE_6_8, "Addition to 20", "7 + 5 = ?", "12",
        ("Make 10 first. How many does 7 need?", "7 needs 3 to make 10. How many are left from 5?"),
        "Yes! 7 and 3 make 10. Then 2 more makes 12.",
    ),
    Exercise(
        "m89-1", A.AGE_9_10, "Multiplication tables", "6 x 4 = ?", "24",
        ("6 x 4 means 6 added 4 times.", "Try 6 + 6 first, then keep adding."),
        "Right! Four groups of 6: 6, 12, 18, 24.",
    ),
    Exercise(
        "e1012-1", A.AGE_11_12, "Two-step equations", "3x + 3 = 18. What is x?", "5",
        ("How can you remove the +3 from the left side?", "Whatever you do to one side, do to both sides."),
        "Correct. 3x + 3 = 18, so 3x = 15, so x = 5. Subtracting 3 from both sides isolates the x term.",
    ),
]


def _key(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip().lower())


def find_exercise(question: str, profile: A) -> Optional[Exercise]:
    for ex in EXERCISES:
        if ex.age_profile == profile and _key(ex.question) == _key(question):
            return ex
    return None


def normalise_answer(text: str) -> str:
    """'5', '5.0', ' x = 5 ' and '5,0' all become '5'. Fractions are not handled yet."""
    t = text.strip().lower().replace(",", ".")
    t = re.sub(r"^x\s*=\s*", "", t)
    try:
        return format(float(t), "g")
    except ValueError:
        return t


def is_correct_answer(ex: Exercise, child_answer: str) -> bool:
    return normalise_answer(child_answer) == normalise_answer(ex.answer)
