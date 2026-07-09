import os
from pathlib import Path

import psycopg


ROOT = Path(__file__).resolve().parent
SCHEMA_SQL = ROOT / "schema.sql"
SEED_SQL = ROOT / "seed.sql"


def connection_string() -> str:
    return os.getenv("DATABASE_URL", "postgresql://postgres@localhost:5432/meeting")


def run_file(connection: psycopg.Connection, path: Path) -> None:
    with path.open("r", encoding="utf-8") as handle:
        connection.execute(handle.read())


def table_counts(connection: psycopg.Connection) -> dict[str, int]:
    tables = [
        "users",
        "role_permissions",
        "user_sessions",
        "google_oauth_tokens",
        "meetings",
        "meeting_attendees",
        "meeting_attachments",
        "calendar_events",
        "conflict_reports",
        "notifications",
        "email_outbox",
        "activity_logs",
    ]
    counts: dict[str, int] = {}
    for table in tables:
        counts[table] = connection.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
    return counts


def main() -> None:
    with psycopg.connect(connection_string(), autocommit=True) as connection:
        run_file(connection, SCHEMA_SQL)
        run_file(connection, SEED_SQL)
        counts = table_counts(connection)

    print("Database loaded successfully.")
    for table, count in counts.items():
        print(f"{table}: {count}")


if __name__ == "__main__":
    main()
