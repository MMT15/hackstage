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
- [x] Ținem lista cu biblioteci, dataset-uri și tool-uri AI (secțiunea de mai jos, actualizată pe 13 dec).
- [ ] Facem repetiția pitch-ului de 4 minute (vezi `pitch.md`).
- [ ] Predăm proiectul **înainte de 13 dec, ora 10:00**.

## Declarația cerută de regulament (Art. 5.2)
Actualizată pe 13 dec 2026. Licențele bibliotecilor sunt citite din metadatele pachetelor instalate; unde nu există o licență declarată, scrie „de verificat”.

### Biblioteci
| Componentă | Tip | Licență / sursă | Generat sau asistat de AI? |
|---|---|---|---|
| Python 3.12 | limbaj (backend, pipeline de date) | PSF | nu |
| FastAPI 0.168, Pydantic 2.14 | bibliotecă (API) | MIT | cod asistat de AI (Claude Code) |
| uvicorn 0.56, python-dotenv 1.2 | bibliotecă (server, configurare) | BSD-3-Clause | cod asistat de AI (Claude Code) |
| `anthropic` 2.20 (SDK) | bibliotecă (apelurile către Claude) | Apache-2.0 | cod asistat de AI (Claude Code) |
| pytrends 4.9 | bibliotecă (Google Trends pentru backtest; rulată o dată, nu e în `requirements.txt`) | Apache-2.0 | nu |
| Next.js 16.5, React 19.3, React DOM 19.3 | bibliotecă (site) | MIT | cod asistat de AI (Claude Code) |
| shadcn/ui 4.24 (componente copiate în `frontend/src/components/ui/`), Base UI 1.9, `cn` 0.5 | componente UI / template | MIT | cod asistat de AI (Claude Code) |
| class-variance-authority 0.7 | bibliotecă (variante de stil) | Apache-2.0 | nu |
| Tailwind CSS 4.3, tw-animate-css 1.4 | bibliotecă (stiluri) | MIT | nu |
| Recharts 3.8 | bibliotecă (grafice) | MIT | cod asistat de AI (Claude Code) |
| motion 15.0 | bibliotecă (animații) | MIT | cod asistat de AI (Claude Code) |
| lucide-react 1.91 | bibliotecă (iconițe) | ISC | nu |
| Fonturi Geist, Geist Mono, Archivo (prin `next/font/google`) | fonturi | SIL Open Font License | nu |
| TypeScript 5.9 | limbaj (frontend) | Apache-2.0 | nu |
| ESLint 10.17, eslint-config-next | unealtă de verificare a codului | MIT | nu |
| ffmpeg-static (în `video/record.mjs`), Chrome headless | unelte pentru înregistrarea videoclipului demo (nu fac parte din site) | GPL-3.0-or-later (ffmpeg-static); Chrome: termenii Google | scriptul asistat de AI (Claude Code) |

### Surse de date
| Sursă | Ce luăm | Licență / termeni | Generat sau asistat de AI? |
|---|---|---|---|
| TikTok, prin Apify (actorii `clockworks/tiktok-scraper`, `coregent/tiktok-sound-music-scraper`, `xmolodtsov/tiktok-sound-scraper`) | sunetele pieselor și clipuri publice (vizualizări, date, descrieri) | serviciu comercial, credit plătit din conturile echipei; datele publice TikTok, folosite agregat și anonimizat (GDPR) | nu |
| kworb.net | topul zilnic Spotify România (cu istoricul streamurilor) și topul săptămânal YouTube România | date publice, fără licență declarată (de verificat termenii) | nu |
| iTunes Search / Lookup API (Apple) | linia ℗ a albumului (verificarea label-ului), data lansării | API public Apple, termenii Apple (de verificat pentru uz comercial) | nu |
| Google Trends (prin pytrends) | interesul de căutare pentru backtest | date publice Google, termenii Google | nu |
| Wikimedia Pageviews API | vizualizări Wikipedia pentru backtest | CC0 | nu |
| Apple Music, Shazam, Wikipedia, G4Media (linkuri în `shared/catalog.json`) | verificarea manuală a pieselor și a datelor de lansare din catalog | citate ca surse, fără conținut copiat | căutarea a fost asistată de AI (Claude Code), linkurile sunt deschise și verificate |

### Tool-uri AI
| Tool | Pentru ce | Sursă | Ce a generat |
|---|---|---|---|
| Claude Code (Claude Opus 5.5) | asistent de programare și analiză | Anthropic | cod (backend, pipeline, site), documente (README, decizii, plan), analiza datelor, investigațiile de label |
| Claude Opus 5.5, prin API, la rulare | planurile de acțiune pentru label, brief-urile și explicațiile de trend | Anthropic | textul planurilor și al brief-urilor (salvat în `data/cache/`, etichetat „Generat cu AI” pe site) |
| NotebookLM (Gemini) | slide-urile prezentării (`prezentare/Trend_Radar.pdf`) | Google | slide-urile, generate din `prezentare/sursa-notebooklm.md`; cifrele au fost verificate manual, slide cu slide |

### Utilizarea AI în proiect
- **Codul** a fost scris cu asistența Claude Code, pe ambele piste: backend-ul și pipeline-ul de date, API-ul, site-ul. Echipa a stabilit ce se construiește, a luat deciziile de produs (`decizii.md`), a revizuit rezultatele și a testat aplicația.
- **La rulare,** Claude generează planurile de acțiune, brief-urile și explicațiile. Primește doar cifre agregate, fără username-uri. Tot conținutul generat e etichetat pe site și salvat în cache.
- **Datele și alertele nu sunt generate de AI.** Vin din surse publice și din reguli fixate înainte de a vedea datele (D20–D24). Cifrele de pe site și din prezentare au fost verificate de mână; trei erori de măsurare au fost găsite și corectate (vezi D23–D24).
- **Prezentarea** a fost generată cu NotebookLM dintr-un text-sursă scris cu Claude Code, apoi verificată și regenerată până când cifrele au corespuns datelor.
- **Ponderea exactă** a codului scris manual față de cel asistat de AI nu a fost măsurată.
