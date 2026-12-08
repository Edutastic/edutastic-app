"""FastAPI layer. Run: uvicorn app.main:app --reload  (needs requirements.txt)."""
from __future__ import annotations

import os

from fastapi import FastAPI, HTTPException

from .models import TutorRequest, TutorResponse
from .tutor import TutorService
from .wording import OllamaWording


def build_service() -> TutorService:
    wording = None
    if os.getenv("TUTOR_WORDING", "").lower() == "ollama":
        model = os.getenv("TUTOR_MODEL")
        if not model:
            raise RuntimeError("Set TUTOR_MODEL to a model you pulled in Ollama (see README).")
        wording = OllamaWording(
            model,
            os.getenv("OLLAMA_URL", "http://host.docker.internal:11434"),
            timeout=float(os.getenv("OLLAMA_TIMEOUT", "30")),
            max_tokens=int(os.getenv("OLLAMA_MAX_TOKENS", "120")),
            persona=os.getenv("FELIX_SYSTEM_PROMPT", ""),
        )
    store = None
    if os.getenv("TUTOR_DB"):
        from .store_sqlite import SqliteProgressStore
        store = SqliteProgressStore(os.getenv("TUTOR_DB"))
    return TutorService(wording=wording, store=store, log_path=os.getenv("TUTOR_LOG"))


app = FastAPI(title="Edutastic tutor service")
service = build_service()


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "wording": service.wording is not None}


@app.post("/tutor/respond", response_model=TutorResponse)
def respond(req: TutorRequest) -> TutorResponse:
    try:
        return service.respond(req)
    except ValueError as err:
        raise HTTPException(status_code=422, detail=str(err))


@app.get("/tutor/log")
def log() -> list[dict]:
    return service.log[-50:]
