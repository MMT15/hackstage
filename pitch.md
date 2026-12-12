# Pitch și demo (max 4 min + 3 min Q&A)

> **Scriptul la zi e în `pitch/script-demo.md`; cifrele verificate în `pitch/cifre-slide.md`.** Ce e mai jos e planul inițial: unde diferă, au prioritate cele două fișiere.

**Abordarea (D10):** prezentare de impact, cu date reale. Fiecare cifră spusă pe scenă e calculată din datele noastre sau vine dintr-o sursă citabilă.

## Trendul-poveste: datele reale pe care le avem (vezi `surse-date.md`)
- 22 apr 2025: un creator cu 3.582 de followeri → 8,9 mil. views pe un sunet vechi din 2022.
- 14 mai: apare sunetul oficial. 17 mai: apare articolul Wikipedia al piesei.
- Atenția publică atinge vârful în săptămâna 18–19 mai (confirmat de Wikipedia **și** de Google Trends): **26 de zile după primul semnal** (calculat de pipeline: alertă 22 apr → vârf în săptămâna din 18 mai).
- **Fraza-cheie:** *„În săptămâna în care radarul ar fi dat alerta, interesul de căutare pe Google era 1 din 100. Patru săptămâni mai târziu era 100.”*

## Structura
| Timp | Ce spunem sau arătăm | Criteriu vizat |
|---|---|---|
| 0:00–0:40 | **Povestea (hook):** un sunet real din datele noastre. „Pe [data], X clipuri de la creatori mici. O săptămână mai târziu, Y.” Se vede curba care explodează. | Impact |
| 0:40–1:10 | **Problema:** când un trend apare în trending, e deja târziu. **„Fereastra de aur”** de câteva zile se pierde. Plus 1–2 cifre verificate din piață. | Impact |
| 1:10–1:30 | **Soluția (o propoziție):** „[Nume] vede trendul înainte să-l vadă algoritmul și îi spune artistului ce să facă.” | Originalitate |
| 1:30–2:30 | **Demo-ul radarului:** dashboard → trendul din poveste → „l-am fi semnalat cu N zile înainte” (calculat real). | Funcționalitate |
| 2:30–3:20 | **Momentul wow:** cineva din juriu alege o piesă Global Records și brief-ul e generat **live**: idee, hook, script, momentul potrivit. | Impact, Aplicabilitate |
| 3:20–4:00 | **Viziunea:** „Azi detectăm. Mâine generăm automat clipul” (legătura cu Jackpot). Mai mulți artiști, alerte în timp real. **Fraza de final:** „Global Records poate fi primul pe fiecare trend, nu al zecelea.” | Aplicabilitate, Prezentare |

## Limbaj: ce spunem vs. ce evităm
| Spunem | Evităm |
|---|---|
| „Fereastra de aur” | „Scor de accelerație” |
| „Vedem trendul înainte să-l vadă algoritmul” | „Clustering HDBSCAN pe embeddings” |
| „Cu N zile înainte” (cifră reală) | Cifre rotunjite sau umflate |
| „Prototip; în producție am folosi…” | „E gata de lansare” |

## Elemente vizuale
- Temă întunecată de „radar”, cu o animație de scanare pe dashboard.
- Carduri de trend cu sparkline și o etichetă „🔥 în fereastra de aur”.
- Graficul-cheie: `pitch/grafice/pretty_little_baby_curba.svg` (TikTok vs. Google vs. Wikipedia, cu alerta și cele 26 de zile).
- Brief-ul arată ca un document de lucru gata de trimis artistului.

## De pregătit înainte de eveniment (fără cod)
- [x] Cifrele din piață sunt găsite, în `resurse.md`. Verificate pe 12 dec (vezi `pitch/cifre-slide.md`): 94%, „de 4 ori mai mult în top”, 9,1 mil. de români pe TikTok, 40 mld. de streamuri Global Records. „8 din 10” și „8 vs. 2 săptămâni” NU sunt verificate: nu le folosim.
- [ ] Trendul-poveste: alegem din Creative Center sunetul cu cea mai spectaculoasă curbă.
- [ ] 2–3 piese Global Records pregătite, ca rezervă dacă juriul nu alege una.
- [ ] Numele produsului și fraza de final.

## Rezervă
- Un video înregistrat cu demo-ul complet, la 06:00 (vezi `program.md`), în caz că pică wifi-ul sau API-ul.
- Brief-uri pregătite în cache pentru piesele de rezervă.

## Întrebări probabile în Q&A
- **„Datele sunt reale?”** Da: N postări publice de pe TikTok, colectate pe [perioadă]. Username-urile sunt anonimizate.
- **„Ce e simulat?”** Spunem deschis: de exemplu, că rulăm pe un set istoric, nu live, și că scorul e o versiune simplă.
- **„Ce faceți cu ToS-ul?”** În producție am folosi API-uri oficiale sau parteneriate.
- **„Prin ce e diferit de TikTok Creative Center?”** Creative Center arată ce e deja în trend. Noi semnalăm mai devreme și generăm direct acțiunea.
- **„Merge și live?”** Arhitectura e aceeași, doar colectarea rulează periodic.
