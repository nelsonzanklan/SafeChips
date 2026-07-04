from backend.config import SAFECHIPS_DEMO_DATA
from backend.db import db
from backend.schema import (
    upgrade_challenge_schema,
    upgrade_comment_threads_schema,
    upgrade_overview_schema,
    upgrade_posts_schema,
    upgrade_social_schema,
    upgrade_stack_schema,
    upgrade_audience_schema,
    upgrade_need_solutions_schema,
    upgrade_innovation_news_schema,
    upgrade_publish_schema,
    upgrade_auth_schema,
    upgrade_ai_workspace_schema,
    upgrade_indexes_schema,
)
from backend.seed_minimal import seed_minimal_user
from backend.seed_core import seed
from backend.seed_enriched import seed_enriched
from backend.seed_news import patch_news_images, seed_news, seed_news_demo_long
from backend.seed_overview import seed_overview
from backend.seed_project_demo import seed_project_demo
from backend.seed_social import seed_social
from backend.services.ai_workspace import ensure_default_workspace

def migrate():
    with db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                handle TEXT NOT NULL UNIQUE,
                role TEXT NOT NULL DEFAULT 'builder',
                chips INTEGER NOT NULL DEFAULT 120,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                kind TEXT NOT NULL CHECK(kind IN ('idea', 'need')),
                slug TEXT NOT NULL UNIQUE,
                title TEXT NOT NULL,
                summary TEXT NOT NULL,
                target TEXT NOT NULL DEFAULT '',
                problem TEXT NOT NULL DEFAULT '',
                solution TEXT NOT NULL DEFAULT '',
                category TEXT NOT NULL DEFAULT 'General',
                status TEXT NOT NULL DEFAULT 'validation',
                price_hint TEXT NOT NULL DEFAULT '',
                looking_for TEXT NOT NULL DEFAULT '',
                creator_id INTEGER NOT NULL,
                score INTEGER NOT NULL DEFAULT 36,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (creator_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS signals (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                item_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                type TEXT NOT NULL,
                strength INTEGER NOT NULL DEFAULT 1,
                note TEXT NOT NULL DEFAULT '',
                price TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS comments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                item_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                mode TEXT NOT NULL DEFAULT 'challenge',
                body TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                item_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                report_type TEXT NOT NULL DEFAULT 'challenge',
                summary TEXT NOT NULL,
                strengths TEXT NOT NULL,
                risks TEXT NOT NULL,
                next_steps TEXT NOT NULL,
                score_clarity INTEGER NOT NULL,
                score_demand INTEGER NOT NULL,
                score_risk INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS follows (
                follower_id INTEGER NOT NULL,
                following_id INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                PRIMARY KEY (follower_id, following_id),
                FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS item_votes (
                item_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                PRIMARY KEY (item_id, user_id),
                FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS posts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                item_id INTEGER,
                kind TEXT NOT NULL DEFAULT 'update',
                body TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS post_votes (
                post_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                value INTEGER NOT NULL CHECK(value IN (-1, 1)),
                created_at TEXT NOT NULL,
                PRIMARY KEY (post_id, user_id),
                FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS post_replies (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                post_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                body TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS conversations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL DEFAULT '',
                updated_at TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS conversation_members (
                conversation_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                PRIMARY KEY (conversation_id, user_id),
                FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                conversation_id INTEGER NOT NULL,
                sender_id INTEGER NOT NULL,
                body TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
                FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
            );
            """
        )
        upgrade_social_schema(conn)
        seed_minimal_user(conn)
        if SAFECHIPS_DEMO_DATA:
            seed(conn)
        upgrade_social_schema(conn)
        if SAFECHIPS_DEMO_DATA:
            seed_social(conn)
        upgrade_challenge_schema(conn)
        upgrade_comment_threads_schema(conn)
        upgrade_overview_schema(conn)
        upgrade_stack_schema(conn)
        upgrade_audience_schema(conn)
        upgrade_need_solutions_schema(conn)
        if SAFECHIPS_DEMO_DATA:
            seed_enriched(conn)
        upgrade_posts_schema(conn)
        if SAFECHIPS_DEMO_DATA:
            seed_news(conn)
            patch_news_images(conn)
            seed_news_demo_long(conn)
            seed_project_demo(conn)
            seed_overview(conn)
        upgrade_innovation_news_schema(conn)
        upgrade_publish_schema(conn)
        upgrade_auth_schema(conn)
    with db() as conn:
        upgrade_ai_workspace_schema(conn)
        upgrade_indexes_schema(conn)
    if SAFECHIPS_DEMO_DATA:
        from backend.services.ai_workspace import ensure_workspace_for_items
        ensure_workspace_for_items(1)

