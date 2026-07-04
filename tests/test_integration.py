"""Tests d'intégration SafeChips — news + OpenAI + API HTTP."""

import json
import os
import subprocess
import sys
import time
import unittest
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent.parent


def _get(path):
    req = Request(f"http://127.0.0.1:8000{path}", headers={"Accept": "application/json"})
    with urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _post(path, payload, token=None):
    body = json.dumps(payload).encode("utf-8")
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = Request(
        f"http://127.0.0.1:8000{path}",
        data=body,
        headers=headers,
        method="POST",
    )
    try:
        with urlopen(req, timeout=90) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except HTTPError as exc:
        return exc.code, json.loads(exc.read().decode("utf-8"))


def _signup_token():
    """Crée un compte jetable et renvoie son token Bearer."""
    email = f"e2e{int(time.time() * 1000)}@test.local"
    status, data = _post(
        "/api/auth/signup",
        {"email": email, "password": "secret123", "name": "E2E"},
    )
    assert status == 201, data
    return data["token"]


class TestServices(unittest.TestCase):
    def test_openai_missing_key_raises(self):
        from backend.services.openai_client import OpenAIError, chat_completion
        import backend.services.openai_client as oc

        original = oc.OPENAI_API_KEY
        oc.OPENAI_API_KEY = ""
        try:
            with self.assertRaises(OpenAIError):
                chat_completion([{"role": "user", "content": "ping"}])
        finally:
            oc.OPENAI_API_KEY = original

    def test_news_missing_key_raises(self):
        from backend.services.innovation_news import NewsApiError, fetch_innovation_news
        import backend.services.innovation_news as news

        original = news.NEWS_API_KEY
        news.NEWS_API_KEY = ""
        try:
            with self.assertRaises(NewsApiError):
                fetch_innovation_news(limit=3)
        finally:
            news.NEWS_API_KEY = original


@unittest.skipUnless(os.environ.get("RUN_E2E") == "1", "Définir RUN_E2E=1 pour les tests HTTP")
class TestHttpE2E(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        env = os.environ.copy()
        subprocess.Popen(
            [sys.executable, str(ROOT / "server.py")],
            cwd=str(ROOT),
            env=env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        for _ in range(40):
            try:
                _get("/api/bootstrap")
                return
            except Exception:
                time.sleep(0.25)
        raise RuntimeError("Serveur non démarré")

    def test_bootstrap(self):
        data = _get("/api/bootstrap")
        self.assertIn("items", data)
        self.assertIn("posts", data)

    def test_signup_creates_distinct_users(self):
        ts = int(time.time() * 1000)
        s1, u1 = _post(
            "/api/auth/signup",
            {"email": f"a{ts}@test.local", "password": "secret123", "name": "A"},
        )
        s2, u2 = _post(
            "/api/auth/signup",
            {"email": f"b{ts}@test.local", "password": "secret123", "name": "B"},
        )
        self.assertEqual(s1, 201, u1)
        self.assertEqual(s2, 201, u2)
        self.assertNotEqual(u1["user"]["id"], u2["user"]["id"])

    def test_mutation_requires_auth(self):
        status, data = _post(
            "/api/items",
            {"kind": "idea", "title": "x", "summary": "y", "target": "t", "problem": "p"},
        )
        self.assertEqual(status, 401, data)

    def test_innovation_news(self):
        if not os.environ.get("NEWS_API_KEY"):
            self.skipTest("NEWS_API_KEY absente")
        data = _get("/api/innovation-news?limit=3")
        self.assertEqual(data.get("provider"), "newsdata")
        self.assertGreaterEqual(len(data.get("articles", [])), 1)

    def test_ai_complete(self):
        if not os.environ.get("OPENAI_API_KEY"):
            self.skipTest("OPENAI_API_KEY absente")
        token = _signup_token()
        status, data = _post(
            "/api/ai/complete",
            {
                "task": "chat",
                "prompt": "Donne 1 conseil pour valider une idée SaaS en 48h.",
                "mode": "brutal",
                "item": {"title": "Test", "summary": "Outil IA pour fondateurs"},
            },
            token=token,
        )
        self.assertEqual(status, 200)
        self.assertTrue(len(data.get("reply", "")) > 20)


if __name__ == "__main__":
    unittest.main()
