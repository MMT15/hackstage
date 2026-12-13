"""Radarul catalogului (D19): GET /radar, GET /radar/{track_id}, POST /plan, POST /plan/stream. Contract: shared/api.md

- Datele vin din data/processed/radar.json (backend/pipeline/radar.py). Fără el, fiecare piesă din catalog apare
  cu status „no_data”: nu inventăm nimic.
- Planul de acțiune e generat cu Claude (aceleași setări, cache și fallback ca brief-ul).
  GDPR: la AI trimitem doar cifre agregate ale piesei, niciun username sau post_id.
"""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from typing import AsyncIterator, Literal

import anthropic
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ValidationError

from backend.app import brief as B

ROOT = Path(__file__).resolve().parents[2]
RADAR_FILE = ROOT / "data" / "processed" / "radar.json"
CATALOG_FILE = ROOT / "shared" / "catalog.json"
PLAN_CACHE = ROOT / "data" / "cache" / "plans"

LIST_FIELDS = ("track_id", "title", "artist", "year", "status", "alerts", "early_score", "anomaly_z", "sounds_count",
               "total_videos", "unofficial_share", "sparkline", "data_as_of", "charts", "discovered")
STATUS_ORDER = {"alert": 0, "watch": 1, "quiet": 2, "no_data": 3}

router = APIRouter()


# ---------- date ----------
def _empty(track: dict) -> dict:
    return {"track_id": track["id"], "title": track["title"], "artist": track["artist"], "year": track.get("year"),
            "status": "no_data", "alerts": [], "early_score": 0, "anomaly_z": None, "sounds_count": 0,
            "total_videos": 0, "unofficial_share": None, "sparkline": [], "data_as_of": None,
            "explanation": None, "sounds": [], "timeline": [], "signals": [], "example_posts": [], "recent_window": None, "charts": None,
            "discovered": track.get("discovered")}


def load_radar() -> list[dict]:
    """Piesele din catalog, cu datele radarului acolo unde există. Citit la fiecare cerere (fără restart)."""
    catalog = json.loads(CATALOG_FILE.read_text(encoding="utf-8")) if CATALOG_FILE.exists() else []
    built = {}
    if RADAR_FILE.exists():
        built = {t["track_id"]: t for t in json.loads(RADAR_FILE.read_text(encoding="utf-8"))["tracks"]}
    tracks = [{**built[t["id"]], "title": t["title"], "artist": t["artist"], "year": t.get("year"),
               "discovered": t.get("discovered"), "charts": built[t["id"]].get("charts")}
              if t["id"] in built else _empty(t) for t in catalog]
    return sorted(tracks, key=lambda t: (STATUS_ORDER[t["status"]], -t["early_score"]))


def find_track(track_id: str) -> dict:
    track = next((t for t in load_radar() if t["track_id"] == track_id), None)
    if track is None:
        raise HTTPException(404, f"Piesa „{track_id}” nu există în catalog.")
    return track


@router.get("/radar")
def list_radar() -> list[dict]:
    return [{k: t[k] for k in LIST_FIELDS} for t in load_radar()]


@router.get("/radar/{track_id}")
def get_radar_track(track_id: str) -> dict:
    return {k: v for k, v in find_track(track_id).items() if not k.startswith("_")}


# ---------- planul de acțiune ----------
class PlanRequest(BaseModel):
    track_id: str


class PlanAction(BaseModel):
    who: Literal["label", "artist", "marketing"]
    what: str
    when: str


class ArtistVideo(BaseModel):
    idea: str
    hook: str


class PlanContent(BaseModel):
    """Ordinea câmpurilor = ordinea în care apar în UI (streaming)."""
    headline: str
    situation: str
    actions: list[PlanAction]
    artist_video: ArtistVideo
    sound_to_push: str
    risks: str


PLAN_SCHEMA = {
    "type": "object",
    "properties": {
        "headline": {"type": "string"},
        "situation": {"type": "string"},
        "actions": {"type": "array", "items": {
            "type": "object",
            "properties": {"who": {"type": "string", "enum": ["label", "artist", "marketing"]},
                           "what": {"type": "string"}, "when": {"type": "string"}},
            "required": ["who", "what", "when"], "additionalProperties": False}},
        "artist_video": {"type": "object", "properties": {"idea": {"type": "string"}, "hook": {"type": "string"}},
                         "required": ["idea", "hook"], "additionalProperties": False},
        "sound_to_push": {"type": "string"},
        "risks": {"type": "string"},
    },
    "required": ["headline", "situation", "actions", "artist_video", "sound_to_push", "risks"],
    "additionalProperties": False,
}

SYSTEM_PROMPT = """Ești strategul de marketing al casei de discuri Global Records (România).
Radarul nostru urmărește piesele din catalogul nostru pe TikTok și a observat ceva la una dintre ele.
Principiul nostru: „seismograf, nu păcănea”. Nu ghicim gusturi: oameni reali fac deja ceva cu piesa,
iar noi îi spunem label-ului ce să facă acum, cu dovezile în față. Decizia rămâne la om.

Alertele vin din TikTok (sursa „tiktok”), din topul Spotify România („spotify_ro”) sau din topul YouTube România
(„youtube_ro”): streamuri/vizualizări în creștere față de săptămâna trecută sau intrare nouă în top. Tipuri de alertă: A = piesă nouă care pornește; B = piesă veche redescoperită (mult peste ritmul ei normal);
C = o versiune neoficială (sped up, remix de fan, „original sound”) are mai multe clipuri noi decât sunetul oficial.

Scrii un plan de acțiune scurt, în română, concret:
- `headline`: o frază, ce se întâmplă și ce faceți.
- `situation`: ce arată datele, DOAR cu cifrele primite. Nu inventa cifre, procente, statistici sau date.
  Spune clar dacă eșantionul e mic.
- `actions`: 3–5 acțiuni, fiecare cu `who` (label / artist / marketing), ce anume și când (de ex. „în 48h”).
  Pentru C: label-ul urcă versiunea oficială în formatul pe care îl folosesc fanii. Nu copiem sunetul altcuiva.
- `artist_video`: o idee de clip pe care artistul o poate filma azi, cu hook-ul din primele 3 secunde.
  Nu inventa versuri, BPM sau cum sună piesa.
- `sound_to_push`: ce sunet să promoveze label-ul și de ce (din sunetele primite).
- `risks`: 1–2 riscuri reale (eșantion mic, trend scurt, drepturi pe remixuri de fani).
Dacă piesa nu are alertă, planul e de monitorizare: ce urmărim și ce prag ar declanșa acțiunea.
Fără persoane reale în afară de artistul piesei."""


def _move(change: str | None, unit: str) -> str | None:
    """„-22” → „a coborât 22 de locuri față de ziua trecută” (ca AI-ul să nu ghicească sensul)."""
    if not change or change == "=":
        return f"aceeași poziție ca {unit}a trecută" if change == "=" else None
    if change in ("NEW", "RE"):
        return "intrare nouă în top" if change == "NEW" else "reintrare în top"
    n = change.lstrip("+-")
    return f"a urcat {n} locuri față de {unit}a trecută" if change.startswith("+") else f"a coborât {n} locuri față de {unit}a trecută"


def _chart_facts(c: dict | None, unit: str, vol_name: str, vol_key: str, age_name: str, age_key: str) -> dict | None:
    if not c:
        return None
    g = c.get("growth_7d")
    return {"pozitia": c.get("pos"), "miscare_in_top": _move(c.get("pos_change"), unit), "varf": c.get("peak"),
            vol_name: c.get(vol_key), age_name: c.get(age_key),
            "crestere_fata_de_saptamana_trecuta": f"{g * 100:+.0f}%" if g is not None else None}


def _facts(track: dict) -> dict:
    """Doar date agregate (GDPR): fără username-uri, fără post_id, fără linkuri."""
    return {
        "piesa": track["title"], "artist": track["artist"], "an": track.get("year"), "stare": track["status"],
        "alerte": [{"tip": a["type"], "eticheta": a["label"], "data": a["date"], "sursa": a.get("source")} for a in track["alerts"]],
        "scor_early": track["early_score"], "anomalie_z": track["anomaly_z"],
        "clipuri_totale_pe_sunete": track["total_videos"], "parte_neoficiala": track["unofficial_share"],
        "date_colectate_la": track["data_as_of"],
        "semnale": [{"semnal": s["label"], "valoare": s["value"], "data": s["date"]} for s in track["signals"]],
        "sunete": [{"titlu": s["title"], "tip": s["kind"], "oficial": s["is_official"], "creat": s["created_date"],
                    "clipuri": s["videos"], "clipuri_recente": s["recent_clips"]} for s in track["sounds"][:8]],
        "spotify_romania": _chart_facts((track.get("charts") or {}).get("spotify_ro"), "zi", "streamuri_ultimele_7_zile",
                                        "streams_7d", "zile_in_top", "days"),
        "youtube_romania": _chart_facts((track.get("charts") or {}).get("youtube_ro"), "săptămână", "vizualizari_pe_saptamana",
                                        "views", "saptamani_in_top", "weeks"),
        "ultimele_14_zile": ({"clipuri_noi_gasite": track["recent_window"]["clips"],
                              "din_cate_cautate": track["recent_window"]["searched"],
                              "pe_oficial": track["recent_window"]["official_clips"],
                              "pe_neoficiale": track["recent_window"]["unofficial_clips"],
                              "parte_in_romana": track["recent_window"]["ro_share"]}
                              if track.get("recent_window") else None),
        "istoric_saptamani_esantion_popular": [{"saptamana": t["week"], "clipuri": t["clips"], "asteptate": t["expected_clips"],
                                "z": t["anomaly_z"]} for t in track["timeline"][-6:]],
    }


def _cache_path(track_id: str) -> Path:
    return PLAN_CACHE / f"{''.join(c for c in track_id if c.isalnum() or c in '-_')}.json"


def _key(track: dict) -> str:
    """Planul e valid doar pentru aceeași piesă ȘI aceleași date: după o colectare nouă se generează din nou."""
    return f"{track['title']}|{track['artist']}|{track['data_as_of']}|{[a['type'] for a in track['alerts']]}"


def _read_cache(track: dict) -> dict | None:
    p = _cache_path(track["track_id"])
    if not p.exists():
        return None
    data = json.loads(p.read_text(encoding="utf-8"))
    if data.pop("_key", None) != _key(track):
        return None
    return {**data, "cached": True}


def _finish(track: dict, text: str) -> dict:
    try:
        content = PlanContent.model_validate_json(text)
    except ValidationError as e:
        raise HTTPException(502, f"Răspunsul AI nu respectă formatul planului: {e.errors()[:1]}") from e
    plan = {"track_id": track["track_id"], **content.model_dump(), "generated_by_ai": True, "cached": False}
    PLAN_CACHE.mkdir(parents=True, exist_ok=True)
    body = json.dumps({**plan, "_key": _key(track)}, ensure_ascii=False, indent=2)
    _cache_path(track["track_id"]).write_text(body, encoding="utf-8")
    return plan


def _kwargs(track: dict) -> dict:
    prompt = f"Piesa din radar (azi: {date.today().isoformat()}):\n{json.dumps(_facts(track), ensure_ascii=False, indent=1)}\n\nScrie planul de acțiune."
    return dict(model=B.MODEL, max_tokens=B.MAX_TOKENS, betas=[B.FALLBACK_BETA], fallbacks="default",
                output_config={"effort": B.EFFORT, "format": {"type": "json_schema", "schema": PLAN_SCHEMA}},
                system=SYSTEM_PROMPT, messages=[{"role": "user", "content": prompt}])


def _no_data(track: dict) -> None:
    if track["status"] == "no_data":
        raise HTTPException(409, f"Nu avem încă date pentru „{track['title']}”: rulează colectarea radarului.")


@router.get("/plan/{track_id}")
def get_cached_plan(track_id: str) -> dict:
    """Planul deja generat (din cache), fără apel la AI. 404 dacă nu există încă un plan pentru datele curente."""
    cached = _read_cache(find_track(track_id))
    if not cached:
        raise HTTPException(404, "Nu există încă un plan pentru această piesă (generează-l din pagina piesei).")
    return cached


@router.post("/plan")
async def post_plan(req: PlanRequest, fresh: bool = False) -> dict:
    track = find_track(req.track_id)
    cached = None if fresh else _read_cache(track)
    if cached:
        return cached
    _no_data(track)
    try:
        async with B._client().beta.messages.stream(**_kwargs(track)) as stream:
            message = await stream.get_final_message()
        B._log_cost(f"plan {req.track_id}", message)
        B._check_stop(message)
    except (anthropic.AnthropicError, TypeError) as e:
        if isinstance(e, TypeError) and not B._is_missing_auth(e):
            raise
        fallback = _read_cache(track)
        if fallback:
            return fallback
        raise B._api_error(e) from e
    return _finish(track, next((b.text for b in message.content if b.type == "text"), ""))


@router.post("/plan/stream")
async def post_plan_stream(req: PlanRequest, fresh: bool = False) -> StreamingResponse:
    track = find_track(req.track_id)  # 404 ca JSON, înainte de stream
    cached = None if fresh else _read_cache(track)
    if not cached:
        _no_data(track)

    async def events() -> AsyncIterator[str]:
        if cached:
            body = {k: v for k, v in cached.items() if k in PlanContent.model_fields}
            yield B._sse({"delta": json.dumps(body, ensure_ascii=False)})
            yield B._sse({"done": True, "plan": cached})
            return
        parts: list[str] = []
        try:
            async with B._client().beta.messages.stream(**_kwargs(track)) as stream:
                async for text in stream.text_stream:
                    parts.append(text)
                    yield B._sse({"delta": text})
                message = await stream.get_final_message()
            B._log_cost(f"plan/stream {req.track_id}", message)
            B._check_stop(message)
            yield B._sse({"done": True, "plan": _finish(track, "".join(parts))})
        except (anthropic.AnthropicError, HTTPException, TypeError) as e:
            if isinstance(e, TypeError) and not B._is_missing_auth(e):
                raise
            err = e if isinstance(e, HTTPException) else B._api_error(e)
            fallback = _read_cache(track)
            yield B._sse({"done": True, "plan": fallback} if fallback else {"error": err.detail})

    return StreamingResponse(events(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
