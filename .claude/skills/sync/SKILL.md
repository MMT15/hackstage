---
name: sync
description: Procedura de sincronizare între cele două piste. Folosește-l la sync-urile din program (13:00, 16:00, 20:00, 00:00) sau când cineva vrea să integreze munca ("hai să facem sync", "/sync").
---

# Sync

1. Rulează `git status`. Dacă există modificări necomise, propune un commit cu un mesaj clar (fără să-l faci fără confirmare).
2. Rulează `git pull --rebase`. La conflicte, explică-le și propune rezolvarea. Nu forța nimic.
3. Verifică dacă `shared/api.md` sau `shared/mock_trends.json` s-au schimbat de la ultimul sync (`git log -p --since="3 hours ago" -- shared/`). Dacă da, rezumă clar schimbările: ambele piste trebuie să știe.
4. Fă un **status** scurt pe două coloane (Pista A / Pista B): ce e gata, ce e în lucru, ce blochează.
5. Compară cu livrabilele din `program.md` pentru ora curentă. Dacă suntem în urmă, citește secțiunea „Ce tăiem dacă rămânem în urmă” și **propune** ce tăiem.
6. Dacă s-a luat o decizie în timpul sync-ului, propune folosirea skill-ului `/decizie`.
7. La final propune `git push`. Execută-l doar după confirmare.
