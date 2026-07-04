#!/usr/bin/env python3
"""Point d'entrée SafeChips — logique dans backend/."""
import os
from http.server import ThreadingHTTPServer

from backend.handler import SafeChipsHandler
from backend.migrate import migrate


def main():
    migrate()
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer(("127.0.0.1", port), SafeChipsHandler)
    print(f"SafeChips running on http://127.0.0.1:{port}")
    from backend.config import DB_PATH

    print(f"SQLite database: {DB_PATH}")
    server.serve_forever()


if __name__ == "__main__":
    main()
