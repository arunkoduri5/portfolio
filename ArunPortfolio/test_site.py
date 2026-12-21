import tempfile, os, unittest, json, io
from unittest.mock import patch
from fastapi.testclient import TestClient
from PIL import Image

tmp = tempfile.TemporaryDirectory()
os.environ.update(
    DATABASE=tmp.name + "/site.db",
    ADMIN_PASSWORD="temporary-test-passphrase",
    LLM_KEY="",
    EMBED_KEY="",
)
import main

c = TestClient(main.app)
auth = ("admin", os.environ["ADMIN_PASSWORD"])
headers = {"X-Portfolio": "1"}


class Tests(unittest.TestCase):
    def test_routes(self):
        for s in [
            "/",
            "/project/0",
            "/project/1",
            "/sitemap.xml",
            "/static/app.js",
            "/robots.txt",
        ]:
            self.assertEqual(c.get(s).status_code, 200)
        self.assertEqual(c.get("/project/5").status_code, 404)

    def test_content(self):
        self.assertEqual(c.get("/admin/data").status_code, 401)
        self.assertEqual(c.post("/admin/public", auth=auth, json={}).status_code, 403)
        d = c.get("/data").json()
        d["skills"].append(dict(group="Example", items="Example"))
        for state in ["draft", "public"]:
            self.assertEqual(
                c.post(
                    "/admin/" + state, json=d, auth=auth, headers=headers
                ).status_code,
                200,
            )
            self.assertEqual(c.get("/data").json() == d, state == "public")
        d["profile"]["linkedin"] = "javascript:alert(1)"
        self.assertEqual(
            c.post("/admin/public", json=d, headers=headers, auth=auth).status_code, 422
        )

    def test_contact(self):
        r = c.post(
            "/contact",
            headers=headers,
            json=dict(email="a@example.com", message="hello"),
        )
        assert r.is_success and "hello" in c.get("/admin/data", auth=auth).text

    def test_import(self):
        def send(raw):
            return c.post(
                "/admin/files/read",
                headers=headers,
                auth=auth,
                files={"file": ("file", raw)},
            )

        assert "Koduri Arun" in send(c.get("/resume.pdf").content).json()["text"]
        assert send(b"bad").status_code == 422
        f = io.BytesIO()
        Image.new("RGB", (32, 32)).save(f, "PNG")
        assert (
            c.get(send(f.getvalue()).json()["url"]).headers["content-type"]
            == "image/jpeg"
        )

    @patch("main.github", return_value=None)
    def test_search(self, m):
        assert c.get("/github").json() is None
        x = c.post(
            "/ask", headers=headers, json=dict(mode="Recruiter", question="AgriCloud")
        ).json()
        assert "Firebase" in x["text"] and "project/1" in x["refs"]

    @patch.dict(os.environ, {"LLM_KEY": "example", "EMBED_KEY": "example"})
    @patch("main.github", return_value=[])
    @patch("main.httpx.post")
    @patch("main.httpx.stream")
    def test_provider_protocol(self, stream, post, github):
        post.return_value.json.return_value = {"data": [{"embedding": [1, 0]}]}
        r = stream.return_value.__enter__.return_value
        r.iter_lines.return_value = [
            "data: "
            + json.dumps({"choices": [{"delta": {"content": "AgriCloud [1]"}}]}),
            "data: [DONE]",
        ]
        q = main.Query(question="AgriCloud", mode="Technical interviewer")
        events = [json.loads(e) for e in main.stream(q)]
        assert (
            events[0]["text"] == "AgriCloud [1]" and events[1]["refs"][0] == "project/1"
        )
        assert (
            post.called
            and "Firebase" in stream.call_args.kwargs["json"]["messages"][0]["content"]
        )


if __name__ == "__main__":
    unittest.main()
