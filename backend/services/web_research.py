"""Recherche web pour le challenge IA — Tavily, Serper, ou DuckDuckGo (fallback sans clé)."""

import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from html import unescape

from backend.config import SERPER_API_KEY, TAVILY_API_KEY, WEB_SEARCH_PROVIDER

USER_AGENT = "SafeChips/1.0 (+https://safechips.app; research-bot)"
_CACHE: dict[str, tuple[float, list]] = {}
_CACHE_TTL = 600


class WebResearchError(Exception):
    pass


def _fetch_json(url: str, data=None, headers=None, timeout=18.0):
    body = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
            **(headers or {}),
        },
        method="POST" if body else "GET",
    )
    if body:
        req.add_header("Content-Type", "application/json")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _fetch_text(url: str, timeout=18.0) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "text/html"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="replace")


def _normalize_result(title, url, snippet, source="web"):
    title = unescape((title or "").strip())
    url = (url or "").strip()
    snippet = unescape(re.sub(r"\s+", " ", (snippet or "")).strip())
    if not title or not url:
        return None
    if url.startswith("//"):
        url = "https:" + url
    return {
        "title": title[:200],
        "url": url[:500],
        "snippet": snippet[:400],
        "source": source,
    }


def _search_tavily(query: str, limit: int) -> list[dict]:
    if not TAVILY_API_KEY:
        return []
    data = _fetch_json(
        "https://api.tavily.com/search",
        {
            "api_key": TAVILY_API_KEY,
            "query": query,
            "search_depth": "advanced",
            "max_results": min(limit, 10),
            "include_answer": False,
        },
    )
    out = []
    for row in data.get("results") or []:
        hit = _normalize_result(row.get("title"), row.get("url"), row.get("content"), "tavily")
        if hit:
            out.append(hit)
    return out


def _search_serper(query: str, limit: int) -> list[dict]:
    if not SERPER_API_KEY:
        return []
    data = _fetch_json(
        "https://google.serper.dev/search",
        {"q": query, "num": min(limit, 10), "gl": "fr", "hl": "fr"},
        headers={"X-API-KEY": SERPER_API_KEY},
    )
    out = []
    for row in (data.get("organic") or [])[:limit]:
        hit = _normalize_result(row.get("title"), row.get("link"), row.get("snippet"), "serper")
        if hit:
            out.append(hit)
    return out


def _unwrap_ddg_url(href: str) -> str:
    if "uddg=" in href:
        parsed = urllib.parse.parse_qs(urllib.parse.urlparse(href).query)
        uddg = parsed.get("uddg", [""])[0]
        if uddg:
            return urllib.parse.unquote(uddg)
    return href


def _search_duckduckgo(query: str, limit: int) -> list[dict]:
    url = "https://html.duckduckgo.com/html/?" + urllib.parse.urlencode({"q": query})
    html = _fetch_text(url)
    out = []
    blocks = re.split(r'<div class="result\s', html)
    for block in blocks[1 : limit + 3]:
        link_m = re.search(r'class="result__a"[^>]*href="([^"]+)"[^>]*>(.*?)</a>', block, re.DOTALL)
        snip_m = re.search(r'class="result__snippet"[^>]*>(.*?)</(?:a|td|div)>', block, re.DOTALL)
        if not link_m:
            continue
        href = _unwrap_ddg_url(unescape(link_m.group(1)))
        title = re.sub(r"<[^>]+>", "", link_m.group(2))
        snippet = re.sub(r"<[^>]+>", "", snip_m.group(1)) if snip_m else ""
        hit = _normalize_result(title, href, snippet, "duckduckgo")
        if hit:
            out.append(hit)
        if len(out) >= limit:
            break
    return out


def web_search(query: str, limit: int = 6) -> list[dict]:
    query = " ".join((query or "").split())
    if not query:
        return []

    cache_key = f"{WEB_SEARCH_PROVIDER}:{query}:{limit}"
    now = time.time()
    cached = _CACHE.get(cache_key)
    if cached and now - cached[0] < _CACHE_TTL:
        return cached[1]

    provider = WEB_SEARCH_PROVIDER
    results: list[dict] = []

    try:
        if provider == "tavily" or (provider == "auto" and TAVILY_API_KEY):
            results = _search_tavily(query, limit)
        if not results and (provider == "serper" or (provider == "auto" and SERPER_API_KEY)):
            results = _search_serper(query, limit)
        if not results:
            results = _search_duckduckgo(query, limit)
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, WebResearchError):
        try:
            results = _search_duckduckgo(query, limit)
        except Exception:
            results = []

    _CACHE[cache_key] = (now, results)
    return results


def run_research_plan(queries: list[str], max_results_per_query: int = 4) -> list[dict]:
    seen_urls = set()
    aggregated = []
    for query in queries:
        for hit in web_search(query, max_results_per_query):
            url_key = hit["url"].lower().split("?")[0]
            if url_key in seen_urls:
                continue
            seen_urls.add(url_key)
            hit = {**hit, "query": query}
            aggregated.append(hit)
        time.sleep(0.35)
    return aggregated


def format_research_for_prompt(results: list[dict], max_items: int = 24) -> str:
    if not results:
        return (
            "Aucun résultat web récupéré (réseau ou rate-limit). "
            "Base ton analyse sur la fiche idée et signale explicitement le manque de preuves web."
        )
    lines = [f"Sources web consultées ({min(len(results), max_items)} résultats) :"]
    for i, row in enumerate(results[:max_items], 1):
        lines.append(
            f"{i}. [{row.get('source', 'web')}] {row.get('title')} — {row.get('snippet', '')[:220]}\n"
            f"   URL: {row.get('url')} (requête: {row.get('query', '')})"
        )
    return "\n".join(lines)
