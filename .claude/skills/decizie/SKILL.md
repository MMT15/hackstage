---
name: decizie
description: Înregistrează o decizie nouă a echipei în decizii.md și o scoate din intrebari-deschise.md. Folosește-l când echipa spune "am decis", "mergem pe", "/decizie ...".
---

# Înregistrează o decizie

1. Citește `decizii.md` și află ultimul număr (Dn).
2. Formulează decizia în formatul existent:
   ```
   ### D<n+1>. <Titlu scurt>
   <Ce s-a decis, concret.>
   **Motiv:** <de ce>
   ```
   Dacă motivul nu e clar din conversație, **întreabă** în loc să-l inventezi.
3. Adaug-o sub secțiunea cu data de azi (`## AAAA-LL-ZZ`), cea mai nouă sus. Creează secțiunea dacă nu există.
4. Caută în `intrebari-deschise.md` întrebarea rezolvată și șterge-o.
5. Dacă decizia schimbă altceva (de exemplu stack-ul în `stack-tehnic.md`, programul în `program.md` sau contractul în `shared/api.md`), propune și acele modificări.
6. Arată diff-ul și propune commit-ul.
