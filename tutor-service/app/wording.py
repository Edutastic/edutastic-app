"""Age-aware Ollama wording for Felix's scripted, syllabus-grounded replies."""
from __future__ import annotations

import json
import urllib.request
from typing import Callable, Protocol

from .models import AgeProfile
from .profiles import PROFILES
from .safety import count_words, split_sentences

PostFn = Callable[[str, dict, float], dict]

DEFAULT_PERSONA = (
    "You are Felix, a friendly, patient AI math tutor for children aged 4–12. "
    "Help the child learn through the current syllabus exercise. Use the supplied lesson hint and feedback. "
    "Never reveal the correct answer before the child answers. Be warm, encouraging, and concise."
)


class Wording(Protocol):
    def rewrite(self, message: str, *, profile: AgeProfile, event: str, name: str) -> str: ...


def system_prompt(profile: AgeProfile, message: str = "", persona: str = "") -> str:
    child = PROFILES[profile]
    sentences = max(1, len(split_sentences(message))) if message else 1
    return (
        f"{persona.strip() or DEFAULT_PERSONA} "
        f"The child is {child.label}; use a {child.tone} tone. "
        f"Reply in no more than {sentences} sentence(s), and no sentence may exceed {child.max_sentence_words} words. "
        "Use the lesson information in the next message as context. Keep its teaching point, but speak naturally as Felix. "
        "Do not add a new problem, invent lesson facts, or reveal an answer that the child has not given. "
        "Return only Felix's short message to the child."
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
    def __init__(
        self,
        model: str,
        base_url: str = "http://localhost:11434",
        timeout: float = 30.0,
        post: PostFn = _http_post,
        think: bool | None = False,
        max_tokens: int = 120,
        persona: str = "",
    ) -> None:
        self.model = model
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self._post = post
        self.think = think
        self.max_tokens = max_tokens
        self.persona = persona

    def rewrite(self, message: str, *, profile: AgeProfile, event: str, name: str) -> str:
        payload = {
            "model": self.model,
            "stream": False,
            "options": {
                "temperature": 0.2,
                "num_predict": min(self.max_tokens, max(40, count_words(message) * 8)),
            },
            "messages": [
                {"role": "system", "content": system_prompt(profile, message, self.persona)},
                {"role": "user", "content": f"Child's name: {name}. Lesson context and teaching point: {message}"},
            ],
        }
        if self.think is not None:
            payload["think"] = self.think
        reply = self._post(f"{self.base_url}/api/chat", payload, self.timeout)
        text = reply["message"]["content"].strip()
        if not text:
            raise ValueError("model returned an empty reply")
        return text
