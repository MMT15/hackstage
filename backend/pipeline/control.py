"""Grup de control: rulează EXACT același scor și același prag pe sunete care n-au explodat.

Fiecare control folosește configurația piesei lui (aceeași curbă Google, același sunet oficial principal),
doar clipurile vin de pe sunetul de control. Nu schimbăm nicio regulă.

Rulare: .venv/bin/python backend/pipeline/control.py   →  data/processed/control.json
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from backend.pipeline.build import CONFIG, OUT, THRESHOLD, build_trend, load_clips  # noqa: E402

CONTROLS = [
    # (id, nume, trendul piesei, fișier brut, sunetul de control, clipuri totale pe sunet la colectare)
    ("control-dame-sandaru", "Dame Un Grrr (cover Sandaru Sathsara)", "dame-un-grrr",
     "control_dame_sandaru.json", "7520866064209790977", 3805),
    ("control-anxiety-full", "Anxiety Doechii Full Version", "anxiety",
     "control_anxiety_full.json", "7476580210985437998", 1542),
]


def main() -> None:
    configs = {c["id"]: c for c in json.loads(CONFIG.read_text(encoding="utf-8"))}
    out = []
    for cid, name, trend_id, raw, sound, total in CONTROLS:
        cfg = dict(configs[trend_id], id=cid, name=name, clip_files=[raw], clip_sounds=[sound])
        clips = load_clips(cfg)
        t = build_trend(cfg)
        max_score = max((w["early_score"] for w in t["timeline"]), default=0)
        # Scorul pe săptămâni, pentru replay-ul din /predictie. Fără date personale: doar agregate.
        timeline = [{"week": w["week"], "viral_clips": w["viral_clips"], "early_score": w["early_score"],
                     "google_trends": w["google_trends"]} for w in t["timeline"]]
        out.append({"id": cid, "name": name, "song_trend": trend_id, "sound_total_videos": total,
                    "clips": len(clips), "max_early_score": max_score, "threshold": THRESHOLD,
                    "alert": t["alert_date"], "false_alarm": t["alert_date"] is not None,
                    "timeline": timeline})
        print(f"{name}: {len(clips)} clipuri, scor maxim {max_score} (prag {THRESHOLD}), "
              f"alertă: {t['alert_date'] or 'nu'}")
    dest = OUT.with_name("control.json")
    dest.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"→ {dest}")


if __name__ == "__main__":
    main()
