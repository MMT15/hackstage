# Stack tehnic: tool-uri, biblioteci și servicii

Cercetare făcută pe 10 dec 2026. Este o propunere; decizia finală e în `decizii.md`.
**Codul se scrie abia de pe 12 dec, de la ora 10:00.** Până atunci doar instalăm uneltele, creăm conturile și testăm din interfețe.

## Pe scurt: stack-ul recomandat
| Strat | Alegere | De ce |
|---|---|---|
| Limbaj backend | **Python 3.11+** | pandas, Apify și Anthropic au SDK-uri bune |
| API | **FastAPI** + uvicorn | Rapid de scris, generează automat documentație `/docs`, utilă pentru Pista B |
| Date | **pandas** + **SQLite** (sau DuckDB) | Un singur fișier, fără server |
| Colectare | **apify-client** (Python) sau export JSON din interfața Apify | Vezi mai jos |
| Dataset gratuit | **Hugging Face `epiper/TikTok-10M`** | Candidat bun pentru backtest, vezi mai jos |
| LLM | **Anthropic Python SDK** (`anthropic`), model `claude-opus-5-5` | Pentru brief și explicații; structured outputs cu Pydantic |
| Frontend | **Next.js + Tailwind + shadcn/ui + shadcn charts (Recharts)** | Aspect de produs real, livrat repede |
| Animații | **Framer Motion** (sau Motion) | Efectul de „radar” și tranzițiile |
| Afișarea postărilor | **TikTok embed / oEmbed** (oficial) | Arătăm clipurile reale legal, fără să le descărcăm |
| Deploy (opțional) | Local pentru demo; Vercel (frontend) + Render/Railway (backend) dacă e nevoie de URL | Pentru demo, localul e mai sigur |

**Alternativa rapidă pentru UI:** Streamlit. E mult mai rapid, dar arată „de hackathon”. Pentru abordarea demo-first (D10) recomandăm Next.js.

---

## 1. Surse de date

### 1a. Hugging Face, `epiper/TikTok-10M`: candidat bun pentru backtest
- 10 milioane de postări TikTok, cu `create_time`, `play_count` și câmpuri despre muzică. Reflectă conținutul în trend din **primăvara 2025**.
- Link: https://huggingface.co/datasets/epiper/TikTok-10M
- ⚠️ **Verificat pe 10 dec:**
  - Licența e marcată „other”, nu e clară.
  - **Nu există coloană cu followerii autorului.**
  - Postările din eșantionul vizibil sunt din dec 2022 – ian 2025 (colectate în mar–iun 2025). Pare un eșantion amestecat, deci **probabil nu acoperă bine un trend din 2025**.
  - Coloane utile: `music_id`, `music_title`, `music_author_name`, `create_time`, `play_count`, `digg_count`, `user_id`.
  - **Concluzie:** e util cel mult pentru context. Pentru trendul-poveste avem nevoie de Apify.
- **De ce contează (inițial):** e gratuit și nu ține de ToS-ul TikTok, pentru că datele sunt deja publicate. Poate înlocui Apify pentru backtest: alegem sunetele care au explodat în primăvara 2025 și reconstruim curbele.
- **De verificat (fără cod, din Dataset Viewer-ul de pe Hugging Face):**
  - licența;
  - dacă există `music_id`;
  - dacă există followerii autorului;
  - câte postări are fiecare sunet.
- Instalare la eveniment: `pip install datasets` sau citire directă a fișierelor Parquet cu pandas sau DuckDB.
- **Alternativă:** `dokitok/data` (https://huggingface.co/datasets/dokitok/data): ~289 GB în Parquet, cu `create_time`, `music_id` și views. Accesul cere aprobare și e mult prea mare pentru 24h. Ar trebui folosit doar un eșantion.

### 1b. Apify: date proaspete, TikTok și Instagram
- **Python:** `pip install apify-client` (cere Python 3.10+). Tiparul de bază:
  1. rulezi actorul cu `client.actor(...).call(run_input=...)`;
  2. citești rezultatele cu `client.dataset(run["defaultDatasetId"]).list_items().items`.
  - Docs: https://docs.apify.com/api/client/python/docs/guides/retrieve-actor-data
- **Fără cod:** rulezi actorul din interfața Apify și descarci JSON-ul. Asta e permis înainte de eveniment, dacă organizatorul aprobă.
- **Actori pentru postările de pe un sunet TikTok** (input: URL-ul `/music/` sau ID-ul sunetului):
  - [clockworks/tiktok-sound-scraper](https://apify.com/clockworks/tiktok-sound-scraper)
  - [xmolodtsov/tiktok-sound-scraper](https://apify.com/xmolodtsov/tiktok-sound-scraper)
  - [khadinakbar/tiktok-sound-scraper](https://apify.com/khadinakbar/tiktok-sound-scraper)
- Câmpurile tipice de output sunt `authorMeta` (cu `fans`), `musicMeta` (`musicId`, `musicName`, `musicAuthor`), `playCount` și `diggCount`. **Diferă de la un actor la altul**: verificăm în tab-ul Output.
- **Instagram Reels după sunet:**
  - [khadinakbar/instagram-audio-scraper](https://apify.com/khadinakbar/instagram-audio-scraper): găsește Reels după ID-ul sunetului, ~$2.50 la 1000 de rezultate;
  - [automation-lab/instagram-reels-audio-scraper](https://apify.com/automation-lab/instagram-reels-audio-scraper);
  - [memo23/instagram-audio-scraper](https://apify.com/memo23/instagram-audio-scraper): are filtrul `postedWithinDays`.
  - ⚠️ Toți sunt publicați de dezvoltatori terți, iar Instagram blochează des.

### 1c. TikTok Creative Center: ground truth
- Interfața web: https://ads.tiktok.com/business/creativecenter/ ([ghid oficial](https://ads.tiktok.com/help/article/how-to-use-trends)).
- Songs: filtre pe țară, perioadă (7/30/120 zile) și tip (popular vs. **breakout/surging**). Arată schimbarea în clasament și curba zilnică.
- Nu există un API oficial. Scrapere pe Apify:
  - [automation-lab/tiktok-trends-scraper](https://apify.com/automation-lab/tiktok-trends-scraper)
  - [burbn/tiktok-trending-sounds](https://apify.com/burbn/tiktok-trending-sounds)
  - [doliz/tiktok-creative-center-scraper](https://apify.com/doliz/tiktok-creative-center-scraper)
  - ⚠️ Se strică des.
- **Simplu și sigur:** facem screenshot-uri sau notăm manual vârfurile pentru cele 3–4 trenduri din backtest.

### 1d. Catalogul Global Records (artiști și piese pentru brief)
- **Spotify Web API e practic închis pentru proiecte noi:**
  - din noiembrie 2024 nu mai sunt disponibile Audio Features, Recommendations și Related Artists;
  - din februarie 2026, modul de dezvoltare cere cont Premium și are limite.
  - Surse: [Spotify blog](https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api), [TechCrunch](https://techcrunch.com/2026/02/06/spotify-changes-developer-mode-api-to-require-premium-accounts-limits-test-users/).
  - **Nu ne bazăm pe el.**
- **Recomandare:** un fișier `catalog.json` făcut manual, cu 5–10 piese Global Records (titlu, artist, gen, stare, BPM aproximativ, link YouTube). Durează 15 minute și nu poate pica în timpul demo-ului.

### 1e. Afișarea clipurilor reale în UI
- **TikTok oEmbed** (oficial): pornind de la URL-ul unui clip, obții HTML-ul pentru embed. Docs: https://developers.tiktok.com/doc/embed-videos
- **Embed player:** `https://www.tiktok.com/player/v1/{post_id}`.
- Clipurile se văd direct în pagina trendului, legal, fără să le descărcăm.

---

## 2. Procesare și scor
| Nevoie | Bibliotecă | Notă |
|---|---|---|
| Curbe zi cu zi | **pandas** (`groupby` pe zi după `create_time`) | Suficient pentru nucleul D10 |
| Interogări rapide pe Parquet mare | **DuckDB** | Citește Parquet direct, util pentru dataset-ul de pe Hugging Face |
| Detectarea „exploziei” | **pybursts** (algoritmul Kleinberg) sau un z-score simplu pe accelerație | Kleinberg are o bază științifică, bună ca argument în pitch |
| Anonimizare | `hashlib` (biblioteca standard) | hash pe username, pentru GDPR |
| Clustering pe formate | sentence-transformers + HDBSCAN | **Nu intră în nucleu** (D10); e un „pas următor” |

---

## 3. Stratul AI (Claude)
- **SDK:** `pip install anthropic`. Clientul `anthropic.Anthropic()` citește credențialele din mediu.
- **Autentificare:** pe laptop, `ant auth login` (logare din browser în Claude Console, fără cheie de creat), sau o cheie API în `ANTHROPIC_API_KEY`.
  - ⚠️ Facturarea merge la organizația din Console, nu la abonamentul claude.ai.
  - Dacă Claude Code anunță că logarea lui (`/login`) a expirat, rulați întâi `/login`.
- **Model:** `claude-opus-5-5` ($4 / $20 per milion de tokeni). Pentru câteva zeci de brief-uri, costul e de ordinul cenților.
- **Structured outputs:** `client.messages.parse(..., output_format=BriefModel)`, cu un model Pydantic. Brief-ul vine ca JSON validat (idee, hook, script, hashtag-uri), ușor de afișat frumos în UI.
- **Streaming** pentru brief-ul live: textul apare pe ecran pe măsură ce e generat, ceea ce arată foarte bine în demo.
- **Cache pentru demo:** salvăm brief-urile pieselor de rezervă, ca demo-ul să nu depindă de rețea.
- Docs: https://platform.claude.com/docs

---

## 4. Frontend
- **Next.js** (App Router) + **Tailwind CSS** + **shadcn/ui**.
- **Grafice:** componenta chart din shadcn, care folosește Recharts. Docs: https://ui.shadcn.com/docs/components/chart
  - Alternativă: **Tremor**, cu blocuri gata făcute de KPI și dashboard. Licența trebuie verificată pe tremor.so.
- **Animații:** Framer Motion, pentru scanarea de tip radar, apariția cardurilor și numerele care cresc.
- **Iconițe:** lucide-react (vine cu shadcn).
- Pornire rapidă: un template open-source Next.js + shadcn pentru dashboard, de exemplu [acesta](https://github.com/s-babaeizadeh/nextjs-shadcn-visualization-dashboard-template). Trebuie verificată licența, și trebuie declarat în lista cerută de regulament.

---

## 5. Tool-uri de lucru
| Tool | Pentru ce |
|---|---|
| **Claude Code** (amândoi) | Scrierea codului; `CLAUDE.md` e comun |
| **Git + GitHub** (MMT15/secret) | Sincronizare; commit cam la fiecare oră |
| **uv** sau `venv` + pip | Mediul Python |
| **Node.js LTS** + pnpm/npm | Frontend |
| **Bruno / Postman / curl** | Testarea API-ului înainte să fie gata UI-ul |
| **Figma** sau hârtie | Schițe înainte de eveniment (nu sunt cod) |
| **Google Slides / Keynote / Pitch.com** | Slide-urile |
| **OBS** sau înregistrarea de ecran din sistem | Video-ul de rezervă la 06:00 |

---

## 6. De instalat sau verificat ÎNAINTE de eveniment (nu e cod)
- [ ] Python 3.11+, Node.js LTS, git, Claude Code: instalate pe ambele laptopuri.
- [ ] `ant auth login`, sau o cheie API Anthropic funcțională, la amândoi. Testat cu `ant models list`.
- [ ] Conturile Apify și un test din interfață pe un actor de sunet TikTok: ce câmpuri dă?
- [ ] Dataset-ul `epiper/TikTok-10M`, verificat în Dataset Viewer: are `music_id`? Ce licență are? Ce sunete sunt?
- [ ] Creative Center: alegerea celor 3–4 sunete care au explodat (din aceeași perioadă cu dataset-ul, dacă îl folosim), cu screenshot-uri ale curbelor.
- [ ] Draftul `catalog.json` cu piesele Global Records (date, nu cod).

## 7. Riscuri tehnice
| Risc | Plan |
|---|---|
| Actorul Apify se strică | Dataset-ul de pe Hugging Face, ca plan B (sau invers) |
| Wifi-ul sau API-ul cade la demo | Brief-uri în cache + video de rezervă |
| Dataset-ul nu are `music_id` sau followeri | Apify pe 3–4 sunete, câteva sute de postări fiecare, pe creditul gratuit |
| Licența dataset-ului interzice folosirea | Apify |
| Next.js consumă prea mult timp | Streamlit pentru UI, cu o temă custom |
