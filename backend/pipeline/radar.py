"""Radarul catalogului (D19): construiește data/processed/radar.json din datele brute Apify.

Rulare (din rădăcina proiectului):  .venv/bin/python backend/pipeline/radar.py

Intrări (doar local, conțin username-uri; le aduce backend/pipeline/colecteaza_radar.py):
- data/raw/radar_sunete__{track_id}.json            sunetele piesei (căutare pe TikTok, cu numărul de clipuri)
- data/raw/radar_clipuri__{track_id}__{sound}.json  clipurile de pe un sunet (cele mai populare servite de TikTok)
- shared/catalog.json                               piesele Global Records (an, regiune)

Ieșire: data/processed/radar.json, ANONIMIZAT (fără username-uri, fără titluri „original sound - <user>”).

Cum decidem (aceeași regulă pentru toate piesele, fixată înainte să vedem rezultatele):
- Ritmul normal (ML): pentru fiecare piesă, modelul învață din săptămânile anterioare câte clipuri sunt „normale”
  (medie mobilă exponențială, actualizată săptămână cu săptămână) și măsoară cât de departe e săptămâna curentă
  de ritmul învățat (scor z Poisson). Folosește DOAR trecutul fiecărei săptămâni, deci se poate rula și pe backtest.
- Scorul early (0–100): creatori mici cu views mari, accelerare, anomalie față de ritmul normal, sunete neoficiale.
- Alerte, pe ultimele 2 săptămâni: A (piesă nouă, scor ≥ prag), B (piesă veche, anomalie mare),
  C (un sunet neoficial are mai multe clipuri noi decât sunetul oficial).
- Publicul din România: TikTok nu dă țara clipului, deci numărăm clipurile cu descriere în română (aproximare).
"""
from __future__ import annotations

import hashlib
import json
import math
import os
import re
import sys
import unicodedata
from collections import defaultdict
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
CATALOG = ROOT / "shared" / "catalog.json"
OUT = ROOT / "data" / "processed" / "radar.json"
EXPLANATIONS = ROOT / "data" / "processed" / "radar_explanations.json"  # opțional, generat cu AI
CHARTS = ROOT / "data" / "processed" / "charts_ro.json"  # topuri.py (D23), opțional

THRESHOLD = 60            # pragul scorului early (același ca în backtest)
Z_ALERT = 3.0             # anomalie mare: alerta B
Z_WATCH = 2.0             # anomalie de urmărit
MIN_RECENT = 5            # sub atâtea clipuri recente nu dăm alertă (prea puțin semnal)
NEW_TRACK_YEARS = 2       # „piesă nouă” = lansată în ultimii ~2 ani
RECENT_WEEKS = 2          # fereastra alertelor
HISTORY_WEEKS = 26        # cât afișăm în timeline
EWMA_ALPHA = 0.3          # cât de repede învață modelul ritmul nou
SMALL_CREATOR = 50_000
BREAKOUT_MAX_FANS = 10_000
BREAKOUT_MIN_VIEWS = 100_000  # pentru România: 100k views la un creator sub 10k followeri e deja ieșit din comun
WEIGHTS = {"breakout": 0.30, "acceleration": 0.25, "anomaly": 0.30, "unofficial": 0.15}
SALT = os.environ.get("HASH_SALT", "trend-radar-hackstage")

ALERT_LABELS = {
    "A": "Piesă nouă care pornește",
    "B": "Piesă veche redescoperită",
    "C": "Versiunea neoficială preia trendul",
}

# Cuvinte foarte frecvente în română și rare în alte limbi (detecție simplă, fără bibliotecă).
RO_WORDS = {
    "și", "si", "că", "ca", "nu", "mă", "ma", "te", "în", "pe", "cu", "din", "pentru", "este", "sunt", "eu", "tu",
    "noi", "voi", "ce", "cine", "când", "cand", "unde", "asta", "aia", "acum", "mai", "foarte", "prea", "doar",
    "iubire", "dragoste", "mea", "meu", "tău", "tau", "ta", "lui", "ei", "fost", "fi", "avem", "aveți", "vreau",
    "ziua", "seara", "azi", "mâine", "maine", "frumos", "frumoasa", "frumoasă", "româniei", "romania", "românia",
    "bucuresti", "bucurești", "cluj", "iasi", "iași", "timisoara", "timișoara", "fetele", "băieții", "baietii",
}
RO_DIACRITICS = set("ăâîșşțţĂÂÎȘŞȚŢ")


# ---------- utilitare ----------
def week_start(d: date) -> date:
    """Săptămâna începe duminica, ca în Google Trends și în build.py."""
    return d - timedelta(days=(d.weekday() + 1) % 7)


def sound_created(sound_id: str) -> date | None:
    """ID-urile TikTok conțin data creării în primii 32 de biți."""
    try:
        return datetime.fromtimestamp(int(sound_id) >> 32, timezone.utc).date()
    except (ValueError, OverflowError, OSError):
        return None


def anon(value: str | None) -> str:
    return hashlib.sha256(f"{SALT}:{value}".encode()).hexdigest()[:16]


def bucket(fans: int | None) -> str:
    if fans is None:
        return "unknown"
    if fans < 10_000:
        return "<10k"
    if fans < 50_000:
        return "10k-50k"
    if fans < 500_000:
        return "50k-500k"
    return "500k+"


def fold(s: str) -> str:
    """Litere mici, fără diacritice (ca „să nu uiți” să se potrivească și cu „sa nu uiti”)."""
    return "".join(c for c in unicodedata.normalize("NFKD", s.lower()) if not unicodedata.combining(c))


def is_romanian(text: str | None) -> bool:
    """Descriere în română: diacritice românești sau cel puțin 2 cuvinte tipic românești."""
    if not text:
        return False
    if any(c in RO_DIACRITICS for c in text):
        return True
    words = re.findall(r"[a-zăâîșşțţ]+", text.lower())
    return sum(1 for w in words if w in RO_WORDS) >= 2


def load_raw(name: str) -> list[dict]:
    path = RAW / name
    if not path.exists():
        return []
    data = json.loads(path.read_text(encoding="utf-8"))
    return data if isinstance(data, list) else []


# ---------- sunetele unei piese ----------
def artist_keys(artist: str) -> list[str]:
    """„INNA & R3HAB” → ["inna", "r3hab"]; „ADI feat. Holy Molly” → ["adi", "holy molly"]."""
    parts = re.split(r"\s*(?:&|,|feat\.?|ft\.?|x|si|și)\s+", fold(artist))
    return [p.strip() for p in parts if len(p.strip()) >= 2]  # „JO” are 2 litere (13 dec: era ignorat)


ORIGINAL_PREFIXES = ("original sound", "sunet original", "son original", "sonido original", "оригинальный звук")
MODIFIED_WORDS = ("sped up", "speed up", "slowed", "nightcore", "reverb", "remix", "8d", "bass boost", "mashup", "cover")


def matches_title(sound_title: str, track_title: str) -> bool:
    """Sunetul e al piesei dacă titlul lui ÎNCEPE cu titlul piesei („UP” da, „Sun Is Up” nu; „X (sped up)” da)."""
    clean = lambda s: re.sub(r"[^a-z0-9 ]+", " ", fold(s)).split()  # noqa: E731
    t, k = clean(sound_title), clean(track_title)
    return bool(k) and t[: len(k)] == k


def classify_sound(title: str, author: str, track: dict, original_flag: bool) -> tuple[str, bool]:
    """(kind, is_official). Oficial = urcat de artistul piesei, cu titlul piesei, fără sped up/remix."""
    t, a = fold(title), fold(author)
    by_artist = any(k in a for k in artist_keys(track["artist"])) or "global records" in a
    if any(w in t for w in MODIFIED_WORDS):
        return "remix", by_artist  # remixul urcat de artist/label e oficial; cel urcat de altcineva, nu
    if original_flag or t.startswith(ORIGINAL_PREFIXES):
        return "original_sound", False
    if by_artist:
        return "official", True
    return "other", False  # piesa urcată de alt cont, cu titlul ei


def belongs_to_track(title: str, kind: str, created: date | None, track: dict,
                     author: str | None = None, official: bool = True) -> bool:
    """Regula (D20): păstrăm doar sunetele cu titlul piesei, create cel devreme cu 60 de zile înainte de lansare.

    Căutarea TikTok întoarce și alte piese ale artistului și „original sound”-uri fără legătură sigură cu piesa.
    Un „original sound” fără titlul piesei nu poate fi atribuit sigur, deci NU îl numărăm (ar da alerte C false).
    """
    if not matches_title(title, track["title"]):
        return False
    if author is not None and not official:
        # 13 dec: „Nirvana” (Aya Nakamura), „Gimme Gimme” (ABBA) treceau ca sunete neoficiale ale pieselor INNA.
        # Un sunet neoficial contează doar dacă autorul sau titlul numesc artistul piesei.
        names = artist_keys(track["artist"])
        if not any(k in fold(author) or k in fold(title) for k in names):
            return False
    if created and track.get("release_date"):
        floor = date.fromisoformat(track["release_date"]) - timedelta(days=60)
        if track.get("label_year"):  # ℗ 2025 cu lansare pe Spotify în 2026: teaserele TikTok pot fi din 2025
            floor = min(floor, date(int(track["label_year"]), 1, 1))
        if created < floor:
            return False  # sunet mai vechi decât piesa: alt cântec cu același titlu
    return True


def public_sound_title(title: str, kind: str, official: bool) -> str:
    """Titlurile „original sound - <username>” conțin un username: îl scoatem (GDPR)."""
    if not official and fold(title).startswith(ORIGINAL_PREFIXES):
        return "original sound (fan)"
    return title


def load_sounds(track: dict) -> list[dict]:
    sounds: dict[str, dict] = {}
    for row in load_raw(f"radar_sunete__{track['id']}.json"):
        sid = str(row.get("soundId") or row.get("musicId") or "")
        if not sid:
            continue
        title = row.get("soundTitle") or row.get("musicName") or ""
        author = row.get("soundAuthor") or row.get("musicAuthor") or ""
        kind, official = classify_sound(title, author, track, bool(row.get("soundIsOriginal") or row.get("musicOriginal")))
        created = sound_created(sid)
        if not belongs_to_track(title, kind, created, track, author, official):
            continue
        sounds[sid] = {
            "sound_id": sid,
            "title": public_sound_title(title, kind, official),
            # Autorii neoficiali pot fi persoane private: nu le publicăm numele (GDPR).
            "author": author if official else "alt cont (anonim)",
            "kind": kind,
            "is_official": official,
            "created_date": created.isoformat() if created else None,
            "videos": int(row.get("soundUsageCount") or row.get("videoCount") or 0) or None,
            "recent_clips": 0,
        }
    return sorted(sounds.values(), key=lambda s: -(s["videos"] or 0))


# ---------- clipurile ----------
def load_clips(track: dict, sounds: dict[str, dict]) -> list[dict]:
    seen: dict[str, dict] = {}
    prefix = f"radar_clipuri__{track['id']}__"
    for path in sorted(RAW.glob(f"{prefix}*.json")) if RAW.exists() else []:
        file_sound = path.stem[len(prefix):]
        for item in load_raw(path.name):
            if not item.get("createTimeISO") or not item.get("id"):
                continue
            music = item.get("musicMeta") or {}
            sid = str(music.get("musicId") or file_sound)
            author = item.get("authorMeta") or {}
            desc = item.get("text") or item.get("desc") or ""
            seen[str(item["id"])] = {
                "post_id": str(item["id"]),
                "created": datetime.fromisoformat(item["createTimeISO"].replace("Z", "+00:00")).date(),
                "views": int(item.get("playCount") or 0),
                "fans": author.get("fans"),
                "creator": anon(author.get("name") or author.get("id")),
                "sound_id": sid if sid in sounds else file_sound,
                "is_ro": is_romanian(desc),
            }
    return sorted(seen.values(), key=lambda c: c["created"])


# ---------- modelul: ritmul normal + anomalii ----------
def learn_rhythm(counts: list[int]) -> list[tuple[float, float | None]]:
    """Pentru fiecare săptămână: (ritmul așteptat, scorul z), învățate DOAR din săptămânile dinainte.

    Model: rata Poisson a piesei, estimată cu medie mobilă exponențială. z = (observat − așteptat) / √așteptat.
    Primele 4 săptămâni doar învață (z = None): nu avem încă un „normal”.
    """
    out: list[tuple[float, float | None]] = []
    rate: float | None = None
    for i, n in enumerate(counts):
        expected = rate if rate is not None else float(n)
        z = None
        if i >= 4:
            z = round((n - expected) / math.sqrt(max(expected, 1.0)), 2)
        out.append((round(expected, 2), z))
        rate = n if rate is None else EWMA_ALPHA * n + (1 - EWMA_ALPHA) * rate
    return out


def score_weeks(clips: list[dict], official_ids: set[str], as_of: date) -> list[dict]:
    last = week_start(as_of)
    first = last - timedelta(weeks=HISTORY_WEEKS - 1)
    if clips:
        first = max(first, week_start(clips[0]["created"]) - timedelta(weeks=1))
    by_week: dict[date, list[dict]] = defaultdict(list)
    for c in clips:
        by_week[week_start(c["created"])].append(c)
    # Ritmul se învață pe toată istoria disponibilă, nu doar pe fereastra afișată.
    start = week_start(clips[0]["created"]) if clips else first
    weeks, w = [], min(start, first)
    while w <= last:
        weeks.append(w)
        w += timedelta(weeks=1)
    counts = [len(by_week.get(w, [])) for w in weeks]
    rhythm = learn_rhythm(counts)

    timeline = []
    for i, w in enumerate(weeks):
        cw = by_week.get(w, [])
        n = counts[i]
        expected, z = rhythm[i]
        prev = counts[max(0, i - 2): i] or [0]
        acceleration = max(0.0, min(1.0, (n - sum(prev) / len(prev)) / 10))
        breakouts = [c for c in cw if (c["fans"] or 10**9) < BREAKOUT_MAX_FANS and c["views"] >= BREAKOUT_MIN_VIEWS]
        breakout = min(1.0, len(breakouts) / 2)
        anomaly = max(0.0, min(1.0, (z or 0) / 4))
        unofficial = sum(1 for c in cw if c["sound_id"] not in official_ids) / n if n else 0.0
        comp = {"breakout": breakout, "acceleration": acceleration, "anomaly": anomaly, "unofficial": unofficial}
        score = round(100 * sum(WEIGHTS[k] * v for k, v in comp.items())) if n else 0
        if w >= first:
            timeline.append({
                "week": w.isoformat(),
                "clips": n,
                "small_creator_clips": sum(1 for c in cw if (c["fans"] or 10**9) < SMALL_CREATOR),
                "clip_views": sum(c["views"] for c in cw),
                "expected_clips": expected,
                "anomaly_z": z,
                "early_score": score,
                "_breakouts": breakouts,
            })
    return timeline


# ---------- o piesă ----------
def track_age_years(track: dict, as_of: date) -> float | None:
    """Vârsta piesei în ani: din data lansării dacă o avem, altfel din an (1 iulie, la mijloc)."""
    if track.get("release_date"):
        released = date.fromisoformat(track["release_date"])
    elif track.get("year"):
        released = date(int(track["year"]), 7, 1)
    else:
        return None
    return (as_of - released).days / 365.25


RECENT_WINDOW_DAYS = 14


def recent_window(track: dict, sounds: list[dict], as_of: date) -> dict | None:
    """Fereastra recentă (D21): cele mai NOI clipuri găsite la căutarea piesei, din ultimele 14 zile.

    Comparăm DOAR în interiorul aceluiași eșantion: câte clipuri noi sunt pe sunete oficiale vs. neoficiale (alerta C),
    creatori mici cu views mari, cât e în română. NU comparăm cu totalul de clipuri al sunetului: căutarea întoarce
    doar o parte din clipuri, iar comparația ar ieși mereu „mult sub normal” (am încercat: z de −50 până la −1.300).
    """
    path = RAW / f"radar_recente__{track['id']}.json"
    items = load_raw(path.name)
    if not items:
        return None
    by_id = {s["sound_id"]: s for s in sounds}
    official_ids = {s["sound_id"] for s in sounds if s["is_official"]}
    collected = datetime.fromtimestamp(path.stat().st_mtime, timezone.utc)
    since = collected - timedelta(days=RECENT_WINDOW_DAYS)
    title_words = fold(track["title"])
    rows = []
    for it in items:
        if not it.get("createTimeISO") or not it.get("id"):
            continue
        created = datetime.fromisoformat(it["createTimeISO"].replace("Z", "+00:00"))
        if created < since:
            continue  # căutarea „Latest” mai întoarce și clipuri vechi: le ignorăm
        m = it.get("musicMeta") or {}
        sid, mname = str(m.get("musicId") or ""), m.get("musicName") or ""
        desc = it.get("text") or ""
        if sid in official_ids:
            kind = "official"
        elif (sid in by_id and not by_id[sid]["is_official"]) or matches_title(mname, track["title"]) or \
                (fold(mname).startswith(ORIGINAL_PREFIXES) and title_words in fold(desc)
                 and any(k in fold(desc) for k in artist_keys(track["artist"]))):  # „Taj Mahal” = și monumentul
            kind = "unofficial"
        else:
            continue  # găsit la căutare, dar fără legătură sigură cu piesa
        author = it.get("authorMeta") or {}
        rows.append({"post_id": str(it["id"]), "created_at": created, "views": int(it.get("playCount") or 0),
                     "fans": author.get("fans"), "sound_id": sid, "kind": kind, "is_ro": is_romanian(desc)})
    unoff: dict[str, int] = defaultdict(int)
    for r in rows:
        if r["kind"] == "unofficial":
            unoff[r["sound_id"]] += 1
    n_off = sum(1 for r in rows if r["kind"] == "official")
    return {"clips": len(rows), "official_clips": n_off, "unofficial_clips": sum(unoff.values()),
            "window_days": RECENT_WINDOW_DAYS, "searched": len(items),
            "ro_share": round(sum(r["is_ro"] for r in rows) / len(rows), 2) if rows else None,
            "_rows": rows, "_unofficial_top": max(unoff.items(), key=lambda kv: kv[1], default=None)}


def build_tiktok_track(track: dict, as_of: date) -> dict:
    base = {
        "track_id": track["id"], "title": track["title"], "artist": track["artist"], "year": track.get("year"),
        "status": "no_data", "alerts": [], "early_score": 0, "anomaly_z": None, "sounds_count": 0,
        "total_videos": 0, "unofficial_share": None, "sparkline": [], "data_as_of": as_of.isoformat(),
        "explanation": None, "sounds": [], "timeline": [], "signals": [], "example_posts": [], "recent_window": None,
        "charts": None,
    }
    sounds = load_sounds(track)
    if not sounds:
        return base
    by_id = {s["sound_id"]: s for s in sounds}
    clips = load_clips(track, by_id)
    rw = recent_window(track, sounds, as_of)
    if not clips and not (rw and rw["clips"]):
        # Sunetele există, dar clipurile nu au fost colectate: NU spunem „liniște”, pentru că n-am măsurat.
        total = sum(s["videos"] or 0 for s in sounds)
        unofficial_total = sum(s["videos"] or 0 for s in sounds if not s["is_official"])
        return {**base, "sounds_count": len(sounds), "total_videos": total, "sounds": sounds,
                "unofficial_share": round(unofficial_total / total, 2) if total else None,
                "_sample": {"clips": 0, "audience_clips": 0, "region": track.get("region", "RO")}}
    region = track.get("region", "RO")
    audience = [c for c in clips if c["is_ro"]] if region == "RO" else clips
    official_ids = {s["sound_id"] for s in sounds if s["is_official"]}
    timeline = score_weeks(audience, official_ids, as_of)

    recent_from = week_start(as_of) - timedelta(weeks=RECENT_WEEKS - 1)
    recent_weeks = [t for t in timeline if date.fromisoformat(t["week"]) >= recent_from]
    recent_clips = [c for c in audience if week_start(c["created"]) >= recent_from]
    for c in recent_clips:
        if c["sound_id"] in by_id:
            by_id[c["sound_id"]]["recent_clips"] += 1

    early = max((t["early_score"] for t in recent_weeks), default=0)
    z_recent = max((t["anomaly_z"] for t in recent_weeks if t["anomaly_z"] is not None), default=None)
    age = track_age_years(track, as_of)
    official_recent = sum(s["recent_clips"] for s in sounds if s["is_official"])
    top_unofficial = max((s for s in sounds if not s["is_official"]), key=lambda s: s["recent_clips"], default=None)

    alerts, signals = [], []
    first_day = lambda weeks: next((t["week"] for t in weeks if t["clips"]), recent_from.isoformat())  # noqa: E731
    if age is not None and age <= NEW_TRACK_YEARS and early >= THRESHOLD and len(recent_clips) >= MIN_RECENT:
        week = next(t for t in recent_weeks if t["early_score"] == early)
        alerts.append({"type": "A", "label": ALERT_LABELS["A"], "date": week["week"]})
    if age is not None and age > NEW_TRACK_YEARS and z_recent is not None and z_recent >= Z_ALERT \
            and len(recent_clips) >= MIN_RECENT:
        week = next(t for t in recent_weeks if t["anomaly_z"] == z_recent)
        alerts.append({"type": "B", "label": ALERT_LABELS["B"], "date": week["week"]})
    if top_unofficial and top_unofficial["recent_clips"] > official_recent and top_unofficial["recent_clips"] >= MIN_RECENT:
        alerts.append({"type": "C", "label": ALERT_LABELS["C"], "date": first_day(recent_weeks)})
        signals.append({"key": "unofficial_overtakes", "label": "Sunetul neoficial crește mai repede",
                        "value": f"{top_unofficial['recent_clips']} clipuri noi vs. {official_recent} pe oficial",
                        "date": first_day(recent_weeks), "weight": WEIGHTS["unofficial"]})

    if z_recent is not None and z_recent >= Z_WATCH:
        wk = next(t for t in recent_weeks if t["anomaly_z"] == z_recent)
        signals.append({"key": "anomaly", "label": "Mult peste ritmul normal al piesei",
                        "value": f"{wk['clips']} clipuri vs. ~{wk['expected_clips']:.1f} așteptate (z = {z_recent:.1f})",
                        "date": wk["week"], "weight": WEIGHTS["anomaly"]})
    breakouts = [c for t in recent_weeks for c in t["_breakouts"]]
    if breakouts:
        b = max(breakouts, key=lambda c: c["views"])
        signals.append({"key": "small_creator_breakout", "label": "Creator mic cu views mari",
                        "value": f"{b['fans']:,}".replace(",", ".") + " followeri → " + f"{b['views']:,}".replace(",", ".") + " views",
                        "date": b["created"].isoformat(), "weight": WEIGHTS["breakout"]})
    if len(recent_weeks) >= 2 and recent_weeks[-1]["clips"] > recent_weeks[0]["clips"]:
        signals.append({"key": "acceleration", "label": "Accelerare",
                        "value": " → ".join(str(t["clips"]) for t in timeline[-4:]) + " clipuri / săptămână",
                        "date": recent_weeks[-1]["week"], "weight": WEIGHTS["acceleration"]})

    examples = sorted(recent_clips or audience[-20:], key=lambda c: -c["views"])[:6]
    if rw and rw["clips"]:
        # D21: în ultimele 14 zile avem cele mai noi clipuri. A/B rămân pe regula istorică; C și semnalele vin de aici.
        rows = rw["_rows"]
        for s in sounds:
            s["recent_clips"] = sum(1 for r in rows if r["sound_id"] == s["sound_id"])
        n_off = rw["official_clips"]
        day = max(r["created_at"] for r in rows).date().isoformat()
        alerts = [a for a in alerts if a["type"] != "C"]
        signals = [x for x in signals if x["key"] != "unofficial_overtakes"]
        top = rw["_unofficial_top"]
        if top and top[1] > n_off and top[1] >= MIN_RECENT:
            alerts.append({"type": "C", "label": ALERT_LABELS["C"], "date": day})
            signals.insert(0, {"key": "unofficial_overtakes", "label": "Un sunet neoficial are mai multe clipuri noi",
                               "value": f"{top[1]} clipuri noi vs. {n_off} pe sunetele oficiale (ultimele {RECENT_WINDOW_DAYS} zile)",
                               "date": day, "weight": WEIGHTS["unofficial"]})
        signals.append({"key": "recent_window", "label": f"Clipuri noi (ultimele {RECENT_WINDOW_DAYS} zile)",
                        "value": f"{rw['clips']} găsite: {n_off} pe oficial, {rw['unofficial_clips']} pe neoficiale",
                        "date": day, "weight": WEIGHTS["unofficial"]})
        breakouts = [r for r in rows if (r["fans"] or 10**9) < BREAKOUT_MAX_FANS and r["views"] >= BREAKOUT_MIN_VIEWS]
        if breakouts:
            b = max(breakouts, key=lambda r: r["views"])
            signals = [x for x in signals if x["key"] != "small_creator_breakout"]
            signals.append({"key": "small_creator_breakout", "label": "Creator mic cu views mari (recent)",
                            "value": f"{b['fans']:,}".replace(",", ".") + " followeri → " + f"{b['views']:,}".replace(",", ".") + " views",
                            "date": b["created_at"].date().isoformat(), "weight": WEIGHTS["breakout"]})
        comp = {"breakout": min(1.0, len(breakouts) / 2), "acceleration": 0.0,
                "anomaly": max(0.0, min(1.0, (z_recent or 0) / 4)), "unofficial": rw["unofficial_clips"] / rw["clips"]}
        early = max(early, round(100 * sum(WEIGHTS[k] * v for k, v in comp.items())))
        examples = [{"post_id": r["post_id"], "created": r["created_at"].date(), "views": r["views"], "fans": r["fans"]}
                    for r in sorted(rows, key=lambda r: -r["views"])[:6]]

    total = sum(s["videos"] or 0 for s in sounds)
    unofficial_total = sum(s["videos"] or 0 for s in sounds if not s["is_official"])
    if alerts:
        status = "alert"
    elif early >= THRESHOLD * 2 / 3 or (z_recent is not None and z_recent >= Z_WATCH):
        status = "watch"
    else:
        status = "quiet"

    explanations = json.loads(EXPLANATIONS.read_text(encoding="utf-8")) if EXPLANATIONS.exists() else {}
    public_tl = [{k: v for k, v in t.items() if not k.startswith("_")} for t in timeline]
    return {
        **base,
        "status": status,
        "alerts": alerts,
        "early_score": early,
        "anomaly_z": z_recent,
        "sounds_count": len(sounds),
        "total_videos": total,
        "unofficial_share": round(unofficial_total / total, 2) if total else None,
        "sparkline": [{"date": t["week"], "value": t["clips"]} for t in public_tl[-8:]],
        "explanation": explanations.get(track["id"]),
        "sounds": sorted(sounds, key=lambda s: (-s["recent_clips"], -(s["videos"] or 0))),
        "timeline": public_tl,
        "signals": signals,
        "example_posts": [{"post_id": c["post_id"], "url": f"https://www.tiktok.com/player/v1/{c['post_id']}",
                           "created_date": c["created"].isoformat(), "views": c["views"],
                           "creator_bucket": bucket(c["fans"])} for c in examples],
        "recent_window": {k: v for k, v in rw.items() if not k.startswith("_")} if rw else None,
        "_sample": {"clips": len(clips), "audience_clips": len(audience), "region": region},
    }


# ---------- semnalul cross-platform: Spotify România (D23) ----------
SPOTIFY_GROWTH = 0.20      # +20% streamuri în ultimele 7 zile față de cele 7 dinainte
SPOTIFY_WATCH = 0.10
SPOTIFY_MIN_7D = 20_000    # sub atât, procentele sunt zgomot
NEW_ENTRY_DAYS = 14


def streams_rhythm(points: list[dict]) -> list[dict]:
    """Ritmul normal al streamurilor (medie mobilă exponențială, învățată doar din zilele/săptămânile dinainte)."""
    out, rate = [], None
    for p in points:
        expected = rate if rate is not None else p["streams"]
        out.append({**p, "expected": round(expected)})
        rate = p["streams"] if rate is None else EWMA_ALPHA * p["streams"] + (1 - EWMA_ALPHA) * rate
    return out


def chart_match(track: dict, charts: list[dict]) -> dict | None:
    """Aceeași piesă: titlul din top începe cu titlul din catalog și cel puțin un artist coincide."""
    keys = artist_keys(track["artist"])
    for c in charts:
        if matches_title(c["title"], track["title"]) and any(k in fold(c["artist"]) for k in keys):
            return c
    return None


def complete_growth(daily: list[dict]) -> tuple[float | None, int | None]:
    """Creșterea pe 7 zile din istoricul zilnic: ultimele 7 zile calendaristice vs. cele 7 dinainte.

    Valabilă doar dacă piesa a fost în top în cel puțin 6 din 7 zile în FIECARE fereastră. Altfel None.
    (Coloana „7Day+” de pe kworb numără doar zilele în top: o piesă care intră și iese din top 200
    pare că „crește” fără să crească. Așa a apărut o alertă falsă la „Te Rog”, 13 dec.)
    """
    if not daily:
        return None, None
    by_day = {date.fromisoformat(p["date"]): p["streams"] for p in daily}
    last = max(by_day)
    w1 = [by_day[last - timedelta(days=i)] for i in range(7) if last - timedelta(days=i) in by_day]
    w0 = [by_day[last - timedelta(days=i)] for i in range(7, 14) if last - timedelta(days=i) in by_day]
    if len(w1) < 6 or len(w0) < 6:
        return None, None
    s1, s0 = sum(w1) / len(w1) * 7, sum(w0) / len(w0) * 7
    return round(s1 / s0 - 1, 3), round(s1)


def chart_alerts(track: dict, c: dict, as_of: date) -> tuple[list[dict], list[dict], int, bool]:
    """(alerte, semnale, scor 0–100, de urmărit). Reguli fixate înainte de a vedea datele (D23)."""
    d = c["daily"]
    g, s7 = complete_growth((c.get("history") or {}).get("daily", []))
    s7 = s7 or 0
    age = track_age_years({**track, "release_date": track.get("release_date") or c.get("release_date")}, as_of)
    alerts, signals = [], []
    pct = f"{g * 100:+.0f}%" if g is not None else "date insuficiente: n-a stat în top în toate zilele"
    signals.append({"key": "spotify_ro", "label": "Spotify România (top zilnic)",
                    "value": f"#{d['pos']} ({d['pos_change']}) · {s7:,} streamuri în 7 zile ({pct} față de săptămâna trecută)".replace(",", "."),
                    "date": as_of.isoformat(), "weight": 0.5})
    rising = g is not None and g >= SPOTIFY_GROWTH and s7 >= SPOTIFY_MIN_7D
    new_entry = (d.get("days") or 99) <= NEW_ENTRY_DAYS and (d.get("pos") or 999) <= 100
    if age is not None and age <= NEW_TRACK_YEARS and (rising or new_entry):
        alerts.append({"type": "A", "label": ALERT_LABELS["A"], "date": as_of.isoformat(), "source": "spotify_ro"})
    elif age is not None and age > NEW_TRACK_YEARS and rising:
        alerts.append({"type": "B", "label": ALERT_LABELS["B"], "date": as_of.isoformat(), "source": "spotify_ro"})
    if new_entry:
        signals.append({"key": "new_entry", "label": "Intrare nouă în top", "value": f"{d['days']} zile în topul Spotify RO",
                        "date": as_of.isoformat(), "weight": 0.3})
    score = round(100 * min(1.0, max(0.0, g or 0) / 0.4)) if s7 >= SPOTIFY_MIN_7D else 0
    if new_entry:
        score = max(score, 60)
    watch = g is not None and g >= SPOTIFY_WATCH
    return alerts, signals, score, watch


YT_GROWTH, YT_MIN_VIEWS, YT_NEW_WEEKS = 0.20, 100_000, 2


def youtube_alerts(track: dict, y: dict, as_of: date) -> tuple[list[dict], list[dict], int, bool]:
    """YouTube România, topul săptămânal (D23): aceleași reguli, pe vizualizări (fixate înainte de date)."""
    g, views = y.get("growth_7d"), y.get("views") or 0
    age = track_age_years({**track, "release_date": track.get("release_date") or y.get("release_date")}, as_of)
    pct = f"{g * 100:+.0f}%" if g is not None else ("intrare nouă" if y.get("pos_change") == "NEW" else "fără comparație")
    signals = [{"key": "youtube_ro", "label": "YouTube România (top săptămânal)",
                "value": f"#{y['pos']} ({y['pos_change']}) · {views:,} vizualizări pe săptămână ({pct})".replace(",", "."),
                "date": as_of.isoformat(), "weight": 0.4}]
    rising = g is not None and g >= YT_GROWTH and views >= YT_MIN_VIEWS
    new_entry = (y.get("weeks") or 99) <= YT_NEW_WEEKS
    alerts = []
    if age is not None and age <= NEW_TRACK_YEARS and (rising or new_entry):
        alerts.append({"type": "A", "label": ALERT_LABELS["A"], "date": as_of.isoformat(), "source": "youtube_ro"})
    elif age is not None and age > NEW_TRACK_YEARS and rising:
        alerts.append({"type": "B", "label": ALERT_LABELS["B"], "date": as_of.isoformat(), "source": "youtube_ro"})
    score = round(100 * min(1.0, max(0.0, g or 0) / 0.4)) if views >= YT_MIN_VIEWS else 0
    if new_entry:
        score = max(score, 60)
    return alerts, signals, score, g is not None and g >= 0.10


def build_track(track: dict, as_of: date, charts: list[dict] | None = None, youtube: list[dict] | None = None) -> dict:
    t = build_tiktok_track(track, as_of)
    for a in t["alerts"]:
        a.setdefault("source", "tiktok")
    c = chart_match(track, charts or [])
    y = chart_match(track, youtube or [])
    t["charts"] = None
    if y:
        t["charts"] = {"youtube_ro": {k: y.get(k) for k in ("pos", "pos_change", "weeks", "peak", "views",
                                                             "views_change", "growth_7d", "label")}}
        ya, ys, yscore, ywatch = youtube_alerts(track, y, as_of)
        have = {a["type"] for a in t["alerts"]}
        t["alerts"] += [a for a in ya if a["type"] not in have]
        t["signals"] = ys + t["signals"]
        t["early_score"] = max(t["early_score"], yscore)
        if t["alerts"]:
            t["status"] = "alert"
        elif ywatch or t["status"] == "watch":
            t["status"] = "watch"
        elif t["status"] == "no_data":
            t["status"] = "quiet"
    if not c:
        return t
    hist = c.get("history") or {}
    g, s7 = complete_growth(hist.get("daily", []))
    t["charts"] = {**(t["charts"] or {}), "spotify_ro": {**c["daily"], "growth_7d": g, "streams_7d": s7 if s7 is not None else c["daily"].get("streams_7d"),
                                  "growth_complete": g is not None, "spotify_id": c["spotify_id"], "label": c["label"],
                                  "weekly": c.get("weekly"),
                                  "history_daily": streams_rhythm(hist.get("daily", [])),
                                  "history_weekly": streams_rhythm(hist.get("weekly", []))}}
    alerts, signals, score, watch = chart_alerts(track, c, as_of)
    have = {a["type"] for a in t["alerts"]}
    t["alerts"] += [a for a in alerts if a["type"] not in have]
    t["signals"] = signals + t["signals"]
    t["early_score"] = max(t["early_score"], score)
    if t["alerts"]:
        t["status"] = "alert"
    elif watch or t["status"] == "watch":
        t["status"] = "watch"
    elif t["status"] == "no_data":
        t["status"] = "quiet"  # avem date din topuri, chiar dacă nu și de pe TikTok
    return t


def sort_key(t: dict) -> tuple:
    order = {"alert": 0, "watch": 1, "quiet": 2, "no_data": 3}
    return order[t["status"]], -t["early_score"]


def data_as_of() -> date:
    """Ziua colectării: cea mai nouă dată de modificare a fișierelor brute ale radarului (sau azi)."""
    files = list(RAW.glob("radar_*.json")) if RAW.exists() else []
    if not files:
        return date.today()
    return datetime.fromtimestamp(max(f.stat().st_mtime for f in files)).date()


def main() -> None:
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    as_of = date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else data_as_of()
    ch = json.loads(CHARTS.read_text(encoding="utf-8")) if CHARTS.exists() else {}
    charts, youtube = ch.get("global_records_tracks", []), ch.get("youtube_global_records", [])
    tracks = sorted((build_track(t, as_of, charts, youtube) for t in catalog), key=sort_key)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    body = json.dumps({"generated_at": datetime.now().isoformat(timespec="seconds"), "data_as_of": as_of.isoformat(),
                       "tracks": tracks}, ensure_ascii=False, indent=2)
    OUT.write_text(body + "\n", encoding="utf-8")
    for t in tracks:
        s = t.get("_sample", {})
        print(f"{t['title'][:28]:28} {t['status']:8} alerte={','.join(a['type'] for a in t['alerts']) or '-':5} "
              f"scor={t['early_score']:>3} z={t['anomaly_z']} sunete={t['sounds_count']:>2} clipuri={s.get('audience_clips', 0)}")
    print(f"→ {OUT.relative_to(ROOT)} (date din {as_of})")


if __name__ == "__main__":
    main()
