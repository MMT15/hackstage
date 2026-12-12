# Contract API: Trend Radar

**Sursa de adevăr** pentru Pista A (backend, FastAPI) și Pista B (frontend, Next.js).
Orice schimbare se face întâi aici și se anunță colegul (`/sync`).

- Base URL local: `http://localhost:8000`
- Documentație interactivă: `http://localhost:8000/docs`
- Formatul: JSON, câmpuri în engleză, snake_case, datele calendaristice ca `YYYY-MM-DD`.
- CORS: permis pentru `http://localhost:3000`.
- Până e gata backend-ul, frontend-ul folosește `shared/mock_trends.json`. Are exact aceleași forme.

---

## `GET /trends`
Lista trendurilor pentru dashboard, sortată descrescător după `early_score`.

```json
[
  {
    "id": "pretty-little-baby",
    "name": "Pretty Little Baby",
    "artist": "Connie Francis",
    "platforms": ["tiktok"],
    "status": "peaked",
    "early_score": 87,
    "alert_date": "2025-04-22",
    "peak_date": "2025-05-18",
    "lead_time_days": 27,
    "sounds_count": 9,
    "total_videos": 3725000,
    "sparkline": [{"date": "2025-04-13", "value": 1}, {"date": "2025-04-20", "value": 12}]
  }
]
```
- `status`: `"golden_window"` (alerta a fost dată, vârful încă n-a venit), `"rising"` sau `"peaked"`.
- `early_score`: 0–100, maximul scorului early atins **înainte de vârf**.
- `sparkline`: clipuri virale pe săptămână (`date` = începutul săptămânii, duminică).
- `alert_date`, `peak_date`, `lead_time_days` pot fi `null` dacă nu există.

## `GET /trends/{id}`
Detaliile pentru pagina trendului. Conține toate câmpurile din `GET /trends`, plus:

```json
{
  "explanation": "Text scurt: ce e trendul și de ce crește (generat cu AI de backend/pipeline/explica.py, sau null).",
  "sounds": [
    {
      "sound_id": "7146370280443627521",
      "title": "Pretty Little Baby",
      "author": "Connie Francis",
      "kind": "official",
      "created_date": "2022-09-23",
      "videos": 1151394,
      "is_early": true
    }
  ],
  "timeline": [
    {
      "week": "2025-04-20",
      "viral_clips": 12,
      "small_creator_clips": 4,
      "clip_views": 152000000,
      "early_score": 71,
      "google_trends": 1,
      "wikipedia_views": 10309
    }
  ],
  "signals": [
    {
      "key": "small_creator_breakout",
      "label": "Creator mic cu milioane de views",
      "value": "3.582 followeri → 8,9 mil. views",
      "date": "2025-04-22",
      "weight": 0.35
    }
  ],
  "example_posts": [
    {
      "post_id": "7496...",
      "url": "https://www.tiktok.com/@x/video/7496...",
      "created_date": "2025-04-22",
      "views": 8900000,
      "creator_bucket": "<10k"
    }
  ]
}
```
- `peak_source`: text liber, de unde vine vârful și pentru ce regiune, de ex. `"Google Trends (mondial) + Wikipedia"`, `"Google Trends (România)"`, `"Wikipedia"` sau `null`.
- `sounds[].kind`: `"official" | "original_sound" | "remix" | "other_language" | "other"`.
- `sounds[].is_early`: sunetul exista sau avea clipuri înainte de sunetul oficial principal.
- `timeline[].google_trends` / `wikipedia_views`: `null` dacă nu avem curba pentru acel trend.
- `example_posts[].url`: link public TikTok, pentru embed (`https://www.tiktok.com/player/v1/{post_id}` sau oEmbed). **Nu există username în date** (GDPR). Embed-ul TikTok îl afișează singur, din sursa oficială.
- `creator_bucket`: `"<10k" | "10k-50k" | "50k-500k" | "500k+"`.

## `GET /backtest/{id}`
Datele pentru pagina „l-am fi prins cu N zile înainte”.

```json
{
  "trend_id": "pretty-little-baby",
  "alert_date": "2025-04-22",
  "peak_date": "2025-05-18",
  "peak_source": "Google Trends + Wikipedia",
  "lead_time_days": 27,
  "threshold": 60,
  "series": [
    {"week": "2025-04-20", "early_score": 71, "google_trends": 1, "wikipedia_views": 10309}
  ],
  "lag_correlation": [
    {"lag_weeks": 0, "google_r": 0.13, "wikipedia_r": 0.22},
    {"lag_weeks": 3, "google_r": 0.88, "wikipedia_r": 0.85}
  ],
  "notes": "Eșantion: cele mai populare clipuri servite de TikTok, nu toate clipurile."
}
```

## `GET /control`
Grupul de control (`data/processed/control.json`, generat de `backend/pipeline/control.py`): sunete care **n-au explodat**, trecute prin același scor și același prag. Radarul nu trebuie să dea alertă pe ele.

```json
[
  {
    "id": "control-anxiety-full",
    "name": "Anxiety Doechii Full Version",
    "song_trend": "anxiety",
    "sound_total_videos": 1542,
    "clips": 100,
    "max_early_score": 44,
    "threshold": 60,
    "alert": null,
    "false_alarm": false,
    "timeline": [{"week": "2025-02-02", "viral_clips": 0, "early_score": 0, "google_trends": 0.0}]
  }
]
```
- `timeline` e opțional: apare după ce `control.py` e rulat din nou (versiunea care îl exportă). Frontend-ul face replay pe el în `/predictie`; fără el arată doar rezultatul final.

## `GET /catalog`
Piesele Global Records pentru generatorul de brief (fișier `shared/catalog.json`, completat manual).

```json
[
  {"id": "track-1", "title": "…", "artist": "…", "genre": "dance-pop", "mood": "energic, vara", "bpm": 124, "youtube_url": "https://www.youtube.com/watch?v=…"}
]
```

## `POST /brief`
> Status: **implementat, Pista A** (`backend/app/brief.py`, D16). Model: Claude Opus 5.5, JSON validat.
> - Cache: fiecare brief reușit se salvează în `data/cache/briefs/`. Dacă AI-ul nu e disponibil (rețea, cheie), răspunsul vine din cache cu `cached: true`; fără cache → 502.
> - `?fresh=true` ignoră cache-ul și generează din nou.

Input:
```json
{"trend_id": "pretty-little-baby", "track_id": "track-1"}
```
Output:
```json
{
  "trend_id": "pretty-little-baby",
  "track_id": "track-1",
  "video_idea": "…",
  "hook": "Ce se întâmplă în primele 3 secunde",
  "script": [
    {"time": "0-3s", "shot": "…", "on_screen_text": "…"}
  ],
  "sound_usage": "Ce parte din piesă, cum se leagă de trend",
  "hashtags": ["#…"],
  "why_now": "De ce acum (legat de semnalele trendului)",
  "risks": "Ce poate merge prost",
  "generated_by_ai": true,
  "cached": false
}
```
- `cached: true` când răspunsul vine din cache-ul local (demo fără rețea).

## `POST /brief/stream`
Același input (și `?fresh=true`). Răspunsul e `text/event-stream`:
- `data: {"delta": "…"}`: bucăți din **JSON-ul brief-ului** pe măsură ce e scris (câmpurile vin în ordinea `video_idea`, `hook`, `script`, `sound_usage`, `hashtags`, `why_now`, `risks`);
- la final `data: {"done": true, "brief": {…același obiect ca la /brief…}}`;
- la eroare în timpul stream-ului: `data: {"error": "mesaj"}` (dacă există cache, se trimite în schimb `done` cu brief-ul din cache).
- Brief din cache: un singur `delta` cu tot JSON-ul, apoi `done`.
- Trend sau piesă inexistentă: 404 JSON obișnuit, înainte să înceapă stream-ul.

## Erori
`{"detail": "mesaj"}` cu status 404 (trend sau piesă inexistentă), 502 (eroare la AI) sau 500.
