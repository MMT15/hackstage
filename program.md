# Programul pe ore (12 dec 10:00 → 13 dec 10:00)

Munca e împărțită în **două piste paralele**: **Pista A (date)** și **Pista B (produs)**.
Cine ia fiecare pistă decidem pe moment. Fiecare pistă are folderul ei, ca să nu apară conflicte în git:
- Pista A lucrează în `backend/`.
- Pista B lucrează în `frontend/`.
- Fișierele comune (`shared/`, API-ul) se schimbă doar la sync.

Decizii: fără somn, amândoi lucrăm cu Claude Code, abordare **demo-first** (D10: ~70% prezentare și UI, ~30% nucleu real; vezi `decizii.md` și `pitch.md`).

## Pregătirea (11 dec, seara)
- [ ] Laptopurile încărcate, încărcătoare, prelungitor, căști.
- [ ] API key-urile pentru LLM sunt active la amândoi. Claude Code e instalat și logat.
- [ ] Contul Apify are creditul gratuit. Dacă organizatorul permite, dataset-ul e deja exportat (JSON).
- [ ] Am făcut `git pull` pe repo și am recitit `CLAUDE.md`, `plan-tehnic.md` și acest fișier.

## Programul
> **Termen intermediar (anunțat de organizatori):** primul draft trebuie gata până la **20:00**; între **20:00 și 22:00** îl prezentăm. Draft = demo care merge cap-coadă pe date reale + slide-uri v1. Nu trebuie să fie frumos, trebuie să fie complet și adevărat.

| Ora | Pista A: date, scor, backtest | Pista B: UI, AI, pitch | Livrabil la final de bloc |
|---|---|---|---|
| **10:00–11:00** | **ÎMPREUNĂ:** structura repo-ului, schema datelor, contractul API (`GET /trends`, `GET /trends/{id}`, `GET /backtest/{id}`, `POST /brief`), `shared/mock_trends.json` | ← | Contractul scris în `shared/api.md` + mock |
| 11:00–13:00 | Colectare/încărcare Apify (TikTok + Reels), normalizare, hash pe username-uri, SQLite | Scheletul aplicației, layout, dashboard pe mock | Datele în DB; dashboard-ul afișează mock-ul |
| 13:00–13:30 | **Pauză de masă + sync scurt** | ← | Fiecare spune ce merge și ce îl blochează |
| 13:30–16:00 | Curbele de adopție zi cu zi (postări și creatori distincți), scorul early v1 | Pagina trendului (grafic, exemple de postări, semnale), pe mock | Scor v1 calculat; pagina trendului pe mock |
| **16:00–16:30** | **SYNC 1:** UI-ul conectat la API-ul real. Verificăm că suntem pe drum pentru draft-ul de la 20:00 | ← | Date reale pe dashboard |
| 16:30–19:00 | Datele pentru pagina de backtest (3 trenduri), cifrele finale pentru draft (`/verifica-cifre`), conținutul slide-urilor cu date: curba „Pretty Little Baby”, tabelul cu lead time | Generatorul de brief (prompt + UI). **Slide-urile v1** (problemă → soluție → demo → backtest → viziune) | Brief funcțional; slide-urile v1 |
| 19:00–19:45 | **ÎMPREUNĂ: DRAFT-UL.** Demo cap-coadă pe `main` (merge PR-uri + `verifica.sh`), o repetiție cronometrată, alegem cine prezintă draft-ul | ← | **Primul draft gata la 20:00** |
| **20:00–22:00** | **PREZENTAREA DRAFT-ULUI** (ora exactă a slotului nostru: de aflat). Notăm tot feedback-ul primit. În afara slotului: reparăm ce a ieșit prost la repetiție | ← | Lista de feedback în `intrebari-deschise.md` |
| 22:00–00:00 | **Aplicăm feedback-ul.** Decidem ce tăiem (`/taie`). Pagina de backtest finisată | Design „radar” (temă, animație, carduri), slide-urile v2 după feedback | Feedback-ul aplicat; slide-urile v2 |
| **00:00–00:30** | **Pauză + sync** | ← | Status |
| 00:30–03:00 | Stabilizare: bug-uri, cache pentru răspunsurile LLM, date de demo curate | Finisarea UI (design, stări de loading, etichetă „generat cu AI”) | **Feature freeze la 03:00** |
| 03:00–06:00 | Rularea finală a backtest-ului, cifrele pentru pitch (lead time, alarme false) | Slide-urile pitch-ului, povestea, screenshot-uri | Cifrele + slide-urile |
| 06:00–07:00 | **ÎMPREUNĂ:** înregistrăm **un video de rezervă** cu demo-ul, în caz că pică wifi-ul sau API-ul | ← | Video-ul de rezervă |
| 07:00–08:30 | Declarația de tool-uri și AI (`todo.md`), README | Repetiții de pitch, cu cronometru de 4 min | Declarația + pitch-ul cronometrat |
| 08:30–09:30 | **ÎMPREUNĂ:** ultima repetiție, alegem cine prezintă, pregătim răspunsurile pentru Q&A (`pitch.md`) | ← | — |
| **09:30** | **PREDAREA** (deadline-ul real e 10:00; păstrăm 30 min rezervă) | ← | ✅ |

## Reguli ca să mergem repede
- **Branch-uri:** Pista A pe `pista-a`, Pista B pe `pista-b`. Push pe branch-ul tău oricând (după verificare). **La fiecare sync:** Pull Request → `main`, rulăm `scripts/verifica.sh` pe rezultat, apoi merge.
- **Nimeni nu așteaptă.** Dacă API-ul nu e gata, Pista B lucrează pe mock. Dacă UI-ul nu e gata, Pista A testează din terminal sau cu `curl`.
- **Commit și push cam la fiecare oră**, cu mesaje clare. Facem `git pull --rebase` înainte de push.
- **Regula celor 30 de minute:** dacă cineva e blocat mai mult de 30 de minute, cere ajutor sau tăiem funcționalitatea.
- **După 03:00 nu mai adăugăm funcționalități noi**, doar reparăm bug-uri și finisăm.
- **Fără somn:** pauze scurte de 10 minute la fiecare ~2h, apă și mâncare. Între 03:00 și 06:00 ne verificăm reciproc munca, pentru că oboseala aduce bug-uri.

## Cum lucrăm cu Claude Code
- Fiecare are sesiunea lui, pe folderul pistei sale. `CLAUDE.md` comun îi dă amândurora același context.
- La începutul sesiunii îi spui: „lucrez pe Pista A/B din `program.md`, blocul X”.
- Când Claude schimbă contractul API sau schema, anunți imediat colegul și actualizezi `shared/api.md`.
- Deciziile noi luate pe parcurs le adăugăm în `decizii.md`, ca sesiunea colegului să le vadă după `git pull`.

## Ce tăiem dacă rămânem în urmă (în ordine)
1. Gruparea pe formate cu LLM. Rămânem doar la sunete, grupate după `sound_id`.
2. Instagram. Rămânem doar la TikTok.
3. Semnalul cross-platform.
4. Explicația AI a trendului. Păstrăm doar brief-ul.
**Nu tăiem niciodată:** dashboard-ul, backtest-ul cu lead time și brief-ul.
