#!/usr/bin/env bash
# Applies the migration to a throwaway Postgres cluster and runs the RLS checks.
# Needs the Postgres server binaries (initdb, pg_ctl); no Docker or Supabase.
set -euo pipefail
cd "$(dirname "$0")/.."
for d in /usr/lib/postgresql/*/bin; do [ -d "$d" ] && PATH="$d:$PATH"; done
work=$(mktemp -d); run=()
if [ "$(id -u)" = 0 ]; then chown postgres "$work"; run=(runuser -u postgres --); fi # initdb refuses root
as() { "${run[@]}" env PATH="$PATH" "$@"; }
trap 'as pg_ctl -D "$work/db" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$work"' EXIT
as initdb -D "$work/db" -A trust -U postgres >/dev/null
as pg_ctl -D "$work/db" -o "-k $work -c listen_addresses='' -c wal_level=logical" -l "$work/log" -w start >/dev/null
sql() { cat "$1" | as psql -h "$work" -U postgres -v ON_ERROR_STOP=1 -q 2>&1 | sed 's/^NOTICE:  //'; }
sql supabase/tests/stub.sql
for f in supabase/migrations/*.sql; do sql "$f"; done
sql supabase/tests/rls.sql
echo "RLS checks passed"
