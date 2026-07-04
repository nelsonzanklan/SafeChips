import json


class ApiContext:
    """Helpers de réponse JSON pour les handlers HTTP."""

    def __init__(self, handler):
        self._handler = handler
        # Renseigné par le dispatcher à partir du token Bearer (None si invité).
        self.user_id = None

    def token(self):
        """Extrait le token Bearer de l'en-tête Authorization."""
        header = self._handler.headers.get("Authorization", "") or ""
        if header.startswith("Bearer "):
            return header[7:].strip() or None
        return None

    def require_user(self):
        """Retourne l'id de l'utilisateur courant, ou envoie un 401 et None."""
        if not self.user_id:
            self.fail("Authentification requise", 401)
            return None
        return self.user_id

    def ok(self, payload: dict, status: int = 200) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self._handler.send_response(status)
        self._handler.send_header("Content-Type", "application/json; charset=utf-8")
        self._handler.send_header("Content-Length", str(len(body)))
        self._handler.end_headers()
        self._handler.wfile.write(body)

    def fail(self, message: str, status: int = 400) -> None:
        self.ok({"error": message}, status)
