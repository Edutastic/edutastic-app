"""Optional language-model wording through a local Ollama server.

The tutor works without this. When enabled, the model only REWORDS a scripted
message; every result still goes through app.safety.check, and on any error or
failed check the tutor uses the scripted message instead.

Uses only the Python standard library for HTTP. The request shape follows
Ollama's /api/chat endpoint; check it against the Ollama docs for your version.
"""
from __future__ import annotations

import json
import urllib.request
from typing import Callable, Protocol

from .models import AgeProfile
from .profiles import PROFILES
from .safety import count_words, split_sentences

PostFn = Callable[[str, dict, float], dict]


class Wording(Protocol):
    def rewrite(self, message: str, *, profile: AgeProfile, event: str, name: str) -> str: ...


def system_prompt(profile: AgeProfile, message: str = "") -> str:
    p = PROFILES[profile]
    sentences = max(1, len(split_sentences(message))) if message else 2
    return (
        f"You reword one message from a math tutor to a child, {p.label}. "
        f"Tone: {p.tone}. "
        f"Reply with exactly {sentences} sentence(s), each at most {p.max_sentence_words} words. "
        "Keep the same meaning. Do not add new ideas, questions, numbers, math problems or examples. "
        "Do not praise the child unless the message already does. "
        "Reply with the reworded message only."
    )


def _http_post(url: str, payload: dict, timeout: float) -> dict:
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return json.loads(response.read().decode("utf-8"))


class OllamaWording:
    def __init__(self, model: str, base_url: str = "http://localhost:11434",
                 timeout: float = 8.0, post: PostFn = _http_post,
                 think: bool | None = False, max_tokens: int = 120) -> None:
        self.model = model
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self._post = post
        # Some models (Qwen3 family) "think" before answering, which is slow.
        # think=False asks Ollama to skip that; None leaves the model default.
        self.think = think
        self.max_tokens = max_tokens

    def rewrite(self, message: str, *, profile: AgeProfile, event: str, name: str) -> str:
        payload = {
            "model": self.model,
            "stream": False,
            "options": {"temperature": 0.3, "num_predict": min(self.max_tokens, max(30, count_words(message) * 4))},
            "messages": [
                {"role": "system", "content": system_prompt(profile, message)},
                {"role": "user", "content": message},
            ],
        }
        if self.think is not None:
            payload["think"] = self.think
        reply = self._post(f"{self.base_url}/api/chat", payload, self.timeout)
        text = reply["message"]["content"].strip()
        if not text:
            raise ValueError("model returned an empty reply")
        return text
