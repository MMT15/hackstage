# Pitch și demo (max 4 min + 3 min Q&A)

> **Povestea nouă (D19–D24): radarul catalogului Global Records.** Înlocuiește pitch-ul din draft (Pretty Little Baby).
> Slide-urile: `prezentare/Trend_Radar.pdf` (11 slide-uri). Cifrele de mai jos sunt reale, colectate pe **13 decembrie 2026**.
> `pitch/script-demo.md`, `pitch/cifre-slide.md` și `pitch/slides-*.pdf` sunt din draft-ul vechi și urmează să fie actualizate.

**Abordarea (D10):** fiecare cifră spusă pe scenă e calculată din datele noastre sau vine dintr-o sursă citabilă, spusă cu sursa.
**Nu actualizăm datele înainte de prezentare:** alertele s-ar putea schimba și n-ar mai corespunde cu slide-urile.

## Povestea în trei fraze
1. Pe TikTok, trendul *este* sunetul, iar label-ul află de obicei abia din topuri, când momentul a trecut.
2. Trend Radar urmărește automat catalogul Global Records pe TikTok, Spotify și YouTube România, învață ritmul normal al fiecărei piese și semnalează, cu dovezi, piesa care începe să urce singură.
3. Label-ul știe **când** să împingă o piesă și pune **bugetul de marketing** acolo unde ascultătorii sunt deja.

## Cifrele pe care le spunem
**Ale noastre (calculate din date, 13 dec 2026):**
- **Papaya** (Babasha), alertă A din Spotify România: **49.925 → 64.422** streamuri pe 7 zile (**+29%**); în top, de pe locul **187** (29 nov) pe locul **58** (8 dec), iar în ultimul top disponibil (11 dec) era pe **93**.
- **Taj Mahal** (rareș, Lazy Ed, Costel Biju), alertă A din YouTube România: **516.918** vizualizări pe săptămână (**+24%**), locul **25** (+13).
- **4 străzi** (Erika Isac): intrare nouă în topul YouTube România, locul **53**, **361.180** vizualizări; pe TikTok, **19 din 20** de clipuri noi sunt pe sunetul oficial.
- **Nimeni** (Andrei Bănuță): intrare nouă în topul YouTube România, locul **98**, **204.350** vizualizări.
- **37** de piese Global Records urmărite, dintre care **22** descoperite automat din topuri; **18** în topul zilnic Spotify România, **11** în topul săptămânal YouTube România.
- Cost total: **sub 11 dolari** (date TikTok și planuri AI).

**Din piață (cu sursa, din `resurse.md`):**
- **94%** din piesele intrate în Billboard Global 200 în 2025 au devenit virale întâi pe TikTok (*conform TikTok × Luminate*, Music Impact Report 2026, citat de Music Week).
- **9,1 milioane** de români folosesc TikTok lunar (*conform Business Forum, sep 2025*).
- Global Records: **peste 40 de miliarde** de streamuri (*MBW, feb 2026*).

## Structura (4 minute)
| Timp | Ce spunem sau arătăm | Slide / ecran | Criteriu |
|---|---|---|---|
| 0:00–0:30 | **Hook, o alertă reală:** „Pe 13 decembrie, radarul a văzut că *Papaya* de la Babasha a crescut cu 29% într-o săptămână pe Spotify România: de la aproape 50.000 la peste 64.000 de streamuri. În nouă zile a urcat în top de pe locul 187 pe locul 58.” | slide 1, apoi 7 | Impact |
| 0:30–1:00 | **Problema:** trendul e sunetul (variante sped up, remixuri, sunete de fani); semnalele sunt pe trei platforme; topurile arată ce e deja sus, nu ce abia începe. O cifră de context: 94% (TikTok × Luminate). | slide 2 | Impact |
| 1:00–1:30 | **Soluția și valoarea:** *de ce contează:* știți **când** să împingeți o piesă și **unde** să puneți bugetul (test mic, prag clar de creștere sau oprire, mai puține campanii pe piese fără semnal). Apoi radarul catalogului: alertele A/B/C, dovezile, planul de acțiune, cum funcționează. Cele 4 alerte de azi și acoperirea. | slide 3, 4, 5, 6, 8 | Impact, Aplicabilitate |
| 1:30–2:45 | **Demo live** (vezi mai jos): catalogul → Papaya → raportul săptămânii. | site | Funcționalitate |
| 2:45–3:30 | **De ce poți avea încredere:** reguli fixate înainte de date; alerta falsă „Te Rog” prinsă și eliminată; „Nirvana” de Aya Nakamura nu e numărată la INNA; label-ul verificat din linia ℗ (primele hituri INNA sunt Roton, nu GR); backtest-ul „Rampampam” negativ, păstrat, fără să coborâm pragul. | slide 9 | Originalitate, Funcționalitate |
| 3:30–4:00 | **Viziunea și finalul:** colectare zilnică automată, datele interne ale label-ului (Spotify for Artists, YouTube Analytics), alte piețe. **Fraza de final:** *„Nu vă spunem ce trend să copiați. Vă spunem care dintre piesele voastre a început deja să fie un trend.”* | slide 10, 11 | Aplicabilitate, Prezentare |

## Demo-ul live (1:15)
Pornit dinainte: API-ul (port 8000) și site-ul (port 3000), cu datele din 13 dec. Browserul deschis pe `/catalog`.
1. **`/catalog`** (20 s): „37 de piese Global Records, 22 găsite automat în topuri, label-ul verificat din linia ℗.” Tabelul „Ce urcă acum în România”, filtrul **Cu alertă**.
2. **Clic pe cardul Papaya → `/catalog/track-28`** (35 s): panoul Spotify România cu „+29% față de săptămâna trecută”, graficul streamurilor zilnice față de ritmul normal învățat (linia punctată), apoi jos **planul de acțiune**, deja generat: Label / Artist / Marketing, plus condiția de oprire. (Varianta cu seismograful: linkul „Vezi seismograful piesei” → `/radar/track-28`.)
3. **`/raport`** (20 s): „Raportul săptămânii: toate cele 4 alerte, cu dovezile și planul, gata de trimis echipei.” Butonul **Salvează ca PDF**.

**Dacă pică ceva:** trecem pe videoclipul `video/trend-radar-demo.mp4`. Planurile sunt salvate, deci pagina merge și fără internet; **nu** apăsăm „Altă variantă” pe scenă (cere internet și AI).

## Limbaj: ce spunem vs. ce evităm
| Spunem | Evităm |
|---|---|
| „Piesa începe să urce singură” | „Prezicem hiturile” |
| „Măsurăm, nu presupunem” | „Algoritmul știe ce va fi viral” |
| „Ritmul normal al fiecărei piese, învățat din trecut” | Jargon tehnic fără explicație |
| „Buget pus unde ascultătorii sunt deja” | Procente de economie pe care nu le-am măsurat |
| „Date colectate pe 13 decembrie” | „În timp real”, „live” |
| „Prototip; în producție am adăuga…” | „E gata de lansare” |

## Întrebări probabile în Q&A
- **„Datele sunt reale?”** Da. TikTok prin Apify, topurile Spotify și YouTube România de pe kworb.net, label-ul din iTunes. Colectate pe 13 decembrie; username-urile nu ajung nici pe site, nici la AI (GDPR).
- **„Unde e Machine Learning-ul?”** Pentru fiecare piesă, modelul învață din perioadele anterioare ritmul ei normal (clipuri, streamuri) și semnalează abaterile. Pe site e linia punctată „ritmul normal învățat”. E un model simplu, ales ca să poată fi explicat și verificat.
- **„Big Data în cloud?”** Colectarea rulează în cloud (Apify) pe trei surse; pipeline-ul e gândit să scaleze, l-am demonstrat pe catalogul Global Records.
- **„V-ați fi prins la timp un hit din trecut?”** Am testat pe *Rampampam* (2021): cu eșantionul gratuit de TikTok, **nu**, alerta n-ar fi venit înainte de vârf. Nu am coborât pragul ca să iasă frumos; cu date complete testul se poate reface.
- **„Cât economisește label-ul?”** N-avem o cifră măsurată; ar cere datele de buget ale label-ului. Mecanismul: buget mic de test, prag clar de oprire, campanii doar pe piese cu semnal. Se poate măsura într-un pilot.
- **„Prin ce e diferit de Chartmetric / TikTok Creative Center?”** Ele arată date sau ce e deja în trend. Noi lucrăm pe catalogul vostru, cu toate sunetele unei piese, comparăm fiecare piesă cu ritmul ei și dăm direct planul de acțiune.
- **„Ce face AI-ul generativ?”** Scrie planul de acțiune din cifrele agregate; e etichetat „Generat cu AI”. Alertele și cifrele **nu** sunt generate de AI.
- **„Merge și live?”** Arhitectura e aceeași; în producție colectarea ar rula zilnic, cu alertă pe e-mail sau Slack.
- **„Cât a costat?”** Sub 11 dolari în total pentru datele de azi și planurile AI; topurile și verificarea label-ului sunt gratuite.

## Rezervă
- Videoclipul demo: `video/trend-radar-demo.mp4` (și pe un stick).
- Prezentarea în PDF: `prezentare/Trend_Radar.pdf`.
- Planurile pentru cele 4 alerte sunt salvate în `data/cache/plans/`: pagina piesei și raportul merg și fără internet.
