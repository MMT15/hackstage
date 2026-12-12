"""Brief-ul de conținut generat cu AI. Contract: shared/api.md (POST /brief, POST /brief/stream).

- Modelul: Claude Opus 5.5, răspuns JSON validat (structured outputs + Pydantic).
- GDPR: la AI trimitem doar date agregate despre trend (semnale, sunete, date) și datele piesei.
  Niciun username, niciun post_id.
- Cache: fiecare brief reușit se salvează în data/cache/briefs/. La demo, dacă pică rețeaua,
  răspunsul vine din cache (`cached: true`).
- Fallback la refuz: activat pe server (`fallbacks: "default"`), ca un refuz să nu strice demo-ul.
"""
from __future__ import annotations

import json
import os
from pathlib import Path
from typing import AsyncIterator

import anthropic
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ValidationError

ROOT = Path(__file__).resolve().parents[2]
CACHE_DIR = ROOT / "data" / "cache" / "briefs"
CATALOG_FILE = ROOT / "shared" / "catalog.json"
load_dotenv(ROOT / ".env")

MODEL = "claude-opus-5-5"
EFFORT = os.environ.get("BRIEF_EFFORT", "low")  # low = primul text apare repede pe scenă
FALLBACK_BETA = "server-side-fallback-2026-07-01"
MAX_TOKENS = 6000  # plafon pe brief: cel mult ~$0.12 la ieșire, chiar în cel mai rău caz
PRICE_IN, PRICE_OUT = 4.00, 20.00  # $ / 1M tokeni, Claude Opus 5.5
COST_LOG = ROOT / "data" / "cache" / "cost_ai.log"

router = APIRouter()


class BriefRequest(BaseModel):
    trend_id: str
    track_id: str


class ScriptBeat(BaseModel):
    time: str
    shot: str
    on_screen_text: str


class BriefContent(BaseModel):
    """Ce generează AI-ul. Ordinea câmpurilor = ordinea în care apar în UI (streaming)."""
    video_idea: str
    hook: str
    script: list[ScriptBeat]
    sound_usage: str
    hashtags: list[str]
    why_now: str
    risks: str


BRIEF_SCHEMA = {
    "type": "object",
    "properties": {
        "video_idea": {"type": "string"},
        "hook": {"type": "string"},
        "script": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "time": {"type": "string"},
                    "shot": {"type": "string"},
                    "on_screen_text": {"type": "string"},
                },
                "required": ["time", "shot", "on_screen_text"],
                "additionalProperties": False,
            },
        },
        "sound_usage": {"type": "string"},
        "hashtags": {"type": "array", "items": {"type": "string"}},
        "why_now": {"type": "string"},
        "risks": {"type": "string"},
    },
    "required": ["video_idea", "hook", "script", "sound_usage", "hashtags", "why_now", "risks"],
    "additionalProperties": False,
}

SYSTEM_PROMPT = """Ești strategul de conținut al unei case de discuri din România (Global Records).
Primești un trend TikTok aflat la început, detectat de radarul nostru, și o piesă din catalog.
Scrii un brief de video scurt (TikTok/Reels, 15–30 de secunde) pe care artistul îl poate filma azi,
ca piesa lui să intre în trend cât încă e în creștere.

Reguli:
- Scrii în română, concret și filmabil: ce se vede, ce se aude, ce text apare pe ecran.
- Brief-ul folosește formatul trendului, dar cu piesa artistului: nu copiezi sunetul altcuiva.
- `script`: 3–5 cadre, cu intervale de timp („0-3s”, „3-8s”…). Primele 3 secunde sunt hook-ul.
- `why_now` se sprijină DOAR pe semnalele primite (date, cifre). Nu inventa cifre, procente sau statistici.
- Despre piesă știi DOAR ce primești (titlu, artist, an, gen și, dacă există, stare și BPM). Nu inventa versuri,
  BPM, tempo, instrumente sau cum sună piesa. Scrie scriptul astfel încât să meargă cu orice moment ales de artist
  din piesă (de ex. „refrenul”, „primul drop”), fără să-i descrii conținutul.
- `risks`: 1–2 riscuri reale (saturare, nepotrivire de ton, drepturi), scurt.
- `hashtags`: 4–6, relevante pentru trend și pentru piesă.
- Fără persoane reale în afară de artistul piesei. Fără deepfake-uri, fără voci sau chipuri imitate."""


# ---------- date ----------
def _find_trend(trend_id: str) -> dict:
    from backend.app.main import find_trend  # import târziu: main importă acest modul

    return find_trend(trend_id)


def _find_track(track_id: str) -> dict:
    catalog = json.loads(CATALOG_FILE.read_text(encoding="utf-8")) if CATALOG_FILE.exists() else []
    track = next((t for t in catalog if t.get("id") == track_id), None)
    if track is None:
        raise HTTPException(404, f"Piesa „{track_id}” nu există în catalog.")
    return track


def _trend_facts(trend: dict) -> dict:
    """Doar date agregate, fără username-uri sau ID-uri de postări (GDPR)."""
    return {
        "nume": trend["name"],
        "artistul_sunetului": trend["artist"],
        "platforme": trend.get("platforms"),
        "stare": trend.get("status"),
        "scor_early": trend.get("early_score"),
        "alerta": trend.get("alert_date"),
        "varf": trend.get("peak_date"),
        "explicatie": trend.get("explanation"),
        "semnale": [{"semnal": s["label"], "valoare": s["value"], "data": s.get("date")}
                    for s in trend.get("signals", [])],
        "sunete": [{"titlu": s["title"], "tip": s["kind"], "creat": s["created_date"], "clipuri": s["videos"],
                    "timpuriu": s["is_early"]} for s in trend.get("sounds", [])],
    }


def _user_prompt(trend: dict, track: dict) -> str:
    facts = json.dumps(_trend_facts(trend), ensure_ascii=False, indent=1)
    piesa = json.dumps({k: track.get(k) for k in ("title", "artist", "year", "genre", "mood", "bpm") if track.get(k) is not None},
                       ensure_ascii=False, indent=1)
    return f"Trendul detectat:\n{facts}\n\nPiesa din catalog:\n{piesa}\n\nScrie brief-ul."


# ---------- cache ----------
def _cache_path(trend_id: str, track_id: str) -> Path:
    safe = lambda s: "".join(c for c in s if c.isalnum() or c in "-_")  # noqa: E731
    return CACHE_DIR / f"{safe(trend_id)}__{safe(track_id)}.json"


def _track_key(track_id: str) -> str:
    """Ce piesă e de fapt în spatele ID-ului. Dacă se schimbă catalogul, brief-ul vechi nu mai e valid."""
    t = _find_track(track_id)
    return f"{t.get('title')}|{t.get('artist')}"


def _read_cache(req: BriefRequest) -> dict | None:
    p = _cache_path(req.trend_id, req.track_id)
    if not p.exists():
        return None
    data = json.loads(p.read_text(encoding="utf-8"))
    if data.pop("_track_key", None) != _track_key(req.track_id):
        return None  # brief făcut pentru altă piesă cu același ID: nu-l arătăm
    return {**data, "cached": True}


def _write_cache(brief: dict) -> None:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    p = _cache_path(brief["trend_id"], brief["track_id"])
    data = {**brief, "cached": False, "_track_key": _track_key(brief["track_id"])}
    p.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def _finish(req: BriefRequest, text: str) -> dict:
    try:
        content = BriefContent.model_validate_json(text)
    except ValidationError as e:
        raise HTTPException(502, f"Răspunsul AI nu respectă formatul brief-ului: {e.errors()[:1]}") from e
    brief = {"trend_id": req.trend_id, "track_id": req.track_id, **content.model_dump(),
             "generated_by_ai": True, "cached": False}
    _write_cache(brief)
    return brief


# ---------- apelul la Claude ----------
def _client() -> anthropic.AsyncAnthropic:
    return anthropic.AsyncAnthropic()


def _request_kwargs(trend: dict, track: dict) -> dict:
    return dict(
        model=MODEL,
        max_tokens=MAX_TOKENS,
        betas=[FALLBACK_BETA],
        fallbacks="default",
        output_config={"effort": EFFORT, "format": {"type": "json_schema", "schema": BRIEF_SCHEMA}},
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": _user_prompt(trend, track)}],
    )


def _log_cost(what: str, message) -> None:
    """Scrie în data/cache/cost_ai.log cât a costat fiecare apel (ca să știm cât din credit consumăm)."""
    u = message.usage
    cost = (u.input_tokens * PRICE_IN + u.output_tokens * PRICE_OUT) / 1_000_000
    COST_LOG.parent.mkdir(parents=True, exist_ok=True)
    with open(COST_LOG, "a", encoding="utf-8") as f:
        f.write(f"{what}\tin={u.input_tokens}\tout={u.output_tokens}\t${cost:.4f}\n")


def _check_stop(message) -> None:
    if message.stop_reason == "refusal":
        raise HTTPException(502, "AI-ul a refuzat cererea. Încearcă altă piesă sau alt trend.")
    if message.stop_reason == "max_tokens":
        raise HTTPException(502, "Răspunsul AI a fost tăiat (max_tokens).")


def _is_missing_auth(e: Exception) -> bool:
    """SDK-ul ridică TypeError când nu găsește nicio credențială (cheie, token, profil)."""
    return "authentication method" in str(e)


def _api_error(e: Exception) -> HTTPException:
    if _is_missing_auth(e):
        return HTTPException(502, "AI indisponibil: lipsesc credențialele Anthropic (ANTHROPIC_API_KEY în .env).")
    if isinstance(e, anthropic.AuthenticationError):
        return HTTPException(502, "AI indisponibil: lipsesc credențialele Anthropic (ANTHROPIC_API_KEY în .env).")
    if isinstance(e, anthropic.RateLimitError):
        return HTTPException(502, "AI indisponibil: limită de cereri atinsă. Mai încearcă peste un minut.")
    if isinstance(e, anthropic.APIConnectionError):
        return HTTPException(502, "AI indisponibil: fără conexiune la internet.")
    if isinstance(e, anthropic.APIStatusError):
        return HTTPException(502, f"Eroare de la AI ({e.status_code}): {e.message}")
    if "auth" in str(e).lower() or "api_key" in str(e).lower():
        return HTTPException(502, "AI indisponibil: lipsesc credențialele Anthropic (ANTHROPIC_API_KEY în .env).")
    return HTTPException(502, f"Eroare la AI: {e}")


async def _generate(req: BriefRequest) -> dict:
    trend, track = _find_trend(req.trend_id), _find_track(req.track_id)
    try:
        async with _client().beta.messages.stream(**_request_kwargs(trend, track)) as stream:
            message = await stream.get_final_message()
        _log_cost(f"brief {req.trend_id}/{req.track_id}", message)
    except (anthropic.AnthropicError, TypeError) as e:
        if isinstance(e, TypeError) and not _is_missing_auth(e):
            raise  # un bug real, nu lipsa credențialelor
        raise _api_error(e) from e
    _check_stop(message)
    text = next((b.text for b in message.content if b.type == "text"), "")
    return _finish(req, text)


# ---------- endpoint-uri ----------
@router.post("/brief")
async def post_brief(req: BriefRequest, fresh: bool = False) -> dict:
    """`?fresh=true` ignoră cache-ul și generează din nou."""
    _find_trend(req.trend_id), _find_track(req.track_id)  # 404 înainte de orice
    cached = None if fresh else _read_cache(req)
    if cached:
        return cached
    try:
        return await _generate(req)
    except HTTPException as e:
        # Fără AI (rețea, credențiale): dacă avem un brief salvat, îl dăm pe acela.
        fallback = _read_cache(req)
        if fallback:
            return fallback
        raise e


def _sse(obj: dict) -> str:
    return f"data: {json.dumps(obj, ensure_ascii=False)}\n\n"


@router.post("/brief/stream")
async def post_brief_stream(req: BriefRequest, fresh: bool = False) -> StreamingResponse:
    trend, track = _find_trend(req.trend_id), _find_track(req.track_id)  # 404 ca JSON, înainte de stream

    async def events() -> AsyncIterator[str]:
        cached = None if fresh else _read_cache(req)
        if cached:
            body = {k: v for k, v in cached.items() if k in BriefContent.model_fields}
            yield _sse({"delta": json.dumps(body, ensure_ascii=False)})
            yield _sse({"done": True, "brief": cached})
            return
        parts: list[str] = []
        try:
            async with _client().beta.messages.stream(**_request_kwargs(trend, track)) as stream:
                async for text in stream.text_stream:
                    parts.append(text)
                    yield _sse({"delta": text})
                message = await stream.get_final_message()
            _log_cost(f"brief/stream {req.trend_id}/{req.track_id}", message)
            _check_stop(message)
            yield _sse({"done": True, "brief": _finish(req, "".join(parts))})
        except (anthropic.AnthropicError, HTTPException, TypeError) as e:
            if isinstance(e, TypeError) and not _is_missing_auth(e):
                raise
            err = e if isinstance(e, HTTPException) else _api_error(e)
            fallback = _read_cache(req)
            if fallback:  # rețeaua a picat în timpul demo-ului: dăm brief-ul salvat
                yield _sse({"done": True, "brief": fallback})
            else:
                yield _sse({"error": err.detail})

    return StreamingResponse(events(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
