#!/bin/bash
# Moves the COPA ITI Prep database from one Supabase project to another (Seoul -> Mumbai).
# Connections come from a private file outside the repo (default ~/.copa-db-move.env, chmod 600):
#   OLD_DB_URL=postgresql://user@host:5432/postgres   OLD_DB_PASSWORD=...   (the project being left)
#   NEW_DB_URL=postgresql://user@host:5432/postgres   NEW_DB_PASSWORD=...   (the new, empty project)
# Passwords sit on their own lines, so symbols in them need no escaping; they reach Postgres as PGPASSWORD.
# Dumps hold students' data, so they are written outside the repo too (default ~/copa-db-move).
# Usage: move.sh check | dump | restore | compare | all
set -euo pipefail
ENV_FILE="${COPA_MOVE_ENV:-$HOME/.copa-db-move.env}"
OUT="${COPA_MOVE_DIR:-$HOME/copa-db-move}"
export PATH="/opt/homebrew/opt/libpq/bin:/usr/local/opt/libpq/bin:$PATH"
HERE="$(cd "$(dirname "$0")" && pwd)"

[ -f "$ENV_FILE" ] || { echo "Missing $ENV_FILE (see scripts/db-move/README.md)"; exit 1; }
# Read KEY=value lines literally (no shell expansion), so any character can appear in a password.
while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in ''|'#'*) continue ;; esac
  key="${line%%=*}"; val="${line#*=}"
  case "$key" in OLD_DB_URL|OLD_DB_PASSWORD|NEW_DB_URL|NEW_DB_PASSWORD) printf -v "$key" '%s' "$val" ;; esac
done < "$ENV_FILE"
: "${OLD_DB_URL:?OLD_DB_URL is empty in $ENV_FILE}"
mkdir -p "$OUT"; chmod 700 "$OUT"

need_new() { : "${NEW_DB_URL:?NEW_DB_URL is empty in $ENV_FILE}"; }
# Runs a command with the password of whichever project the URL belongs to.
pw() { if [ "$1" = "${NEW_DB_URL:-}" ]; then echo "${NEW_DB_PASSWORD:-}"; else echo "${OLD_DB_PASSWORD:-}"; fi; }
psql() { local url="$1"; shift; PGPASSWORD="$(pw "$url")" command psql "$url" "$@"; }
pg_dump() { local url="$1"; shift; PGPASSWORD="$(pw "$url")" command pg_dump "$url" "$@"; }
q() { psql "$1" -X -q -At -v ON_ERROR_STOP=1 -c "$2"; }

check() {
  echo "pg_dump: $(command pg_dump --version)"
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
  # Default privileges of Supabase's own admin role are set by Supabase in every project and cannot be changed by us.
  sed -i '' -e '/^CREATE SCHEMA "public";$/d' -e '/^COMMENT ON SCHEMA "public"/d' \
    -e '/^ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin"/d' "$OUT/schema.sql"
  pg_dump "$OLD_DB_URL" --data-only --schema=public --quote-all-identifiers -f "$OUT/data_public.sql"
  pg_dump "$OLD_DB_URL" --data-only --table=auth.users --table=auth.identities --quote-all-identifiers -f "$OUT/data_auth.sql"
  # Triggers on auth.users (the one that makes a profile for each new student) live outside public.
  # An empty search_path makes Postgres write every name with its schema (public.handle_new_user).
  q "$OLD_DB_URL" "set search_path = ''; select pg_get_triggerdef(t.oid) || ';' from pg_trigger t where t.tgrelid = 'auth.users'::regclass and not t.tgisinternal" > "$OUT/auth_triggers.sql"
  chmod 600 "$OUT"/*.sql
  psql "$OLD_DB_URL" -X -q -At -f "$HERE/counts.sql" > "$OUT/counts_old.txt"
  ls -la "$OUT"
  echo "Auth triggers:"; cat "$OUT/auth_triggers.sql"
}

restore() {
  need_new
  [ "$(q "$NEW_DB_URL" "select count(*) from information_schema.tables where table_schema='public'")" = "0" ] || { echo "The new project already has tables in public. Stopping."; exit 1; }
  echo "Restoring into the new project ..."
  # A new project grants anon, authenticated and service_role rights on every table it creates. The dump assumes
  # objects start owner-only and then adds the old project's exact grants, so those defaults are cleared first.
  # The dump ends by setting the old project's own defaults again.
  psql "$NEW_DB_URL" -X -q -v ON_ERROR_STOP=1 --single-transaction \
    -c 'alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated, service_role' \
    -c 'alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated, service_role' \
    -c 'alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated, service_role' \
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
