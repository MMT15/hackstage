---
name: verifica-cifre
description: Verifică dacă fiecare cifră din pitch, slide-uri și UI are o sursă (resurse.md) sau provine din backtest-ul nostru. Folosește-l înainte de repetiții și înainte de predare ("/verifica-cifre").
---

# Verifică cifrele

1. Adună toate cifrele (procente, sume, număr de zile, milioane etc.) din:
   - `pitch.md` și eventualele fișiere de slide-uri sau note de prezentare;
   - textele fixe din `frontend/` (caută cu grep cifre în componente);
   - rezultatele backtest-ului (output-ul trend-scientist și fișierele JSON din `backend/`).
2. Pentru fiecare cifră, clasific-o:
   - ✅ **Sursă externă:** există în `resurse.md`, cu link. Verifică dacă formularea de pe slide spune la fel ca sursa (de exemplu „Global 200”, nu „Hot 100”; „conform TikTok × Luminate”).
   - ✅ **Calculată de noi:** găsește scriptul sau output-ul din care vine și verifică că valoarea e identică.
   - ❌ **Fără sursă:** semnalează și propune eliminarea sau înlocuirea.
   - ⚠️ **Hardcodată în UI** când ar trebui să vină din date: semnalează.
3. Afișează un tabel: cifra | unde apare | tipul | sursa | status.
4. Nu modifica nimic. Doar raportezi și propui.
