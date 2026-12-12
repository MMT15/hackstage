# Backend (Pista A)

## Pornire
```bash
python3 -m venv .venv
.venv/bin/pip install -r backend/requirements.txt
.venv/bin/uvicorn backend.app.main:app --reload --port 8000
```
API: http://localhost:8000 · documentație: http://localhost:8000/docs · contract: `shared/api.md`

## Date
- `data/processed/trends.json`: date **anonimizate**, sunt în git, ajung pentru API.
- Reconstruirea lor cere datele brute Apify din `data/raw/`, care rămân doar local (conțin username-uri):
  `.venv/bin/python backend/pipeline/build.py`
- Trendurile și sunetele lor se configurează în `backend/pipeline/trends_config.json`.

## Brief (Pista B)
`POST /brief` și `POST /brief/stream` intră în `backend/app/brief.py`, ca `router = APIRouter()`. `main.py` îl include automat.

## Înainte de push (OBLIGATORIU)
```bash
git config core.hooksPath .githooks   # o singură dată după clonare
bash scripts/verifica.sh              # rulează și automat la fiecare git push
```
