# Trend Radar: radarul catalogului Global Records

Document-sursă pentru prezentarea proiectului (HACKSTAGE, București, 12–13 decembrie 2026).
Toate cifrele de mai jos sunt reale, colectate pe 13 decembrie 2026. Nu se adaugă alte cifre.

---

## 1. Ideea, într-o frază

**Trend Radar le arată caselor de discuri care dintre piesele lor a început deja să fie un trend**, pe TikTok, Spotify și YouTube România, cu dovezile în față și cu un plan de acțiune propus de AI.

Fraza de final a prezentării:
> „Nu vă spunem ce trend să copiați. Vă spunem care dintre piesele voastre a început deja să fie un trend.”

Tema înscrisă la hackathon (nu se schimbă): „Un algoritm inteligent care procesează Big Data în cloud și folosește Machine Learning pentru a anticipa ce va deveni viral, înainte ca trendul să ajungă în feedul tău.”

Pentru cine: echipele de A&R, marketing și social media ale unei case de discuri. Aici: Global Records, organizatorul.

---

## 2. Problema

- **Pe TikTok, trendul este sunetul.** O piesă trăiește pe mai multe sunete: cel urcat de label, variante sped up, remixuri și „original sound” urcat de fani. Uneori, versiunea unui fan adună mai multe clipuri decât cea oficială.
- **Semnalele sunt împrăștiate.** TikTok, Spotify și YouTube arată fiecare altă bucată din poveste. Nimeni nu le pune cap la cap pentru catalogul unui label.
- **Label-ul află de obicei prea târziu.** Topurile arată ce e deja în trend, nu ce piesă începe să urce acum și ce trebuie făcut azi.

---

## 3. Soluția

Un radar care urmărește **doar piesele Global Records**, cu toate sunetele lor, și dă trei tipuri de alertă:

| Alertă | Nume | Când apare |
|---|---|---|
| **A** | Piesă nouă care pornește | Piesă lansată în ultimii ~2 ani care crește peste prag pe TikTok, Spotify sau YouTube România. |
| **B** | Piesă veche redescoperită | Piesă mai veche de ~2 ani care crește mult peste ritmul ei obișnuit. |
| **C** | Versiunea neoficială preia trendul | Un sunet neoficial (sped up, remix, „original sound” al unui fan) are mai multe clipuri noi decât sunetul oficial. |

Fiecare alertă vine cu:
- **dovezile**: cifrele exacte care au declanșat-o;
- **un plan de acțiune** generat cu AI (Claude): ce sunet promovează label-ul, ce clip filmează artistul, unde merge bugetul, ce riscuri există. Conținutul AI e etichetat. Decizia rămâne la echipa label-ului.

Principiul proiectului: **măsurăm, nu presupunem.** Nu ghicim gusturi; semnalăm când ascultătorii reali folosesc deja o piesă.

---

## 3b. De ce contează pentru label (valoarea)

- **Știți când să împingeți o piesă.** Radarul semnalează piesa când începe să urce singură pe TikTok, Spotify sau YouTube România, nu după ce a ajuns în topuri. Echipa intervine cât trendul încă crește, nu după vârf.
- **Bugetul de marketing merge unde dă rezultate.** Banii de promovare ajung pe piesele pe care ascultătorii le aleg deja, nu pe ghicit. Planul propune un test cu buget mic și un prag clar: când creșteți investiția și când vă opriți. Rezultatul: mai puține campanii pe piese fără semnal, deci mai puțin buget irosit.
- **Mai puțină muncă manuală.** TikTok, Spotify și YouTube într-un singur loc, label verificat automat, piese noi descoperite singure din topuri, raportul săptămânii gata de trimis.

Nu avem încă o cifră măsurată a economiei (ar cere datele de buget ale label-ului); argumentul e calitativ și se poate măsura într-un pilot.

---

## 4. Cum funcționează (5 pași)

1. **Colectăm date publice**: clipuri și sunete de pe TikTok (prin Apify, în cloud), topul zilnic Spotify România și topul săptămânal YouTube România (kworb.net).
2. **Verificăm label-ul automat**: din linia ℗ a albumului (iTunes), de exemplu „℗ 2026 Global Records”. Doar piesele cu „Global Records” în ℗ intră în radar.
3. **Învățăm ritmul normal al fiecărei piese** (partea de Machine Learning): un model învață din perioadele anterioare câte clipuri sau streamuri sunt normale pentru piesa respectivă. Folosește doar datele din trecut, ca să nu „vadă viitorul”.
4. **Semnalăm abaterea**: regulile alertelor sunt fixate înainte de a vedea datele (de exemplu, pe Spotify: creștere de cel puțin +20% față de săptămâna trecută, cu minimum 20.000 de streamuri).
5. **Propunem planul**: AI-ul primește doar cifre agregate (fără nume de utilizatori) și scrie pașii concreți.

Funcții în plus:
- **Descoperire automată**: piesele Global Records care apar în topuri intră singure în catalog.
- **Raportul săptămânii**: toate alertele pe o singură pagină, cu planurile; se salvează ca PDF.

---

## 5. Rezultatele pe date reale (13 decembrie 2026)

**Patru alerte A (piesă nouă care pornește), toate pe piese Global Records:**

| Piesa | Artist | Sursa | Dovada |
|---|---|---|---|
| Papaya | Babasha | Spotify România | 49.925 → 64.422 streamuri pe 7 zile (+29%) |
| Taj Mahal | rareș, Lazy Ed, Costel Biju | YouTube România | 516.918 vizualizări pe săptămână (+24%), locul 25 (urcare de 13 locuri) |
| 4 străzi | Erika Isac | YouTube România | intrare nouă în top, locul 53, 361.180 vizualizări; pe TikTok, 19 din 20 de clipuri noi folosesc sunetul oficial |
| Nimeni | Andrei Bănuță | YouTube România | intrare nouă în top, locul 98, 204.350 vizualizări |

**Acoperirea:**
- 37 de piese Global Records urmărite
- 22 dintre ele descoperite automat din topuri
- 18 piese Global Records în topul zilnic Spotify România
- 11 piese Global Records în topul săptămânal YouTube România

**Exemplu de plan, pentru Papaya (generat cu AI):**
- Ce arată datele: streamurile pe 7 zile au crescut de la 49.925 la 64.422 (+29%); piesa a urcat în top de la locul 187 la locurile 58–93 într-o săptămână; pe TikTok, sunetul oficial nu are încă clipuri noi.
- Label: verifică sursa creșterii în Spotify for Artists.
- Artist: filmează un clip nou pe sunetul oficial, ca test.
- Marketing: monitorizare zilnică și un prag clar pentru creșterea bugetului.
- Risc: semnalul vine de pe o singură platformă, deci buget mic până la confirmare.
- Planul spune și când **nu** merită investit: dacă după 7 zile nu apar clipuri noi, piesa rămâne pe monitorizare.

---

## 6. De ce poți avea încredere în alerte

Regulile se fixează înainte de a vedea datele, iar cifrele se verifică de mână. Exemple reale din timpul hackathonului:

- **O alertă falsă, eliminată.** „Te Rog” (Carla's Dreams) părea că crește cu +37%. De fapt, piesa intra și ieșea din top 200, cu streamuri constante. Acum creșterea se calculează doar pe săptămâni complete.
- **Clipuri fără legătură, excluse.** Căutarea „Taj Mahal” aducea clipuri cu monumentul; „Nirvana” de Aya Nakamura trecea drept piesa INNA. Acum un sunet neoficial contează doar dacă numește artistul.
- **Label verificat, nu presupus.** Primele hituri INNA („Hot”, „Amazing”, „Sun Is Up”) au în ℗ „Roton”, nu Global Records, așa că nu intră în radar.
- **Un test pe trecut negativ, păstrat.** Am testat radarul pe „Rampampam” (Minelli, 2021): cu datele gratuite disponibile, alerta nu ar fi venit înainte de vârf (vârful Google Trends: săptămâna din 4 iulie 2021). Nu am coborât pragul după rezultat.

---

## 7. Prin ce e diferit

| Unealtă | Ce face | Trend Radar |
|---|---|---|
| Chartmetric, Songstats | Analitică și alerte de viteză pentru analiști | Orientat pe acțiune: alertă → dovezi → plan pentru label și artist |
| Soundcharts, Sodatone | A&R cu AI: caută artiști noi | Lucrează pe catalogul existent: ce piesă a voastră pornește acum |
| TikTok Creative Center | Topul sunetelor deja în trend | Toate sunetele unei piese, inclusiv cele urcate de fani, comparate cu ritmul ei normal |

---

## 8. Tehnologie și cost

- **Tehnologii:** Python + FastAPI (date și API), Next.js + React (site), Apify (colectare TikTok în cloud), kworb.net (topuri Spotify și YouTube), iTunes API (verificarea label-ului), Claude (planurile de acțiune).
- **Cost total:** sub 11 dolari (aproximativ 10 dolari credit Apify pentru TikTok și sub 1 dolar pentru toate planurile AI); topurile și verificarea label-ului sunt gratuite.
- **Date personale:** numele de utilizator TikTok rămân doar local; pe site și la AI ajung doar cifre agregate.

---

## 9. Ce urmează

- Colectare zilnică automată, în cloud, cu alertă pe e-mail sau Slack.
- Eșantion TikTok complet (plan Apify plătit) și refacerea testului pe trecut.
- Datele interne ale label-ului (Spotify for Artists, YouTube Analytics) pentru confirmarea alertelor.
- Alte piețe: Bulgaria, Polonia, Rusia, unde piesele Global Records au mai avut succes.

---

## 10. Limite (spuse deschis)

- Datele nu sunt live: sunt colectate înainte de demo (13 decembrie 2026).
- Eșantionul TikTok gratuit e parțial (maximum 100 de clipuri pe sunet), așa că alertele TikTok compară doar oficial cu neoficial, în același eșantion.
- Publicul din România pe TikTok e aproximat prin limba descrierii clipului.
- Topurile acoperă doar piesele din top 200 Spotify și top 100 YouTube.
