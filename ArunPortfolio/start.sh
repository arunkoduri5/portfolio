set -e
cd "$(dirname "$0")"
grep -q "AMBER 3D" static/app.js
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
echo "JARVIS AMBER 3D http://127.0.0.1:8765"
exec .venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 8765
