"""
Registre des routes API — pour ajouter un endpoint :
1. Implémenter le handler dans get_handlers.py ou post_handlers.py
2. L'enregistrer ici
"""

import re
from dataclasses import dataclass
from typing import Callable

from backend.api import get_handlers, post_handlers

Handler = Callable


@dataclass(frozen=True)
class ExactRoute:
    path: str
    handler: Handler


@dataclass(frozen=True)
class PatternRoute:
    pattern: re.Pattern
    handler: Handler
    param: str


GET_EXACT: list[ExactRoute] = [
    ExactRoute("/api/bootstrap", get_handlers.bootstrap),
    ExactRoute("/api/items", get_handlers.list_items_route),
    ExactRoute("/api/items/mine", get_handlers.list_my_items_route),
    ExactRoute("/api/posts", get_handlers.list_posts_route),
    ExactRoute("/api/people", get_handlers.list_people_route),
    ExactRoute("/api/conversations", get_handlers.list_conversations_route),
    ExactRoute("/api/ai/workspace", get_handlers.list_ai_workspace_route),
    ExactRoute("/api/innovation-news", get_handlers.innovation_news_route),
]

GET_PATTERNS: list[PatternRoute] = [
    PatternRoute(re.compile(r"^/api/items/(\d+)$"), get_handlers.get_item, "item_id"),
    PatternRoute(re.compile(r"^/api/conversations/(\d+)$"), get_handlers.get_conversation_route, "conversation_id"),
]

POST_EXACT: list[ExactRoute] = [
    ExactRoute("/api/auth/signup", post_handlers.signup_route),
    ExactRoute("/api/auth/login", post_handlers.login_route),
    ExactRoute("/api/auth/logout", post_handlers.logout_route),
    ExactRoute("/api/account/profile", post_handlers.update_profile_route),
    ExactRoute("/api/account/password", post_handlers.change_password_route),
    ExactRoute("/api/account/delete", post_handlers.delete_account_route),
    ExactRoute("/api/items", post_handlers.create_item_route),
    ExactRoute("/api/posts", post_handlers.create_post_route),
    ExactRoute("/api/ai/projects", post_handlers.create_ai_project_route),
    ExactRoute("/api/conversations", post_handlers.start_conversation_route),
    ExactRoute("/api/chips/topup", post_handlers.topup_chips_route),
    ExactRoute("/api/ai/complete", post_handlers.ai_complete_route),
]

POST_PATTERNS: list[PatternRoute] = [
    PatternRoute(re.compile(r"^/api/items/(\d+)/publish$"), post_handlers.set_item_publish_route, "item_id"),
    PatternRoute(re.compile(r"^/api/items/(\d+)/signals$"), post_handlers.add_signal_route, "item_id"),
    PatternRoute(re.compile(r"^/api/items/(\d+)/vote$"), post_handlers.vote_item_route, "item_id"),
    PatternRoute(re.compile(r"^/api/items/(\d+)/comments$"), post_handlers.add_comment_route, "item_id"),
    PatternRoute(re.compile(r"^/api/comments/(\d+)/vote$"), post_handlers.vote_comment_route, "comment_id"),
    PatternRoute(re.compile(r"^/api/items/(\d+)/ai-challenge$"), post_handlers.ai_challenge_route, "item_id"),
    PatternRoute(re.compile(r"^/api/items/(\d+)/stack$"), post_handlers.update_stack_route, "item_id"),
    PatternRoute(re.compile(r"^/api/items/(\d+)/audience$"), post_handlers.update_audience_route, "item_id"),
    PatternRoute(re.compile(r"^/api/items/(\d+)/need-proposals$"), post_handlers.add_need_proposal_route, "item_id"),
    PatternRoute(re.compile(r"^/api/posts/(\d+)/vote$"), post_handlers.vote_post_route, "post_id"),
    PatternRoute(re.compile(r"^/api/posts/(\d+)/replies$"), post_handlers.reply_post_route, "post_id"),
    PatternRoute(re.compile(r"^/api/users/(\d+)/follow$"), post_handlers.follow_user_route, "user_id"),
    PatternRoute(re.compile(r"^/api/ai/projects/(\d+)/chats$"), post_handlers.create_ai_chat_route, "project_id"),
    PatternRoute(re.compile(r"^/api/ai/chats/(\d+)$"), post_handlers.update_ai_chat_route, "chat_id"),
    PatternRoute(re.compile(r"^/api/ai/projects/(\d+)$"), post_handlers.update_ai_project_route, "project_id"),
    PatternRoute(
        re.compile(r"^/api/conversations/(\d+)/messages$"),
        post_handlers.send_message_route,
        "conversation_id",
    ),
]
