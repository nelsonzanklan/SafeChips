def ensure_column(conn, table, column, definition):
    columns = [row["name"] for row in conn.execute(f"PRAGMA table_info({table})").fetchall()]
    if column not in columns:
        conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {definition}")


def upgrade_challenge_schema(conn):
    ensure_column(conn, "reports", "challenge_data", "TEXT NOT NULL DEFAULT '{}'")
    ensure_column(conn, "reports", "viability_score", "INTEGER NOT NULL DEFAULT 0")

def upgrade_comment_threads_schema(conn):
    ensure_column(conn, "comments", "parent_id", "INTEGER")
    ensure_column(conn, "comments", "section_key", "TEXT NOT NULL DEFAULT ''")
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS comment_votes (
            comment_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            PRIMARY KEY (comment_id, user_id),
            FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        """
    )


def upgrade_overview_schema(conn):
    ensure_column(conn, "items", "overview_data", "TEXT NOT NULL DEFAULT '{}'")
    ensure_column(conn, "items", "image_url", "TEXT NOT NULL DEFAULT ''")


def upgrade_stack_schema(conn):
    ensure_column(conn, "items", "stack_data", "TEXT NOT NULL DEFAULT '{}'")


def upgrade_audience_schema(conn):
    ensure_column(conn, "items", "audience_data", "TEXT NOT NULL DEFAULT '{}'")


def upgrade_need_solutions_schema(conn):
    ensure_column(conn, "items", "need_solutions_data", "TEXT NOT NULL DEFAULT '{}'")


def upgrade_publish_schema(conn):
    ensure_column(conn, "items", "publish_status", "TEXT NOT NULL DEFAULT 'published'")


def upgrade_auth_schema(conn):
    ensure_column(conn, "users", "email", "TEXT NOT NULL DEFAULT ''")
    ensure_column(conn, "users", "password_hash", "TEXT NOT NULL DEFAULT ''")
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS sessions (
            token TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """
    )


def upgrade_indexes_schema(conn):
    """Index secondaires + email unique — nécessaires dès quelques milliers de lignes."""
    try:
        conn.execute(
            "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email != ''"
        )
    except Exception:
        # Doublons d'email pré-existants : on n'interrompt pas la migration.
        pass
    statements = (
        "CREATE INDEX IF NOT EXISTS idx_items_creator ON items(creator_id)",
        "CREATE INDEX IF NOT EXISTS idx_items_publish ON items(publish_status)",
        "CREATE INDEX IF NOT EXISTS idx_signals_item ON signals(item_id)",
        "CREATE INDEX IF NOT EXISTS idx_comments_item ON comments(item_id)",
        "CREATE INDEX IF NOT EXISTS idx_posts_user ON posts(user_id)",
        "CREATE INDEX IF NOT EXISTS idx_posts_item ON posts(item_id)",
        "CREATE INDEX IF NOT EXISTS idx_item_votes_user ON item_votes(user_id)",
        "CREATE INDEX IF NOT EXISTS idx_post_votes_user ON post_votes(user_id)",
        "CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows(follower_id)",
        "CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id)",
        "CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id)",
        "CREATE INDEX IF NOT EXISTS idx_convmembers_user ON conversation_members(user_id)",
        "CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)",
        "CREATE INDEX IF NOT EXISTS idx_ai_projects_user ON ai_projects(user_id)",
        "CREATE INDEX IF NOT EXISTS idx_ai_chats_project ON ai_chats(project_id)",
    )
    for stmt in statements:
        conn.execute(stmt)


def upgrade_innovation_news_schema(conn):
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS innovation_articles (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            excerpt TEXT NOT NULL,
            url TEXT NOT NULL,
            source TEXT NOT NULL,
            category TEXT NOT NULL,
            published_at TEXT NOT NULL,
            points INTEGER NOT NULL DEFAULT 0,
            fetched_at TEXT NOT NULL
        )
        """
    )


def upgrade_ai_workspace_schema(conn):
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS ai_projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            item_id INTEGER,
            title TEXT NOT NULL,
            privacy_mode INTEGER NOT NULL DEFAULT 0,
            phase TEXT NOT NULL DEFAULT 'context',
            canvas_json TEXT NOT NULL DEFAULT '[]',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS ai_chats (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id INTEGER NOT NULL,
            title TEXT NOT NULL DEFAULT 'New chat',
            messages_json TEXT NOT NULL DEFAULT '[]',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (project_id) REFERENCES ai_projects(id) ON DELETE CASCADE
        );
        """
    )
    ensure_column(conn, "ai_projects", "archived", "INTEGER NOT NULL DEFAULT 0")
    ensure_column(conn, "ai_projects", "goal", "TEXT NOT NULL DEFAULT ''")
    ensure_column(conn, "ai_chats", "archived", "INTEGER NOT NULL DEFAULT 0")
    ensure_column(conn, "ai_chats", "category", "TEXT NOT NULL DEFAULT ''")


def upgrade_posts_schema(conn):
    ensure_column(conn, "posts", "title", "TEXT NOT NULL DEFAULT ''")
    ensure_column(conn, "posts", "excerpt", "TEXT NOT NULL DEFAULT ''")
    ensure_column(conn, "posts", "category", "TEXT NOT NULL DEFAULT 'General'")
    ensure_column(conn, "posts", "image_url", "TEXT NOT NULL DEFAULT ''")
    ensure_column(conn, "posts", "source", "TEXT NOT NULL DEFAULT ''")

def upgrade_social_schema(conn):
    ensure_column(conn, "users", "headline", "TEXT NOT NULL DEFAULT ''")
    ensure_column(conn, "users", "bio", "TEXT NOT NULL DEFAULT ''")
    ensure_column(conn, "users", "location", "TEXT NOT NULL DEFAULT ''")
    ensure_column(conn, "users", "website", "TEXT NOT NULL DEFAULT ''")
    ensure_column(conn, "users", "avatar", "TEXT NOT NULL DEFAULT ''")
    profiles = [
        (
            "Founder building SafeChips",
            "Je construis le reseau ou les idees deviennent des preuves, des relations et des decisions.",
            "Paris",
            "safechips.local",
            "NZ",
            1,
        ),
        (
            "Product strategist",
            "J'aide les equipes a transformer les signaux faibles en vrais tests marche.",
            "Lyon",
            "maya.studio",
            "MC",
            2,
        ),
        (
            "Developer tools builder",
            "Je construis des outils pour les maintainers et les equipes frontend.",
            "Berlin",
            "samir.dev",
            "SK",
            3,
        ),
        (
            "Student founder",
            "Je teste des produits education, commerce local et IA.",
            "Marseille",
            "lea.build",
            "LM",
            4,
        ),
    ]
    conn.executemany(
        """
        UPDATE users
        SET headline = CASE WHEN headline = '' THEN ? ELSE headline END,
            bio = CASE WHEN bio = '' THEN ? ELSE bio END,
            location = CASE WHEN location = '' THEN ? ELSE location END,
            website = CASE WHEN website = '' THEN ? ELSE website END,
            avatar = CASE WHEN avatar = '' THEN ? ELSE avatar END
        WHERE id = ?
        """,
        profiles,
    )

