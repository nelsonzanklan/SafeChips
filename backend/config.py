import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STATIC_DIR = ROOT / "static"
DIST_DIR = ROOT / "dist"
DATA_DIR = ROOT / "data"
DB_PATH = DATA_DIR / "safechips.sqlite"
DEMO_USER_ID = 1

# Charge .env simple (KEY=VALUE) sans dépendance externe
_env_path = ROOT / ".env"
if _env_path.exists():
    for line in _env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        os.environ.setdefault(key, value)

NEWS_PROVIDER = os.environ.get("NEWS_PROVIDER", "newsdata").strip().lower()
NEWS_API_KEY = os.environ.get("NEWS_API_KEY", "").strip()
NEWS_LANGUAGE = os.environ.get("NEWS_LANGUAGE", "fr").strip()
SAFECHIPS_DEMO_DATA = os.environ.get("SAFECHIPS_DEMO_DATA", "0").strip() == "1"

OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "").strip()
ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "").strip()
OPENAI_MODEL = os.environ.get("OPENAI_MODEL", "gpt-4o-mini").strip()

TAVILY_API_KEY = os.environ.get("TAVILY_API_KEY", "").strip()
SERPER_API_KEY = os.environ.get("SERPER_API_KEY", "").strip()
WEB_SEARCH_PROVIDER = os.environ.get("WEB_SEARCH_PROVIDER", "auto").strip().lower()

NEWS_IMAGES = {
    "Les agents IA": "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=80&auto=format&fit=crop",
    "YC W26": "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80&auto=format&fit=crop",
    "L'UE finalise": "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&q=80&auto=format&fit=crop",
    "Le marché des micro-SaaS": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80&auto=format&fit=crop",
    "Apple Intelligence": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1200&q=80&auto=format&fit=crop",
    "TikTok Shop": "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80&auto=format&fit=crop",
    "Rust devient": "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=80&auto=format&fit=crop",
    "Open-source LLM": "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&q=80&auto=format&fit=crop",
}
