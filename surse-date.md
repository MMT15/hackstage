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

**Următorul test:** mai multe clipuri pe sunet (sute) și/sau un actor mai ieftin, să vedem dacă putem obține clipurile timpurii.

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
