from http.server import SimpleHTTPRequestHandler
from urllib.parse import urlparse

from backend.api.router import dispatch_get, dispatch_post
from backend.config import DIST_DIR, STATIC_DIR
from backend.db import parse_json


class SafeChipsHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        client_dir = DIST_DIR if DIST_DIR.exists() else STATIC_DIR
        super().__init__(*args, directory=str(client_dir), **kwargs)

    def log_message(self, format, *args):
        print("[%s] %s" % (self.log_date_time_string(), format % args))

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            return dispatch_get(self, parsed)
        if parsed.path == "/":
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            from backend.api.response import ApiContext

            return ApiContext(self).fail("Not found", 404)

        try:
            data = parse_json(self)
        except ValueError as exc:
            from backend.api.response import ApiContext

            return ApiContext(self).fail(str(exc), 400)

        return dispatch_post(self, parsed, data)
