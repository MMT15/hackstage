---
name: demo-check
description: Verificare rapidă că demo-ul merge cap-coadă. Folosește-l la sync-ul de la 20:00, după feature freeze și cu 1h înainte de demo ("/demo-check", "merge demo-ul?").
---

# Demo check

Pentru verificarea completă (bug-uri + regulament) delegă către agentul `demo-qa`. Acest skill e varianta rapidă, de 5 minute:

1. **Backend:** pornește serverul (sau verifică dacă rulează) și apelează fiecare endpoint din `shared/api.md` cu `curl`. Răspunde? Are formatul corect?
2. **Date:** trendul-poveste din `pitch.md` există în date și are backtest cu lead time calculat.
3. **Brief:**
   - un apel live pe o piesă din `catalog.json`;
   - verifică dacă există brief-uri în cache pentru piesele de rezervă;
   - simulează lipsa rețelei (de exemplu o variabilă de mediu care forțează cache-ul), ca să vezi că fallback-ul merge.
4. **Frontend:** pornește și confirmă că paginile se încarcă (build-ul trece: `npm run build`).
5. **Rezerve:** există video-ul de rezervă? Există slide-urile?

Afișează un rezultat de tip semafor: 🟢 merge / 🟡 merge cu probleme / 🔴 pică, pentru fiecare punct, cu acțiunea recomandată.
