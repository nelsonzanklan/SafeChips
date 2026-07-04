"""
Actualités innovation — providers avec clé API (production).

Providers :
- newsdata  → https://newsdata.io  (recommandé MVP)
- gnews     → https://gnews.io
- newsapi   → https://newsapi.org
"""

import json
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone

from backend.db import db, now
from backend.config import NEWS_API_KEY, NEWS_LANGUAGE, NEWS_PROVIDER

USER_AGENT = "SafeChips/1.0"
CACHE_TTL_SEC = 300
_cache = {}


class NewsApiError(Exception):
    pass


def _fetch_json(url: str, timeout: float = 12.0):
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _categorize(title: str, tags=None) -> str:
    text = f"{title} {' '.join(tags or [])}".lower()
    rules = [
        ("IA", ("ai", "llm", "gpt", "agent", "model", "openai", "anthropic", "machine learning", "intelligence artificielle")),
        ("Startups", ("startup", "yc", "funding", "venture", "seed", "founder", "levée")),
        ("Dev Tools", ("developer", "dev tool", "rust", "typescript", "api", "open source", "github")),
        ("Hardware", ("apple", "chip", "device", "robot", "hardware")),
        ("Commerce", ("ecommerce", "shop", "retail", "dtc", "marketplace")),
        ("Policy", ("regulation", "eu ", "law", "policy", "compliance", "gdpr", "réglement")),
        ("Business", ("business", "revenue", "saas", "market", "enterprise")),
    ]
    for category, keywords in rules:
        if any(k in text for k in keywords):
            return category
    return "Business"


def _normalize(article_id, title, excerpt, url, source, published_at, points=0):
    title = (title or "").strip()
    if not title:
        return None
    return {
        "id": str(article_id),
        "title": title,
        "excerpt": (excerpt or title)[:280],
        "url": url or "",
        "source": source or "News",
        "category": _categorize(title),
        "published_at": published_at or datetime.now(timezone.utc).isoformat(),
        "points": points or 0,
    }


def _dedupe(articles):
    seen = set()
    out = []
    for article in articles:
        if not article:
            continue
        key = article["title"].lower()[:80]
        if key in seen:
            continue
        seen.add(key)
        out.append(article)
    return out


def _require_key():
    if not NEWS_API_KEY:
        raise NewsApiError(
            "NEWS_API_KEY manquante. Crée un fichier .env (voir .env.example) avec ta clé API."
        )


def _fetch_newsdata(query, limit):
    _require_key()
    params = {
        "apikey": NEWS_API_KEY,
        "language": NEWS_LANGUAGE or "fr",
        "category": "technology,science,business",
    }
    if query:
        params["q"] = query
    else:
        params["q"] = "innovation OR startup OR intelligence artificielle OR SaaS"
    url = f"https://newsdata.io/api/1/latest?{urllib.parse.urlencode(params)}"
    data = _fetch_json(url)
    if data.get("status") == "error":
        raise NewsApiError(data.get("results", {}).get("message") or data.get("message") or "NewsData error")

    articles = []
    for item in data.get("results", [])[:limit]:
        articles.append(
            _normalize(
                f"newsdata-{item.get('article_id', '')}",
                item.get("title"),
                item.get("description") or item.get("content"),
                item.get("link"),
                item.get("source_name") or item.get("source_id"),
                item.get("pubDate"),
            )
        )
    return [a for a in articles if a]


def _fetch_gnews(query, limit):
    _require_key()
    params = {
        "token": NEWS_API_KEY,
        "lang": NEWS_LANGUAGE or "fr",
        "max": min(limit, 10),
        "topic": "technology",
    }
    if query:
        params["q"] = query
        del params["topic"]
    url = f"https://gnews.io/api/v4/search?{urllib.parse.urlencode(params)}"
    data = _fetch_json(url)
    articles = []
    for item in data.get("articles", [])[:limit]:
        articles.append(
            _normalize(
                f"gnews-{hash(item.get('url', ''))}",
                item.get("title"),
                item.get("description"),
                item.get("url"),
                (item.get("source") or {}).get("name"),
                item.get("publishedAt"),
            )
        )
    return [a for a in articles if a]


def _fetch_newsapi(query, limit):
    _require_key()
    params = {
        "apiKey": NEWS_API_KEY,
        "language": NEWS_LANGUAGE or "fr",
        "pageSize": min(limit, 20),
        "sortBy": "publishedAt",
        "q": query or "innovation OR startup OR artificial intelligence",
    }
    url = f"https://newsapi.org/v2/everything?{urllib.parse.urlencode(params)}"
    data = _fetch_json(url)
    if data.get("status") == "error":
        raise NewsApiError(data.get("message") or "NewsAPI error")

    articles = []
    for item in data.get("articles", [])[:limit]:
        articles.append(
            _normalize(
                f"newsapi-{hash(item.get('url', ''))}",
                item.get("title"),
                item.get("description"),
                item.get("url"),
                (item.get("source") or {}).get("name"),
                item.get("publishedAt"),
            )
        )
    return [a for a in articles if a]


def _persist_articles(articles):
    if not articles:
        return
    stamp = now()
    with db() as conn:
        for article in articles:
            conn.execute(
                """
                INSERT INTO innovation_articles (
                    id, title, excerpt, url, source, category, published_at, points, fetched_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    title = excluded.title,
                    excerpt = excluded.excerpt,
                    url = excluded.url,
                    source = excluded.source,
                    category = excluded.category,
                    published_at = excluded.published_at,
                    points = excluded.points,
                    fetched_at = excluded.fetched_at
                """,
                (
                    article["id"],
                    article["title"],
                    article["excerpt"],
                    article["url"],
                    article["source"],
                    article["category"],
                    article["published_at"],
                    article.get("points") or 0,
                    stamp,
                ),
            )


def _load_cached_articles(limit):
    try:
        with db() as conn:
            rows = conn.execute(
                """
                SELECT id, title, excerpt, url, source, category, published_at, points
                FROM innovation_articles
                ORDER BY published_at DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
        return [dict(row) for row in rows]
    except Exception:
        return []


def fetch_innovation_news(query=None, limit: int = 20):
    limit = max(1, min(limit, 40))
    cache_key = f"{NEWS_PROVIDER}:{query or ''}:{limit}"
    now_ts = time.time()
    cached = _cache.get(cache_key)
    if cached and now_ts - cached[0] < CACHE_TTL_SEC:
        return cached[1]

    provider = NEWS_PROVIDER
    try:
        if provider == "newsdata":
            result = _fetch_newsdata(query, limit)
        elif provider == "gnews":
            result = _fetch_gnews(query, limit)
        elif provider == "newsapi":
            result = _fetch_newsapi(query, limit)
        else:
            raise NewsApiError(f"NEWS_PROVIDER inconnu : {provider}. Utilise newsdata, gnews ou newsapi.")
        result = _dedupe(result)[:limit]
        _persist_articles(result)
    except (NewsApiError, urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
        result = _load_cached_articles(limit)
        if not result:
            if isinstance(exc, NewsApiError):
                raise
            raise NewsApiError("Fournisseur news indisponible et aucun article en cache.") from exc

    _cache[cache_key] = (now_ts, result)
    return result
