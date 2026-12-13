"""Colectează din Apify datele radarului (D19) pentru piesele din shared/catalog.json.

Doi pași (fiecare arată întâi planul și costul; cheltuie credit DOAR cu --run):
    python backend/pipeline/colecteaza_radar.py sunete                 # plan: căutarea sunetelor, câte o rulare pe piesă
    python backend/pipeline/colecteaza_radar.py sunete --run           # ~$0.07 / piesă
    python backend/pipeline/colecteaza_radar.py sunete --run track-11  # doar anumite piese
    python backend/pipeline/colecteaza_radar.py clipuri                # plan: ce sunete merită clipuri (din pasul 1)
    python backend/pipeline/colecteaza_radar.py clipuri --run --max 6  # ~$0.30 / sunet (max. 100 de clipuri pe rulare)
    python backend/pipeline/colecteaza_radar.py recente --run --n 50   # cele mai NOI clipuri (D21), ~$0.25 / piesă

Apoi:  python backend/pipeline/radar.py

Ce sunete aleg pentru clipuri (regulă fixă, înainte să vedem rezultatul): pentru fiecare piesă sunetul oficial
cel mai folosit și sunetele neoficiale create în ultimele 180 de zile, cele mai folosite (minim 500 de clipuri pe sunet). Peste --max, întâi
neoficialele recente (acolo apare alerta C), apoi oficialele pieselor noi, apoi restul.
GDPR: data/raw/ conține username-uri. Rămâne doar local (în .gitignore); radar.py le anonimizează.
"""
from __future__ import annotations

import json
import os
import sys
import time
from datetime import date, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from dotenv import load_dotenv  # noqa: E402

from backend.pipeline.colecteaza import run_actor  # noqa: E402
from backend.pipeline.radar import CATALOG, RAW, belongs_to_track, fold, classify_sound, load_raw, sound_created, track_age_years  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / ".env")

SOUND_ACTOR, SOUND_COST = "coregent~tiktok-sound-music-scraper", 0.07
RECENT_ACTOR, RECENT_PER_CLIP = "clockworks~tiktok-scraper", 0.005  # rezultat $0.0037 + sortare LATEST $0.0013 (plan Free)
RECENT_CLIPS = 50
CLIP_ACTOR, CLIP_COST = "xmolodtsov~tiktok-sound-scraper", 0.30
RECENT_DAYS = 180
MIN_USES = 500  # sub atâtea clipuri pe sunet nu merită 0,30$: n-avem ce măsura


def sound_job(track: dict) -> dict:
    return {
        "inputMode": "sounds", "sounds": [track.get("search_query") or f"{track['title']} {track['artist']}"],
        "maxSounds": 15, "maxVideosPerSound": 1, "includeSoundSummary": True, "includeVideoFields": False,
        "enrichCreators": False, "downloadCovers": False,
    }


def recent_job(track: dict, n: int) -> dict:
    """Cele mai NOI clipuri găsite la căutarea piesei (sortare LATEST), cu sunetul fiecăruia (D21)."""
    # Fără diacritice: cu „pământ rareș” căutarea TikTok a întors clipuri fără legătură (13 dec).
    q = track.get("search_query") or fold(f"{track['title']} {track['artist'].split('&')[0].split(' feat')[0].strip()}")
    return {"searchQueries": [q], "searchSection": "/video", "resultsPerPage": n, "maxItems": n,
            "videoSearchSorting": "LATEST", "shouldDownloadVideos": False, "shouldDownloadCovers": False,
            "shouldDownloadSubtitles": False, "shouldDownloadSlideshowImages": False}


def clip_job(sound_id: str) -> dict:
    return {"musics": [sound_id], "resultsPerPage": 100, "maxItems": 100, "proxyConfiguration": {"useApifyProxy": True}}


def pick_sounds(catalog: list[dict], limit: int) -> list[tuple]:
    """(prioritate, track_id, sound_id, motiv), în ordinea în care merită cheltuit creditul."""
    today = date.today()
    picks = []
    for track in catalog:
        rows = load_raw(f"radar_sunete__{track['id']}.json")
        if not rows:
            continue
        sounds = []
        for r in rows:
            sid = str(r.get("soundId") or "")
            if not sid:
                continue
            kind, official = classify_sound(r.get("soundTitle") or "", r.get("soundAuthor") or "", track,
                                            bool(r.get("soundIsOriginal")))
            if not belongs_to_track(r.get("soundTitle") or "", kind, sound_created(sid), track,
                                    r.get("soundAuthor") or "", official):
                continue
            sounds.append((sid, official, int(r.get("soundUsageCount") or 0), sound_created(sid)))
        sounds = [s for s in sounds if s[2] >= MIN_USES]
        official = sorted((s for s in sounds if s[1]), key=lambda s: -s[2])[:1]
        recent_unofficial = sorted((s for s in sounds if not s[1] and s[3] and s[3] >= today - timedelta(days=RECENT_DAYS)),
                                   key=lambda s: -s[2])[:2]
        age = track_age_years(track, today) or 99
        for s in recent_unofficial:
            picks.append((0, -s[2], track["id"], s[0], f"neoficial recent, {s[2]:,} clipuri"))
        for s in official:
            picks.append((1 if age <= 2 else 2, -s[2], track["id"], s[0], f"oficial, {s[2]:,} clipuri"))
    picks.sort(key=lambda p: (p[0], p[1]))
    picks = [p[:1] + p[2:] for p in picks]
    done = {p.name for p in RAW.glob("radar_clipuri__*.json")} if RAW.exists() else set()
    return [p for p in picks if f"radar_clipuri__{p[1]}__{p[2]}.json" not in done][:limit]


def main() -> None:
    args = sys.argv[1:]
    step = args[0] if args and args[0] in ("sunete", "clipuri", "recente") else None
    if not step:
        sys.exit(__doc__)
    run = "--run" in args
    limit = int(args[args.index("--max") + 1]) if "--max" in args else 6
    only = [a for a in args[1:] if a.startswith("track-")]
    catalog = [t for t in json.loads(CATALOG.read_text(encoding="utf-8")) if not only or t["id"] in only]

    n_recent = int(args[args.index("--n") + 1]) if "--n" in args else RECENT_CLIPS
    if step == "recente":
        # Implicit: piesele care au deja clipuri colectate (au ritmul normal al sunetului oficial).
        have = {p.name.split("__")[1] for p in RAW.glob("radar_clipuri__*.json")} if RAW.exists() else set()
        chosen = [t for t in catalog if only or t["id"] in have]
        jobs = [(f"radar_recente__{t['id']}.json", RECENT_ACTOR, recent_job(t, n_recent), RECENT_PER_CLIP * n_recent + 0.001)
                for t in chosen]
    elif step == "sunete":
        jobs = [(f"radar_sunete__{t['id']}.json", SOUND_ACTOR, sound_job(t), SOUND_COST) for t in catalog]
    else:
        jobs = [(f"radar_clipuri__{tid}__{sid}.json", CLIP_ACTOR, clip_job(sid), CLIP_COST)
                for _, tid, sid, _ in pick_sounds(catalog, limit)]
        for _, tid, sid, why in pick_sounds(catalog, limit):
            print(f"  {tid}: sunetul {sid} ({why})")
        if not jobs:
            print("Nimic de colectat: rulează întâi pasul „sunete” (sau clipurile sunt deja colectate).")
            return

    print("Plan:")
    for name, actor, _, cost in jobs:
        print(f"  data/raw/{name}  ← {actor.replace('~', '/')}  (~${cost:.2f})")
    print(f"Cost estimat: ~${sum(j[3] for j in jobs):.2f} din creditul Apify.")
    if not run:
        print("Nu am rulat nimic. Adaugă --run ca să colectezi.")
        return
    # Alte conturi Apify (opțional): APIFY_TOKEN_2, APIFY_TOKEN_3 … alese cu APIFY_ACCOUNT=2, 3 …
    acc = os.environ.get("APIFY_ACCOUNT", "1")
    token = os.environ.get("APIFY_TOKEN" if acc == "1" else f"APIFY_TOKEN_{acc}")
    if not token:
        sys.exit("Lipsește APIFY_TOKEN în .env.")
    RAW.mkdir(parents=True, exist_ok=True)
    for name, actor, payload, _ in jobs:
        t0 = time.time()
        try:
            items = run_actor(actor, payload, token)
        except Exception as e:  # o piesă care pică nu oprește restul
            print(f"  ❌ {name}: {e}")
            continue
        (RAW / name).write_text(json.dumps(items, ensure_ascii=False), encoding="utf-8")
        print(f"  ✅ {name}: {len(items)} rezultate în {time.time() - t0:.0f}s")
    print("Gata. Urmează: python backend/pipeline/radar.py" if step == "clipuri"
          else "Gata. Urmează: python backend/pipeline/colecteaza_radar.py clipuri")


if __name__ == "__main__":
    main()
