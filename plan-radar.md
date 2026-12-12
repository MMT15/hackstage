# Planul nou: „Radarul catalogului” (D19), după feedback-ul juriului

> Planul activ din seara de 12 dec 2026. Dacă reiei lucrul pe alt calculator: citește întâi acest fișier, apoi `decizii.md` (D18, D19) și `shared/api.md` (secțiunea „Radarul catalogului”).

## De ce schimbăm
- **Critica juriului la draft (20:00–22:00):** căutam sunete populare ale altora și le „înlocuiam” cu piese Global Records, sperând că merge. Pe TikTok trendul *este* sunetul, deci un format mutat pe altă piesă nu mai e trend.
- **Tema înscrisă nu se schimbă (D18):** „Un algoritm inteligent care procesează Big Data în cloud și folosește Machine Learning pentru a anticipa ce va deveni viral, înainte ca trendul să ajungă în feedul tău.”
- **Principiul „seismograf, nu păcănea”:** algoritmul nu ghicește gusturi. Observă oameni reali care fac deja ceva cu muzica și semnalează abaterile de la normal. Orice alertă vine cu dovezile, iar decizia rămâne la om.

## Ce face produsul
Radarul urmărește **doar piese Global Records** (noi și vechi), cu **toate sunetele lor** de pe TikTok (oficiale, sped-up, remix, „original sound” urcat de fani), și dă trei tipuri de alertă:
- 🟢 **A, piesă nouă care pornește:** lansată în ultimii ~2 ani; scorul early trece pragul în ultimele 2 săptămâni.
- 🔁 **B, piesă veche redescoperită:** mai veche de ~2 ani; clipurile recente sunt mult peste ritmul ei normal (anomalie).
- ⚠️ **C, versiunea neoficială preia trendul:** un sunet neoficial are mai multe clipuri noi decât sunetul oficial.

Fiecare alertă are un **plan de acțiune pentru label** (`POST /plan`): ce sunet urcă label-ul, ce filmează artistul, unde se mută bugetul. Pitch: *„Nu vă spunem ce trend să copiați. Vă spunem care dintre piesele voastre a început deja să fie un trend.”*

## Decizii luate
- **Doar piese Global Records.** Pretty Little Baby, Anxiety și Dame Un Grrr (nu sunt GR) ies din produs și din pitch, împreună cu cifrele lor (26 / 19 / 6 zile) și grupul lor de control.
- **Fără analiză live pe scenă** (~1–1,5 min de așteptare). Toate piesele din catalog se analizează dinainte; juriul alege din listă și vede instant.
- **Publicul din România pentru radar:** TikTok nu dă țara clipului; folosim **limba descrierii** (clipuri cu descriere în română) ca aproximare. Google Trends România e zgomotos (valori mici rotunjite la 0, salturi bruște): îl folosim, dar spunem limita.
- **Backtest-ul în regiunea unde piesa a explodat:** piese românești pe România; **Minelli – „Rampampam” pe Worldwide** (a explodat în afara României: #1 Bulgaria, Cehia, Ungaria, Lituania, Rusia, CSI).
- **Bonus dacă e timp:** eticheta „crește și în afara României” (clipuri în altă limbă decât româna).
- **ML onest pentru temă:** modelul învață ritmul normal al fiecărui sunet și semnalează abaterile; validat pe backtest-ul GR și pe un grup de control GR. Set mic de date: îl prezentăm ca prototip care învață.
- **Big Data / cloud, onest:** colectarea rulează în cloud (Apify); „pipeline gândit să scaleze, demonstrat pe un eșantion”. Nu pretindem big data.

## Pașii
| # | Ce | Cine | Cost Apify | Stare |
|---|---|---|---|---|
| 1 | Contract API draft: `/radar`, `/radar/{track_id}`, `/plan` + exemple `[EXEMPLU]` în mock (chei `_DRAFT ...`) | Pista A | – | ✅ |
| 2 | Lista de piese Global Records (titlu, artist, an): catalog nou + hituri vechi pentru B | colegul | – | ✅ 15 piese cu dată de lansare și sursă în `shared/catalog.json` (branch `radar-catalog`); de revăzut cu colegul |
| 3 | Backtest „Rampampam”: căutarea sunetelor (~$0.07) + 100 de clipuri pe sunetul principal (~$0.30) + Google Trends **Worldwide 1 ian – 31 dec 2021** (export de mână) + Wikipedia | Pista A + Matei (CSV) | ~$0.40 | ✅ 13 dec, rezultat negativ (D22): Google Trends mondial 2021 (vârf 4 iul) + 200 de clipuri (sunet principal + remix din apr). Scor maxim înainte de vârf 31 < 60: fără alertă cu eșantionul gratuit. Pagina `/backtest/rampampam` spune asta |
| 4 | Încă 1–2 piese GR virale în trecut pentru backtest (verificate în date, nu din memorie) | Pista A | ~$1 | – |
| 5 | Căutarea sunetelor pentru toate piesele din catalog | Pista A | ~$1 | ✅ 13 dec: 15 piese căutate (~$1.05); sunete găsite pentru 12 (nimic pentru I'll Be Waiting, Mayana, HORA) |
| 6 | Clipuri pentru ~6 sunete cu semnal | Pista A | ~$1.80 | ✅ 13 dec: 100 de clipuri populare pe 6 sunete (~$1.80) + cele mai noi 50 de clipuri pe 6 piese (~$1.51 + $0.75 refăcut fără diacritice, D21). Rezultat: nicio alertă A/B/C (ex. Irina Rimes: 11 clipuri noi în 14 zile, 8 pe oficial). Lazy Ed & Mario: căutarea nu găsește clipuri legate de piesă |
| 7 | Grup de control GR (piese care n-au explodat) | Pista A | ~$0.60 | – |
| 8 | Codul radarului: sunetele fiecărei piese, ritmul normal + anomalii (ML), regulile A/B/C, filtrul pe limba română, endpoint-urile; verificarea în `scripts/verifica.sh`; cheile din mock devin `GET /radar` | Pista A | – | ✅ `backend/pipeline/radar.py` + `backend/app/radar.py` + verificări în `verifica.sh` (testat pe date sintetice, nu încă pe date reale) |
| 9 | Prompt nou: plan de acțiune pentru label (`/plan`, `/plan/stream`) | Pista A | cenți (API Claude) | ✅ planuri generate pentru cele 6 piese cu date (~$0.21, în `data/cache/plans/`) |
| 10 | Pagina „Catalogul vostru” (insigne A/B/C, sunete oficiale/neoficiale) + pagina planului; scoatem formulările „preluăm trendul”; text mai mare (`font-size: 112.5%`) | colegul | – | ✅ `/catalog` și `/catalog/[id]` (ritm normal, dovezi, sunete, plan), meniu, text 112,5%, metodologie |
| 11 | Pitch nou în jurul A/B/C, cu backtest-ul GR ca dovadă; Q&A pentru ML, cloud, big data | amândoi | – | după 03:00 |

## Extindere 13 dec (D23): semnalul cross-platform și descoperirea automată
- `backend/pipeline/topuri.py`: topul zilnic Spotify România (kworb.net) + label verificat din linia ℗ (iTunes) + istoricul streamurilor. Gratuit.
- `backend/pipeline/descopera.py`: piesele GR din top intră singure în catalog („descoperită automat”).
- Alerte A/B și din Spotify RO (creștere săptămână/săptămână ≥ 20% pe ferestre complete) și din YouTube RO (top săptămânal, ≥ 20% cu ≥ 100.000 de vizualizări, sau intrare nouă).
- **Alerte reale (13 dec): 4 × A** — „Papaya” (Babasha, Spotify +29%), „Taj Mahal” (rareș, YouTube +24%), „4 străzi” (Erika Isac, intrare nouă YouTube), „Nimeni” (Andrei Bănuță, intrare nouă YouTube). Planurile lor sunt generate (cache). Catalog: 37 de piese, 22 descoperite automat.
- Pagini noi: tabelul „Ce urcă acum în România” și filtre în `/catalog`, panoul Spotify cu grafic pe pagina piesei, `/raport` (raportul săptămânii, se salvează ca PDF).
- Mai multe conturi Apify: `APIFY_TOKEN_2`, `APIFY_TOKEN_3` în `.env`, alese cu `APIFY_ACCOUNT=2` / `3`.

## Cum rulezi radarul (după ce ai `APIFY_TOKEN` în `.env`)
0. `python backend/pipeline/topuri.py` (topul Spotify RO, ~10 min prima dată) și `python backend/pipeline/descopera.py`.
1. `python backend/pipeline/colecteaza_radar.py sunete` (arată costul) → apoi cu `--run`.
2. `python backend/pipeline/colecteaza_radar.py clipuri --max 6` (arată ce sunete alege) → apoi cu `--run`.
3. `python backend/pipeline/radar.py` → `data/processed/radar.json`.
4. Cu API-ul pornit: `python scripts/regenereaza_mock.py`, apoi `bash scripts/verifica.sh`.
5. Pe `/catalog/<piesă>` → „Generează planul” (cu `ANTHROPIC_API_KEY`; se salvează în cache pentru demo).

## Constrângeri
- **Oprirea funcționalităților noi: 03:00.** Video de rezervă: 06:00. Predare: 09:30 (deadline 10:00).
- **Plan B** dacă backtest-ul GR nu iese bine până la ~02:00: spunem onest ce avem și cât de mare e eșantionul.
- **Bugete:** Apify ~$7.69 rămași (actorul de clipuri: max. 100 de clipuri/rulare, ~16 rulări rămase luna asta). API Claude: ~$0.26 consumați din $100.
- Fără cifre inventate; fără username-uri la AI (GDPR); conținutul AI etichetat.

## Pe alt calculator
1. `git clone https://github.com/MMT15/secret.git` (sau `git pull`), apoi `git switch pista-a`.
2. `git config core.hooksPath .githooks` (verificarea obligatorie la push).
3. **`.env` nu e pe GitHub:** creează-l din `.env.example` și pune tu cheile (`APIFY_TOKEN`, `ANTHROPIC_API_KEY`). Nu le trimite prin chat.
4. **`data/raw/` nu e pe GitHub** (conține username-uri): datele brute se refac cu `backend/pipeline/colecteaza.py` (costă credit Apify) sau se copiază de pe laptopul lui Matei.
5. `python3 -m venv .venv && .venv/bin/pip install -r backend/requirements.txt`; frontend: `cd frontend && npm install`.
