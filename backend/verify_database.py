import os

import psycopg


def main() -> None:
    database_url = os.getenv("DATABASE_URL", "postgresql://postgres@localhost:5432/meeting")
    with psycopg.connect(database_url) as connection:
        tables = connection.execute(
            """
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
            ORDER BY table_name
            """
        ).fetchall()

    print("Tables in public schema:")
    for (table_name,) in tables:
        print(table_name)


if __name__ == "__main__":
    main()
