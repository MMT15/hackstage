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
