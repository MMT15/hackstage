#!/usr/bin/env bash
# Verificarea OBLIGATORIE înainte de orice push pe GitHub.
# Rulare din rădăcina proiectului:  bash scripts/verifica.sh
# Iese cu cod 0 doar dacă toate verificările trec. Dacă una pică: NU se face push.
set -u
cd "$(dirname "$0")/.."
FAIL=0
ok()   { echo "  ✅ $1"; }
bad()  { echo "  ❌ $1"; FAIL=1; }
PORT=8099
# Python: venv (Mac/Linux sau Windows), apoi python3, apoi python.
# Pe Windows, „python3” poate fi doar scurtătura către Microsoft Store, care nu rulează nimic.
PY=""
for c in .venv/bin/python .venv/Scripts/python.exe python3 python; do
  if "$c" -c "import sys" >/dev/null 2>&1; then PY=$c; break; fi
done
[ -n "$PY" ] || { echo "  ❌ nu găsesc Python"; exit 1; }
# Pe Windows consola implicită e cp1252: fără asta, print-urile cu ✅ și diacritice pică.
export PYTHONUTF8=1 PYTHONIOENCODING=utf-8

echo "1. Secrete și date personale în ce urmează să fie urcat"
FILES=$(git ls-files; git diff --cached --name-only --diff-filter=AM)
if echo "$FILES" | grep -qE '(^|/)\.env$'; then bad ".env e urmărit de git"; else ok ".env nu e în git"; fi
if echo "$FILES" | grep -q '^data/raw/'; then bad "data/raw/ (username-uri) e urmărit de git"; else ok "data/raw/ nu e în git"; fi
LEAK=$(echo "$FILES" | sort -u | grep -v '^scripts/verifica.sh$' | while read -r f; do [ -f "$f" ] && grep -lE 'apify_api_[A-Za-z0-9]{10,}|sk-ant-[A-Za-z0-9_-]{10,}' "$f"; done)
if [ -n "$LEAK" ]; then bad "token/cheie API găsită în: $LEAK"; else ok "niciun token sau cheie API în fișiere"; fi
if git ls-files data/processed | xargs -r grep -l 'tiktok.com/@' >/dev/null 2>&1; then bad "username TikTok în data/processed"; else ok "fără username-uri în data/processed"; fi

echo "2. Codul Python se compilează"
# ast.parse, nu compileall: nu scrie __pycache__ (pe Windows, cu căi lungi, scrierea .pyc pica intermitent).
SYN=$($PY -c "
import ast, pathlib, sys
bad = []
for p in pathlib.Path('backend').rglob('*.py'):
    try:
        ast.parse(p.read_text(encoding='utf-8'), filename=str(p))
    except SyntaxError as e:
        bad.append(f'{p}:{e.lineno}: {e.msg}')
print('\n'.join(bad))
" 2>&1)
if [ -z "$SYN" ]; then ok "backend/ compilează"; else bad "erori de sintaxă în backend/:"; echo "$SYN" | sed 's/^/       /'; fi

echo "2b. Fișierele se citesc/scriu cu encoding=\"utf-8\" (altfel pică pe Windows)"
NOENC=$(grep -rnE "read_text\(|write_text\(|[^.]open\(" backend scripts --include=*.py | grep -v "encoding=" | grep -v "urlopen")
if [ -n "$NOENC" ]; then bad "citiri/scrieri fără encoding:"; echo "$NOENC" | sed 's/^/       /'; else ok "toate citirile/scrierile au encoding explicit"; fi

echo "3. JSON-urile sunt valide"
for f in shared/*.json data/processed/*.json backend/pipeline/*.json; do
  [ -f "$f" ] || continue
  if $PY -c "import json,sys; json.load(open(sys.argv[1]))" "$f" 2>/dev/null; then ok "$f"; else bad "$f nu e JSON valid"; fi
done

echo "4. API-ul pornește și respectă contractul (mock = API)"
# AI-ul e îndreptat spre o adresă inexistentă: verificarea nu face apeluri plătite la Anthropic.
ANTHROPIC_API_KEY=verificare ANTHROPIC_BASE_URL=http://127.0.0.1:9 $PY -m uvicorn backend.app.main:app --port $PORT >/tmp/verifica_uvicorn.log 2>&1 &
UV=$!
# Până la 60 s: pe un calculator încărcat (site + API pornite) API-ul poate porni greu.
for i in $(seq 1 120); do curl -s "localhost:$PORT/health" >/dev/null && break; sleep 0.5; done
if curl -s "localhost:$PORT/health" | grep -q '"ok":true'; then
  ok "API pornește (/health)"
  OUT=$($PY scripts/compara_mock_api.py "http://localhost:$PORT" shared/mock_trends.json 2>&1); RC=$?
  echo "$OUT" | grep -E '❌|în |valori diferite|API răspunde|verificate|Error|No such' | sed 's/^/     /'
  if [ $RC -eq 0 ]; then ok "mock = API pe toate GET-urile (formă și valori)"; else bad "mock și API diferă SAU comparația n-a putut rula"; fi
  CORS=$(curl -s -D - -o /dev/null -H "Origin: http://localhost:3000" "localhost:$PORT/trends" | grep -ci 'access-control-allow-origin: http://localhost:3000')
  [ "$CORS" = "1" ] && ok "CORS pentru localhost:3000" || bad "CORS lipsește"
  CODE=$(curl -s -o /dev/null -w '%{http_code}' "localhost:$PORT/trends/nu-exista")
  [ "$CODE" = "404" ] && ok "404 pentru trend inexistent" || bad "trend inexistent dă $CODE"
  B='{"trend_id":"nu-exista","track_id":"track-1"}'
  CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST -H 'content-type: application/json' -d "$B" "localhost:$PORT/brief")
  [ "$CODE" = "404" ] && ok "/brief: 404 pentru trend inexistent" || bad "/brief cu trend inexistent dă $CODE"
  T=$($PY -c "import json;print(json.load(open('shared/catalog.json',encoding='utf-8'))[0]['id'])" 2>/dev/null)
  B="{\"trend_id\":\"pretty-little-baby\",\"track_id\":\"$T\"}"
  CODE=$(curl -s -m 60 -o /tmp/verifica_brief.json -w '%{http_code}' -X POST -H 'content-type: application/json' -d "$B" "localhost:$PORT/brief")
  if [ "$CODE" = "200" ] || { [ "$CODE" = "502" ] && grep -q '"detail"' /tmp/verifica_brief.json; }; then ok "/brief fără AI: răspuns curat ($CODE: din cache sau eroare explicată)"; else bad "/brief fără AI dă $CODE (vezi /tmp/verifica_uvicorn.log)"; fi
  SSE=$(curl -s -m 60 -N -X POST -H 'content-type: application/json' -d "$B" "localhost:$PORT/brief/stream")
  if echo "$SSE" | grep -qE '^data: \{"(done|error)"'; then ok "/brief/stream: se încheie cu done sau error"; else bad "/brief/stream nu se încheie corect"; fi
  # Radarul catalogului (D19)
  N=$($PY -c "import json,sys,urllib.request as u;r=json.load(u.urlopen(sys.argv[1]+'/radar'));c=json.load(open('shared/catalog.json',encoding='utf-8'));print(len(r)==len(c) and all(t['status'] in ('alert','watch','quiet','no_data') for t in r))" "http://localhost:$PORT" 2>/dev/null)
  [ "$N" = "True" ] && ok "/radar: toate piesele din catalog, cu status valid" || bad "/radar nu întoarce catalogul complet"
  CODE=$(curl -s -o /dev/null -w '%{http_code}' "localhost:$PORT/radar/nu-exista")
  [ "$CODE" = "404" ] && ok "/radar: 404 pentru piesă inexistentă" || bad "/radar/nu-exista dă $CODE"
  CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST -H 'content-type: application/json' -d '{"track_id":"nu-exista"}' "localhost:$PORT/plan")
  [ "$CODE" = "404" ] && ok "/plan: 404 pentru piesă inexistentă" || bad "/plan cu piesă inexistentă dă $CODE"
  B="{\"track_id\":\"$T\"}"
  CODE=$(curl -s -m 60 -o /tmp/verifica_plan.json -w '%{http_code}' -X POST -H 'content-type: application/json' -d "$B" "localhost:$PORT/plan")
  if [ "$CODE" = "200" ] || { echo "$CODE" | grep -qE '^(409|502)$' && grep -q '"detail"' /tmp/verifica_plan.json; }; then ok "/plan fără AI: răspuns curat ($CODE: cache, fără date sau eroare explicată)"; else bad "/plan fără AI dă $CODE"; fi
  SSE=$(curl -s -m 60 -N -X POST -H 'content-type: application/json' -d "$B" "localhost:$PORT/plan/stream")
  if echo "$SSE" | grep -qE '^data: \{"(done|error)"|"detail"'; then ok "/plan/stream: se încheie cu done, error sau eroare JSON"; else bad "/plan/stream nu se încheie corect"; fi
  CODE=$(curl -s -o /dev/null -w '%{http_code}' "localhost:$PORT/plan/nu-exista")
  [ "$CODE" = "404" ] && ok "GET /plan: 404 pentru piesă inexistentă" || bad "GET /plan/nu-exista dă $CODE"
  if [ -f data/processed/charts_ro.json ]; then
    NG=$($PY -c "import json;d=json.load(open('data/processed/charts_ro.json',encoding='utf-8'));print(sum(1 for t in d['global_records_tracks'] if 'global records' not in (t.get('label') or '').lower()))" 2>/dev/null)
    [ "$NG" = "0" ] && ok "topuri: toate piesele au „Global Records” în linia ℗" || bad "topuri: piese fără label Global Records verificat ($NG)"
  fi
  if git ls-files data/processed | xargs -r grep -l 'original sound - ' >/dev/null 2>&1; then bad "titlu „original sound - <username>” în data/processed"; else ok "fără titluri de sunet cu username în data/processed"; fi
else
  bad "API-ul nu pornește (vezi /tmp/verifica_uvicorn.log)"
fi
kill $UV 2>/dev/null; wait $UV 2>/dev/null

echo "4b. Cifrele și graficele pentru slide-uri sunt la zi cu datele"
if [ -f scripts/grafice_slide.py ]; then
  if $PY scripts/grafice_slide.py >/dev/null 2>&1; then
    # doar fișierele generate (grafice + CSV-uri); textele din pitch/ se editează de mână și nu contează aici
    if git diff --quiet -- pitch/grafice pitch/date && [ -z "$(git ls-files --others --exclude-standard pitch/grafice pitch/date)" ]; then ok "graficele se generează și corespund datelor"
    else bad "graficele din pitch/ erau vechi: le-am regenerat, fă commit"; fi
  else bad "scripts/grafice_slide.py dă eroare"; fi
fi

echo "5. Frontend (dacă există)"
if [ -f frontend/package.json ]; then
  if (cd frontend && npm run -s build >/tmp/verifica_frontend.log 2>&1); then ok "frontend: npm run build trece"; else bad "frontend: build pică (vezi /tmp/verifica_frontend.log)"; fi
else
  ok "nu există încă frontend/"
fi

echo
if [ $FAIL -eq 0 ]; then echo "VERIFICARE: TOTUL OK ✅ (se poate face push)"; else echo "VERIFICARE: PICĂ ❌ (NU se face push)"; fi
exit $FAIL
