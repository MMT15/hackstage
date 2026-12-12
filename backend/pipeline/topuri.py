"""Semnalul cross-platform (D23): piesele Global Records din topul Spotify România, cu label-ul verificat automat.

Surse publice, gratuite:
- kworb.net: topul zilnic și săptămânal Spotify România (poziție, streamuri, schimbare pe 7 zile)
- iTunes Search/Lookup API: label-ul din linia ℗ (copyright) a albumului, ex. „℗ 2025 Global Records”

Rulare (din rădăcina proiectului):  python backend/pipeline/topuri.py
Ieșire: data/processed/charts_ro.json (fără date personale). Cache iTunes: data/cache/itunes_labels.json
Nu e nevoie de chei. iTunes limitează la ~20 de cereri pe minut, deci prima rulare durează ~10 minute.
"""
from __future__ import annotations

import html
import json
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
from datetime import date, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "data" / "processed" / "charts_ro.json"
CACHE = ROOT / "data" / "cache" / "itunes_labels.json"
UA = {"User-Agent": "trend-radar-hackathon/0.1"}
LABEL_KEYS = ("global records",)  # include și „Creator Records / Global Records” etc.


def fetch(url: str) -> str:
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        return r.read().decode("utf-8")


def num(s: str) -> int | None:
    s = s.replace(",", "").replace("+", "").strip()
    return int(s) if re.fullmatch(r"-?\d+", s) else None


def parse_kworb(page: str) -> list[dict]:
    """Rândurile tabelului kworb: poziție, schimbare, artist - titlu, zile/săptămâni, vârf, streamuri, schimbări."""
    rows = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", page, re.S):
        cells = [html.unescape(re.sub(r"<[^>]+>", "", c)).strip() for c in re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)]
        track = re.search(r'href="\.\./track/([A-Za-z0-9]+)\.html"', tr)
        if len(cells) < 8 or not track:
            continue
        artist, _, title = cells[2].partition(" - ")
        rows.append({"pos": num(cells[0]), "pos_change": cells[1], "artist": artist.strip(), "title": title.strip(),
                     "spotify_id": track.group(1), "cells": cells})
    return rows


def parse_kworb_youtube(page: str) -> list[dict]:
    """Topul săptămânal YouTube România (kworb): Pos, P+, Track, Wks, Pk, (x?), Streams, Streams+."""
    rows = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", page, re.S):
        c = [html.unescape(re.sub(r"<[^>]+>", "", x)).strip() for x in re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)]
        if len(c) < 8 or " - " not in c[2]:
            continue
        artist, _, title = c[2].partition(" - ")
        rows.append({"pos": num(c[0]), "pos_change": c[1], "artist": artist.strip(), "title": title.strip(),
                     "weeks": num(c[3]), "peak": num(c[4]), "views": num(c[6]), "views_change": num(c[7])})
    return rows


def fold(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFKD", s.lower()) if not unicodedata.combining(c))


def clean_title(t: str) -> str:
    return re.sub(r"\s*[\(\[].*?[\)\]]", "", t).strip()  # fără „(w/ X)”, „(feat. Y)”


def itunes_label(artist: str, title: str, cache: dict) -> dict:
    """Caută piesa în iTunes România și citește linia ℗ a albumului. Rezultatul se ține în cache."""
    key = f"{fold(artist)}|{fold(clean_title(title))}"
    if key in cache:
        return cache[key]
    first_artist = re.split(r",| & | x | feat\.? ", artist)[0]
    q = urllib.parse.quote(f"{first_artist} {clean_title(title)}")
    res = {"found": False}
    try:
        data = json.loads(fetch(f"https://itunes.apple.com/search?term={q}&entity=song&country=ro&limit=5"))
        want = fold(clean_title(title))
        best = next((r for r in data.get("results", []) if fold(clean_title(r.get("trackName", ""))) == want), None)
        if best:
            col = json.loads(fetch(f"https://itunes.apple.com/lookup?id={best['collectionId']}&country=ro"))["results"][0]
            res = {"found": True, "copyright": col.get("copyright"), "release_date": (best.get("releaseDate") or "")[:10],
                   "apple_url": best.get("trackViewUrl", "").split("?")[0], "genre": best.get("primaryGenreName"),
                   "itunes_artist": best.get("artistName"), "itunes_title": best.get("trackName")}
        time.sleep(3.2)  # ~20 cereri / minut
    except Exception as e:  # rețea / limită: nu salvăm în cache, se reîncearcă la rularea următoare
        print(f"   iTunes: {artist} - {title}: {e}")
        time.sleep(10)
        return {"found": False, "error": str(e)}
    cache[key] = res
    return res


def history(spotify_id: str) -> dict:
    """Istoricul în topul Spotify România (kworb): săptămânal de la lansare și zilnic pe ultima lună."""
    page = fetch(f"https://kworb.net/spotify/track/{spotify_id}.html")
    out = {"weekly": [], "daily": []}
    for name, table in zip(("weekly", "daily"), re.findall(r"<table>(.*?)</table>", page, re.S)):
        header = [re.sub(r"<[^>]+>", "", h).strip() for h in re.findall(r"<th>(.*?)</th>", table, re.S)]
        if "RO" not in header:
            continue
        col = header.index("RO")
        for tr in re.findall(r"<tr>(.*?)</tr>", table, re.S):
            cells = re.findall(r"<td>(.*?)</td>", tr, re.S)
            if len(cells) <= col or not re.match(r"\d{4}/\d{2}/\d{2}", cells[0]):
                continue
            pos = re.search(r'class="p">(\d+)<', cells[col])
            streams = re.search(r'class="s">([\d,]+)<', cells[col])
            if streams:
                out[name].append({"date": cells[0].replace("/", "-"), "pos": int(pos.group(1)) if pos else None,
                                  "streams": int(streams.group(1).replace(",", ""))})
    time.sleep(1.0)
    return out


def is_global(info: dict) -> bool:
    return bool(info.get("copyright")) and any(k in info["copyright"].lower() for k in LABEL_KEYS)


def main() -> None:
    cache = json.loads(CACHE.read_text(encoding="utf-8")) if CACHE.exists() else {}
    daily = parse_kworb(fetch("https://kworb.net/spotify/country/ro_daily.html"))
    weekly = parse_kworb(fetch("https://kworb.net/spotify/country/ro_weekly.html"))
    weekly_by_id = {r["spotify_id"]: r for r in weekly}
    print(f"Spotify RO: {len(daily)} piese în topul zilnic, {len(weekly)} în cel săptămânal")
    tracks = []
    for i, r in enumerate(daily):
        info = itunes_label(r["artist"], r["title"], cache)
        if i % 20 == 0:
            CACHE.parent.mkdir(parents=True, exist_ok=True)
            CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")
        if not is_global(info):
            continue
        c = r["cells"]  # Pos, P+, Artist-Title, Days, Pk, (x?), Streams, Streams+, 7Day, 7Day+, Total
        w = weekly_by_id.get(r["spotify_id"])
        seven, seven_change = num(c[8]), num(c[9])
        prev = (seven - seven_change) if seven is not None and seven_change is not None else None
        try:
            hist = history(r["spotify_id"])
        except Exception as e:
            print(f"   istoric kworb: {r['title']}: {e}")
            hist = {"weekly": [], "daily": []}
        tracks.append({
            "spotify_id": r["spotify_id"], "artist": r["artist"], "title": r["title"], "history": hist,
            "label": info["copyright"], "release_date": info.get("release_date"), "apple_url": info.get("apple_url"),
            "genre": info.get("genre"),
            "daily": {"pos": r["pos"], "pos_change": r["pos_change"], "days": num(c[3]), "peak": num(c[4]),
                      "streams": num(c[6]), "streams_change": num(c[7]), "streams_7d": seven,
                      "streams_7d_change": seven_change,
                      # ATENȚIE: „7Day+” pe kworb = schimbarea sumei pe 7 zile față de ieri, nu față de săptămâna trecută.
                      # Creșterea săptămână/săptămână corectă o calculează radar.complete_growth din istoricul zilnic.
                      "growth_7d_kworb": round(seven_change / prev, 3) if prev else None, "total": num(c[10])},
            "weekly": ({"pos": w["pos"], "pos_change": w["pos_change"], "weeks": num(w["cells"][3]),
                        "peak": num(w["cells"][4]), "streams": num(w["cells"][6]), "streams_change": num(w["cells"][7])}
                       if w else None),
        })
    # YouTube România, topul săptămânal (kworb): vizualizări pe săptămână și schimbarea față de săptămâna trecută.
    youtube = []
    for i, r in enumerate(parse_kworb_youtube(fetch("https://kworb.net/youtube/insights/ro.html"))):
        info = itunes_label(r["artist"], r["title"], cache)
        if i % 20 == 0:
            CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")
        if is_global(info):
            prev = r["views"] - r["views_change"] if r["views"] is not None and r["views_change"] is not None else None
            youtube.append({**r, "label": info["copyright"], "release_date": info.get("release_date"),
                            "apple_url": info.get("apple_url"), "genre": info.get("genre"),
                            "growth_7d": round(r["views_change"] / prev, 3) if prev else None})
    print(f"Global Records în topul săptămânal YouTube RO: {len(youtube)}")
    for y in youtube:
        print(f"  #{y['pos']:>3} ({y['pos_change']:>4}) {y['artist'][:22]:22} - {y['title'][:30]:30} {y['views']} Δ={y['growth_7d']}")
    CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")
    out = {"source": "kworb.net (Spotify România) + iTunes (label ℗)", "collected_at": datetime.now().isoformat(timespec="minutes"),
           "chart_size": len(daily), "global_records_tracks": tracks, "youtube_global_records": youtube}
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Global Records în topul zilnic Spotify RO: {len(tracks)}")
    for t in tracks:
        d = t["daily"]
        print(f"  #{d['pos']:>3} ({d['pos_change']:>4}) {t['artist'][:22]:22} - {t['title'][:30]:30} 7z={d['streams_7d']} "
              f"lansare={t['release_date']}")
    print(f"→ {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    sys.exit(main())
