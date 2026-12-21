import os, subprocess, tempfile, time, sys
from playwright.sync_api import sync_playwright

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    env = dict(
        os.environ,
        DATABASE=tmp + "/site.db",
        ADMIN_PASSWORD="temporary-browser-pass",
        LLM_KEY="",
        EMBED_KEY="",
    )
    server = subprocess.Popen(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "main:app",
            "--port",
            "8111",
            "--log-level",
            "error",
        ],
        env=env,
    )
    try:
        b = p.chromium.launch(
            executable_path=os.getenv("CHROME"), args=["--no-sandbox"]
        )
        time.sleep(1)
        errors = []
        t = b.new_page(
            http_credentials=dict(username="admin", password=env["ADMIN_PASSWORD"]),
            reduced_motion="reduce",
        )
        t.set_default_timeout(8000)
        t.on("pageerror", lambda x: errors.append(str(x)))
        url = "http://127.0.0.1:8111"
        for width in [390, 768, 1440]:
            t.set_viewport_size(dict(width=width, height=840))
            for path in [
                "/",
                "/#judge",
                "/#recruiter",
                "/project/0",
                "/project/1",
                "/admin",
            ]:
                t.goto(url + path)
                t.wait_for_selector("h2")
                t.wait_for_timeout(140)
                w = t.evaluate("document.documentElement.scrollWidth")
                if w > width:
                    errors.append((width, path, w))
        t.goto(url)
        t.click("[data-filter=Cloud]")
        assert t.locator("#work .project").count() == 1
        t.click("#float")
        t.fill("#q", "AgriCloud")
        t.press("#q", "Enter")
        t.wait_for_selector("#chat a")
        t.keyboard.press("Escape")
        t.keyboard.press("Control+k")
        t.fill("#find", "FastAPI")
        t.click("#results a:first-child")
        t.wait_for_url("**/project/0")
        t.goto(url + "/admin")
        t.click("#fields summary >> nth=0")
        t.fill("#fields input >> nth=0", "Test User")
        t.click("#save")
        t.wait_for_selector("text=Draft saved")
        t.goto(url + "/?preview")
        t.wait_for_selector("text=Test User")
        assert not errors, errors
        print("Browser checks passed")
    finally:
        server.terminate()
        server.wait()
