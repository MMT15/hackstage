# Cifrele pentru slide-uri (draft 20:00)

Toate cifrele de mai jos vin din `data/processed/trends.json` (pipeline-ul nostru) sau din `resurse.md` (surse externe).
**Pe slide punem doar cifre din acest fișier, cu sursa scrisă mic dedesubt.** Cifrele externe marcate ✅ au fost verificate în sursă pe 12 dec, ~13:45.
Graficele se regenerează cu `.venv/bin/python scripts/grafice_slide.py` dacă se schimbă datele.

## Graficele gata de pus pe slide (1600×900, temă întunecată)
| Fișier | Ce arată | Slide |
|---|---|---|
| `pitch/grafice/pretty_little_baby_curba.svg` | TikTok vs. Google vs. Wikipedia, cu alerta (22 apr), sunetul oficial (14 mai) și vârful (săpt. 18 mai); săgeata „26 de zile” | Povestea / Backtest |
| `pitch/grafice/lead_time_trenduri.svg` | Lead time pe 3 trenduri: 26 / 19 / 6 zile | Backtest / „funcționează” |
| `pitch/date/*.csv` | Datele din spatele graficelor (pentru Recharts în aplicație) | — |

SVG-ul se poate pune direct în Google Slides / Keynote / PowerPoint (sau exportat PNG din browser).

## 1. Deschiderea (povestea „Pretty Little Baby”)
| Cifră | Text pentru slide | Sursa |
|---|---|---|
| **3.582 followeri → 8,9 mil. views** | „Pe 22 aprilie 2025, un creator cu 3.582 de followeri a făcut 8,9 milioane de views pe un sunet vechi de 3 ani.” | TikTok, eșantion Apify (calcul Trend Radar) |
| **2022** | Sunetul pe care a pornit trendul a fost creat în septembrie 2022. | ID-ul sunetului TikTok (conține data creării) |
| **14 mai** | „Sunetul oficial a apărut abia pe 14 mai.” | idem |
| **1/100** | „În săptămâna alertei, căutările pe Google erau la 1 din 100.” | Google Trends (mondial) |
| **26 de zile** | „Radarul nostru ar fi dat alerta cu 26 de zile înainte de vârf.” | Backtest Trend Radar (alertă 22 apr → vârf săpt. 18 mai, Google + Wikipedia) |
| **28,4 mil.** | „Track of the Year 2025” pe TikTok: folosită de peste 28,4 mil. de ori, 68,6 mld. de views | ✅ verificat în [TikTok Newsroom](https://newsroom.tiktok.com/tiktok-reveals-the-top-artists-and-songs-of-2025?lang=en) (9 dec 2025). Spunem „utilizări”, nu „clipuri create”. |

## 2. Problema (de ce contează)
| Cifră | Text pentru slide | Sursa |
|---|---|---|
| **94%** | „94% din piesele intrate în Billboard Global 200 în 2025 au devenit virale întâi pe TikTok (84% în 2024).” | ✅ verificat în [Music Week](https://www.musicweek.com/digital/read/almost-all-2025-global-200-entries-went-viral-on-tiktok-first-says-report/095511): TikTok × Luminate, Music Impact Report 2026. ⚠️ Raport comandat de TikTok: scriem „conform TikTok × Luminate”. |
| **de 4 ori** | Piesele virale pe TikTok stau de 4 ori mai mult în top decât celelalte. | ✅ idem (Music Week). ❌ „8 vs. 2 săptămâni” NU apare în sursă: nu o folosim. |
| **9,1 mil.** | „9,1 milioane de români folosesc TikTok în fiecare lună.” | ✅ verificat în [Business Forum](https://www.businessforum.ro/industry/20250905/tiktok-tops-9-million-active-users-in-romania-2279) (5 sep 2025). Articolul nu numește sursa cifrei (probabil date TikTok): scriem „conform Business Forum, sep 2025”. |
| **40 mld.** | „Global Records: peste 40 de miliarde de streamuri, de la 2 mld. în 2021.” | ✅ verificat în MBW (5 feb 2026), interviu cu Ștefan Lucian |
| **~65 mil. €** | Venituri Global Records în 2025 (~75 mil. $), cu creștere de două cifre estimată pentru 2026 | ✅ idem (cifră declarată de companie) |
| ~~60 mil.+ clipuri~~ | ❌ **NU apare în articolul MBW.** Nu o folosim. | — |

## 2b. Ce spune Global Records despre AI și date (bun pentru slide-ul „de ce noi”)
Citate din interviul MBW cu Ștefan Lucian (5 feb 2026), ✅ verificate în text:
- Despre AI: *„Our priority is to integrate AI in ways that support creativity while preserving authenticity.”* → Trend Radar nu înlocuiește artistul, îi spune **când** și **cum** să intre într-un trend.
- Despre strategie: *„early artist development, data-driven planning, and tailored release strategies”* → exact ce face radarul: planificare pe date.
- Artiști Global Records numiți în articol: INNA, Minelli, Carla's Dreams, Antonia, Holy Molly, Alina Eremia, Irina Rimes.

## 3. Descoperirea noastră (originalitate)
| Cifră | Text pentru slide | Sursa |
|---|---|---|
| **4 sunete** | „Același trend era împărțit pe 4 sunete. Cine urmărește doar sunetul oficial pierde începutul.” (PLB: 4; Anxiety: 4; Dame Un Grrr: 2) | Apify, căutare de sunete (calcul Trend Radar) |
| **în toate 3 cazurile** | Semnalul timpuriu a apărut pe un sunet NEoficial sau mai vechi: PLB (sunet din 2022), Anxiety (sunetul din 14 feb, înainte de lansare), Dame Un Grrr („sunet original” al lui Fantomel, 21 mai, cu 3 săpt. înaintea celui oficial) | idem |

## 4. Backtest (funcționează)
| Trend | Alertă | Vârf (Google mondial) | Lead time | Semnalul de alertă |
|---|---|---|---|---|
| Pretty Little Baby | 22 apr 2025 | săpt. 18 mai | **26 de zile** | 3.582 followeri → 8,9 mil. views; Google 1/100 |
| Anxiety (Doechii) | 25 feb 2025 | săpt. 16 mar | **19 zile** | 412 followeri → 2,6 mil. views; Google 8/100 |
| Dame Un Grrr | 23 iun 2025 | săpt. 29 iun | **6 zile** | 6.077 followeri → 5,2 mil. views; Google deja la 74/100 |

**Fraza pentru slide:** „Pe 3 trenduri reale din 2025, radarul ar fi dat alerta cu 6 până la 26 de zile înaintea vârfului.”

Corelația TikTok → Google (cu decalaj), pentru Q&A, nu pentru slide-ul principal:
| Trend | Decalajul cu corelația maximă |
|---|---|
| Pretty Little Baby | 3 săpt. (r = 0,83 Google, 0,84 Wikipedia) |
| Dame Un Grrr | 2 săpt. (r = 0,76) |
| Anxiety | 1 săpt. (r = 0,87) |

## Ce NU spunem (onestitate, pregătit pentru Q&A)
- **Nu** „prezice orice hit”: avem 3 trenduri, toate care au explodat. Nu avem încă grup de control (trenduri care NU au explodat), deci nu putem vorbi de rata de alarme false.
- **Nu** „toate clipurile”: avem eșantioane cu cele mai populare clipuri servite de TikTok (140 / 137 / 80), nu istoria completă.
- „Dame Un Grrr” e cazul slab: alerta a venit când Google era deja la 74/100. Îl arătăm ca atare.
- Pragul de alertă (60/100) e același pentru toate trendurile și **nu a fost reglat după rezultate**.
- Wikipedia măsoară atenția publicului larg, nu clipurile TikTok: spunem „vârful atenției publice”.
- „Dame Un Grrr” nu e Global Records (e Universal / Creator Records).

## Grup de control (12 dec, `backend/pipeline/control.py` → `data/processed/control.json`)
Criteriu fixat înainte de rulare: pentru fiecare piesă, cel mai folosit sunet creat în timpul boom-ului care a rămas sub 5.000 de clipuri. Același scor, același prag (60), aceeași curbă Google.

| Sunet de control | Clipuri pe sunet | Clipuri analizate | Scor maxim | Alertă |
|---|---|---|---|---|
| Dame Un Grrr (cover Sandaru Sathsara), creat 28 iun 2025 | 3.805 | 100 | **30** | nu |
| Anxiety Doechii Full Version, creat 28 feb 2025 | 1.542 | 100 | **44** | nu |

- **Pe slide/Q&A:** „Pe 2 sunete care n-au explodat, radarul n-a dat nicio alertă.” Nu spunem „0% alarme false”: sunt doar 2 cazuri.
- Detaliu util: coverul „Dame Un Grrr” avea un clip cu 32,2 mil. views, dar scorul a rămas 30: un singur clip viral nu ajunge, radarul cere accelerare.
