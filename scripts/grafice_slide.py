"""Generează cifrele și graficele pentru slide-uri DIN data/processed/trends.json (nicio cifră scrisă de mână).

Rulare:  .venv/bin/python scripts/grafice_slide.py
Ieșire:  pitch/grafice/*.svg  și  pitch/date/*.csv
Fără dependențe: SVG scris direct. Paleta (temă întunecată) e validată cu scriptul dataviz (toate verificările trec).
"""
import csv
import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TRENDS = json.loads((ROOT / "data/processed/trends.json").read_text(encoding="utf-8"))["trends"]
OUT_SVG = ROOT / "pitch/grafice"
OUT_CSV = ROOT / "pitch/date"
OUT_SVG.mkdir(parents=True, exist_ok=True)
OUT_CSV.mkdir(parents=True, exist_ok=True)

# Paletă temă întunecată (slot 1–3 din paleta dataviz, pași pentru fundal închis)
SURFACE, INK, INK2, GRID = "#191919", "#efefef", "#9c9c9c", "#2e2e2e"
C_TIKTOK, C_GOOGLE, C_WIKI = "#338ced", "#e76624", "#00a888"
FONT = "Inter, Helvetica, Arial, sans-serif"
LUNI = ["", "ian", "feb", "mar", "apr", "mai", "iun", "iul", "aug", "sep", "oct", "nov", "dec"]


def d(s: str) -> date:
    return date.fromisoformat(s)


def ro(dt: date) -> str:
    return f"{dt.day} {LUNI[dt.month]}"


def zile(n: int) -> str:
    """Româna: „6 zile”, „19 zile”, dar „26 de zile” (de la 20 în sus)."""
    return f"{n} de zile" if n % 100 >= 20 or n % 100 == 0 else f"{n} zile"


def trend(tid: str) -> dict:
    return next(t for t in TRENDS if t["id"] == tid)


def esc(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def text(x, y, s, size=22, color=INK, anchor="start", weight=400, halo=False):
    h = f' stroke="{SURFACE}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"' if halo else ""
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="{FONT}" font-size="{size}" fill="{color}" '
            f'text-anchor="{anchor}" font-weight="{weight}"{h}>{esc(s)}</text>')


# ---------- Grafic 1: Pretty Little Baby, trei semnale pe aceeași axă (fiecare raportat la propriul maxim) ----------
def grafic_plb():
    t = trend("pretty-little-baby")
    tl = [p for p in t["timeline"] if "2025-03-16" <= p["week"] <= "2025-07-06"]
    weeks = [d(p["week"]) for p in tl]
    mx_clips = max(p["viral_clips"] for p in tl)
    mx_wiki = max(p["wikipedia_views"] or 0 for p in tl)
    series = [
        ("Clipuri virale TikTok", C_TIKTOK, [100 * p["viral_clips"] / mx_clips for p in tl]),
        ("Căutări Google", C_GOOGLE, [p["google_trends"] or 0 for p in tl]),
        ("Vizualizări Wikipedia", C_WIKI, [100 * (p["wikipedia_views"] or 0) / mx_wiki for p in tl]),
    ]
    with open(OUT_CSV / "pretty_little_baby_saptamanal.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["saptamana", "clipuri_virale_tiktok", "clipuri_creatori_mici", "views_clipuri",
                    "google_trends_0_100", "wikipedia_views", "scor_early"])
        for p in tl:
            w.writerow([p["week"], p["viral_clips"], p["small_creator_clips"], p["clip_views"],
                        p["google_trends"], p["wikipedia_views"], p["early_score"]])

    W, H = 1600, 900
    L, R, T, B = 110, 1290, 250, 770
    x0, x1 = weeks[0], weeks[-1]
    X = lambda dt: L + (R - L) * (dt - x0).days / (x1 - x0).days
    Y = lambda v: B - (B - T) * v / 100
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">',
         f'<rect width="{W}" height="{H}" fill="{SURFACE}"/>',
         text(L, 70, "Pretty Little Baby: semnalul de pe TikTok vine înaintea căutărilor", 40, INK, weight=700),
         text(L, 115, "Pe săptămâni, martie–iulie 2025. Fiecare serie e raportată la propriul maxim (100 = maximul seriei).", 24, INK2)]
    for v in (0, 25, 50, 75, 100):
        o.append(f'<line x1="{L}" x2="{R}" y1="{Y(v):.1f}" y2="{Y(v):.1f}" stroke="{GRID}" stroke-width="1"/>')
        o.append(text(L - 14, Y(v) + 7, str(v), 20, INK2, "end"))
    for dt in weeks[::2]:
        o.append(text(X(dt), B + 34, ro(dt), 20, INK2, "middle"))

    # repere verticale
    alert, peak = d(t["alert_date"]), d(t["peak_date"])
    official = next(d(s["created_date"]) for s in t["sounds"] if s["kind"] == "official" and not s["is_early"]
                    and s["created_date"].startswith("2025"))
    for dt, label, dy in ((alert, f"Alerta Trend Radar · {ro(alert)}", 0),
                          (official, f"Sunetul oficial · {ro(official)}", 30),
                          (peak, f"Vârf căutări · săpt. {ro(peak)}", 60)):
        o.append(f'<line x1="{X(dt):.1f}" x2="{X(dt):.1f}" y1="{T - 30 if dt != official else T}" y2="{B - 40 if dt == peak else B}" stroke="{INK2}" stroke-width="2" stroke-dasharray="6 6"/>')
    o.append(text(X(alert) - 12, T - 52, f"Alerta Trend Radar · {ro(alert)}", 22, INK, "end", 700))
    o.append(text(X(official) + 10, B - 14, f"Sunetul oficial apare · {ro(official)}", 20, INK2, "start", halo=True))
    o.append(text(X(peak) + 12, T - 52, f"Vârf căutări · săpt. {ro(peak)}", 22, INK, "start", 700))
    # săgeata lead time, deasupra zonei de date (nu se suprapune cu liniile)
    ya = T - 30
    o.append(f'<line x1="{X(alert):.1f}" x2="{X(peak):.1f}" y1="{ya}" y2="{ya}" stroke="{INK}" stroke-width="2"/>')
    o.append(f'<path d="M{X(peak) - 12:.1f},{ya - 7} L{X(peak):.1f},{ya} L{X(peak) - 12:.1f},{ya + 7}" fill="none" stroke="{INK}" stroke-width="2"/>')
    o.append(text((X(alert) + X(peak)) / 2, ya - 12, zile(t["lead_time_days"]), 30, INK, "middle", 700))

    # liniile (2px) + etichetă directă la capăt
    ends = []
    for name, color, vals in series:
        pts = " ".join(f"{X(dt):.1f},{Y(v):.1f}" for dt, v in zip(weeks, vals))
        o.append(f'<polyline points="{pts}" fill="none" stroke="{color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>')
        ends.append([Y(vals[-1]), name, color])
    ends.sort()
    for i in range(1, len(ends)):  # evită suprapunerea etichetelor
        ends[i][0] = max(ends[i][0], ends[i - 1][0] + 30)
    for y, name, color in ends:
        o.append(f'<rect x="{R + 14}" y="{y - 9:.1f}" width="18" height="4" rx="2" fill="{color}"/>')
        o.append(text(R + 38, y, name.replace(" ", " ", 1), 18, INK))

    # marker pe alertă, pe seria TikTok
    o.append(text(L, H - 40, f"Surse: TikTok (eșantion Apify: {t['backtest']['notes'].split(': ')[1].split(',')[0]}), "
                  "Google Trends (mondial), Wikimedia Pageviews („Connie Francis”). Calcul: Trend Radar.", 19, INK2))
    o.append("</svg>")
    (OUT_SVG / "pretty_little_baby_curba.svg").write_text("\n".join(o), encoding="utf-8")


# ---------- Grafic 2: lead time pe cele trei trenduri (o singură serie, bare orizontale) ----------
def grafic_lead():
    rows = sorted([t for t in TRENDS if t["lead_time_days"] is not None], key=lambda t: -t["lead_time_days"])
    with open(OUT_CSV / "lead_time_trenduri.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["trend", "artist", "alerta", "varf", "sursa_varf", "lead_time_zile", "scor_early"])
        for t in rows:
            w.writerow([t["name"], t["artist"], t["alert_date"], t["peak_date"], t["peak_source"], t["lead_time_days"], t["early_score"]])
    W, H = 1600, 900
    L, R, T = 420, 1130, 230
    bh, gap = 110, 70
    mx = max(t["lead_time_days"] for t in rows)
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">',
         f'<rect width="{W}" height="{H}" fill="{SURFACE}"/>',
         text(110, 70, "Cu câte zile înaintea vârfului ar fi dat alerta Trend Radar", 40, INK, weight=700),
         text(110, 115, "Backtest pe 3 trenduri din 2025: de la alertă până la săptămâna de vârf a căutărilor Google.", 24, INK2)]
    for i, t in enumerate(rows):
        y = T + i * (bh + gap)
        wbar = (R - L) * t["lead_time_days"] / mx
        o.append(text(L - 24, y + bh / 2 - 4, t["name"], 30, INK, "end", 700))
        o.append(text(L - 24, y + bh / 2 + 30, t["artist"], 22, INK2, "end"))
        o.append(f'<rect x="{L}" y="{y}" width="{wbar:.1f}" height="{bh}" rx="4" fill="{C_TIKTOK}"/>')
        o.append(text(L + wbar + 20, y + bh / 2 + 14, zile(t["lead_time_days"]), 40, INK, "start", 700))
        o.append(text(L + wbar + 20, y + bh / 2 + 46, f"alertă {ro(d(t['alert_date']))} → vârf {ro(d(t['peak_date']))}", 20, INK2))
    o.append(text(110, H - 40, "Surse: TikTok (eșantioane Apify, cele mai populare clipuri), Google Trends (mondial). "
                  "Prag de alertă fix (60/100), același pentru toate trendurile.", 19, INK2))
    o.append("</svg>")
    (OUT_SVG / "lead_time_trenduri.svg").write_text("\n".join(o), encoding="utf-8")


if __name__ == "__main__":
    grafic_plb()
    grafic_lead()
    print("→", *sorted(p.relative_to(ROOT).as_posix() for p in list(OUT_SVG.glob("*.svg")) + list(OUT_CSV.glob("*.csv"))), sep="\n  ")
