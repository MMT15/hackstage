# Scriptul demo-ului (4 minute) – draft v1

Ritm: ~130 de cuvinte pe minut → textul de mai jos are ~500 de cuvinte, adică ~4 minute cu pauzele de click.
**Toate cifrele vin din `pitch/cifre-slide.md`** (verificate în sursă sau calculate de pipeline). Nu adăugați cifre pe scenă.
Paginile sunt cele din aplicație (Pista B): `/pitch` (slide-uri), `/` (dashboard), `/trends/pretty-little-baby`, `/backtest/pretty-little-baby`, `/brief`.

---

## 0:00–0:40 · Povestea (slide: curba „Pretty Little Baby”)
**Pe ecran:** `pitch/grafice/pretty_little_baby_curba.svg`, la început doar linia albastră (TikTok).

> „Pe 22 aprilie 2025, un creator cu 3.582 de followeri a postat un clip pe un sunet vechi de trei ani: *Pretty Little Baby*, Connie Francis, 1962. 8,9 milioane de views.
> În săptămâna aceea, pe Google, interesul pentru piesă era 1 din 100.
> Sunetul oficial a apărut abia pe 14 mai. Până la final, piesa a devenit *Track of the Year* pe TikTok, folosită de peste 28 de milioane de ori.
> Întrebarea noastră: **cine a văzut-o pe 22 aprilie?**”

**Click:** apar linia portocalie (Google) și cea verde (Wikipedia), apoi săgeata „26 de zile”.

## 0:40–1:10 · Problema (slide: 94%)
> „94% din piesele intrate în Billboard Global 200 în 2025 au devenit virale întâi pe TikTok, conform TikTok și Luminate. Piesele virale stau de patru ori mai mult în top.
> Dar când un trend apare în topuri, fereastra s-a închis deja. Fereastra de aur e la început, când îl văd doar câțiva creatori mici.”

## 1:10–1:30 · Soluția (slide: o propoziție)
> „**Trend Radar** vede trendul când e încă mic și îi spune artistului ce să filmeze, azi.
> Pentru Global Records: din date, direct la un brief gata de filmat.”

## 1:30–2:30 · Demo: radarul (aplicația)
1. **`/` dashboard.** „Radarul urmărește trendurile de sunet de pe TikTok. Fiecare are un scor de «cât de devreme e».”
2. **Click pe *Pretty Little Baby*.** „Iată ce a văzut radarul: semnalele care au declanșat alerta.” Arată:
   - creatorul mic cu milioane de views (3.582 de followeri → 8,9 mil. views);
   - clipurile virale care cresc săptămânal (0 → 1 → 12);
   - **descoperirea noastră:** trendul a pornit pe un sunet din 2022, nu pe cel oficial. „Cine urmărește doar sunetul oficial principal pierde începutul. Și la celelalte două trenduri, semnalul timpuriu a apărut pe alt sunet decât cel principal.”
3. **Click pe backtest.** „Am testat radarul pe trei trenduri reale din 2025. Ar fi dat alerta cu **26**, **19** și **6 zile** înaintea vârfului.” Pauză. „Pragul e același pentru toate, nu l-am reglat după rezultate.”

## 2:30–3:20 · Momentul wow: brief-ul (aplicația, `/brief`)
> „Dar o alertă nu ajută dacă artistul nu știe ce să facă cu ea.”

**Alegeți o piesă Global Records din catalog** (sau lăsați juriul să aleagă una din listă) + trendul *Pretty Little Baby* → **Generează**.
- Brief-ul se scrie pe ecran, câmp cu câmp: idee de video, hook-ul din primele 3 secunde, scriptul pe cadre, cum se folosește piesa, de ce acum.
- **Spuneți ce e:** „Brief-ul e generat cu AI, cu Claude, pe baza semnalelor reale ale trendului. E o propunere pentru echipa artistului, nu un produs final.”

> ⚠️ **Onestitate:** dacă brief-ul vine din cache (generat dinainte), nu spuneți „live”. Spuneți: „L-am generat cu AI pe baza acestor semnale.” Ca să fie live de-adevăratelea, apăsați „generează din nou” (`?fresh=true`, ~15 s, câțiva cenți); cache-ul rămâne rezerva dacă pică internetul.

## 3:20–4:00 · Viziunea (slide)
> „Ștefan Lucian spunea în februarie că Global Records vrea să folosească AI-ul *«in ways that support creativity while preserving authenticity»* și să planifice lansările pe date.
> Exact asta face Trend Radar: AI-ul nu înlocuiește artistul, îi spune **când** și **cum** să intre într-un trend.
> Următorii pași: Instagram Reels, alerte în timp real, iar mai departe generarea automată a clipului.
> **Global Records poate fi primul pe fiecare trend, nu al zecelea.**”

---

## Q&A (3 minute) – răspunsuri scurte, adevărate
| Întrebare probabilă | Răspuns |
|---|---|
| „Datele sunt reale?” | Da. Clipuri publice TikTok colectate prin Apify (eșantioane de 80–140 dintre cele mai populare clipuri pe trend), plus Google Trends și Wikipedia. Username-urile sunt anonimizate (hash) și nu ajung la AI. |
| „Ce e simplificat?” | Rulăm pe date istorice (backtest), nu live. Avem eșantioane, nu toate clipurile. Scorul e o primă versiune cu 4 semnale. |
| „Câte alarme false dă?” | Am făcut un mic grup de control: 2 sunete ale acelorași piese, apărute în timpul boom-ului, care au rămas sub 5.000 de clipuri. Același scor, același prag: niciunul n-a dat alertă (scor maxim 30 și 44, prag 60), deși unul avea un clip de 32 de milioane de views. Sunt doar 2 cazuri, deci e un început, nu o rată de alarme false. |
| „De ce Dame Un Grrr doar 6 zile?” | Alerta a venit când Google era deja la 74/100. E cazul slab și îl arătăm ca atare. |
| „Prin ce diferiți de TikTok Creative Center / Chartmetric?” | Ei arată ce e deja în trend. Noi semnalăm mai devreme, inclusiv pe sunete neoficiale, și transformăm semnalul direct într-un brief pentru artist. |
| „Ce faceți cu termenii TikTok?” | În producție: API-uri oficiale sau parteneriate de date. |
| „Cât costă AI-ul?” | Câțiva cenți pe brief. |

## De verificat la repetiția de la 19:00
- [ ] Textul încape în 4:00 cu cronometrul pornit (inclusiv click-urile).
- [ ] Brief-urile pentru piesele din catalog sunt în cache (merg fără internet).
- [ ] Fiecare cifră spusă e în `pitch/cifre-slide.md`.
- [ ] Cine prezintă, cine dă click.
