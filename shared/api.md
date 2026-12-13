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
- `global_records`: `true` doar pentru trendurile pe piese Global Records (D19); UI-ul le arată doar pe acestea.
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

---

# Radarul catalogului (D19)

> Status: **implementat** (branch `radar-catalog`): `backend/app/radar.py` (API), `backend/pipeline/radar.py` (calcul),
> `backend/pipeline/colecteaza_radar.py` (colectare Apify). Regulile exacte: `frontend/src/app/metodologie` și docstring-ul din `radar.py`.

Radarul urmărește **doar piese Global Records** (din `shared/catalog.json`), cu **toate sunetele lor** de pe TikTok
(oficiale, sped-up/remix, „original sound” urcat de fani). Nu mai „mutăm” piese peste trendurile altora.
Mock-ul (`GET /radar`, `GET /radar/track-1`) e copia exactă a API-ului și se compară automat în `verifica.sh`.
Exemplul `POST /plan` din mock e inventat, marcat `[EXEMPLU]`: nu ajunge pe slide-uri.

Tipuri de alertă (aceeași regulă pentru toate piesele, fără reglaj după rezultat):
- `"A"` **piesă nouă care pornește**: lansată în ultimii ~2 ani; scorul early trece pragul în ultimele 2 săptămâni.
- `"B"` **piesă veche redescoperită**: mai veche de ~2 ani; clipurile din ultimele 2 săptămâni sunt mult peste ritmul ei normal (anomalie).
- `"C"` **versiunea neoficială preia trendul**: un sunet neoficial (sped-up, remix de fan, „original sound”) are mai multe clipuri noi în ultimele 2 săptămâni decât sunetul oficial.

## `GET /radar`
Lista pieselor din catalog, sortată: întâi cele cu alertă, apoi după `early_score`.
```json
[
  {
    "track_id": "track-1",
    "title": "[EXEMPLU] Titlu piesă",
    "artist": "[EXEMPLU] Artist",
    "year": 2024,
    "status": "alert",
    "alerts": [{"type": "C", "label": "Versiunea neoficială preia trendul", "date": "2026-12-07"}],
    "early_score": 64,
    "anomaly_z": 3.1,
    "sounds_count": 5,
    "total_videos": 182000,
    "unofficial_share": 0.71,
    "sparkline": [{"date": "2026-11-23", "value": 2}, {"date": "2026-11-30", "value": 9}],
    "data_as_of": "2026-12-12"
  }
]
```
- `status`: `"alert"` (cel puțin o alertă), `"watch"` (semnal, sub prag), `"quiet"` sau `"no_data"` (n-am găsit sunete SAU n-am colectat clipuri: nu putem spune nimic; `sounds_count` arată dacă sunetele există).
- `alerts`: listă (o piesă poate avea și A, și C); goală dacă nu e alertă.
- `anomaly_z`: cât de neobișnuită e ultima săptămână față de ritmul normal al piesei (abateri standard), sau `null`.
- `unofficial_share`: ce parte din clipuri sunt pe sunete neoficiale (0–1).
- `data_as_of`: ziua colectării. Datele **nu** sunt live; le colectăm înainte de demo. `null` dacă piesa nu are încă date.
- `year`: anul lansării, din catalog (catalogul are și `release_date`, folosit pentru „nouă” / „veche”).
- Fără `data/processed/radar.json`, toate piesele din catalog apar cu `status: "no_data"` (nimic inventat).

## `GET /radar/{track_id}`
Toate câmpurile din `GET /radar`, plus:
```json
{
  "explanation": "Ce se întâmplă cu piesa (generat cu AI) sau null.",
  "sounds": [
    {"sound_id": "7...", "title": "[EXEMPLU] Titlu (sped up)", "author": "[EXEMPLU] fan", "kind": "original_sound",
     "is_official": false, "created_date": "2026-11-20", "videos": 130000, "recent_clips": 14}
  ],
  "timeline": [
    {"week": "2026-11-30", "clips": 9, "small_creator_clips": 6, "clip_views": 4100000,
     "expected_clips": 2.0, "anomaly_z": 3.1, "early_score": 64}
  ],
  "signals": [
    {"key": "unofficial_overtakes", "label": "Sunetul neoficial crește mai repede", "value": "14 clipuri noi vs. 3 pe oficial",
     "date": "2026-12-07", "weight": 0.3}
  ],
  "example_posts": [
    {"post_id": "7...", "url": "https://www.tiktok.com/@x/video/7...", "created_date": "2026-12-05", "views": 1200000, "creator_bucket": "<10k"}
  ]
}
```
- `recent_window` (D21, sau `null`): cele mai noi clipuri găsite la căutarea piesei (sortare „Latest”).
  `{"clips", "official_clips", "unofficial_clips", "window_days": 14, "searched", "ro_share"}`: clipurile din ultimele 14 zile
  care țin sigur de piesă. Când există, alerta C se calculează pe ea (oficial vs. neoficial, în același eșantion); A/B rămân pe istoric.
- `charts` (D23, sau `null`; și în `GET /radar`): `{"spotify_ro": {"pos", "pos_change", "days", "peak", "streams", "streams_change",
  "streams_7d", "streams_7d_change", "growth_7d", "total", "spotify_id", "label", "weekly"}}` din topul zilnic Spotify România (kworb.net).
- `alerts[].source`: `"tiktok"` sau `"spotify_ro"`. `discovered` (și în listă): `"spotify_ro"` dacă piesa a intrat automat în catalog.
- `sounds[].kind`: ca la `/trends/{id}`. `is_official`: sunet urcat de artist/label. `recent_clips`: clipuri în ultimele 2 săptămâni (din eșantion).
- `timeline[].expected_clips`: ritmul normal învățat (ML) pentru săptămâna respectivă; `anomaly_z`: abaterea față de el.
- `example_posts`: fără username (GDPR), ca la `/trends/{id}`.

## `GET /plan/{track_id}`
Planul deja generat (din `data/cache/plans/`), fără apel la AI; 404 dacă nu există pentru datele curente. Folosit de pagina `/raport`.

## `POST /plan` și `POST /plan/stream`
Planul de acțiune pentru label, pe o piesă din radar (înlocuiește brief-ul „trend + piesă”).
Cerere: `{"track_id": "track-1"}` (`?fresh=true` generează din nou). Stream-ul are același format SSE ca `/brief/stream` (`delta`, apoi `done` sau `error`).
```json
{
  "track_id": "track-1",
  "headline": "[EXEMPLU] Fanii au mutat piesa pe un sunet sped-up: urcați versiunea oficială acum.",
  "situation": "Ce arată datele, cu cifrele din radar (fără cifre inventate).",
  "actions": [
    {"who": "label", "what": "Urcă versiunea oficială sped-up pe TikTok", "when": "în 48h"},
    {"who": "artist", "what": "Clip propriu pe sunetul care crește, în formatul folosit de fani", "when": "săptămâna asta"},
    {"who": "marketing", "what": "Mută bugetul de promovare pe această piesă", "when": "acum"}
  ],
  "artist_video": {"idea": "…", "hook": "…"},
  "sound_to_push": "Sunetul pe care să-l promoveze label-ul și de ce.",
  "risks": "…",
  "generated_by_ai": true,
  "cached": false
}
```
- `actions[].who`: `"label" | "artist" | "marketing"`.
- Erorile sunt ca la `/brief`: 404 piesă inexistentă, 502 AI indisponibil și fără cache.
- **409** dacă piesa are `status: "no_data"` (nu generăm plan fără date) și nu există plan în cache.
- Stream: la final `data: {"done": true, "plan": {…}}` (cheia e `plan`, nu `brief`).
- Cache: `data/cache/plans/{track_id}.json`, valid doar pentru aceleași date (`data_as_of`) și aceleași alerte.
