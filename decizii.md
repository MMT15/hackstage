# Decizii luate

Format: **Decizie**, apoi motivul. Cele mai noi sunt sus.
Nu redeschidem o decizie decât dacă echipa cere explicit.

## 2026-12-12

### D24. Atribuirea sunetelor, mai strictă; hiturile vechi GR verificate, fără semnal acum (13 dec)
- **Un sunet neoficial contează doar dacă autorul sau titlul numesc artistul piesei.** Fără asta, „Nirvana” (Aya Nakamura), „Gimme Gimme” (ABBA) sau „Twinkle Twinkle” (Leah Kate) treceau drept versiuni neoficiale ale pieselor GR și ar fi dat alerte C false.
- **Remixurile urcate de artist/label sunt oficiale** (pachetele de remixuri), nu „neoficiale”.
- **Artiștii invitați** din titlu („w/ JO”) fac parte din artistul piesei; numele de 2 litere nu mai sunt ignorate.
- **Investigație B/C pe hituri vechi:** 30 de candidați verificați din ℗ (iTunes); primele hituri INNA (Hot, Amazing, Sun Is Up, Deja Vu, Yalla) sunt **Roton**, nu GR. 17 confirmate GR; 16 căutate pe TikTok (~$1.12) și 6 cu cele mai noi clipuri (~$1.50): 1–7 clipuri noi în 14 zile, fără alertă B sau C. **Nu le-am adăugat în catalog**, ca să nu umplem radarul cu piese fără semnal; datele rămân local (`data/raw/radar_*__cand-*.json`).
- **Produsul folosește doar piese Global Records** (D19): brief-ul pe trendurile vechi și paginile lor (/brief, /trenduri, /predictie, /trends) redirecționează spre catalog; backtest-ul arată doar Rampampam.
**Motiv:** mai bine ratăm o alertă decât să dăm una falsă; investigația a arătat că alertele C de pe hiturile vechi ar fi fost toate false.


### D23. Semnalul cross-platform: topul zilnic Spotify România + descoperire automată a pieselor GR (13 dec)
Regulile au fost fixate înainte de a vedea care piese GR sunt în top.
- **Sursa:** kworb.net, topul zilnic Spotify România (poziție, streamuri, streamuri în 7 zile și schimbarea lor). Gratuit, public.
- **Label:** verificat automat din linia ℗ a albumului (iTunes Search/Lookup API), ex. „℗ 2025 Global Records”. Doar piesele cu „Global Records” în ℗ intră în radar.
- **Creștere pe 7 zile** = streamuri în ultimele 7 zile calendaristice / cele 7 dinainte − 1, calculată din istoricul zilnic kworb, **doar dacă piesa a fost în top în cel puțin 6 din 7 zile în fiecare fereastră** (altfel: date insuficiente, fără alertă).
  Două corecturi de măsurare (nu de prag), făcute după ce am verificat cifrele de mână: (1) coloana „7Day+” de pe kworb e schimbarea sumei pe 7 zile față de IERI, nu față de săptămâna trecută; (2) o piesă care intră și iese din top 200 („Te Rog”) părea că crește cu +37% doar pentru că lipsea din top în unele zile. Alerta falsă la „Te Rog” a dispărut; „Papaya” (+29%, din istoricul zilnic) a rămas.
- **A** (piesă ≤ 2 ani): creștere ≥ +20% cu ≥ 20.000 de streamuri în 7 zile, SAU intrare nouă (≤ 14 zile în top) în top 100. **B** (piesă > 2 ani): creștere ≥ +20% cu ≥ 20.000 de streamuri. **De urmărit:** creștere ≥ +10%.
- **YouTube România** (topul săptămânal kworb, adăugat după Spotify, reguli fixate înainte de a vedea piesele GR din el): A (≤ 2 ani) sau B (> 2 ani) la creștere ≥ +20% față de săptămâna trecută cu ≥ 100.000 de vizualizări pe săptămână; A și la intrare nouă (≤ 2 săptămâni în top). Aici „Streams+” chiar e față de săptămâna trecută (top săptămânal).
- Scorul early ia maximul dintre TikTok, Spotify și YouTube: +40% în 7 zile = 100; intrare nouă = minim 60.
- Fiecare alertă spune sursa („TikTok” sau „Spotify RO”).
- **Descoperire automată:** piesele GR din top care nu sunt în catalog se adaugă singure (`descopera.py`), marcate „descoperită automat”.
**Motiv:** semnalul cross-platform era în planul inițial (D7, „următorii pași”); Spotify RO e public și zilnic, deci radarul are date proaspete fără costuri. Rămâne în temă (D18): anticipăm ce devine viral, pe date procesate automat.


### D22. Backtest-ul Rampampam (GR): cu eșantionul gratuit nu l-am fi prins; NU schimbăm pragul
Google Trends mondial 2021 (pytrends): vârf în săptămâna 4 iul 2021 (100/100), urcare din mai. Clipuri: 100 populare pe sunetul principal + 100 pe remixul Vadim Adamov & Hardphol (creat 27 apr 2021). Primul clip din eșantion: săptămâna 23 mai (Trends deja 41/100); scorul maxim înainte de vârf: 31 < 60, deci fără alertă. Wikipedia nu ajută: articolul există abia din 23 iul 2021.
Scriptul `backend/pipeline/backtest_gr.py` adaugă trendul în `trends.json` fără să le refacă pe celelalte (datele lor brute sunt doar pe laptopul lui Matei).
**Motiv:** regula a fost fixată înainte; reglarea pragului după rezultat ar fi „păcănea”, nu „seismograf”. Spunem în pitch că eșantionul gratuit (max. 100 de clipuri pe sunet, cele mai populare) nu vede clipurile timpurii; cu paginare plătită, testul se poate reface.


### D21. Fereastra recentă: cele mai noi clipuri, comparate doar în interiorul aceluiași eșantion (13 dec)
Eșantionul „cele mai populare 100 de clipuri” are aproape doar clipuri vechi. Pentru 6 piese am colectat și cele mai noi 50 de clipuri găsite la căutarea piesei (Apify `clockworks/tiktok-scraper`, sortare LATEST, ~$0.25/piesă) și păstrăm doar pe cele din ultimele 14 zile care țin sigur de piesă.
- **Alerta C** se calculează pe ele: un sunet neoficial are mai multe clipuri noi decât toate oficialele, minim 5. **A/B rămân pe regula istorică** (D20).
- **Respins după test:** compararea clipurilor găsite la căutare cu totalul de clipuri al sunetului (media de-o viață). Căutarea întoarce doar o parte din clipuri, deci ieșea mereu „mult sub normal” (z între −50 și −1.300): comparație invalidă.
- Căutarea se face **fără diacritice**: cu „pământ rareș” TikTok a întors clipuri fără legătură (3 piese de refăcut: rareș, Irina Rimes, Lazy Ed & Mario).
**Motiv:** „liniștea” pe eșantionul popular era un efect al eșantionului; nu înlocuim un efect de eșantion cu altul.


### D20. Regulile radarului (fixate înainte de date) și catalogul extins la 15 piese
- **Ritmul normal (ML):** rată Poisson per piesă, medie mobilă exponențială (α = 0,3) învățată doar din săptămânile anterioare; anomalie = scor z. Primele 4 săptămâni doar învață.
- **Alerte, pe ultimele 2 săptămâni, minim 5 clipuri recente:** A = piesă lansată în ultimii 2 ani (după `release_date`) cu scor early ≥ 60; B = piesă mai veche de 2 ani cu z ≥ 3; C = un sunet neoficial are mai multe clipuri recente decât toate sunetele oficiale.
- **Scorul early al radarului:** creator mic cu views mari 30% (sub 10k followeri, ≥ 100k views), accelerare 25%, anomalie 30%, parte pe sunete neoficiale 15%.
- **Ce sunete țin de piesă:** titlul sunetului începe cu titlul piesei și sunetul e creat cel devreme cu 60 de zile înainte de lansare. „Original sound”-urile fără titlul piesei nu se numără (nu le putem atribui sigur; ar da alerte C false). Clipuri cumpărăm doar pe sunete cu minim 500 de clipuri.
- **Fără clipuri colectate → `no_data`**, nu „liniște”: nu afirmăm ce n-am măsurat.
- **Public RO:** clipuri cu descriere în română (diacritice sau ≥ 2 cuvinte românești frecvente).
- **GDPR:** titlurile „original sound - <user>” devin „original sound (fan)”, autorul neoficial devine „fan (anonim)”.
- **Catalog:** 15 piese Global Records, fiecare cu dată de lansare și sursă (Apple Music / Shazam / Wikipedia): 6 existente (an corectat la „Nu te mai aștept”: 2023), 4 noi din 2025 și 5 hituri vechi pentru B (Rampampam, Up, Flashbacks, Sub pielea mea, Shot a friend). „I'll Be Waiting” e marcată de verificat (posibil retrasă).
**Motiv:** regula trebuie fixată înainte să vedem datele, ca alertele să nu fie „reglate după rezultat”; pragurile sunt alese simplu, ușor de explicat la Q&A.


### D19. „Radarul catalogului”: doar piese Global Records, cu toate sunetele lor
Radarul urmărește piesele Global Records (noi și vechi) și toate sunetele lor de pe TikTok (oficiale, sped-up/remix, „original sound” de la fani) și dă trei tipuri de alertă: **A** piesă nouă care pornește, **B** piesă veche redescoperită, **C** versiunea neoficială preia trendul. Fiecare alertă vine cu dovezile și cu un plan de acțiune pentru label (`POST /plan`). Backtest-ul se reface pe piese Global Records virale în trecut (candidat verificat: Minelli – „Rampampam”, 2021). Datele se colectează înainte de demo; fără analiză live pe scenă.
**Motiv:** feedback-ul juriului: nu mai „mutăm” piese GR peste sunetele altora (pe TikTok trendul este sunetul). Rămâne în tema înscrisă (D18): anticipăm ce devine viral, cu ML (ritmul normal învățat + anomalii).


### D18. Tema de la înscriere rămâne neschimbată (altfel riscăm descalificarea)
Tema înscrisă: **„Un algoritm inteligent care procesează Big Data în cloud și folosește Machine Learning pentru a anticipa ce va deveni viral, înainte ca trendul să ajungă în feedul tău.”**
Orice îmbunătățire după feedback-ul juriului trebuie să rămână în această temă: anticipăm ce devine viral, cu un algoritm (ML), pe date colectate și procesate în cloud.
**Motiv:** schimbarea temei înscrise poate duce la descalificare.


### D17. Demo-ul rulează pe laptopul lui Matei; brief-ul doar pe piesele din catalog
Backend-ul, cheia API (`.env`) și datele sunt pe acest laptop. Brief-ul AI se face doar pe piesele din `shared/catalog.json` (3–5 piese Global Records), cu brief-urile generate dinainte și salvate în cache. Fără câmp „orice piesă”.
**Motiv:** demo sigur, instant și care merge și fără internet; cost mic din creditul API.


### D16. Backend-ul AI (brief + explanation) îl face Pista A; Pista B face UI-ul și slide-urile
Pista A: `backend/app/brief.py` (`POST /brief`, `POST /brief/stream`) și `backend/pipeline/explica.py` („De ce crește”). Pista B: UI-ul brief-ului (cu streaming, deja gata) și slide-urile v1. Înlocuiește partea din D15 care dădea brief-ul pe Pista B.
**Motiv:** Pista B are UI + slide-uri până la draft-ul de la 20:00; Pista A era înaintea programului, iar codul stă în `backend/`.


### D15. Primul draft gata la 20:00, prezentat între 20:00 și 22:00
Termen anunțat de organizatori. Draft = demo cap-coadă pe date reale (dashboard → trend → backtest → brief) + slide-uri v1. Designul „radar” trece după 22:00; feedback-ul primit se aplică 22:00–00:00.
**Motiv:** primim feedback înainte de noapte; finisarea vizuală contează mai puțin decât un drum complet care merge.


### D14. Lucrăm pe branch-uri: `pista-a` (date + API) și `pista-b` (UI + brief)
În `main` intră doar ce e verificat (`scripts/verifica.sh`), prin merge la sync-uri (16:00, 20:00, 00:00), cu Pull Request pe GitHub.
**Motiv:** `main` rămâne mereu funcțional pentru demo; fiecare pistă lucrează fără să o strice pe cealaltă.


### D11. Trendul-poveste: „Pretty Little Baby” (Connie Francis)
**Motiv:** avem date reale care susțin povestea: semnale Apify din 22 apr, vârf Google și Wikipedia în 18–19 mai, lead time de 27 de zile, corelație de 0,88 cu 3 săptămâni decalaj.

### D12. Stack: FastAPI (Python) + Next.js; model AI `claude-opus-5-5`
**Motiv:** Python pentru date și AI, Next.js + shadcn pentru un UI de produs (D10).

### D13. Pistele: acest laptop = Pista A (date + scor + API); colegul = Pista B (UI + brief AI + pitch)
**Motiv:** decizia echipei la start.

## 2026-12-10

### D10. Abordare „demo-first”: accent pe prezentare și impact, cu date reale
- ~70% din efort merge pe poveste, slide-uri și un UI foarte lustruit. ~30% merge pe un nucleu mic, dar real.
- **Nucleul real:**
  - un dataset cu 3–4 trenduri;
  - curbele de adopție calculate cu adevărat (postări noi pe zi, creatori distincți);
  - brief-ul AI generat live.
- **Nu se construiesc**, ci se prezintă ca „următorii pași”: clustering pe formate, scorul complex, Instagram, cross-platform.
- **Regulă:** orice cifră din demo este calculată din date reale. Ce e simulat sau hardcodat se spune deschis, dacă e întrebat.

**Motiv:** 75% din notă înseamnă Impact, Originalitate, Aplicabilitate și Prezentare. Credibilitatea la Q&A și la recrutare contează.


### D8. Organizarea muncii: program pe ore, cu două piste paralele
Pista A se ocupă de date și scor, Pista B de UI, AI și pitch. Cine ia fiecare pistă decidem pe moment. Detaliile sunt în `program.md`.
**Motiv:** echipa a vrut întâi o structură pe ore, iar rolurile le stabilește la fața locului.

### D9. Fără somn; amândoi folosim Claude Code
Feature freeze la 03:00, un video de rezervă la 06:00 și predarea la 09:30.
**Motiv:** decizia echipei. Freeze-ul și video-ul compensează riscul de oboseală.

### D1. Ideea: radar de trenduri timpurii pentru artiști și case de discuri
Tool-ul detectează trendurile aflate la început (sunete și formate video) pe TikTok și Instagram. Le transformă în acțiuni pentru artiști.
**Motiv:** un radar generic de trenduri e prea larg. Organizatorul este o casă de discuri (Global Records), așa că valoarea e directă pentru ei.

### D2. Utilizatorul țintă: artiștii, label-ul și echipele de marketing muzical
**Challenge:** Content & Production / Tools for Artists, cu legătură spre „Jackpot”.
**Motiv:** se potrivește cu organizatorul și cu criteriile Impact și Aplicabilitate.

### D3. Ce oferă tool-ul: trend + brief de conținut + dashboard
- Dashboard cu lista trendurilor în creștere, scor și grafic.
- Pagina unui trend, cu explicația generată de AI.
- Brief de conținut pentru o anumită piesă: idee de video, hook, script, hashtag-uri.

**Motiv:** brief-ul transformă detecția în acțiune, deci crește Impactul. Generarea automată a video-ului a fost respinsă: prea riscant pentru 24h.

### D4. Focus: sunete și formate video
Nu urmărim orice hashtag sau temă.
**Motiv:** sunt cele mai relevante pentru muzică. Sunetele au ID unic, deci sunt ușor de grupat.

### D5. Demo: doar backtest
Arătăm că scorul ar fi prins trenduri reale, care au explodat în trecut, cu N zile înainte de vârf. Le comparăm cu trenduri care nu au prins (grup de control).
**Motiv:** e controlabil și convingător. Un demo live riscă să nu arate semnal în 24h.

### D6. Datele: varianta gratuită (cost $0)
- **Postările:** Apify cu un actor ieftin (~$0.2–0.25 la 1000 de postări), pe creditul gratuit de $5 pe lună al fiecărui cont. Aduce date TikTok și Instagram Reels.
- **Ground truth:** TikTok Creative Center (gratuit), cu sunetele „breakout” și curbele lor de popularitate.
- **Plan B:** TikTokApi, instaloader, yt-dlp sau un dataset Kaggle.

**Motiv:** echipa vrea date reale de pe TikTok și Instagram, fără costuri. Actorul principal TikTok Scraper (~$3–3.7 la 1000) a fost considerat prea scump.

### D7. Ce intră în scorul „early”
Accelerație, nu volum: creșterea postărilor și a views, numărul de creatori mici distincți, engagement raportat la followeri, apariția pe mai multe platforme și o penalizare pentru volum deja mare. Detalii în `plan-tehnic.md`.
