# Plan tehnic

Status: **propunere**. Codul se scrie abia de pe 12 dec, de la ora 10:00.

## Arhitectura
```
[Colectare]               [Procesare]                    [Servire]           [UI]
Apify (TikTok/Reels) ─┐   normalizare + hash usernames   FastAPI (REST)  →  Dashboard
Creative Center ──────┼─► LLM: descriere structurată  ─► SQLite/Postgres  →  Pagina trendului
(dataset Kaggle) ─────┘   embeddings + clustering                        →  Generator de brief
                          serii de timp + scor early
```

## Pipeline-ul
1. **Ingest:** încărcăm JSON-urile exportate din Apify și le aducem la o schemă comună (mai jos).
2. **Anonimizare:** `creator_id = hash(username)`. Username-urile nu ajung niciodată la LLM.
3. **Extragere cu LLM:** pentru fiecare postare (sau un eșantion) obținem JSON cu `format`, `hook`, `tema`, `tip_sunet`, `emotie`.
4. **Grupare:**
   - Sunete: grupăm direct după `sound_id`.
   - Formate: embeddings pe descrierea LLM, apoi HDBSCAN sau grupare simplă după prag de similaritate.
5. **Serii de timp:** pentru fiecare trend, câte postări noi apar pe zi, câți creatori distincți, views cumulate. Toate se reconstruiesc din `create_time`.
6. **Scor early** (formula de mai jos), calculat pe ferestre glisante, pentru backtest.
7. **Strat AI:** numele trendului, explicația „de ce crește” și brief-ul pentru o piesă.

## Schema unei postări (normalizată)
| câmp | tip | note |
|---|---|---|
| post_id | str | |
| platform | tiktok / instagram | |
| create_time | datetime | baza backtest-ului |
| creator_id | str (hash) | nu stocăm username-ul |
| creator_followers | int | |
| views, likes, comments, shares | int | |
| sound_id, sound_title | str | |
| hashtags | list | |
| caption | str | |
| llm_features | json | format, hook, temă |

## Scorul „early” (prima versiune)
Pentru un trend `t` la ziua `d`:
```
early(t,d) = w1 * acceleratie_postari      (creșterea din ultimele 3 zile față de cele 3 zile anterioare)
           + w2 * diversitate_creatori      (creatori distincți noi, cu < 50k followeri)
           + w3 * engagement_relativ        (median (likes+comments)/views, sau raportat la followeri)
           + w4 * cross_platform            (apare și pe IG, nu doar pe TikTok)
           - w5 * saturatie                 (log al volumului total; trendurile deja mari pierd puncte)
```
- Normalizare: percentilă sau z-score față de toate trendurile din aceeași zi.
- Ponderile `w` se reglează pe backtest. Ținta: trendurile care au explodat trec pragul cu cât mai multe zile înainte de vârf, iar cele de control nu trec.
- **Metrică pentru demo:** „lead time” = ziua de vârf din Creative Center minus ziua în care scorul a trecut pragul. Ne mai interesează câte alarme false dă grupul de control.

## Backtest
- **Input:** ~5 sunete care au explodat și ~15 de control (vezi `surse-date.md`), câte ~500–1000 de postări fiecare.
- **Simulare:** „mergem în timp” zi cu zi și calculăm scorul folosind doar postările create până în acea zi.
  - **Atenție:** metricile (views, likes) sunt cele de *acum*, nu cele din ziua respectivă. Pentru semnalele de bază folosim numărul de postări și de creatori, care nu au această problemă, și spunem asta onest.
- **Output:** grafic cu scorul nostru, curba Creative Center și momentul alertei.

## UI
1. **Dashboard:** tabel cu trendurile (nume, platformă, scor, sparkline, lead time) și filtre.
2. **Pagina trendului:** grafic cu scorul și curba reală, exemple de postări, explicația AI, semnalele.
3. **Brief:** alegi artistul și piesa; AI-ul generează ideea, hook-ul, scriptul de 15–30s, hashtag-urile și momentul potrivit. Rezultatul e etichetat „generat cu AI”.
4. **Pagina „Backtest”** (pentru demo): „l-am fi prins cu N zile înainte”.

## Stack (propunere, vezi `intrebari-deschise.md`)
- Python 3.11, FastAPI, pandas, scikit-learn sau hdbscan, sentence-transformers sau API de embeddings.
- LLM: Claude (de ex. `claude-sonnet-5-5` pentru extragere și brief).
- Frontend: Next.js + Recharts. Alternativa rapidă: Streamlit.
- DB: SQLite (simplu, un singur fișier).

## Împărțirea muncii pe 24h (2 oameni)
| Interval | Persoana 1 (date + ML) | Persoana 2 (produs + UI) |
|---|---|---|
| 10:00–12:00 | Ingest Apify, schemă, SQLite | Scheletul aplicației, layout-ul dashboard-ului |
| 12:00–16:00 | Serii de timp, scorul early v1 | Dashboard și pagina trendului, cu date mock |
| 16:00–20:00 | Extragere LLM + grupare pe formate | Generatorul de brief (prompturi + UI) |
| 20:00–02:00 | Backtest, reglarea ponderilor | Integrarea API reale, grafice |
| 02:00–06:00 | Rezerve și bug-uri | Pagina de backtest, finisare UI |
| 06:00–10:00 | Datele de demo, declarația de tool-uri/AI | Pitch, repetiții, predare |
