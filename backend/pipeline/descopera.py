"""Descoperire automată (D23): piesele Global Records din topul Spotify România intră în catalog.

Label-ul e verificat de topuri.py din linia ℗ a albumului (iTunes), nu presupus după artist.
Rulare:  python backend/pipeline/descopera.py   (după topuri.py; apoi colecteaza_radar.py sunete pentru piesele noi)
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from backend.pipeline.radar import CATALOG, CHARTS, artist_keys, fold, matches_title  # noqa: E402
from backend.pipeline.topuri import clean_title  # noqa: E402


def main() -> None:
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    charts = json.loads(CHARTS.read_text(encoding="utf-8"))
    day = charts["collected_at"][:10]
    next_id = max(int(t["id"].split("-")[1]) for t in catalog) + 1
    added = []
    for c in charts["global_records_tracks"] + charts.get("youtube_global_records", []):
        title = clean_title(c["title"])
        known = any(matches_title(title, t["title"]) and any(k in fold(c["artist"]) for k in artist_keys(t["artist"]))
                    for t in catalog)
        if known:
            continue
        # „Mor după tine (w/ JO)”: invitații din titlu sunt tot artiștii piesei (altfel sunetul lui JO pare neoficial)
        guests = [g.strip() for g in re.findall(r"\((?:w/|feat\.?|ft\.?)\s*([^)]*)\)", c["title"]) for g in g.split(",")]
        artist = " & ".join([c["artist"], *[g for g in guests if g]])
        entry = {"id": f"track-{next_id}", "title": title, "artist": artist,
                 "year": int(c["release_date"][:4]) if c.get("release_date") else None,
                 "release_date": c.get("release_date") or None, "genre": c.get("genre"), "mood": None, "bpm": None,
                 "youtube_url": None, "region": "RO", "source": c.get("apple_url"),
                 "note": f"Descoperită automat în topul {'YouTube' if 'views' in c else 'Spotify'} România ({day}); label: {c['label']} (iTunes).",
                 "discovered": "youtube_ro" if "views" in c else "spotify_ro",
                 "label_year": int(m.group(1)) if (m := re.search(r"℗\s*(\d{4})", c["label"] or "")) else None}
        catalog.append(entry)
        added.append(entry)
        next_id += 1
    CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Adăugate în catalog: {len(added)}")
    for e in added:
        print(f"  {e['id']}: {e['artist']} - {e['title']} ({e['release_date']})")


if __name__ == "__main__":
    main()
