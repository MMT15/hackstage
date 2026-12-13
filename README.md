# Trend Radar: radarul catalogului Global Records

**Care dintre piesele voastre a început deja să fie un trend.**

Trend Radar urmărește piesele Global Records pe TikTok, Spotify și YouTube România și semnalează, cu dovezi, când o piesă
începe să crească peste ritmul ei normal. Pentru fiecare alertă, un model AI propune un plan de acțiune pentru label
(ce sunet promovăm, ce filmează artistul, unde merge bugetul). Decizia rămâne la echipa label-ului.

Proiect construit la hackathonul **HACKSTAGE** (București, 12–13 decembrie 2026), organizat de Global Records.

- **Challenge:** Content & Production / Tools for Artists (cu legătură spre „Jackpot”).
- **Echipa:** Matei ([MMT15](https://github.com/MMT15)) și [Calapod-Stefan](https://github.com/Calapod-Stefan).
- **Demo video:** [`video/trend-radar-demo.mp4`](video/trend-radar-demo.mp4) · **Declarația de tool-uri și AI (Art. 5.2):** [`todo.md`](todo.md#declarația-cerută-de-regulament-art-52)
- **Prezentarea:** [`prezentare/Trend_Radar.pdf`](prezentare/Trend_Radar.pdf) (11 slide-uri). Textul-sursă din care a fost generată: [`prezentare/sursa-notebooklm.md`](prezentare/sursa-notebooklm.md).

---

## Pe scurt

**Problema.** Pe TikTok, trendul este sunetul. Când o piesă din catalog începe să prindă (un fan urcă o variantă sped up,
un creator mic adună vizualizări, streamurile cresc), label-ul află de obicei abia din topuri, când momentul a trecut.

**Soluția.** Un algoritm care urmărește automat catalogul Global Records pe trei platforme, învață ritmul normal al fiecărei
piese (Machine Learning: model de ritm normal și detecție de anomalii) și anticipează ce începe să devină viral, înainte ca
trendul să ajungă în topuri și în feed. Fiecare alertă vine cu dovezile și cu un plan de acțiune generat cu AI.

**De ce contează pentru label**
- **Momentul potrivit:** piesa e semnalată când începe să urce singură, nu după vârf. Echipa știe *când* să împingă o piesă.
- **Buget de marketing folosit mai bine:** banii de promovare merg pe piesele pe care ascultătorii le aleg deja, nu pe ghicit.
  Planul propune un test cu buget mic și un prag clar de creștere sau de oprire, deci mai puține campanii pe piese fără semnal.
- **Mai puțină muncă manuală:** TikTok, Spotify și YouTube într-un singur loc, label verificat automat, piese noi descoperite
  singure din topuri, raportul săptămânii gata de trimis.

**Pe date reale (13 decembrie 2026):** 37 de piese Global Records urmărite (22 descoperite automat) și 4 alerte reale de tip A:
Papaya (Spotify România, +29% streamuri pe 7 zile), Taj Mahal (YouTube România, +24% vizualizări), 4 străzi și Nimeni (intrări noi în topul YouTube România).

**Tema înscrisă și cum o acoperim**

| Tema | În proiect |
|---|---|
| Algoritm inteligent | Reguli de alertă A/B/C fixate înainte de date, scor early, verificare automată a label-ului |
| Big Data în cloud | Colectare automată în cloud (Apify) din TikTok, plus topurile Spotify și YouTube România; pipeline gândit să scaleze, demonstrat pe catalogul Global Records |
| Machine Learning | Ritmul normal al fiecărei piese, învățat doar din trecut, și detecția abaterilor (anomalii) |
| Anticipează ce devine viral | Alertă când piesa începe să crească, înainte de vârf; testul pe trecut e raportat cinstit, inclusiv când nu a reușit |

**Criteriile de jurizare**
- **Impact:** decizii de marketing luate la timp și cu buget pus unde ascultătorii sunt deja.
- **Funcționalitate:** site funcțional cap-coadă pe date reale (catalog, pagina piesei, plan AI, raport PDF), API documentat, verificare automată înainte de fiecare push.
- **Originalitate:** urmărește *toate* sunetele unei piese (inclusiv cele urcate de fani) și compară fiecare piesă cu ritmul ei normal, nu cu un prag general.
- **Aplicabilitate:** construit pe catalogul real Global Records, cu surse publice, cost total sub 11 dolari (date TikTok și planuri AI).
- **Prezentare:** [`prezentare/Trend_Radar.pdf`](prezentare/Trend_Radar.pdf) și demo live pe site.

---

## Cuprins
1. [Ce face](#ce-face)
2. [Paginile site-ului](#paginile-site-ului)
3. [Cum pornești site-ul](#cum-pornești-site-ul)
4. [Cum actualizezi datele](#cum-actualizezi-datele)
5. [Cum funcționează radarul](#cum-funcționează-radarul)
6. [API](#api)
7. [Structura proiectului](#structura-proiectului)
8. [Verificarea înainte de push](#verificarea-înainte-de-push)
9. [Limite cunoscute](#limite-cunoscute)
10. [Date personale și AI](#date-personale-și-ai)

---

## Ce face

| | |
|---|---|
| **Pentru cine** | Echipele de A&R, marketing și social media ale unei case de discuri (aici: Global Records). |
| **Problema** | Pe TikTok, trendul *este* sunetul. Când o piesă începe să prindă (un fan urcă o variantă sped up, un creator mic adună milioane de vizualizări), label-ul află de obicei prea târziu. |
| **Ce face** | Urmărește doar piese Global Records, cu **toate** sunetele lor (oficiale, sped up, remixuri, „original sound” de la fani), învață ritmul normal al fiecărei piese și semnalează abaterile. |
| **Ce primești** | Trei tipuri de alertă (A, B, C), dovezile din spatele fiecăreia și un plan de acțiune generat cu AI. |
| **Valoarea** | Știi *când* să împingi o piesă (când începe să urce singură) și pui bugetul de marketing doar unde există deja semnal. |

**Tipurile de alertă**

| | Alertă | Când apare |
|---|---|---|
| 🟢 **A** | Piesă nouă care pornește | Piesă lansată în ultimii ~2 ani care crește peste prag (TikTok, Spotify sau YouTube România). |
| 🔁 **B** | Piesă veche redescoperită | Piesă mai veche de ~2 ani care crește mult peste ritmul ei obișnuit. |
| ⚠️ **C** | Versiunea neoficială preia trendul | Un sunet neoficial are mai multe clipuri noi decât sunetul oficial. |

---

## Paginile site-ului

| Pagina | Ce arată |
|---|---|
| `/` **Radar** | Prima pagină: cum funcționează radarul (animație la scroll) și lista pieselor, cu alertele primele. |
| `/catalog` **Catalogul vostru** | Toate piesele urmărite: indicatori, tabelul „Ce urcă acum în România” (Spotify), filtre (alertă, A/B/C, Spotify, YouTube, TikTok, descoperite automat) și căutare. |
| `/catalog/[piesă]` | Pagina unei piese: alertele și sursa lor, topul Spotify (cu graficul streamurilor față de ritmul normal), topul YouTube, ultimele 14 zile pe TikTok, sunetele oficiale și neoficiale, clipuri recente, planul de acțiune. |
| `/raport` **Raportul săptămânii** | Toate alertele pe o pagină, cu dovezile și planul fiecăreia. Butonul „Salvează ca PDF”. |
| `/backtest/rampampam` **Backtest** | Testul pe trecut: ar fi prins radarul „Rampampam” (Minelli, 2021) înainte de vârf? Rezultatul e afișat cinstit, inclusiv când răspunsul e „nu”. |
| `/metodologie` | Regulile exacte ale scorului și ale alertelor. |
| `/transparenta-ai`, `/confidentialitate`, `/termeni`, `/cookie-uri` | Paginile legale. |

---

## Cum pornești site-ul

### Ce îți trebuie
- **Python 3.11+** (testat cu 3.12)
- **Node.js 20+** (testat cu 26) și npm
- **Git**
- Opțional: cheile din `.env` (vezi mai jos). **Fără chei, site-ul merge** pe datele deja colectate din repo; doar generarea de planuri noi și colectarea de date noi au nevoie de ele.

### 1. Ia codul
```bash
git clone https://github.com/MMT15/secret.git
cd secret
git switch radar-catalog          # branch-ul cu radarul complet (până intră în main)
git config core.hooksPath .githooks
```

### 2. Cheile (opțional)
Copiază `.env.example` ca `.env` și completează ce ai. **`.env` nu se urcă niciodată pe GitHub.**
```
APIFY_TOKEN=            # colectarea de pe TikTok (Apify)
APIFY_TOKEN_2=          # opțional: alte conturi Apify, alese cu APIFY_ACCOUNT=2 / 3
ANTHROPIC_API_KEY=      # planurile de acțiune generate cu AI (Claude)
```

### 3. Backend-ul (API, port 8000)
macOS / Linux:
```bash
python3 -m venv .venv
.venv/bin/pip install -r backend/requirements.txt
.venv/bin/uvicorn backend.app.main:app --port 8000
```
Windows (PowerShell):
```powershell
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.app.main:app --port 8000
```
Verificare: http://localhost:8000/health trebuie să răspundă `{"ok": true, ...}`. Documentația interactivă: http://localhost:8000/docs

### 4. Frontend-ul (site-ul, port 3000)
Într-un al doilea terminal:
```bash
cd frontend
npm install
```
macOS / Linux:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev
```
Windows (PowerShell):
```powershell
$env:NEXT_PUBLIC_API_URL="http://localhost:8000"; npm run dev
```
Deschide **http://localhost:3000**.

> **Fără backend:** dacă pornești frontend-ul fără `NEXT_PUBLIC_API_URL`, site-ul folosește `shared/mock_trends.json` (o copie exactă a răspunsurilor API-ului) și afișează eticheta „date mock”. Bun pentru lucru pe UI; planurile AI noi nu se pot genera.

> **Windows, căi lungi:** dacă proiectul stă într-un folder cu cale foarte lungă și apar erori „Filename too long”, mută-l mai aproape de rădăcina discului (ex. `C:\proiecte\secret`) sau rulează `git config core.longpaths true`.

---

## Cum actualizezi datele

Datele **nu** sunt live; se colectează înainte de demo. Ordinea:

| Pas | Comandă | Cost | Ce face |
|---|---|---|---|
| 1 | `python backend/pipeline/topuri.py` | gratuit | Topul zilnic Spotify România și topul săptămânal YouTube România (kworb.net); verifică label-ul fiecărei piese din linia ℗ (iTunes); istoricul streamurilor. ~10 min prima dată, apoi din cache. |
| 2 | `python backend/pipeline/descopera.py` | gratuit | Piesele Global Records din topuri care nu sunt în catalog intră automat în `shared/catalog.json`. |
| 3 | `python backend/pipeline/colecteaza_radar.py sunete --run` | ~$0.07 / piesă | Sunetele fiecărei piese pe TikTok (Apify). Fără `--run` arată doar planul și costul. |
| 4 | `python backend/pipeline/colecteaza_radar.py clipuri --run --max 6` | ~$0.30 / sunet | Cele mai populare clipuri de pe sunetele alese (istoric). |
| 5 | `python backend/pipeline/colecteaza_radar.py recente --run track-28 …` | ~$0.25 / piesă | Cele mai noi clipuri (ultimele 14 zile) pentru piesele alese. |
| 6 | `python backend/pipeline/radar.py` | gratuit | Calculează radarul → `data/processed/radar.json`. |
| 7 | Pe pagina piesei: **Generează planul** | câțiva cenți | Planul de acțiune (Claude), salvat în `data/cache/plans/`. |
| 8 | `python scripts/regenereaza_mock.py http://localhost:8000` | gratuit | Actualizează mock-ul după API (cu API-ul pornit). |

Backtest-ul Global Records: `python backend/pipeline/backtest_gr.py` (folosește clipurile din `data/raw/` și curbele din `data/curbe/`).

`data/raw/` (datele brute, cu username-uri) **nu** e în git; se reface cu pașii 3–5.

---

## Cum funcționează radarul

**Surse de date**
- **TikTok** (prin Apify): sunetele fiecărei piese (căutare), cele mai populare clipuri de pe sunete și cele mai noi clipuri găsite la căutare.
- **Spotify România**: topul zilnic, cu istoricul streamurilor pe zi și pe săptămână (kworb.net).
- **YouTube România**: topul săptămânal, cu vizualizările și schimbarea față de săptămâna trecută (kworb.net).
- **Label-ul**: linia ℗ a albumului din iTunes, ex. „℗ 2026 Global Records”. Doar piesele cu „Global Records” în ℗ intră în radar.
- **Backtest**: Google Trends (mondial, 2021) și Wikipedia pageviews.

**Ritmul normal (modelul).** Pentru fiecare piesă, modelul învață din perioadele anterioare câte clipuri / streamuri sunt normale
(medie mobilă exponențială, învățată doar din trecut) și măsoară abaterea perioadei curente. Pe site apare ca linia punctată „Ritmul normal (învățat)”.

**Regulile alertelor** (fixate înainte de a vedea datele, detalii în `decizii.md`, D20–D23 și pe `/metodologie`):
- **Spotify România:** creștere ≥ +20% a streamurilor din ultimele 7 zile față de cele 7 dinainte, cu ≥ 20.000 de streamuri, calculată doar pe ferestre complete (piesa în top ≥ 6 din 7 zile); sau intrare nouă în top 100.
- **YouTube România:** creștere ≥ +20% față de săptămâna trecută, cu ≥ 100.000 de vizualizări; sau intrare nouă (≤ 2 săptămâni în top).
- **TikTok:** alerta C când un sunet neoficial are mai multe clipuri noi (ultimele 14 zile) decât toate sunetele oficiale, minim 5.
- A sau B după vârsta piesei (≤ 2 ani / > 2 ani, din data lansării și anul ℗).

**Planul de acțiune.** Claude primește doar cifre agregate (fără username-uri) și scrie: situația, 3–5 acțiuni (label / artist / marketing, cu termen), ideea de clip pentru artist, sunetul de promovat și riscurile. Conținutul e etichetat „Generat cu AI”.

---

## API

Contractul complet: [`shared/api.md`](shared/api.md). Pe scurt:

| Endpoint | Ce întoarce |
|---|---|
| `GET /radar` | Piesele din catalog cu status, alerte, scor, topuri (Spotify, YouTube). |
| `GET /radar/{track_id}` | Detaliile unei piese: sunete, timeline, ultimele 14 zile, semnale, clipuri recente. |
| `GET /plan/{track_id}` | Planul deja generat (din cache), fără apel la AI. |
| `POST /plan`, `POST /plan/stream` | Generează planul de acțiune (Claude); stream-ul trimite textul pe măsură ce e scris. |
| `GET /catalog` | Catalogul pieselor (`shared/catalog.json`). |
| `GET /trends`, `GET /backtest/{id}` | Backtest-ul (în produs apare doar Rampampam, piesă Global Records). |
| `GET /health` | Starea API-ului. |

---

## Structura proiectului

```
backend/
  app/            API FastAPI: main.py, radar.py (radar + plan), brief.py
  pipeline/       colectare și calcul: topuri.py, descopera.py, colecteaza_radar.py, radar.py, backtest_gr.py
frontend/         site-ul (Next.js 16, React 19, Tailwind, shadcn/ui, Recharts)
video/            videoclipul demo și scriptul care l-a înregistrat
  src/app/        paginile (catalog, raport, backtest, metodologie …)
  src/components/ componentele (carduri, grafice, generatorul de plan …)
shared/           contractul API (api.md), catalogul (catalog.json), mock-ul (mock_trends.json)
data/processed/   date calculate, anonimizate (în git)
data/cache/       planuri și brief-uri AI salvate, cache-ul de label-uri iTunes
data/curbe/       Google Trends și Wikipedia (backtest)
scripts/          verifica.sh (verificarea obligatorie), regenereaza_mock.py
prezentare/       prezentarea proiectului (Trend_Radar.pdf) și textul-sursă (sursa-notebooklm.md)
decizii.md        deciziile luate (D1–D23), cu motivul fiecăreia
plan-radar.md     planul activ și stadiul lui
```

---

## Verificarea înainte de push

```bash
bash scripts/verifica.sh
```
Rulează automat la fiecare `git push` (hook-ul din `.githooks/`). Verifică: că nu urcă secrete sau date personale, sintaxa Python,
JSON-urile, că API-ul pornește și răspunde exact ca mock-ul, erorile endpoint-urilor (404 / 409 / 502), graficele pitch-ului
și că frontend-ul se compilează (`npm run build`). Urci doar dacă scrie **TOTUL OK**.

---

## Limite cunoscute

- **Datele nu sunt live.** Sunt colectate pe 13 decembrie 2026; pentru demo se rulează din nou pașii din „Cum actualizezi datele”.
- **Eșantionul TikTok e parțial.** Planul gratuit Apify dă maximum 100 de clipuri pe sunet, cele mai populare; căutarea „cele mai noi” nu întoarce toate clipurile. De aceea alertele TikTok compară doar oficial cu neoficial în același eșantion.
- **Publicul din România** pe TikTok e aproximat prin limba descrierii (TikTok nu dă țara clipului).
- **Backtest-ul Rampampam** e negativ cu eșantionul gratuit (primul clip disponibil e din mai 2021, când trendul pornise deja). Pragul nu a fost ajustat după rezultat.
- **Topurile** acoperă doar piesele din top 200 Spotify / top 100 YouTube; o piesă care crește sub top nu apare acolo.

---

## Date personale și AI

- Username-urile TikTok rămân doar în `data/raw/` (local, în `.gitignore`); în date și pe site apar anonimizate („alt cont (anonim)”, „original sound (fan)”).
- La AI se trimit doar cifre agregate, fără username-uri sau ID-uri de clipuri.
- Tot conținutul generat cu AI e etichetat pe site.
- Detalii: `/transparenta-ai` și `/confidentialitate` pe site.
