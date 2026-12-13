"""Backtest pe piese Global Records (D19, pasul 3): adaugă trendul în data/processed/trends.json fără să le atingă pe celelalte.

De ce un script separat: build.py reface TOATE trendurile din data/raw/, iar datele brute ale trendurilor vechi
(PLB, Anxiety, Dame Un Grrr) sunt doar pe laptopul lui Matei. Aici construim doar piesele GR și le inserăm/actualizăm.

Același scor, același prag ca la celelalte trenduri (build.build_trend): nicio regulă nouă.

Rulare (din rădăcina proiectului):  python backend/pipeline/backtest_gr.py
Intrări: data/raw/radar_clipuri__track-11__6939799140717905922.json (100 de clipuri populare pe sunetul principal),
         data/raw/radar_sunete__track-11.json (sunetele piesei), data/curbe/google_trends_rampampam_worldwide_2021.csv,
         data/curbe/wikipedia_Rampampam.csv
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from backend.pipeline import build  # noqa: E402
from backend.pipeline.radar import CATALOG, load_sounds  # noqa: E402

BACKTESTS = [
    {
        "id": "rampampam",
        "name": "Rampampam",
        "artist": "Minelli",
        "track_id": "track-11",
        "title_match": "rampampam",
        "main_official_sound": "6939799140717905922",
        # sunetul principal + remixul Vadim Adamov & Hardphol (creat 27 apr 2021, cel mai vechi sunet cu clipuri devreme)
        "clip_files": ["radar_clipuri__track-11__6939799140717905922.json",
                       "radar_clipuri__track-11__6955771267681093634.json"],
        "clip_sounds": ["6939799140717905922", "6955771267681093634"],
        "google_trends_csv": "google_trends_rampampam_worldwide_2021.csv",
        "wikipedia_csv": "wikipedia_Rampampam.csv",
        "google_trends_label": "Google Trends (mondial, 2021)",
        "clips_since": "2021-01-01",
    },
]


def sounds_for(cfg: dict) -> list[dict]:
    """Sunetele piesei din căutarea radarului, în forma din /trends/{id} (fără username-uri)."""
    catalog = {t["id"]: t for t in json.loads(CATALOG.read_text(encoding="utf-8"))}
    main_created = build.sound_created(cfg["main_official_sound"])
    out = []
    for s in load_sounds(catalog[cfg["track_id"]]):
        created = s["created_date"]
        out.append({"sound_id": s["sound_id"], "title": s["title"], "author": s["author"], "kind": s["kind"],
                    "created_date": created, "videos": s["videos"],
                    "is_early": bool(created) and created < main_created.isoformat() and s["kind"] != "other_language"})
    return out


def main() -> None:
    data = json.loads(build.OUT.read_text(encoding="utf-8"))
    for cfg in BACKTESTS:
        raw = build.RAW / cfg["clip_files"][0]
        if not raw.exists():
            print(f"Lipsește {raw.name}: rulează colecteaza_radar.py (clipuri) pentru {cfg['track_id']}.")
            continue
        build.load_sounds = lambda c, clips, _cfg=cfg: sounds_for(_cfg)  # sunetele vin din radar, nu din sunete_populare.json
        trend = build.build_trend(cfg)
        first = min((w["week"] for w in trend["timeline"] if w["viral_clips"]), default=None)
        g_first = next((w["google_trends"] for w in trend["timeline"] if w["week"] == first), None)
        trend["backtest"]["notes"] = (
            f"{trend['backtest']['notes']} Eșantionul gratuit Apify dă max. 100 de clipuri pe sunet, cele mai populare; "
            f"primul clip din eșantion e din săptămâna {first}, când Google Trends era deja la {g_first:.0f}/100. "
            "Cu aceleași reguli și același prag (60), alerta NU vine înainte de vârf: nu l-am fi prins cu acest eșantion. "
            "Clipurile timpurii (martie–mai 2021) cer un plan Apify plătit (paginare dincolo de 100 de clipuri)."
            if first and g_first is not None and not trend["alert_date"] else trend["backtest"]["notes"])
        data["trends"] = [t for t in data["trends"] if t["id"] != cfg["id"]] + [trend]
        print(f"{trend['name']}: clipuri={trend['_sample_size']} scor={trend['early_score']} alertă={trend['alert_date']} "
              f"vârf={trend['peak_date']} ({trend['peak_source']}) avans={trend['lead_time_days']} zile")
    # D19: doar piesele Global Records apar în produs (tab-urile backtest-ului); celelalte rămân în date, marcate.
    gr = {cfg["id"] for cfg in BACKTESTS}
    for t in data["trends"]:
        t["global_records"] = t["id"] in gr
    build.OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"→ {build.OUT.relative_to(build.ROOT)}")


if __name__ == "__main__":
    main()
