"""Handlers GET — un fichier par responsabilité, dispatch via router."""

import json
import urllib.error

from backend.services.auth import account_exists
from backend.services.items import find_item, list_items
from backend.services.ai_workspace import list_workspace
from backend.services.innovation_news import NewsApiError, fetch_innovation_news
from backend.services.posts import list_posts
from backend.services.social import get_conversation, list_conversations, list_people
from backend.services.user import stats_payload, user_payload


def bootstrap(ctx, _qs):
    ctx.ok(
        {
            "user": user_payload(),
            "stats": stats_payload(),
            "items": list_items(),
            "posts": list_posts(),
            "people": list_people(),
            "conversations": list_conversations(),
            "aiProjects": list_workspace(),
            "authenticated": ctx.user_id is not None,
            "accountExists": account_exists(),
        }
    )


def list_items_route(ctx, qs):
    kind = qs.get("kind", [None])[0]
    query = qs.get("q", [None])[0]
    mine = qs.get("mine", ["0"])[0] == "1"
    ctx.ok({"items": list_items(kind, query, mine=mine)})


def list_my_items_route(ctx, qs):
    kind = qs.get("kind", [None])[0]
    ctx.ok({"items": list_items(kind, mine=True)})


def list_posts_route(ctx, qs):
    filter_name = qs.get("filter", ["home"])[0]
    query = qs.get("q", [None])[0]
    ctx.ok({"posts": list_posts(filter_name, query)})


def list_people_route(ctx, _qs):
    ctx.ok({"people": list_people()})


def list_conversations_route(ctx, _qs):
    ctx.ok({"conversations": list_conversations()})


def get_item(ctx, _qs, item_id: int):
    item = find_item(item_id)
    if not item:
        return ctx.fail("Item not found", 404)
    ctx.ok({"item": item, "user": user_payload()})


def list_ai_workspace_route(ctx, _qs):
    ctx.ok({"projects": list_workspace()})


def innovation_news_route(ctx, qs):
    query = qs.get("q", [None])[0]
    limit_raw = qs.get("limit", ["20"])[0]
    try:
        limit = int(limit_raw)
    except (TypeError, ValueError):
        limit = 20
    try:
        articles = fetch_innovation_news(query=query, limit=limit)
    except NewsApiError as exc:
        return ctx.fail(str(exc), 503)
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        return ctx.fail("Impossible de joindre le fournisseur d'actualités.", 502)

    from backend.config import NEWS_PROVIDER

    ctx.ok({"articles": articles, "provider": NEWS_PROVIDER})


def get_conversation_route(ctx, _qs, conversation_id: int):
    conversation = get_conversation(conversation_id)
    if not conversation:
        return ctx.fail("Conversation not found", 404)
    ctx.ok({"conversation": conversation})
