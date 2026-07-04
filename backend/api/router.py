"""Dispatch central GET/POST vers les handlers enregistrés."""

from urllib.parse import parse_qs

from backend.api.response import ApiContext
from backend.api.routes import GET_EXACT, GET_PATTERNS, POST_EXACT, POST_PATTERNS
from backend.services.auth import user_for_token
from backend.services.current_user import clear_current_user, set_current_user


def _begin(ctx: ApiContext) -> None:
    """Résout l'utilisateur courant depuis le token et l'expose pour la requête."""
    user_id = user_for_token(ctx.token())
    ctx.user_id = user_id
    set_current_user(user_id)


def dispatch_get(handler, parsed) -> None:
    ctx = ApiContext(handler)
    _begin(ctx)
    try:
        qs = parse_qs(parsed.query)
        path = parsed.path

        for route in GET_EXACT:
            if path == route.path:
                return route.handler(ctx, qs)

        for route in GET_PATTERNS:
            match = route.pattern.match(path)
            if match:
                return route.handler(ctx, qs, int(match.group(1)))

        ctx.fail("Not found", 404)
    finally:
        clear_current_user()


def dispatch_post(handler, parsed, data: dict) -> None:
    ctx = ApiContext(handler)
    _begin(ctx)
    try:
        path = parsed.path

        for route in POST_EXACT:
            if path == route.path:
                return route.handler(ctx, data)

        for route in POST_PATTERNS:
            match = route.pattern.match(path)
            if match:
                return route.handler(ctx, data, int(match.group(1)))

        ctx.fail("Not found", 404)
    finally:
        clear_current_user()
