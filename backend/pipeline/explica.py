"""Generează `explanation` („De ce crește”) pentru fiecare trend, cu Claude Opus 5.5.

Rulare (o dată, după build.py; are nevoie de ANTHROPIC_API_KEY în .env):
    .venv/bin/python backend/pipeline/explica.py            # doar trendurile fără explicație
    .venv/bin/python backend/pipeline/explica.py --force    # le regenerează pe toate

Rezultatul se salvează în data/processed/explanations.json (în git), iar build.py îl include în trends.json.
Așa API-ul nu apelează AI-ul la fiecare cerere, iar demo-ul merge și fără rețea.
GDPR: la AI trimitem doar date agregate (semnale, sunete, date, scor). Fără username-uri, fără ID-uri de postări.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import anthropic
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[2]
TRENDS = ROOT / "data" / "processed" / "trends.json"
OUT = ROOT / "data" / "processed" / "explanations.json"
COST_LOG = ROOT / "data" / "cache" / "cost_ai.log"
load_dotenv(ROOT / ".env")

MODEL = "claude-opus-5-5"
SYSTEM = """Ești analistul de trenduri al unei case de discuri. Primești datele agregate ale unui trend TikTok
detectat de radarul nostru. Scrii explicația „De ce crește”: 2–3 propoziții în română, pentru un manager de artist.
Spui ce e trendul (ce fac oamenii cu sunetul, din ce reiese din date) și de ce radarul l-a prins devreme.
Folosești DOAR cifrele și datele primite; nu inventa cifre, procente, nume de creatori sau evenimente.
Dacă datele nu spun ceva, nu-l afirma. Fără titlu, fără liste, fără markdown.
Maximum 60 de cuvinte. Datele le scrii în română („22 aprilie 2025”), nu „2025-04-22”."""


def facts(t: dict) -> dict:
    return {
        "nume": t["name"], "artist": t["artist"], "scor_early": t["early_score"], "stare": t["status"],
        "alerta": t["alert_date"], "varf": t["peak_date"], "lead_time_zile": t["lead_time_days"],
        "semnale": [{"semnal": s["label"], "valoare": s["value"], "data": s.get("date")} for s in t["signals"]],
        "sunete": [{"titlu": s["title"], "tip": s["kind"], "creat": s["created_date"], "clipuri": s["videos"],
                    "timpuriu": s["is_early"]} for s in t["sounds"]],
    }


def explain(client: anthropic.Anthropic, t: dict) -> str:
    msg = client.beta.messages.create(
        model=MODEL, max_tokens=3000,  # plafon: cel mult ~$0.06 la ieșire
        betas=["server-side-fallback-2026-07-01"], fallbacks="default",
        output_config={"effort": "medium"},
        system=SYSTEM,
        messages=[{"role": "user", "content": json.dumps(facts(t), ensure_ascii=False, indent=1)}],
    )
    u = msg.usage
    cost = (u.input_tokens * 4.00 + u.output_tokens * 20.00) / 1_000_000  # Claude Opus 5.5, $ / 1M tokeni
    COST_LOG.parent.mkdir(parents=True, exist_ok=True)
    with open(COST_LOG, "a", encoding="utf-8") as f:
        f.write(f"explicatie {t['id']}\tin={u.input_tokens}\tout={u.output_tokens}\t${cost:.4f}\n")
    if msg.stop_reason in ("refusal", "max_tokens"):
        raise RuntimeError(f"{t['id']}: răspuns oprit ({msg.stop_reason})")
    return next(b.text for b in msg.content if b.type == "text").strip()


def main() -> None:
    force = "--force" in sys.argv
    trends = json.loads(TRENDS.read_text(encoding="utf-8"))["trends"]
    done = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    client = anthropic.Anthropic()
    for t in trends:
        if t["id"] in done and not force:
            print(f"= {t['id']}: există deja")
            continue
        done[t["id"]] = explain(client, t)
        print(f"+ {t['id']}: {done[t['id']][:90]}…")
        OUT.write_text(json.dumps(done, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"→ {OUT.relative_to(ROOT)}. Rulează din nou build.py ca explicațiile să intre în trends.json.")


if __name__ == "__main__":
    main()
