"""API-ul Trend Radar. Contract: shared/api.md

Pornire (din rădăcina proiectului):
    .venv/bin/uvicorn backend.app.main:app --reload --port 8000
"""
from __future__ import annotations

import json
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

ROOT = Path(__file__).resolve().parents[2]
TRENDS_FILE = ROOT / "data" / "processed" / "trends.json"
CATALOG_FILE = ROOT / "shared" / "catalog.json"
CONTROL_FILE = ROOT / "data" / "processed" / "control.json"

LIST_FIELDS = ("id", "name", "artist", "platforms", "status", "early_score", "alert_date", "peak_date",
               "lead_time_days", "sounds_count", "total_videos", "sparkline", "global_records")
DETAIL_EXCLUDE = ("backtest",)

app = FastAPI(title="Trend Radar API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def load_trends() -> list[dict]:
    """Citit la fiecare cerere: după `build.py`, datele noi apar fără restart."""
    if not TRENDS_FILE.exists():
        raise HTTPException(500, "Lipsește data/processed/trends.json. Rulează backend/pipeline/build.py.")
    trends = json.loads(TRENDS_FILE.read_text(encoding="utf-8"))["trends"]
    return sorted(trends, key=lambda t: t["early_score"], reverse=True)


def find_trend(trend_id: str) -> dict:
    trend = next((t for t in load_trends() if t["id"] == trend_id), None)
    if trend is None:
        raise HTTPException(404, f"Trendul „{trend_id}” nu există.")
    return trend


@app.get("/trends")
def list_trends() -> list[dict]:
    return [{k: t[k] for k in LIST_FIELDS} for t in load_trends()]


@app.get("/trends/{trend_id}")
def get_trend(trend_id: str) -> dict:
    trend = find_trend(trend_id)
    return {k: v for k, v in trend.items() if k not in DETAIL_EXCLUDE and not k.startswith("_")}


@app.get("/backtest/{trend_id}")
def get_backtest(trend_id: str) -> dict:
    return find_trend(trend_id)["backtest"]


@app.get("/catalog")
def get_catalog() -> list[dict]:
    return json.loads(CATALOG_FILE.read_text(encoding="utf-8")) if CATALOG_FILE.exists() else []


@app.get("/control")
def get_control() -> list[dict]:
    """Grupul de control (backend/pipeline/control.py): sunete care n-au explodat, același scor și prag."""
    return json.loads(CONTROL_FILE.read_text(encoding="utf-8")) if CONTROL_FILE.exists() else []


@app.get("/health")
def health() -> dict:
    return {"ok": True, "trends": len(load_trends())}


# POST /brief și POST /brief/stream (backend/app/brief.py, Pista A, D16).
# Import explicit: dacă brief.py are o eroare, API-ul NU pornește în tăcere fără brief.
from backend.app import brief  # noqa: E402

app.include_router(brief.router)

# Radarul catalogului (D19): GET /radar, GET /radar/{track_id}, POST /plan, POST /plan/stream.
from backend.app import radar  # noqa: E402

app.include_router(radar.router)
