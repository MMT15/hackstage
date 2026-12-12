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
if $PY -m compileall -q backend >/dev/null; then ok "backend/ compilează"; else bad "erori de sintaxă în backend/"; fi

echo "3. JSON-urile sunt valide"
for f in shared/*.json data/processed/*.json backend/pipeline/*.json; do
  [ -f "$f" ] || continue
  if $PY -c "import json,sys; json.load(open(sys.argv[1]))" "$f" 2>/dev/null; then ok "$f"; else bad "$f nu e JSON valid"; fi
done

echo "4. API-ul pornește și respectă contractul (mock = API)"
$PY -m uvicorn backend.app.main:app --port $PORT >/tmp/verifica_uvicorn.log 2>&1 &
UV=$!
for i in $(seq 1 20); do curl -s "localhost:$PORT/health" >/dev/null && break; sleep 0.5; done
if curl -s "localhost:$PORT/health" | grep -q '"ok":true'; then
  ok "API pornește (/health)"
  OUT=$($PY scripts/compara_mock_api.py "http://localhost:$PORT" shared/mock_trends.json 2>&1); RC=$?
  echo "$OUT" | grep -E '❌|în |API răspunde|verificate|Error|No such' | sed 's/^/     /'
  if [ $RC -eq 0 ]; then ok "mock = API pe toate GET-urile"; else bad "mock și API diferă SAU comparația n-a putut rula"; fi
  CORS=$(curl -s -D - -o /dev/null -H "Origin: http://localhost:3000" "localhost:$PORT/trends" | grep -ci 'access-control-allow-origin: http://localhost:3000')
  [ "$CORS" = "1" ] && ok "CORS pentru localhost:3000" || bad "CORS lipsește"
  CODE=$(curl -s -o /dev/null -w '%{http_code}' "localhost:$PORT/trends/nu-exista")
  [ "$CODE" = "404" ] && ok "404 pentru trend inexistent" || bad "trend inexistent dă $CODE"
else
  bad "API-ul nu pornește (vezi /tmp/verifica_uvicorn.log)"
fi
kill $UV 2>/dev/null; wait $UV 2>/dev/null

echo "5. Frontend (dacă există)"
if [ -f frontend/package.json ]; then
  if (cd frontend && npm run -s build >/tmp/verifica_frontend.log 2>&1); then ok "frontend: npm run build trece"; else bad "frontend: build pică (vezi /tmp/verifica_frontend.log)"; fi
else
  ok "nu există încă frontend/"
fi

echo
if [ $FAIL -eq 0 ]; then echo "VERIFICARE: TOTUL OK ✅ (se poate face push)"; else echo "VERIFICARE: PICĂ ❌ (NU se face push)"; fi
exit $FAIL
