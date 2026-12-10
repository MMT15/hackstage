# Agenți specialiști și skill-uri (Claude Code)

Fișierele sunt în `.claude/agents/` și `.claude/skills/`. Claude Code le încarcă automat când deschideți proiectul. Sunt instrucțiuni pentru AI, nu cod de proiect.

## Agenți specialiști (subagenți)
Un agent e un „coleg” cu o singură specialitate, cu contextul și regulile lui.
**Cum îl folosești:** îi ceri lui Claude, de exemplu: „folosește agentul trend-scientist ca să calculezi lead time-ul”. Claude poate alege și singur agentul potrivit, după descriere.

| Agent | Pista | Specialitate | Când îl folosim |
|---|---|---|---|
| `api-architect` | comun | Contractul API (`shared/api.md`), mock-ul, endpoint-urile FastAPI | 10:00–11:00 și la orice schimbare de API |
| `data-engineer` | A | Încărcarea datelor (Apify, Hugging Face), schema, anonimizarea, SQLite/DuckDB | 11:00–13:00 |
| `trend-scientist` | A | Curbe de adopție, scorul early, backtest, lead time, cifre reale | 13:30–20:00, 03:00–06:00 |
| `llm-engineer` | B | Brief-ul AI, explicațiile, structured outputs, streaming, cache | 16:30–20:00 |
| `frontend-designer` | B | Dashboard, pagina trendului, backtest și brief; tema „radar” | 11:00–16:00, 21:00–03:00 |
| `pitch-coach` | B / ambii | Scriptul de 4 minute, slide-urile, simularea Q&A, verificarea cifrelor | 21:00–00:00, 03:00–09:30 |
| `demo-qa` | ambii | Testare cap-coadă + regulament (GDPR, etichetare AI, declarație, secrete). Nu modifică cod. | La sync-uri, la 03:00, înainte de predare |

**Reguli comune tuturor agenților:**
- fără cifre inventate;
- fără username-uri trimise la LLM;
- conținutul AI se etichetează;
- fiecare lucrează doar în folderul pistei lui.

## Skill-uri (proceduri, apelate cu `/nume`)
Un skill e o rețetă pentru o sarcină care se repetă.

| Skill | Ce face | Când |
|---|---|---|
| `/start-bloc [A\|B]` | `git pull`, blocul curent, livrabilul, agentul recomandat, primii pași | La începutul fiecărui bloc |
| `/sync` | Commit + pull, schimbări în contract, status pe piste, ce tăiem | 13:00, 16:00, 20:00, 00:00 |
| `/decizie` | Înregistrează o decizie în `decizii.md` și închide întrebarea | Ori de câte ori decidem ceva |
| `/taie` | Ajută la decizia ce tăiem când suntem în urmă | Când nu mai avem timp |
| `/verifica-cifre` | Fiecare cifră are sursă sau vine din backtest? | Înainte de repetiții și de predare |
| `/declaratie` | Actualizează lista de biblioteci, dataset-uri și AI (Art. 5.2) | Periodic + obligatoriu înainte de predare |
| `/demo-check` | Verificare rapidă de 5 minute: merge demo-ul? (semafor) | 20:00, după 03:00, cu 1h înainte de demo |
| `/predare` | Checklist-ul final de predare | După 08:00 pe 13 dec |

## Skill-uri deja disponibile în Claude Code, utile pentru noi
- `claude-api`: documentația pentru API-ul Claude (folosit de `llm-engineer`).
- `dataviz`: reguli pentru grafice clare și culori bune (util pentru `frontend-designer`).
- `code-review`: review pe modificări, înainte de feature freeze.
- `run`: pornește aplicația și verifică vizual că o schimbare merge.
