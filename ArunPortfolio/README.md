# Koduri Arun — developer portfolio

FastAPI serves a responsive browser application, a SQLite editor, a contact inbox and a retrieval assistant. All frontend assets are local. Python 3.12 is recommended. Run from the extracted project directory.

## Run on macOS or Linux

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(30))"
```

Put the generated value in the ADMIN_PASSWORD line of .env. Keep it private. For the public site only you can leave it blank. Then start the application.

```sh
set -a
source .env
set +a
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

## Run on Windows PowerShell

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:ADMIN_PASSWORD = .\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(30))"
$env:ADMIN_PASSWORD
.\.venv\Scripts\python.exe -m uvicorn main:app --port 8000
```

Open http://127.0.0.1:8000 and http://127.0.0.1:8000/admin in a private browser window. The username is admin. Basic authentication is disabled for passwords shorter than 16 characters. Close the private session to clear cached credentials.

## Editorial workflow

schema.sql is the idempotent initial migration. On first launch seed.json initializes the published snapshot. Changes thereafter live in the database. Use one editor at a time. Save draft, preview the homepage, then publish. Draft preview links, AI and PDF exports refer to published content. Project URLs use list positions, so changing order changes the project at a URL. Featured entries appear first.

Upload text PDFs up to 5 MB or import Markdown and a public root README. Review the extracted text before adding it to notes. The parser reads up to ten pages and 30,000 characters. It has no OCR. Check redactions yourself. Copy approved changes into structured fields to update the public PDF and site sections. Notes become public on publication. Only use public screenshots. Uploaded images have unlisted URLs accessible before publication. Unused assets remain in SQLite. Contact messages stay in the database and the inbox displays the newest 100. No email forwarding or third-party analytics.

## JARVIS

Set environment variables before starting the service. For example use the Groq endpoint in .env.example with LLM_KEY and a model available on the account. OpenAI-compatible streaming chat endpoints can replace LLM_URL and LLM_MODEL. Supply EMBED_KEY for semantic reranking using EMBED_URL and EMBED_MODEL. Keep credentials outside the browser. Both providers must be configured separately for full semantic chat.

The server builds overlapping chunks from published content and available GitHub metadata. It ranks matching text, optionally reranks up to 12 candidates by cosine similarity and supplies up to seven excerpts to the model. Vectors are cached in memory by text. References indicate retrieved evidence. They do not prove each generated claim. Without a chat key the interface explicitly shows matching records. No fabricated answer is substituted. Without embeddings retrieval uses keywords. Public GitHub requests cache up to 100 repositories for ten minutes. Language counts use primary languages. No contribution calendar is inferred.

The chat provider receives user prompts, recent conversation and selected public content. The embedding provider receives search text and candidate excerpts. Browser voice recognition may send speech to its vendor. Test permissions and support on target devices over HTTPS. The transcript can be edited before sending. Avoid sensitive inputs.

## Deploy

Build with Docker from this directory. Use a separate production environment file with SITE_URL set to the final HTTPS origin without a trailing slash and DATABASE=/data/site.db.

```sh
docker build -t arun-portfolio .
docker run --env-file .env.production -v arun-content:/data -p 127.0.0.1:8000:8000 arun-portfolio
```

Use one persistent instance behind HTTPS. Mount a writable persistent disk at /data for managed Docker hosting. Back up SQLite before changes. Configure trusted proxy addresses, an upstream 6 MB request cap, edge rate limits, provider spending caps and inbox retention. In-process rate limits reset on restart. Review security before public deployment. Never commit secrets.

## Check locally

```sh
python test_site.py
python -m pip install playwright
python -m playwright install chromium
python browser_test.py
```

Tests use temporary databases. Browser tests use port 8111. Set CHROME to a local Chromium executable if needed. Test provider responses are mocked. Live speech, generated answer accuracy, production hosting and Docker builds need separate checks.

## Content and credits

The public résumé is regenerated from approved fields and omits the original phone, email and credential number. No portrait or hackathon record was provided. The initial project screenshots use the public frontend assets from https://github.com/arunkoduri5/Smart-Vehicle-Maintenace and https://agri-cloud-nine.vercel.app/ linked from https://github.com/arunkoduri5/AgriCloud. Motorcare was rendered with the repository catalog and the app’s static vehicle preview. AgriRent was rendered in browser demo mode. These captures do not establish backend availability.

The Motorcare screenshot includes the BMW M4 Competition M Package by SRT Performance (https://sketchfab.com/TheRealSRT), rendered within Motorcare. Source https://sketchfab.com/3d-models/bmw-m4-competition-m-package-5c0a2dafb1ad408d9fc9eeef9aee531b under https://creativecommons.org/licenses/by/4.0/. The screenshot is resized for display.
