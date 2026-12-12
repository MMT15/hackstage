# TODO

## Înainte de eveniment (până pe 12 dec, 08:00). FĂRĂ COD.
- [ ] Fiecare își face cont gratuit pe Apify.
- [ ] Testăm 1–2 actori TikTok ieftini din interfața Apify, cu o rulare mică: avem `createTime`, sound id, followeri și views?
- [ ] Căutăm un actor ieftin pentru Instagram Reels.
- [ ] Alegem din TikTok Creative Center ~5 sunete care au explodat și notăm data vârfului.
- [ ] Alegem ~15 sunete de control (au apărut, dar nu au explodat).
- [ ] Îl întrebăm pe organizator despre datele colectate înainte și despre artiștii Global Records (vezi `intrebari-deschise.md`).
- [ ] Alegem 2–3 artiști sau piese Global Records pentru brief-urile din demo.
- [ ] Ne asigurăm că avem abonamentele și API key-urile LLM active.
- [ ] Decidem stack-ul final și numele produsului.
- [ ] Facem schițe pe hârtie sau în Figma pentru dashboard, pagina de trend și brief. Sunt permise, nu sunt cod.

## În timpul evenimentului
- [ ] Urmăm împărțirea pe ore din `plan-tehnic.md`.
- [ ] Ținem lista cu biblioteci, dataset-uri și tool-uri AI (secțiunea de mai jos).
- [ ] Facem repetiția pitch-ului de 4 minute (vezi `pitch.md`).
- [ ] Predăm proiectul **înainte de 13 dec, ora 10:00**.

## Declarația cerută de regulament (o completăm pe parcurs)
| Componentă | Tip (bibliotecă / dataset / tool AI) | Licență / sursă | Generat sau asistat de AI? |
|---|---|---|---|
| Python 3.12, FastAPI, uvicorn, python-dotenv | bibliotecă (backend, Pista A) | open-source (MIT/BSD) | cod asistat de AI (Claude Code) |
| SDK `anthropic`, model Claude Opus 5.5 | tool AI | API Anthropic | da: brief-uri și explicații generate |
| Apify (actori clockworks, coregent, xmolodtsov) | sursă de date | serviciu comercial, credit gratuit | nu |
| Google Trends, Wikimedia Pageviews API | dataset (curbe istorice) | public / CC0 | nu |
| Next.js 16.5, shadcn/ui (Base UI), `cn`, Recharts, motion, lucide-react | bibliotecă (frontend, Pista B) | open-source (MIT/ISC) | cod asistat de AI (Claude Code) |
| Claude Code | tool AI (asistent de programare) | Anthropic | da: cod și documente asistate |
