import json
import sqlite3
from datetime import datetime

from backend.config import DATA_DIR, DB_PATH

def now():
    return datetime.utcnow().isoformat(timespec="seconds") + "Z"


def db():
    DATA_DIR.mkdir(exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def dict_row(row):
    return dict(row) if row else None


def parse_json(handler):
    length = int(handler.headers.get("Content-Length", "0"))
    if length == 0:
        return {}
    try:
        return json.loads(handler.rfile.read(length).decode("utf-8"))
    except json.JSONDecodeError:
        raise ValueError("Invalid JSON body")
