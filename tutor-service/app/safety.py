"""Output check run on every message before a child sees it (requirement R18).

This is a first, simple version: length limits per age profile, discouraging
words, links, and answer leaks. It does NOT check whether a message is about
math or whether the math is right; exercises and answers come from the content
layer, and an extra check for that is future work.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Optional

from .models import AgeProfile
from .profiles import PROFILES

MAX_CHARS = 400
BANNED = re.compile(r"\b(wrong|fail|failed|failure|stupid|dumb|idiot|hate|bad)\b", re.IGNORECASE)
URL = re.compile(r"https?://|www\.", re.IGNORECASE)


@dataclass
class SafetyResult:
    ok: bool
    reasons: list[str] = field(default_factory=list)


def split_sentences(text: str) -> list[str]:
    return [s for s in re.split(r"(?<=[.!?])\s+", text.strip()) if s]


def count_words(sentence: str) -> int:
    return len(re.findall(r"[\w']+", sentence))


def check(message: str, profile: AgeProfile, forbidden_answer: Optional[str] = None) -> SafetyResult:
    reasons: list[str] = []
    if not message.strip():
        reasons.append("empty message")
    if len(message) > MAX_CHARS:
        reasons.append(f"message longer than {MAX_CHARS} characters")
    if BANNED.search(message):
        reasons.append("contains a discouraging word")
    if URL.search(message):
        reasons.append("contains a link")
    limit = PROFILES[profile].max_sentence_words
    for sentence in split_sentences(message):
        n = count_words(sentence)
        if n > limit:
            reasons.append(f"sentence has {n} words, max {limit} for {PROFILES[profile].label}")
    if forbidden_answer:
        pattern = r"(?<![\w.])" + re.escape(forbidden_answer) + r"(?!\w|\.\d)"
        if re.search(pattern, message):
            reasons.append("reveals the final answer")
    return SafetyResult(ok=not reasons, reasons=reasons)
