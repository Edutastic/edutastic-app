"""The four age profiles (Design document, section 4)."""
from __future__ import annotations

from dataclasses import dataclass

from .models import AgeProfile


@dataclass(frozen=True)
class Profile:
    key: AgeProfile
    label: str
    max_sentence_words: int
    read_aloud: bool
    tone: str


PROFILES = {
    AgeProfile.AGE_4_5: Profile(
        AgeProfile.AGE_4_5, "ages 4-5", 5, True,
        "playful and warm, with very short simple words and lots of praise",
    ),
    AgeProfile.AGE_6_8: Profile(
        AgeProfile.AGE_6_8, "ages 6-8", 8, True,
        "friendly and enthusiastic, with short simple sentences",
    ),
    AgeProfile.AGE_9_10: Profile(
        AgeProfile.AGE_9_10, "ages 9-10", 12, False,
        "encouraging and curious, using simple math words",
    ),
    AgeProfile.AGE_11_12: Profile(
        AgeProfile.AGE_11_12, "ages 11-12", 20, False,
        "calm and mentor-like, using proper math terms and never childish",
    ),
}


TUTOR_NAME = "Tuli"  # working name; the group can still change it
