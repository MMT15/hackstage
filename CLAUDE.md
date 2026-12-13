# CLAUDE.md — Instrucțiuni pentru Claude

Proiect: **Trend Radar**, un radar de trenduri timpurii pentru artiști și case de discuri.
Îl construim pentru hackathonul **HACKSTAGE** (București, 12–13 decembrie 2026).
Echipa: 2 oameni, ambii full-stack. Comunicăm în **română**.

## Citește întâi
- **`plan-radar.md`: planul activ (D19, Radarul catalogului) de după feedback-ul juriului. Începe cu el.**
- `context.md`: hackathonul, regulamentul, jurizarea și constrângerile.
- `decizii.md`: ce am decis deja. **Nu redeschide aceste decizii** decât dacă utilizatorul cere.
- `intrebari-deschise.md`: ce nu s-a decis încă.
- `plan-tehnic.md`: arhitectura, pipeline-ul și scorul.
- `program.md`: programul pe ore, cu Pista A (date) și Pista B (produs), regulile de lucru în echipă și ce tăiem dacă rămânem în urmă.
- `stack-tehnic.md`: biblioteci, servicii și tool-uri, cu linkuri la documentație; ce instalăm înainte.
- `surse-date.md`: de unde luăm datele, cât costă și ce riscuri au.
- `todo.md`: ce trebuie făcut înainte și în timpul evenimentului.
- `pitch.md`: structura demo-ului de 4 minute.
- `resurse.md`: cifre din piață cu surse, competiția și resurse tehnice. **Pe slide-uri folosim doar cifre de aici, cu sursa scrisă.**

- `agenti-si-skilluri.md`: agenții specialiști (`.claude/agents/`) și skill-urile (`.claude/skills/`). Folosește agentul potrivit pentru fiecare sarcină.

## Reguli importante
0. **Tema înscrisă nu se schimbă (D18):** „Un algoritm inteligent care procesează Big Data în cloud și folosește Machine Learning pentru a anticipa ce va deveni viral, înainte ca trendul să ajungă în feedul tău.” Orice idee nouă trebuie să încapă în ea.
1. **Nu scrie cod de proiect înainte de 12 dec 2026, ora 10:00.** Regulamentul (Art. 5.2) cere ca tot codul să fie scris în timpul evenimentului. Până atunci facem doar idei, cercetare, plan și documente.
2. Folosirea AI este **obligatorie**. Ținem evidența bibliotecilor, a dataset-urilor și a tool-urilor AI folosite, pentru declarația cerută de regulament (vezi `todo.md`).
3. **GDPR:** nu trimitem username-uri sau date personale reale la LLM. Le hash-uim sau le anonimizăm.
4. Nu facem deepfake-uri și nu generăm vocea sau chipul unor persoane reale. Excepție: artiștii Global Records, în limitele stabilite de organizator. Conținutul generat cu AI se etichetează.
5. **Nimic nu se urcă pe GitHub fără verificare.** Înainte de orice `git push` rulezi `bash scripts/verifica.sh` și urci doar dacă afișează „TOTUL OK”. Hook-ul `.githooks/pre-push` face asta automat; după clonare activează-l o dată cu `git config core.hooksPath .githooks`. Nu ocoli verificarea (`--no-verify` e interzis). Dacă adaugi ceva nou (de ex. frontend, `/brief`), adaugă și verificarea lui în script.
6. **Branch-uri:** Pista A lucrează pe `pista-a`, Pista B pe `pista-b`. Nu face commit direct în `main`. În `main` se intră doar prin merge (Pull Request) la sync-uri, după ce `scripts/verifica.sh` trece pe rezultatul merge-ului.
7. Prioritatea în 24h este **demo-ul care funcționează**, nu perfecțiunea. Jurizarea: Impact 30%, Funcționalitate 25%, Originalitate 20%, Aplicabilitate 15%, Prezentare 10%.

## Cum lucrezi cu aceste fișiere
- Când se ia o decizie nouă, o adaugi în `decizii.md` (dată, decizie, motiv). Dacă decizia rezolvă o întrebare din `intrebari-deschise.md`, o scoți de acolo.
- Când apare o întrebare nouă, o treci în `intrebari-deschise.md`.
- Bifezi task-urile din `todo.md` pe măsură ce se fac.
- Păstrezi fișierele scurte, ușor de parcurs și în română.
