# Pitch și demo (max 4 min + 3 min Q&A)

Ciornă. O finalizăm în timpul evenimentului.

## Structura (aliniată la jurizare)
| Timp | Ce spunem sau arătăm | Criteriu vizat |
|---|---|---|
| 0:00–0:30 | **Problema:** când un sunet ajunge în trending, e deja târziu. Artiștii pierd fereastra de 3–7 zile în care un trend poate fi „prins”. | Impact |
| 0:30–1:00 | **Soluția:** un radar care detectează trendurile la început și spune artistului ce să facă. | Originalitate |
| 1:00–2:30 | **Demo:** dashboard → trend → grafic cu alerta noastră vs. curba reală din Creative Center („l-am fi prins cu N zile înainte”) | Funcționalitate |
| 2:30–3:20 | **Brief:** alegem o piesă Global Records și AI-ul generează ideea de video și hook-ul pe trendul detectat. | Impact, Aplicabilitate |
| 3:20–4:00 | **De ce acum, pentru cine:** label-uri, manageri, artiști. Pașii următori: API-uri oficiale, alerte în timp real, legătura cu generarea automată de video (Jackpot). | Aplicabilitate |

## Cifre de pregătit
- Lead time mediu în backtest: N zile.
- Câte trenduri au explodat și câte am prins; câte alarme false am dat pe grupul de control.

## Întrebări probabile în Q&A
- **„Datele sunt obținute prin scraping, ce faceți cu ToS?”** Pentru prototip am folosit date publice. În producție am trece pe API-uri oficiale sau parteneriate. Username-urile sunt anonimizate.
- **„Prin ce e diferit de TikTok Creative Center?”** Creative Center arată ce e deja în trend. Noi detectăm mai devreme și generăm direct acțiunea (brief-ul).
- **„Merge și live?”** Arhitectura e aceeași, doar colectarea rulează periodic.
- **„Cum validați scorul?”** Prin backtest, cu grup de control.
