# Cifrele pentru slide-uri (draft 20:00)

Toate cifrele de mai jos vin din `data/processed/trends.json` (pipeline-ul nostru) sau din `resurse.md` (surse externe).
**Pe slide punem doar cifre din acest fișier, cu sursa scrisă mic dedesubt.**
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
| **28,4 mil.** | Piesa anului 2025 pe TikTok, 28,4 mil. de utilizări | TikTok Newsroom / uDiscover (`resurse.md` A2) |

## 2. Problema (de ce contează)
| Cifră | Text pentru slide | Sursa |
|---|---|---|
| **94%** | „94% din piesele intrate în Billboard Global 200 în 2025 au devenit virale întâi pe TikTok.” | TikTok × Luminate, Music Impact Report 2026 (via MBW). ⚠️ Raport comandat de TikTok: scriem „conform TikTok × Luminate”. |
| **8 vs. 2 săptămâni** | Piesele cu moment viral pe TikTok au stat 8 săptămâni în top, celelalte 2. | idem |
| **~9 mil.** | „9 milioane de români pe TikTok.” | DataReportal / Business Forum (`resurse.md` A.6) |
| **60 mil.+** | Clipuri create pe TikTok și Reels pe muzica Global Records | Music Business Worldwide (`resurse.md`) |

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
