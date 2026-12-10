---
name: declaratie
description: Actualizează declarația cerută de regulament (Art. 5.2): lista de biblioteci, componente open-source, dataset-uri și tool-uri AI folosite, plus ce părți au fost generate sau asistate de AI. Folosește-l periodic și obligatoriu înainte de predare ("/declaratie").
---

# Actualizează declarația de tool-uri

1. Adună dependențele din:
   - `backend/requirements.txt` sau `pyproject.toml`;
   - `frontend/package.json` (doar `dependencies`, plus `devDependencies` relevante);
   - template-urile sau componentele copiate (shadcn/ui, template-uri de dashboard);
   - dataset-urile (Hugging Face, exporturi Apify, TikTok Creative Center);
   - serviciile și tool-urile AI (Claude API, Claude Code, Apify).
2. Pentru fiecare, completează licența (din metadatele pachetului sau din README; dacă nu e sigură, scrie „de verificat”, nu ghici) și sursa.
3. Actualizează tabelul din `todo.md`, secțiunea „Declarația cerută de regulament”:
   | Componentă | Tip | Licență / sursă | Generat sau asistat de AI? |
4. Adaugă o secțiune scurtă și onestă, „Utilizarea AI în proiect”: codul a fost scris cu asistența Claude Code; brief-urile și explicațiile sunt generate de Claude la rulare; ce părți au fost scrise sau ajustate manual.
5. Arată diff-ul și propune commit-ul.
