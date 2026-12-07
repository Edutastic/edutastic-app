# Edutastic AI tutor service (Hello World)

A small Python service for the tutor persona (working name: Tuli): one tutor, four age profiles
(4-5, 6-8, 9-10, 11-12). It follows the Design document (section 12 interface).

How it works: **scripted lines** decide what the tutor says. An **optional local
model** (Ollama) may only reword that line. Every message passes a **safety
check**; if the model fails or the check fails, the scripted line is used and
`message_type` is `"fallback"`. Mastery uses Bayesian Knowledge Tracing
(illustrative parameters, tune them during validation).

## Step 1: run it (no model needed)

```
pip install -r requirements.txt
python -m pytest -q          # verification: does it work
uvicorn app.main:app --reload
```

Open http://127.0.0.1:8000/docs and try POST /tutor/respond with:

```
{"child_first_name":"Mila","age_profile":"6-8","event":"answer_submitted",
 "exercise":"7 + 5 = ?","child_answer":"11","attempt_number":2}
```

Note: the API layer (`app/main.py`, `tests/test_api.py`) was written in a
sandbox without PyPI access, so it was **not run yet**. The core (23 tests) was.
Run the tests on your machine first and fix anything that fails.

## Step 2: add a local model (Ollama)

1. Install Ollama from ollama.com and pull a small model.
   Choose the tag yourself from the Ollama library; do not guess (Decision C).
2. Run the benchmark (20 prompts, 5 per age profile) and note the results:
   `python -m app.benchmark --model <tag>`
3. Use it in the service:
   `TUTOR_WORDING=ollama TUTOR_MODEL=<tag> uvicorn app.main:app`

The Ollama call is untested against a real server. Check `/api/chat` in the
Ollama docs for your version.

## Step plan

1. Hello World: tests pass, /docs works.
2. Mastery in SQLite (done, `app/store_sqlite.py`): run with `TUTOR_DB=progress.db uvicorn app.main:app`.
3. Connect the content layer: replace `find_exercise` in `app/content.py`.
4. Benchmark models, pick one, document the choice.
5. Integrate with the web app through `POST /tutor/respond`.
6. Validation: `python -m app.validate` runs T1-T13 from the Design document and prints PASS, FAIL or NOT RUN (add `--model <tag>` to include the model). T2, T11 and T13 need the app or real people.

## Trying the GitHub projects (references, not merged)

- DeepTutor (Apache-2.0): `pip install -U deeptutor`, `deeptutor init`,
  `deeptutor start` (or Docker, port 3782). Try it in its own virtual environment.
- OpenTutor (MIT, beta): FastAPI backend in `apps/api`, Ollama by default.
  Read its code for ideas; it has auth off by default and no child safeguards.
- Qwen3.8: the 27B model needs 16-19 GB at 4-bit, too big for a laptop demo.
  Smaller Qwen3.5 models (0.8B to 9B) are candidates for the benchmark.

Neither tutor project mentions children or age safety; keep your safety check.

## Changes to propose to the group (interface)

- Request: add `child_id`, `hints_used`.
- Response: add `mastery_state`, `mastery_probability`.
- Hint button appears after the second wrong attempt.
- Fallback = scripted message with `message_type: "fallback"`.

## Realisation log (copy per step)

| Step | Date | Tool / prompt used | What I did | Result | Matches design? |
|------|------|--------------------|------------|--------|-----------------|
|      |      |                    |            |        |                 |
