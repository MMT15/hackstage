# Întrebări deschise

Când o întrebare se rezolvă, o mutăm în `decizii.md` și o ștergem de aici.

## De întrebat organizatorul
- [ ] Avem voie să aducem **date colectate înainte** de eveniment (rulări Apify făcute din interfață, fără cod)? Dacă nu, colectăm în prima oră a hackathonului.
- [ ] Oferă organizatorul date sau acces: catalogul Global Records, lista de artiști și piese, statistici de pe canalele lor?
- [ ] Putem folosi numele și piesele artiștilor Global Records în demo și în brief-uri?

## De decis în echipă
- [ ] **Stack-ul final:** FastAPI + Next.js? Sau ceva mai rapid, gen Streamlit, pentru UI? (Propunerea e în `plan-tehnic.md`.)
- [ ] **Ce LLM folosim** pentru extragere, explicații și brief-uri, și pe ce abonamente sau API key-uri.
- [ ] **Backtest pe dataset-ul de pe Hugging Face (`epiper/TikTok-10M`) sau pe Apify?** Depinde de licență și de câmpuri (vezi `stack-tehnic.md`).
- [ ] **Ce actor Apify** folosim exact, după testul gratuit. Funcționează la fel de bine și pentru Instagram Reels?
- [ ] **Ce trenduri intră în backtest:** cele ~5 care au explodat și cele ~15 de control. Ce perioadă și ce țară (RO sau global)?
- [ ] **Cine ia fiecare pistă** (A sau B din `program.md`) și **cine prezintă demo-ul**.
- [ ] **Numele produsului.** „Trend Radar” e provizoriu.
- [ ] Cum arătăm „formatele” (nu doar sunetele)? Analizăm cadre din video cu un LLM multimodal sau doar descrierea și hashtag-urile?
- [ ] Ce răspundem la întrebarea despre ToS în Q&A? Varianta de lucru: „în producție am folosi API-uri oficiale sau parteneriate”.
