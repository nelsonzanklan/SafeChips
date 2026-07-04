"""Handlers POST — mutations métier."""

from backend.services.account import (
    change_password as account_change_password,
    delete_account as account_delete,
    update_profile as account_update_profile,
)
from backend.services.auth import login as auth_login, logout as auth_logout, signup as auth_signup
from backend.services.ai import run_ai_challenge
from backend.services.ai_assistant import complete_ai
from backend.services.openai_client import OpenAIError
from backend.services.ai_workspace import (
    archive_chat,
    archive_project,
    chat_owner,
    create_chat,
    create_project,
    delete_chat,
    delete_project,
    get_project,
    list_workspace,
    project_owner,
    update_chat,
    update_project,
)
from backend.services.items import add_comment, add_need_proposal, add_signal, create_item, set_item_publish_status, toggle_comment_vote, toggle_item_vote, update_audience, update_stack
from backend.services.posts import add_post_reply, create_post, vote_post
from backend.services.social import add_message, list_conversations, list_people, start_conversation, toggle_follow
from backend.services.user import stats_payload, topup_chips, user_payload


def signup_route(ctx, data):
    result, error = auth_signup(data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"token": result["token"], "user": user_payload(result["user_id"])}, 201)


def login_route(ctx, data):
    result, error = auth_login(data)
    if error:
        return ctx.fail(error, 401)
    ctx.ok({"token": result["token"], "user": user_payload(result["user_id"])})


def logout_route(ctx, _data):
    auth_logout(ctx.token())
    ctx.ok({"ok": True})


def update_profile_route(ctx, data):
    if not ctx.require_user():
        return
    user, error = account_update_profile(data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"user": user})


def change_password_route(ctx, data):
    if not ctx.require_user():
        return
    _, error = account_change_password(data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"ok": True})


def delete_account_route(ctx, _data):
    if not ctx.require_user():
        return
    _, error = account_delete()
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"ok": True})


def create_item_route(ctx, data):
    if not ctx.require_user():
        return
    item, error = create_item(data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"item": item, "stats": stats_payload()}, 201)


def create_post_route(ctx, data):
    if not ctx.require_user():
        return
    post, error = create_post(data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"post": post, "stats": stats_payload()}, 201)


def start_conversation_route(ctx, data):
    if not ctx.require_user():
        return
    conversation, error = start_conversation(data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"conversation": conversation, "conversations": list_conversations()}, 201)


def add_signal_route(ctx, data, item_id: int):
    if not ctx.require_user():
        return
    item, error = add_signal(item_id, data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"item": item, "stats": stats_payload()})


def vote_item_route(ctx, _data, item_id: int):
    if not ctx.require_user():
        return
    item, error = toggle_item_vote(item_id)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"item": item, "stats": stats_payload()})


def add_comment_route(ctx, data, item_id: int):
    if not ctx.require_user():
        return
    item, error = add_comment(item_id, data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"item": item, "stats": stats_payload()})


def vote_comment_route(ctx, _data, comment_id: int):
    if not ctx.require_user():
        return
    item, error = toggle_comment_vote(comment_id)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"item": item, "stats": stats_payload()})


def ai_challenge_route(ctx, _data, item_id: int):
    if not ctx.require_user():
        return
    item, error = run_ai_challenge(item_id)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"item": item, "user": user_payload(), "stats": stats_payload()})


def update_stack_route(ctx, data, item_id: int):
    if not ctx.require_user():
        return
    item, error = update_stack(item_id, data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"item": item, "stats": stats_payload()})


def update_audience_route(ctx, data, item_id: int):
    if not ctx.require_user():
        return
    item, error = update_audience(item_id, data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"item": item, "stats": stats_payload()})


def add_need_proposal_route(ctx, data, item_id: int):
    if not ctx.require_user():
        return
    item, error = add_need_proposal(item_id, data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"item": item, "stats": stats_payload()})


def vote_post_route(ctx, data, post_id: int):
    if not ctx.require_user():
        return
    post, error = vote_post(post_id, data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"post": post, "stats": stats_payload()})


def reply_post_route(ctx, data, post_id: int):
    if not ctx.require_user():
        return
    post, error = add_post_reply(post_id, data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"post": post, "stats": stats_payload()})


def follow_user_route(ctx, _data, user_id: int):
    if not ctx.require_user():
        return
    person, error = toggle_follow(user_id)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"person": person, "people": list_people(), "stats": stats_payload()})


def send_message_route(ctx, data, conversation_id: int):
    if not ctx.require_user():
        return
    conversation, error = add_message(conversation_id, data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok(
        {
            "conversation": conversation,
            "conversations": list_conversations(),
            "stats": stats_payload(),
        }
    )


def topup_chips_route(ctx, data):
    if not ctx.require_user():
        return
    user, error = topup_chips(data)
    if error:
        return ctx.fail(error, 400)
    ctx.ok({"user": user})


def create_ai_project_route(ctx, data):
    if not ctx.require_user():
        return
    project = create_project(data)
    ctx.ok({"project": project}, 201)


def create_ai_chat_route(ctx, data, project_id: int):
    if not ctx.require_user():
        return
    if project_owner(project_id) != ctx.user_id:
        return ctx.fail("Projet introuvable", 404)
    chat = create_chat(project_id, data)
    ctx.ok({"chat": chat, "project": get_project(project_id)}, 201)


def update_ai_chat_route(ctx, data, chat_id: int):
    if not ctx.require_user():
        return
    if chat_owner(chat_id) != ctx.user_id:
        return ctx.fail("Chat introuvable", 404)
    if data.get("delete"):
        error = delete_chat(chat_id)
        if error:
            return ctx.fail(error, 404)
        return ctx.ok({"projects": list_workspace()})
    if "archived" in data:
        projects, error = archive_chat(chat_id, bool(data.get("archived")))
        if error:
            return ctx.fail(error, 404)
        return ctx.ok({"projects": projects})
    chat, error = update_chat(chat_id, data)
    if error:
        return ctx.fail(error, 404)
    ctx.ok({"chat": chat})


def update_ai_project_route(ctx, data, project_id: int):
    if not ctx.require_user():
        return
    if project_owner(project_id) != ctx.user_id:
        return ctx.fail("Projet introuvable", 404)
    if data.get("delete"):
        error = delete_project(project_id)
        if error:
            return ctx.fail(error, 404)
        return ctx.ok({"projects": list_workspace()})
    if "archived" in data:
        projects, error = archive_project(project_id, bool(data.get("archived")))
        if error:
            return ctx.fail(error, 404)
        return ctx.ok({"projects": projects})
    project, error = update_project(project_id, data)
    if error:
        return ctx.fail(error, 404)
    ctx.ok({"project": project})


def ai_complete_route(ctx, data):
    if not ctx.require_user():
        return
    prompt = (data.get("prompt") or "").strip()
    task = (data.get("task") or "chat").strip()
    if task != "copilot" and not prompt:
        return ctx.fail("prompt requis", 400)
    try:
        reply = complete_ai(
            task=task,
            prompt=prompt,
            item=data.get("item"),
            mode=data.get("mode") or "brutal",
            canvas_summary=data.get("canvas_summary"),
            change=data.get("change"),
            include_news=bool(data.get("include_news")),
            news_query=data.get("news_query"),
            conversation=data.get("conversation"),
            category=data.get("category"),
        )
    except OpenAIError as exc:
        return ctx.fail(str(exc), 503)
    ctx.ok({"reply": reply, "model": data.get("model") or "openai"})


def set_item_publish_route(ctx, data, item_id: int):
    if not ctx.require_user():
        return
    status = (data.get("publish_status") or "").strip()
    item, error = set_item_publish_status(item_id, status)
    if error:
        return ctx.fail(error, 400 if error != "Forbidden" else 403)
    ctx.ok({"item": item, "stats": stats_payload()})
