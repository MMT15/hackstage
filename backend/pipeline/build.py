"""Construiește data/processed/trends.json din datele brute (Apify) și curbele publice.

Rulare (din rădăcina proiectului):  .venv/bin/python backend/pipeline/build.py

- Intrări: data/raw/*.json (doar local, conțin username-uri), data/curbe/*.csv
- Ieșire: data/processed/trends.json, ANONIMIZAT (fără username-uri), poate fi urcat pe GitHub.
"""
from __future__ import annotations

import csv
import hashlib
import json
import os
from collections import defaultdict
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
CURVES = ROOT / "data" / "curbe"
OUT = ROOT / "data" / "processed" / "trends.json"
CONFIG = Path(__file__).with_name("trends_config.json")
EXPLANATIONS = ROOT / "data" / "processed" / "explanations.json"  # generat de explica.py (AI), opțional

SMALL_CREATOR = 50_000          # „creator mic”
BREAKOUT_MAX_FANS = 10_000      # creator foarte mic...
BREAKOUT_MIN_VIEWS = 1_000_000  # ...cu peste 1 milion de views
THRESHOLD = 60                  # pragul de alertă al scorului early
WEIGHTS = {"breakout": 0.35, "acceleration": 0.30, "pre_official": 0.20, "low_saturation": 0.15}
SALT = os.environ.get("HASH_SALT", "trend-radar-hackstage")


def week_start(d: date) -> date:
    """Săptămâna începe duminica, ca în Google Trends."""
    return d - timedelta(days=(d.weekday() + 1) % 7)


def sound_created(sound_id: str) -> date:
    """ID-urile TikTok conțin data creării în primii 32 de biți."""
    return datetime.fromtimestamp(int(sound_id) >> 32, timezone.utc).date()


def anon(username: str | None) -> str:
    return hashlib.sha256(f"{SALT}:{username}".encode()).hexdigest()[:16]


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


def load_json(name: str) -> list[dict]:
    path = RAW / name
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else []


def load_curve(name: str | None) -> dict[date, float]:
    """Curbă săptămânală: Google Trends e deja pe săptămâni, Wikipedia e pe zile (se adună)."""
    if not name or not (CURVES / name).exists():
        return {}
    weekly: dict[date, float] = defaultdict(float)
    with open(CURVES / name, newline="", encoding="utf-8-sig") as f:
        rows = list(csv.reader(f))
    for row in rows[1:]:
        d = date.fromisoformat(row[0][:10])
        weekly[week_start(d)] += float(row[1].replace("<", "") or 0)
    return dict(weekly)


def load_clips(cfg: dict) -> list[dict]:
    """Clipurile trendului, normalizate și anonimizate."""
    seen: dict[str, dict] = {}
    for name in cfg["clip_files"]:
        for item in load_json(name):
            music = item.get("musicMeta") or {}
            if music.get("musicId") not in cfg["clip_sounds"] or not item.get("createTimeISO"):
                continue
            if item["createTimeISO"][:10] < cfg.get("clips_since", "0000-00-00"):
                continue  # clipuri vechi, legate ulterior de sunet de TikTok: nu fac parte din trend
            author = item.get("authorMeta") or {}
            seen[str(item["id"])] = {
                "post_id": str(item["id"]),
                "created": datetime.fromisoformat(item["createTimeISO"].replace("Z", "+00:00")).date(),
                "views": item.get("playCount") or 0,
                "fans": author.get("fans"),
                "creator": anon(author.get("name") or author.get("id")),
                "sound_id": music.get("musicId"),
                "sound_total_videos": (item.get("searchMusic") or {}).get("videos"),
            }
    return sorted(seen.values(), key=lambda c: c["created"])


def classify(title: str, author: str, artist: str, original: bool) -> str:
    t = title.lower()
    if "remix" in t or "&" in author and artist.split()[0].lower() in author.lower() and author.lower() != artist.lower():
        return "remix"
    if "version" in t:
        return "other_language"
    if original or t.startswith(("original sound", "sunet original")):
        return "original_sound"
    return "official"


def load_sounds(cfg: dict, clips: list[dict]) -> list[dict]:
    """Sunetele trendului: oficiale, remixuri, versiuni. Excludem „original sound” ale persoanelor private (GDPR)."""
    artist_key = cfg["artist"].split()[0].lower()
    main_created = sound_created(cfg["main_official_sound"])
    sounds: dict[str, dict] = {}
    for row in load_json("sunete_populare.json"):
        title, author = row.get("soundTitle") or "", row.get("soundAuthor") or ""
        if cfg["title_match"] not in title.lower() or artist_key not in author.lower():
            continue
        if (row.get("soundUsageCount") or 0) < 1000:
            continue
        sid = str(row["soundId"])
        sounds[sid] = {
            "sound_id": sid,
            "title": title,
            "author": author,
            "kind": classify(title, author, cfg["artist"], bool(row.get("soundIsOriginal"))),
            "created_date": sound_created(sid).isoformat(),
            "videos": row.get("soundUsageCount"),
        }
    for extra in cfg.get("extra_sounds", []):
        sid = extra["sound_id"]
        total = next((c["sound_total_videos"] for c in clips if c["sound_id"] == sid and c["sound_total_videos"]), None)
        sounds[sid] = {**extra, "created_date": sound_created(sid).isoformat(), "videos": int(total) if total else None}
    for s in sounds.values():
        s["is_early"] = date.fromisoformat(s["created_date"]) < main_created and s["kind"] != "other_language"
    return sorted(sounds.values(), key=lambda s: -(s["videos"] or 0))


def score_weeks(cfg: dict, clips: list[dict], google: dict, wiki: dict) -> list[dict]:
    """Scorul early pe săptămâni. Folosește DOAR informația disponibilă până în săptămâna respectivă."""
    if not clips:
        return []
    main_created = sound_created(cfg["main_official_sound"])
    first, last = week_start(clips[0]["created"]), week_start(clips[-1]["created"])
    last = min(last, first + timedelta(weeks=16))
    by_week: dict[date, list[dict]] = defaultdict(list)
    for c in clips:
        by_week[week_start(c["created"])].append(c)

    timeline, history = [], []
    w = first - timedelta(weeks=1)
    while w <= last:
        cw = by_week.get(w, [])
        n = len(cw)
        breakouts = [c for c in cw if (c["fans"] or 10**9) < BREAKOUT_MAX_FANS and c["views"] >= BREAKOUT_MIN_VIEWS]
        prev = history[-2:] or [0]
        acceleration = max(0.0, min(1.0, (n - sum(prev) / len(prev)) / 10))
        breakout = min(1.0, len(breakouts) / 2)
        pre_official = 1.0 if n and w < main_created else 0.0
        g = google.get(w)
        low_saturation = 1 - g / 100 if g is not None else 0.5  # fără curbă: neutru
        components = {"breakout": breakout, "acceleration": acceleration,
                      "pre_official": pre_official, "low_saturation": low_saturation}
        score = round(100 * sum(WEIGHTS[k] * v for k, v in components.items()))
        timeline.append({
            "week": w.isoformat(),
            "viral_clips": n,
            "small_creator_clips": sum(1 for c in cw if (c["fans"] or 10**9) < SMALL_CREATOR),
            "clip_views": sum(c["views"] for c in cw),
            "early_score": score if n else 0,
            "google_trends": google.get(w),
            "wikipedia_views": int(wiki[w]) if w in wiki else None,
            "_components": components,
            "_breakouts": breakouts,
        })
        history.append(n)
        w += timedelta(weeks=1)
    return timeline


def pearson(x: list[float], y: list[float]) -> float | None:
    n = len(x)
    if n < 3:
        return None
    mx, my = sum(x) / n, sum(y) / n
    sx = sum((a - mx) ** 2 for a in x) ** 0.5
    sy = sum((b - my) ** 2 for b in y) ** 0.5
    if not sx or not sy:
        return None
    return round(sum((a - mx) * (b - my) for a, b in zip(x, y)) / (sx * sy), 2)


def lag_correlation(timeline: list[dict], google: dict, wiki: dict) -> list[dict]:
    weeks = [date.fromisoformat(t["week"]) for t in timeline]
    clips = [t["viral_clips"] for t in timeline]
    out = []
    for lag in range(4):
        ws = weeks[: len(weeks) - lag] if lag else weeks
        xs = clips[: len(ws)]
        out.append({
            "lag_weeks": lag,
            "google_r": pearson(xs, [google.get(w + timedelta(weeks=lag), 0) for w in ws]) if google else None,
            "wikipedia_r": pearson(xs, [wiki.get(w + timedelta(weeks=lag), 0) for w in ws]) if wiki else None,
        })
    return out


def build_trend(cfg: dict) -> dict:
    clips = load_clips(cfg)
    google, wiki = load_curve(cfg["google_trends_csv"]), load_curve(cfg["wikipedia_csv"])
    timeline = score_weeks(cfg, clips, google, wiki)
    sounds = load_sounds(cfg, clips)

    # Alerta: prima săptămână peste prag; data = primul „breakout” din acea săptămână (sau începutul ei).
    alert = next((t for t in timeline if t["early_score"] >= THRESHOLD), None)
    alert_date = None
    if alert:
        alert_date = min((c["created"] for c in alert["_breakouts"]), default=date.fromisoformat(alert["week"]))

    # Vârful atenției publice: Google Trends, altfel Wikipedia, în fereastra trendului.
    window = {date.fromisoformat(t["week"]) for t in timeline}
    window |= {max(window) + timedelta(weeks=k) for k in range(1, 5)} if window else set()
    peak_date, peak_source = None, None
    glabel = cfg.get("google_trends_label", "Google Trends")
    for curve, label in ((google, glabel), (wiki, "Wikipedia")):
        in_window = {w: v for w, v in curve.items() if w in window}
        if in_window:
            peak_date, peak_source = max(in_window, key=in_window.get), label
            break
    if peak_source == glabel and wiki:
        in_window = {w: v for w, v in wiki.items() if w in window}
        if in_window and max(in_window, key=in_window.get) == peak_date:
            peak_source = f"{glabel} + Wikipedia"

    lead = (peak_date - alert_date).days if alert_date and peak_date and peak_date > alert_date else None
    before_peak = [t for t in timeline if not peak_date or date.fromisoformat(t["week"]) <= peak_date]
    early_score = max((t["early_score"] for t in before_peak), default=0)

    signals = []
    if alert:
        comp = alert["_components"]
        first_b = min(alert["_breakouts"], key=lambda c: c["created"], default=None)
        if first_b:
            signals.append({"key": "small_creator_breakout", "label": "Creator mic cu milioane de views",
                            "value": f"{first_b['fans']:,}".replace(",", ".") + " followeri → " + f"{first_b['views'] / 1e6:.1f}".replace(".", ",") + " mil. views",
                            "date": first_b["created"].isoformat(), "weight": WEIGHTS["breakout"]})
        i = timeline.index(alert)
        recent = " → ".join(str(t["viral_clips"]) for t in timeline[max(0, i - 2): i + 1])
        signals.append({"key": "acceleration", "label": "Accelerare clipuri virale",
                        "value": f"{recent} clipuri virale / săptămână", "date": alert["week"], "weight": WEIGHTS["acceleration"]})
        if comp["pre_official"]:
            signals.append({"key": "pre_official_sound", "label": "Trend înaintea sunetului oficial principal",
                            "value": f"sunetul oficial principal apare pe {sound_created(cfg['main_official_sound']).isoformat()}",
                            "date": alert["week"], "weight": WEIGHTS["pre_official"]})
        if alert["google_trends"] is not None:
            g_alert = alert["google_trends"]
            # Eticheta trebuie să spună adevărul despre cifră: peste 25/100 atenția nu mai e „mică”.
            sat_label = "Atenția publică încă mică" if g_alert <= 25 else "Atenția publică deja în creștere"
            signals.append({"key": "low_saturation", "label": sat_label,
                            "value": f"Google Trends: {alert['google_trends']:.0f}/100", "date": alert["week"],
                            "weight": WEIGHTS["low_saturation"]})

    early_clips = sorted([c for c in clips if not alert_date or c["created"] <= alert_date + timedelta(days=7)],
                         key=lambda c: (c["created"], -c["views"]))[:6]
    example_posts = [{"post_id": c["post_id"], "url": f"https://www.tiktok.com/player/v1/{c['post_id']}",
                      "created_date": c["created"].isoformat(), "views": c["views"], "creator_bucket": bucket(c["fans"])}
                     for c in early_clips]

    public_timeline = [{k: v for k, v in t.items() if not k.startswith("_")} for t in timeline]
    status = "peaked" if peak_date else ("golden_window" if alert else "rising")
    return {
        "id": cfg["id"], "name": cfg["name"], "artist": cfg["artist"], "platforms": ["tiktok"],
        "status": status, "early_score": early_score,
        "alert_date": alert_date.isoformat() if alert_date else None,
        "peak_date": peak_date.isoformat() if peak_date else None,
        "peak_source": peak_source, "lead_time_days": lead,
        "sounds_count": len(sounds), "total_videos": sum(s["videos"] or 0 for s in sounds),
        "sparkline": [{"date": t["week"], "value": t["viral_clips"]} for t in public_timeline],
        "explanation": (json.loads(EXPLANATIONS.read_text(encoding="utf-8")) if EXPLANATIONS.exists() else {}).get(cfg["id"]), "sounds": sounds, "timeline": public_timeline, "signals": signals,
        "example_posts": example_posts,
        "backtest": {
            "trend_id": cfg["id"], "alert_date": alert_date.isoformat() if alert_date else None,
            "peak_date": peak_date.isoformat() if peak_date else None, "peak_source": peak_source,
            "lead_time_days": lead, "threshold": THRESHOLD,
            "series": [{"week": t["week"], "early_score": t["early_score"], "google_trends": t["google_trends"],
                        "wikipedia_views": t["wikipedia_views"]} for t in public_timeline],
            "lag_correlation": lag_correlation(timeline, google, wiki),
            "notes": f"Eșantion: {len(clips)} dintre cele mai populare clipuri servite de TikTok, nu toate clipurile.",
        },
        "_sample_size": len(clips),
    }


def main() -> None:
    configs = json.loads(CONFIG.read_text(encoding="utf-8"))
    trends = [build_trend(cfg) for cfg in configs]
    OUT.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps({"generated_at": datetime.now().isoformat(timespec="seconds"), "trends": trends},
                         ensure_ascii=False, indent=2)
    OUT.write_text(payload, encoding="utf-8")
    for t in trends:
        print(f"{t['name']:20} clipuri={t['_sample_size']:>3} sunete={t['sounds_count']:>2} scor={t['early_score']:>3} "
              f"alertă={t['alert_date']} vârf={t['peak_date']} ({t['peak_source']}) lead={t['lead_time_days']}")
    print(f"→ {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
