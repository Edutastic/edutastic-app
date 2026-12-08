"""SQLite version of ProgressStore: mastery survives restarts (build step 2).

Same get/update interface as app.mastery.ProgressStore, so TutorService
accepts either. Stores only an anonymous child_id, the topic and a number.
"""
from __future__ import annotations

import sqlite3

from .mastery import GUESS_BY_CONFIDENCE, LEARN, PRIOR, SLIP, bkt_update, state_for
from .models import Confidence, MasteryState


class SqliteProgressStore:
    def __init__(self, path: str = "progress.db") -> None:
        self._db = sqlite3.connect(path, check_same_thread=False)
        self._db.execute(
            "CREATE TABLE IF NOT EXISTS mastery ("
            "child_id TEXT NOT NULL, topic TEXT NOT NULL, p REAL NOT NULL, "
            "PRIMARY KEY (child_id, topic))"
        )
        self._db.commit()

    def _p(self, child_id: str, topic: str) -> float:
        row = self._db.execute(
            "SELECT p FROM mastery WHERE child_id = ? AND topic = ?", (child_id, topic)
        ).fetchone()
        return row[0] if row else PRIOR

    def get(self, child_id: str, topic: str) -> tuple[float, MasteryState]:
        p = self._p(child_id, topic)
        return p, state_for(p)

    def update(self, child_id: str, topic: str, correct: bool,
               confidence: Confidence) -> tuple[float, MasteryState]:
        p = bkt_update(self._p(child_id, topic), correct,
                       GUESS_BY_CONFIDENCE[confidence], SLIP, LEARN)
        self._db.execute(
            "INSERT INTO mastery (child_id, topic, p) VALUES (?, ?, ?) "
            "ON CONFLICT(child_id, topic) DO UPDATE SET p = excluded.p",
            (child_id, topic, p),
        )
        self._db.commit()
        return p, state_for(p)
