"""Mastery tracking with Bayesian Knowledge Tracing (Research Document, section 4).

Parameter values are illustrative starting points, not measured. Tune them
during validation. Simplification: state labels come from the probability
alone; the Design/Research documents also ask for a passed follow-up question
before 'understood' and a review after a break before 'mastered'.
"""
from __future__ import annotations

from dataclasses import dataclass

from .models import Confidence, MasteryState

PRIOR = 0.30
LEARN = 0.15
SLIP = 0.10
# A child who says "guessing" is more likely to be right by luck.
GUESS_BY_CONFIDENCE = {
    Confidence.sure: 0.10,
    Confidence.none: 0.20,
    Confidence.not_sure: 0.30,
    Confidence.guessing: 0.50,
}


def bkt_update(p: float, correct: bool, guess: float, slip: float, learn: float) -> float:
    """One BKT step: update P(mastered) from the answer, then allow for learning."""
    if correct:
        evidence = p * (1 - slip) / (p * (1 - slip) + (1 - p) * guess)
    else:
        evidence = p * slip / (p * slip + (1 - p) * (1 - guess))
    return evidence + (1 - evidence) * learn


def state_for(p: float) -> MasteryState:
    if p >= 0.95:
        return MasteryState.mastered
    if p >= 0.80:
        return MasteryState.understood
    if p >= 0.30:
        return MasteryState.practising
    return MasteryState.new


@dataclass
class ProgressStore:
    """In-memory progress per (child_id, topic). Replace with SQLite in step 2."""

    def __post_init__(self) -> None:
        self._p: dict[tuple[str, str], float] = {}

    def get(self, child_id: str, topic: str) -> tuple[float, MasteryState]:
        p = self._p.get((child_id, topic), PRIOR)
        return p, state_for(p)

    def update(self, child_id: str, topic: str, correct: bool, confidence: Confidence) -> tuple[float, MasteryState]:
        p = self._p.get((child_id, topic), PRIOR)
        p = bkt_update(p, correct, GUESS_BY_CONFIDENCE[confidence], SLIP, LEARN)
        self._p[(child_id, topic)] = p
        return p, state_for(p)
