"""Colectează din Apify datele brute TikTok folosite de pipeline (data/raw/*.json).

Parametrii sunt exact cei ai rulărilor din 10–12 dec 2026 (luați din istoricul Apify), deci datele se refac identic
(în limita a ce servește TikTok în ziua rulării).

Rulare (din rădăcina proiectului; are nevoie de APIFY_TOKEN în .env):
    .venv/bin/python backend/pipeline/colecteaza.py              # DOAR arată planul și costul estimat (nu cheltuie nimic)
    .venv/bin/python backend/pipeline/colecteaza.py --run        # rulează tot (~$1.7 din creditul Apify)
    .venv/bin/python backend/pipeline/colecteaza.py --run plb_2022_500 anxiety_feb14   # doar anumite fișiere

După colectare:  .venv/bin/python backend/pipeline/build.py
GDPR: data/raw/ conține username-uri reale. Rămâne doar local (în .gitignore); build.py le hash-uiește.
"""
from __future__ import annotations

import json
import os
import sys
import time
import urllib.request
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
load_dotenv(ROOT / ".env")

# fișier -> (actor, input, cost estimat în $, la prețurile planului Free din dec 2026)
JOBS: dict[str, tuple[str, dict, float]] = {
    # Căutare TikTok: găsește clipurile și ID-urile sunetelor pentru cele 3 piese.
    "cautare_sunete": ("clockworks~tiktok-scraper", {
        "searchQueries": ["pretty little baby connie francis", "doechii anxiety", "dame un grrr fantomel"],
        "resultsPerPage": 10, "shouldDownloadVideos": False, "shouldDownloadCovers": False,
        "shouldDownloadSubtitles": False, "shouldDownloadSlideshowImages": False,
    }, 0.11),
    # Câte 40 de clipuri de pe 5 sunete (oficiale + „sunet original” Fantomel).
    "test_sunete": ("clockworks~tiktok-sound-scraper", {
        "musics": ["7146370280443627521", "7504108759648995345", "7474209817062574850",
                   "7514238209585448977", "7506848319139678998"],
        "resultsPerPage": 40, "shouldDownloadVideos": False, "shouldDownloadCovers": False,
        "downloadSubtitlesOptions": "NEVER_DOWNLOAD_SUBTITLES", "shouldDownloadSlideshowImages": False,
    }, 1.00),
    # Toate sunetele populare ale fiecărei piese (fragmentarea trendului), cu numărul de clipuri.
    "sunete_populare": ("coregent~tiktok-sound-music-scraper", {
        "inputMode": "sounds", "sounds": ["pretty little baby connie francis", "anxiety doechii", "dame un grrr"],
        "maxSounds": 15, "maxVideosPerSound": 1, "includeSoundSummary": True, "includeVideoFields": False,
        "enrichCreators": False, "downloadCovers": False,
    }, 0.20),
    # Cele mai populare 100 de clipuri de pe sunetul din 2022 al „Pretty Little Baby” (planul Free dă max. 100).
    "plb_2022_500": ("xmolodtsov~tiktok-sound-scraper", {
        "musics": ["7146370280443627521"], "resultsPerPage": 500, "maxItems": 500,
        "includeSoundSummary": True, "proxyConfiguration": {"useApifyProxy": True},
    }, 0.30),
    # Cele mai populare 100 de clipuri de pe cel mai vechi sunet oficial „Anxiety” (14 feb 2025).
    "anxiety_feb14": ("xmolodtsov~tiktok-sound-scraper", {
        "musics": ["7471355364306668310"], "resultsPerPage": 100, "maxItems": 100,
        "proxyConfiguration": {"useApifyProxy": True},
    }, 0.30),
    # Grup de control (12 dec): sunete ale acelorași piese, create în timpul boom-ului, rămase sub 5.000 de clipuri.
    # Criteriu fixat dinainte: cel mai folosit astfel de sunet pentru fiecare piesă (din sunete_populare.json).
    "control_dame_sandaru": ("xmolodtsov~tiktok-sound-scraper", {
        "musics": ["7520866064209790977"], "resultsPerPage": 100, "maxItems": 100,
        "proxyConfiguration": {"useApifyProxy": True},
    }, 0.30),
    "control_anxiety_full": ("xmolodtsov~tiktok-sound-scraper", {
        "musics": ["7476580210985437998"], "resultsPerPage": 100, "maxItems": 100,
        "proxyConfiguration": {"useApifyProxy": True},
    }, 0.30),
}


def run_actor(actor: str, payload: dict, token: str) -> list:
    url = f"https://api.apify.com/v2/acts/{actor}/run-sync-get-dataset-items?timeout=290"
    req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), method="POST",
                                 headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=320) as r:
        data = json.loads(r.read().decode("utf-8"))
    if not isinstance(data, list):
        raise RuntimeError(f"{actor}: răspuns neașteptat: {str(data)[:200]}")
    return data


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    names = args or list(JOBS)
    unknown = [n for n in names if n not in JOBS]
    if unknown:
        sys.exit(f"Fișiere necunoscute: {unknown}. Disponibile: {list(JOBS)}")
    total = sum(JOBS[n][2] for n in names)
    print("Plan:")
    for n in names:
        print(f"  data/raw/{n}.json  ← {JOBS[n][0].replace('~', '/')}  (~${JOBS[n][2]:.2f})")
    print(f"Cost estimat: ~${total:.2f} din creditul Apify.")
    if "--run" not in sys.argv:
        print("Nu am rulat nimic. Adaugă --run ca să colectezi.")
        return
    token = os.environ.get("APIFY_TOKEN")
    if not token:
        sys.exit("Lipsește APIFY_TOKEN în .env.")
    RAW.mkdir(parents=True, exist_ok=True)
    for n in names:
        actor, payload, _ = JOBS[n]
        t0 = time.time()
        items = run_actor(actor, payload, token)
        (RAW / f"{n}.json").write_text(json.dumps(items, ensure_ascii=False), encoding="utf-8")
        print(f"  ✅ {n}: {len(items)} rezultate în {time.time() - t0:.0f}s")
    print("Gata. Urmează: .venv/bin/python backend/pipeline/build.py")


if __name__ == "__main__":
    main()
