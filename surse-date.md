# Surse de date

Prețurile au fost verificate pe 10 dec 2026. Se schimbă des, așa că le reverificăm pe pagina actorului înainte de folosire.

## Alese (vezi D6 în `decizii.md`)
### Apify: postările de pe TikTok și Instagram
- Planul Free dă **$5 credit gratuit pe lună**, pe fiecare cont, fără card. Cu 2 conturi avem $10.
- **Actori ieftini:** ~$0.20–0.25 la 1000 de postări. Exemple: https://apify.com/xmolodtsov/tiktok-search-scraper, https://apify.com/magnova/tiktok-scraper. Sunt publicați de dezvoltatori terți, deci le testăm fiabilitatea.
- **Actorul principal** (https://apify.com/scrape_api/tiktok-scraper): ~$3–3.7 la 1000. L-am respins ca prea scump.
- **Volum estimat:** 20 de trenduri × 500–1000 de postări = 10–20k postări, adică ~$2.5–5 cu un actor ieftin.
- **De verificat:** câmpurile `createTime`, sound/music id, followerii autorului, views și căutarea după sunet sau hashtag. Mai trebuie găsit un actor echivalent pentru Instagram Reels.

### TikTok Creative Center: ground truth
- https://ads.tiktok.com/business/creativecenter/ (Trends → Songs / Hashtags)
- Gratuit și public. Arată topul sunetelor și hashtag-urilor pe țară, cu curbe pe 7/30/120 zile și eticheta „breakout”.
- **Cum îl folosim:** alegem sunetele care au explodat și luăm din curbă data vârfului, pentru a calcula lead time-ul.

## Rezultatele testului Apify (10 dec 2026)
Actori folosiți: `clockworks/tiktok-scraper` (căutare, 30 de clipuri) și `clockworks/tiktok-sound-scraper` (5 sunete × 40 de clipuri). Cost raportat: ~$0.11 din $5 (raportarea poate avea întârziere). Datele brute sunt în `data/raw/`, doar local.

**Ce merge:**
- `createTimeISO`, `playCount`, `musicMeta.musicId` și `authorMeta.fans` (followerii) sunt prezente la **100%** dintre clipuri.
- Căutarea după numele piesei găsește ID-ul sunetului oficial.

**Problema principală:** scraper-ul returnează clipurile **cele mai populare**, nu în ordine cronologică. 40 de clipuri dintr-un total de 1–4 milioane, aproape toate din luna de vârf.
- Așa nu putem reface curba de adopție zi cu zi. Clipurile timpurii ale creatorilor mici lipsesc.

**Descoperire importantă pentru produs: semnalul timpuriu stă pe alte sunete decât cel oficial.** ID-ul unui sunet TikTok conține data creării (`id >> 32` = secunde Unix).
| Trend | Sunetul timpuriu | Sunetul oficial „mare” |
|---|---|---|
| Pretty Little Baby | sunet din 2022 (`7146370280443627521`), clipuri virale din 20 apr 2025 | creat pe 14 mai 2025 (`7504108759648995345`) |
| Dame Un Grrr | „sunet original” Fantomel, 21 mai 2025 (`7506848319139678998`), 3 mil. de clipuri | creat pe 10 iun 2025 (`7514238209585448977`) |
| Anxiety | sunet creat pe 22 feb 2025 (`7474209817062574850`), înainte de lansarea pe streaming din 4 mar | — |

→ **Radarul trebuie să grupeze sunetele după titlu sau artist** (inclusiv „original sound”), nu doar după ID. E un argument puternic în pitch: *„când apare sunetul oficial, trendul e deja la jumătatea drumului”*.

### Sunetele populare ale fiecărei piese (căutare cu `coregent/tiktok-sound-music-scraper`, ~$0.20)
Data creării sunetului e decodată din ID. „Clipuri” = numărul de clipuri care folosesc sunetul, după TikTok, la 10 dec 2026.

**Pretty Little Baby**
| Clipuri | Sunet creat | Sunet | ID |
|---|---|---|---|
| 2.542.428 | 2025-05-14 | Pretty Little Baby — Connie Francis (oficial nou) | 7504108759648995345 |
| 1.151.394 | **2022-09-23** | Pretty Little Baby — Connie Francis (**sunetul vechi, pe care a pornit trendul în aprilie**) | 7146370280443627521 |
| 27.122 | 2025-05-30 | Pretty Little Baby — Connie Francis & LIZOT (remix) | 7510023153583654913 |
| 1.231 | 2021-10-29 | Versiunea japoneză | 7024293431699343362 |
| 889 / 738 | 2025-05-14/15 | Versiunile germană și spaniolă (reeditate de label după viral) | 7504712546567555088 / 7504441073801283585 |

**Anxiety (Doechii)**
| Clipuri | Sunet creat | Sunet | ID |
|---|---|---|---|
| 4.206.462 | 2025-02-22 | Anxiety — Doechii (principal) | 7474209817062574850 |
| 482.703 | **2025-02-14** | Anxiety — Doechii (**cel mai timpuriu sunet oficial**) | 7471355364306668310 |
| 211.586 | 2025-03-04 | Anxiety — Doechii (de la lansarea pe streaming) | 7478072813246990353 |
| 33.540 | 2023-04-27 | „original sound” (alt creator) | 7226681922709768965 |

**Dame Un Grrr**
| Clipuri | Sunet creat | Sunet | ID |
|---|---|---|---|
| ~3.000.000 | **2025-05-21** | „sunet original” — Fantomel (**sunetul timpuriu, găsit în testul anterior; căutarea nu l-a returnat**) | 7506848319139678998 |
| 1.154.099 | 2025-06-10 | Dame Un Grrr — Fantomel & Kate Linn (oficial) | 7514238209585448977 |
| 57.324 / 40.597 / 35.367 | 2025-06-01 … 06-26 | trei „original sound” de la creatori diferiți | — |

**Concluzii:**
- Fiecare trend e **fragmentat pe 3–10+ sunete** (oficiale, „original sound”, remixuri, versiuni în alte limbi). Un radar care urmărește doar sunetul oficial ratează începutul.
- **Căutarea TikTok nu găsește tot.** „Sunetul original” al lui Fantomel, cu 3 mil. de clipuri, nu a apărut la căutarea „dame un grrr”. Radarul trebuie să combine căutarea cu sunetele găsite în clipuri.
- Label-ul lui Connie Francis a reeditat versiunile în alte limbi abia după viral (mai 2025). E exemplul perfect de „reacție, nu anticipare”.

### Testul mare: „Pretty Little Baby”, sunetul din 2022 (`xmolodtsov/tiktok-sound-scraper`)
- **Limite reale:**
  - Prețul e $0.003 per clip pe planul Free (nu $0.00025, cum indica cercetarea inițială).
  - **Pe Free, dezvoltatorul limitează la 100 de rezultate per run și 20 de rulări pe lună.** Am cerut 500 și am primit 100.
  - Cost: ~$0.30. Total consumat: $1.41 din $5.
- TikTok servește în total maximum ~2.600–3.550 de clipuri pe sunet, ordonate după popularitate. Istoria completă nu se poate descărca.
- **Ce am obținut (100 de clipuri, toate cu data și followerii autorului):**
  - interval 23 mar → 21 aug 2025;
  - 19 clipuri în aprilie, 77 în mai.
  - Primul clip viral: **23 mar 2025** (5,3 mil. views), apoi alt clip al aceluiași creator pe 15 apr (~210k followeri). Pare „pacientul zero”.
  - **22 apr 2025: un creator cu 3.582 de followeri face 8,9 mil. de views.** Pe 26 apr, unul cu 2.076 de followeri face 5,6 mil. Creatori foarte mici cu milioane de views sunt exact semnalul timpuriu pe care îl căutăm.
  - Între 1 și 15 mai, 27 din 64 de clipuri virale sunt de la creatori cu <50k followeri (până la 30 apr: 4 din 20). Trendul se răspândește spre creatorii mici.
- **Pentru pitch (cifre reale, din datele noastre):** *„Pe 22 aprilie, un creator cu 3.582 de followeri a făcut 8,9 milioane de views pe un sunet vechi de 3 ani. Sunetul oficial a apărut abia pe 14 mai.”*
- ⚠️ Eșantionul cuprinde cele mai populare ~100 de clipuri, nu toate. Îl prezentăm ca „primele semnale vizibile”, nu ca o curbă completă.

### Curba trendului (forma și vârful)
- **TikTok Creative Center NU merge pentru trenduri din 2025.** Arată doar ultimele 7/30/120 de zile. E bun doar pentru trenduri actuale (de exemplu un slide „ce vede radarul azi”).
- **Wikipedia pageviews: gratuit, oficial, istoric, zilnic.** Sursă: Wikimedia REST API. Curbele sunt salvate în `data/curbe/`.
  - Articolul „Connie Francis”, vizualizări pe săptămână: ~7–8k în martie → 15k (săpt. 14 apr) → 17k (21 apr) → 23k (28 apr) → 36k → 55k → **vârf ~70k în săpt. 19 mai** (~9× față de martie).
  - Articolul piesei „Pretty Little Baby” **a fost creat abia pe 17 mai 2025**, după ce trendul explodase. Încă un detaliu bun pentru pitch.
- **Lead time:** ~4 săptămâni. **Cifra oficială e cea din pipeline: 26 de zile** (22 apr → săptămâna din 18 mai, cu săptămâni duminică–sâmbătă, ca Google Trends). Analiza manuală inițială dădea 27 de zile, pe săptămâni luni–duminică.
- **Google Trends** (căutarea „Pretty Little Baby”, la nivel mondial, pe săptămâni; `data/curbe/google_trends_pretty_little_baby.csv`). Confirmă curba de pe Wikipedia:
  - 0 până în săpt. 13 apr 2025;
  - **1** în săpt. 20 apr (exact săptămâna primului semnal TikTok, 22 apr);
  - 5 (27 apr) → 28 (4 mai) → 72 (11 mai) → **100 = vârful în săpt. 18 mai** → 99 → 90.
  - A doua creștere în săpt. 13 iul (66) e legată de moartea cântăreței.
- **Două surse independente (Wikipedia și Google) dau același vârf: săptămâna 18–19 mai 2025.**

### Corelația: clipurile virale TikTok (Apify) vs. atenția publică (Google, Wikipedia)
Date: 140 de clipuri unice (sunetul din 2022 + sunetul oficial), numărate pe săptămâna publicării.
| Săpt. din | Clipuri virale | din care creatori mici | Views ale acestor clipuri | Google | Wikipedia |
|---|---|---|---|---|---|
| 13 apr | 1 | 0 | 7M | 0 | 14.797 |
| **20 apr** | **12** | 4 | 152M | **1** | 10.309 |
| 27 apr | 22 | 6 | 482M | 5 | 28.676 |
| **4 mai** | **37 (vârf TikTok)** | 16 | **1.289M** | 28 | 31.453 |
| 11 mai | 27 | 8 | 687M | 72 | 53.684 |
| **18 mai** | 12 | 4 | 272M | **100 (vârf Google)** | **68.681 (vârf Wiki)** |
| 25 mai | 8 | 3 | 165M | 99 | 67.629 |

**Corelația Pearson** dintre clipurile din săptămâna *t* și atenția din săptămâna *t+k*:
| Decalaj | Google | Wikipedia |
|---|---|---|
| 0 săpt. | 0,13 | 0,22 |
| 1 săpt. | 0,51 | 0,55 |
| 2 săpt. | 0,80 | 0,79 |
| **3 săpt.** | **0,88** | **0,85** |

**Cifrele oficiale (pipeline, `GET /backtest/pretty-little-baby`):** r = 0,83 (Google) / 0,84 (Wikipedia) la 3 săptămâni; 0,09 / 0,25 în aceeași săptămână. Tabelul de mai sus e analiza manuală inițială (fereastră ușor diferită).

**Concluzie:** activitatea virală de pe TikTok **precede** atenția publică cu ~2–3 săptămâni. În aceeași săptămână corelația e aproape zero; cu 3 săptămâni decalaj devine foarte puternică.
- ⚠️ Limite: un singur trend, 17 săptămâni, eșantion format din cele mai populare clipuri (nu toate). E o **ilustrare**, nu o dovadă statistică.
- În pitch spunem: „pe acest caz”, nu „mereu”.

## Plan B (gratuit)
- **Hugging Face `epiper/TikTok-10M`**: 10 milioane de postări TikTok din primăvara 2025, cu `create_time`, `play_count` și câmpuri despre muzică. **Candidat bun pentru backtest**, fără scraping. Detalii în `stack-tehnic.md`.
- **TikTokApi** (Python, neoficial) și **yt-dlp**: metadate TikTok. Se blochează des.
- **instaloader:** Instagram. Cere un cont logat, deci există risc de ban. Folosim un cont secundar.
- **Dataset-uri Kaggle** cu video-uri TikTok: legale, dar pot fi vechi.
- **YouTube Data API (Shorts):** legal și gratuit, dar mai puțin relevant pentru trendurile muzicale.

## Respinse
- **TikTok Research API:** doar pentru cercetare academică, cu aprobare.
- **Instagram Graph API (hashtag search):** cere cont business și review de aplicație. Nerealist.

## Riscuri și cum le gestionăm
- **ToS:** scraping-ul e o zonă gri, iar regulamentul cere respectarea termenilor (Art. 9.4). Spunem transparent că în producție am folosi API-uri oficiale sau parteneriate.
- **GDPR:** hash-uim username-urile și nu trimitem date personale la LLM.
- **Colectarea înainte de eveniment:** o întrebăm pe organizator (vezi `intrebari-deschise.md`).
- **Metricile sunt de acum, nu istorice:** backtest-ul se bazează pe datele de creare ale postărilor și pe numărul de creatori (vezi `plan-tehnic.md`).

### Toate trei trendurile (pipeline, Google Trends mondial; 12 dec)
| Trend | Clipuri (eșantion) | Alertă | Vârf Google | Lead time | Decalajul cu corelația maximă (r) |
|---|---|---|---|---|---|
| Pretty Little Baby | 140 | 22 apr | săpt. 18 mai | **26 zile** | 3 săpt. (0,83) |
| Dame Un Grrr | 80 | 23 iun | săpt. 29 iun | 6 zile | 2 săpt. (0,76) |
| Anxiety | 137 (+ sunetul oficial din 14 feb) | 25 feb | săpt. 16 mar | **19 zile** | 1 săpt. (0,87) |

- **Tiparul comun, onest:** în toate cele 3 cazuri, clipurile virale de pe TikTok **preced** căutările pe Google cu 1–3 săptămâni.
- **Limitele:**
  - Anxiety: am adăugat 100 de clipuri de pe sunetul oficial din 14 feb (cel mai timpuriu). Am exclus 3 clipuri din 2020–2024 pe care TikTok le-a legat ulterior de sunet (filtrul `clips_since` = 2025-01-01, aplicat la fel pe toate trendurile, nu doar aici).
  - Dame Un Grrr: alerta vine târziu, regula „creator <10k cu >1M views” se declanșează abia pe 23 iun.
  - **Nu reglăm pragul după rezultat.**
- Curbele din România sunt păstrate doar ca referință (`*_RO.csv`), nu sunt folosite.
