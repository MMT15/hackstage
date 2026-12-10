---
name: start-bloc
description: Pornește un bloc de lucru din programul hackathonului. Folosește-l când cineva începe să lucreze sau trece la blocul următor ("ce fac acum?", "/start-bloc A"). Argument opțional: pista (A sau B).
---

# Start bloc

1. Rulează `git pull --rebase` și spune pe scurt ce s-a schimbat de la ultimul pull (`git log --oneline` pe commit-urile noi).
2. Citește `program.md` și află blocul curent după ora locală (`date +%H:%M`). Ziua de 12 dec înseamnă ore între 10:00 și 23:59, ziua de 13 dec ore între 00:00 și 10:00.
3. Pentru pista cerută (A = date, B = produs; dacă nu e dată, întreabă), afișează:
   - **Blocul curent** și cât timp a rămas din el;
   - **Ce trebuie livrat** la finalul blocului (coloana „Livrabil”);
   - **Următorul sync** și ce trebuie să fie gata până atunci;
   - **Agentul specialist recomandat** din `.claude/agents/` (Pista A: data-engineer, trend-scientist; Pista B: frontend-designer, llm-engineer; comun: api-architect);
   - **Întrebările deschise** din `intrebari-deschise.md` relevante pentru bloc.
4. Dacă ora e după 03:00 pe 13 dec, amintește: **FEATURE FREEZE**, doar bug-uri și finisare.
5. Propune primii 2–3 pași concreți.

Răspunsul e scurt și în română.
