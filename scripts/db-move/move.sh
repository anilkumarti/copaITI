#!/bin/bash
# Moves the COPA ITI Prep database from one Supabase project to another (Seoul -> Mumbai).
# Connection strings come from a private file outside the repo (default ~/.copa-db-move.env, chmod 600):
#   OLD_DB_URL=postgresql://...   (the project being left)
#   NEW_DB_URL=postgresql://...   (the new, empty project)
# Dumps hold students' data, so they are written outside the repo too (default ~/copa-db-move).
# Usage: move.sh check | dump | restore | compare | all
set -euo pipefail
ENV_FILE="${COPA_MOVE_ENV:-$HOME/.copa-db-move.env}"
OUT="${COPA_MOVE_DIR:-$HOME/copa-db-move}"
export PATH="/opt/homebrew/opt/libpq/bin:/usr/local/opt/libpq/bin:$PATH"
HERE="$(cd "$(dirname "$0")" && pwd)"

[ -f "$ENV_FILE" ] || { echo "Missing $ENV_FILE (see scripts/db-move/README.md)"; exit 1; }
set -a; . "$ENV_FILE"; set +a
: "${OLD_DB_URL:?OLD_DB_URL is empty in $ENV_FILE}"
mkdir -p "$OUT"; chmod 700 "$OUT"

need_new() { : "${NEW_DB_URL:?NEW_DB_URL is empty in $ENV_FILE}"; }
q() { psql "$1" -X -q -At -v ON_ERROR_STOP=1 -c "$2"; }

check() {
  echo "pg_dump: $(pg_dump --version)"
  echo "old: $(q "$OLD_DB_URL" "select current_setting('server_version')")"
  if [ -n "${NEW_DB_URL:-}" ]; then
    echo "new: $(q "$NEW_DB_URL" "select current_setting('server_version')")"
    echo "new public tables (should be 0 before restore): $(q "$NEW_DB_URL" "select count(*) from information_schema.tables where table_schema='public'")"
  fi
}

dump() {
  echo "Dumping the public schema, its data and the sign-in users to $OUT ..."
  pg_dump "$OLD_DB_URL" --schema-only --schema=public --no-owner --quote-all-identifiers -f "$OUT/schema.sql"
  # The public schema already exists in every new project.
  sed -i '' -e '/^CREATE SCHEMA "public";$/d' -e '/^COMMENT ON SCHEMA "public"/d' "$OUT/schema.sql"
  pg_dump "$OLD_DB_URL" --data-only --schema=public --quote-all-identifiers -f "$OUT/data_public.sql"
  pg_dump "$OLD_DB_URL" --data-only --table=auth.users --table=auth.identities --quote-all-identifiers -f "$OUT/data_auth.sql"
  # Triggers on auth.users (the one that makes a profile for each new student) live outside public.
  q "$OLD_DB_URL" "select pg_get_triggerdef(t.oid) || ';' from pg_trigger t where t.tgrelid = 'auth.users'::regclass and not t.tgisinternal" > "$OUT/auth_triggers.sql"
  chmod 600 "$OUT"/*.sql
  psql "$OLD_DB_URL" -X -q -At -f "$HERE/counts.sql" > "$OUT/counts_old.txt"
  ls -la "$OUT"
  echo "Auth triggers:"; cat "$OUT/auth_triggers.sql"
}

restore() {
  need_new
  [ "$(q "$NEW_DB_URL" "select count(*) from information_schema.tables where table_schema='public'")" = "0" ] || { echo "The new project already has tables in public. Stopping."; exit 1; }
  echo "Restoring into the new project ..."
  psql "$NEW_DB_URL" -X -q -v ON_ERROR_STOP=1 --single-transaction \
    -f "$OUT/schema.sql" \
    -f "$OUT/auth_triggers.sql" \
    -c 'set session_replication_role = replica' \
    -f "$OUT/data_auth.sql" \
    -f "$OUT/data_public.sql"
  echo "Restored."
}

compare() {
  need_new
  psql "$OLD_DB_URL" -X -q -At -f "$HERE/counts.sql" > "$OUT/counts_old.txt"
  psql "$NEW_DB_URL" -X -q -At -f "$HERE/counts.sql" > "$OUT/counts_new.txt"
  if diff "$OUT/counts_old.txt" "$OUT/counts_new.txt"; then
    echo "MATCH: $(wc -l < "$OUT/counts_old.txt" | tr -d ' ') rows of counts are the same in both projects."
  else
    echo "DIFFERENT: see the lines above (< old, > new)."; exit 1
  fi
}

case "${1:-}" in
  check) check ;;
  dump) dump ;;
  restore) restore ;;
  compare) compare ;;
  all) check; dump; restore; compare ;;
  *) echo "Usage: $0 check | dump | restore | compare | all"; exit 1 ;;
esac
