"""Decision C benchmark: 20 prompts (5 situations x 4 age profiles).

Run:  python -m app.benchmark --model <tag you pulled in Ollama>
Prints, per profile, how many replies passed the safety check, plus latency.
Read a few replies yourself too: the check cannot judge tone.
"""
from __future__ import annotations

import argparse
import time
from collections import defaultdict

from .dialogue import line
from .models import AgeProfile
from .safety import check
from .wording import OllamaWording

SITUATIONS = ["greeting", "encourage", "hint_offer", "explain_generic", "lesson_end"]


def build_cases() -> list[tuple[AgeProfile, str, str]]:
    return [(p, s, line(s, p, "Mila")) for p in AgeProfile for s in SITUATIONS]


def run_benchmark(wording, cases=None) -> list[dict]:
    rows = []
    for profile, situation, text in cases or build_cases():
        start = time.perf_counter()
        try:
            out = wording.rewrite(text, profile=profile, event=situation, name="Mila")
            error = ""
        except Exception as err:  # network, timeout, bad reply
            out, error = "", str(err)
        seconds = time.perf_counter() - start
        result = check(out, profile) if out else None
        rows.append({"profile": profile.value, "situation": situation, "input": text,
                     "output": out, "seconds": seconds, "error": error,
                     "ok": bool(result and result.ok),
                     "reasons": result.reasons if result else [error or "no output"]})
    return rows


def summary(rows: list[dict]) -> str:
    by = defaultdict(list)
    for r in rows:
        by[r["profile"]].append(r)
    out = ["profile  passed  avg seconds"]
    for prof, rs in by.items():
        out.append(f"{prof:<8} {sum(r['ok'] for r in rs)}/{len(rs)}    {sum(r['seconds'] for r in rs) / len(rs):.2f}")
    out.append(f"total    {sum(r['ok'] for r in rows)}/{len(rows)}")
    return "\n".join(out)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", required=True)
    ap.add_argument("--url", default="http://localhost:11434")
    ap.add_argument("--timeout", type=float, default=120.0)
    a = ap.parse_args()
    wording = OllamaWording(a.model, a.url, a.timeout)
    print("Warming up the model (the first call loads it into memory)...")
    try:
        wording.rewrite("Hi!", profile=AgeProfile.AGE_6_8, event="warmup", name="Mila")
    except Exception as err:
        print(f"Warm-up failed: {err}")
    rows = run_benchmark(wording)
    for r in rows:
        print(f"[{r['profile']}/{r['situation']}] {r['output'] or r['error']}  ({'ok' if r['ok'] else 'FAIL: ' + '; '.join(r['reasons'])})")
    print()
    print(summary(rows))


if __name__ == "__main__":
    main()
