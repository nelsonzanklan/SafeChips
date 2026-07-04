"""Client OpenAI — Chat Completions via REST (sans dépendance pip)."""

import json
import urllib.error
import urllib.request

from backend.config import OPENAI_API_KEY, OPENAI_MODEL


class OpenAIError(Exception):
    pass


def chat_completion(messages, model=None, temperature=0.65, max_tokens=1400):
    if not OPENAI_API_KEY:
        raise OpenAIError(
            "OPENAI_API_KEY manquante. Ajoute-la dans ton fichier .env (voir .env.example)."
        )

    payload = {
        "model": model or OPENAI_MODEL,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        "https://api.openai.com/v1/chat/completions",
        data=body,
        headers={
            "Authorization": f"Bearer {OPENAI_API_KEY}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        try:
            parsed = json.loads(detail)
            message = parsed.get("error", {}).get("message") or detail
        except json.JSONDecodeError:
            message = detail or str(exc)
        raise OpenAIError(message) from exc
    except (urllib.error.URLError, TimeoutError) as exc:
        raise OpenAIError("Impossible de joindre l'API OpenAI.") from exc

    choices = data.get("choices") or []
    if not choices:
        raise OpenAIError("Réponse OpenAI vide.")
    content = choices[0].get("message", {}).get("content", "").strip()
    if not content:
        raise OpenAIError("Réponse OpenAI vide.")
    return content
