# Întrebări deschise

Când o întrebare se rezolvă, o mutăm în `decizii.md` și o ștergem de aici.

## De întrebat organizatorul
- [ ] Avem voie să aducem **date colectate înainte** de eveniment (rulări Apify făcute din interfață, fără cod)? Dacă nu, colectăm în prima oră a hackathonului.
- [ ] Oferă organizatorul date sau acces: catalogul Global Records, lista de artiști și piese, statistici de pe canalele lor?
- [ ] Putem folosi numele și piesele artiștilor Global Records în demo și în brief-uri?

## De decis în echipă
- [ ] **Prezentarea draft-ului (20:00–22:00):** slotul nu e încă anunțat pentru nicio echipă (12 dec, ~12:15). De aflat când apare: ora slotului nostru, durata, cui prezentăm (mentori sau juriu), formatul (demo live, slide-uri). Cine prezintă? **Până atunci considerăm că putem fi chemați chiar la 20:00.**
- [ ] **`shared/catalog.json`**: înlocuim placeholder-ul `[MOCK]` cu 5–10 piese reale Global Records (titlu, artist, gen, stare, BPM, link YouTube).
- [ ] **Backtest pe Hugging Face sau pe Apify?** Probabil Apify: dataset-ul de pe Hugging Face nu are followerii autorilor și pare să acopere doar până în ian 2025 (vezi `stack-tehnic.md`).
- [ ] **Ce actor Apify** folosim exact, după testul gratuit. Funcționează la fel de bine și pentru Instagram Reels?
- [ ] **Ce trenduri intră în backtest:** cele ~5 care au explodat și cele ~15 de control. Ce perioadă și ce țară (RO sau global)?
- [ ] **Cine prezintă demo-ul**.
- [ ] **Numele produsului.** „Trend Radar” e provizoriu.
- [ ] Cum arătăm „formatele” (nu doar sunetele)? Analizăm cadre din video cu un LLM multimodal sau doar descrierea și hashtag-urile?
- [ ] Ce răspundem la întrebarea despre ToS în Q&A? Varianta de lucru: „în producție am folosi API-uri oficiale sau parteneriate”.
