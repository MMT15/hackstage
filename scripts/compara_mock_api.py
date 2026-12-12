"""Compară forma ȘI valorile fiecărui răspuns din shared/mock_trends.json cu API-ul real. Iese cu 1 la orice diferență."""
import json, sys, urllib.request
BASE = sys.argv[1]; mock = json.load(open(sys.argv[2], encoding="utf-8"))
def get(path):
    try:
        with urllib.request.urlopen(BASE + path) as r: return r.status, json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e: return e.code, None
def tname(v): return "null" if v is None else type(v).__name__.replace("float","number").replace("int","number")
def diff(a, b, path, out):
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)):
            if k.startswith("_"): continue
            if k not in b: out.append(f"{path}.{k}: în MOCK, lipsește din API")
            elif k not in a: out.append(f"{path}.{k}: în API, lipsește din MOCK")
            else: diff(a[k], b[k], f"{path}.{k}", out)
    elif isinstance(a, list) and isinstance(b, list):
        if a and b: diff(a[0], b[0], path + "[0]", out)
        elif a != b: out.append(f"{path}: listă goală într-o parte (mock {len(a)} / api {len(b)})")
    elif None not in (a, b) and tname(a) != tname(b):
        out.append(f"{path}: tip diferit (mock {tname(a)} / api {tname(b)})")
FAILED = 0
CHECKED = 0
for key, m in mock.items():
    if key.startswith("_"): continue
    method, path = key.split(" ", 1)
    if method != "GET": print(f"\n{key}: (POST, testat separat)"); continue
    status, api = get(path); out = []
    if status != 200: print(f"\n{key}: API răspunde {status}"); FAILED += 1; continue
    diff(m, api, "", out); CHECKED += 1
    if not out and m != api:  # forma e aceeași, dar valorile diferă (ex. lead 27 în mock, 26 în API)
        out.append("valori diferite față de API: regenerează mock-ul (scripts/regenereaza_mock.py)")
    if out: FAILED += 1
    print(f"\n{key}: " + ("✅ aceeași formă și aceleași valori" if not out else f"❌ {len(out)} diferențe"))
    for o in out: print("   ", o)
print(f"\nverificate: {CHECKED}, cu probleme: {FAILED}")
sys.exit(1 if FAILED or CHECKED == 0 else 0)
