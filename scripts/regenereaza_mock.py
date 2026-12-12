"""Rescrie GET-urile din shared/mock_trends.json cu răspunsurile reale ale API-ului.
Rulare (cu API-ul pornit):  .venv/bin/python scripts/regenereaza_mock.py http://localhost:8000
GET /catalog și POST /brief rămân exemple până la implementare."""
import json
import sys
import urllib.request
from pathlib import Path

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000"
MOCK = Path(__file__).resolve().parent.parent / "shared/mock_trends.json"
mock = json.loads(MOCK.read_text(encoding="utf-8"))
for key in [k for k in mock if k.startswith("GET ") and k != "GET /catalog"]:
    with urllib.request.urlopen(BASE + key.split(" ", 1)[1]) as r:
        mock[key] = json.loads(r.read().decode("utf-8"))
MOCK.write_text(json.dumps(mock, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("mock regenerat:", MOCK)
