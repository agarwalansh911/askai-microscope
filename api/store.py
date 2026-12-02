"""SQLite ledger and answer cache for Phase 3 traceability.

Every answer is recorded with the four versions that define it:
app, model (+ hash), prompt and reference card.  A small answer cache makes
repeated image+question pairs instant.  Both live under /data so they survive
container updates.
"""
import os
import sqlite3
import threading
from datetime import datetime, timezone
from pathlib import Path

DB_PATH = Path(os.environ.get("ASKAI_DB_PATH", "/data/askai.db"))
DB_PATH.parent.mkdir(parents=True, exist_ok=True)
_lock = threading.Lock()


def _conn():
    con = sqlite3.connect(str(DB_PATH), check_same_thread=False, timeout=10)
    con.execute("PRAGMA journal_mode=WAL")
    return con


def init_db():
    with _lock:
        con = _conn()
        try:
            con.execute("""
                CREATE TABLE IF NOT EXISTS answers (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    ts TEXT NOT NULL,
                    app_version TEXT, api_version TEXT,
                    model TEXT, model_hash TEXT,
                    prompt_version TEXT, reference_card TEXT,
                    question TEXT, latency_s REAL,
                    warnings TEXT, cached INTEGER DEFAULT 0,
                    queue_waiting INTEGER DEFAULT 0
                )
            """)
            con.execute("""
                CREATE TABLE IF NOT EXISTS cache (
                    key TEXT PRIMARY KEY, answer TEXT NOT NULL, created TEXT NOT NULL
                )
            """)
            con.commit()
        finally:
            con.close()


def record(app_version, api_version, model, model_hash, prompt_version,
           reference_card, question, latency_s, warnings, cached=0, queue_waiting=0):
    with _lock:
        con = _conn()
        try:
            con.execute("""
                INSERT INTO answers (ts, app_version, api_version, model, model_hash,
                    prompt_version, reference_card, question, latency_s, warnings,
                    cached, queue_waiting)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
            """, (datetime.now(timezone.utc).isoformat(), app_version, api_version,
                  model, model_hash, prompt_version, reference_card, question,
                  latency_s, " | ".join(warnings or []), int(bool(cached)), queue_waiting))
            con.commit()
        finally:
            con.close()


def cache_get(key):
    with _lock:
        con = _conn()
        try:
            row = con.execute("SELECT answer FROM cache WHERE key=?", (key,)).fetchone()
            return row[0] if row else None
        finally:
            con.close()


def cache_put(key, answer):
    with _lock:
        con = _conn()
        try:
            con.execute("INSERT OR REPLACE INTO cache (key, answer, created) VALUES (?,?,?)",
                        (key, answer, datetime.now(timezone.utc).isoformat()))
            con.commit()
        finally:
            con.close()


def purge():
    """Delete the answer ledger and cache (student-derived AI data)."""
    with _lock:
        con = _conn()
        try:
            con.execute("DELETE FROM answers")
            con.execute("DELETE FROM cache")
            con.commit()
            return True
        finally:
            con.close()


def stats():
    with _lock:
        con = _conn()
        try:
            row = con.execute("""
                SELECT COUNT(*), SUM(cached), ROUND(AVG(latency_s),1)
                FROM answers
            """).fetchone()
            return {"answers": row[0] or 0, "cached": row[1] or 0,
                    "avg_latency_s": row[2] or 0}
        finally:
            con.close()
