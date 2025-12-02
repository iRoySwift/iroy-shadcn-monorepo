#!/usr/bin/env bash
set -euo pipefail

# Reset public schema tables and restore schema + data from backups.
# Uses DATABASE_URL from environment.

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "DATABASE_URL is required" >&2
  exit 1
fi

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
BACKUP_DIR="${ROOT_DIR}/apps/web/backup"
SCHEMA_SQL="${BACKUP_DIR}/public-schema-backup.sql"
DATA_SQL="${BACKUP_DIR}/public-data-backup.sql"

if [[ ! -f "${SCHEMA_SQL}" ]] || [[ ! -f "${DATA_SQL}" ]]; then
  echo "Backup files not found in ${BACKUP_DIR}" >&2
  exit 1
fi

echo "Dropping existing tables in public schema..."
psql "${DATABASE_URL}" <<'SQL'
DO $$
DECLARE
  r RECORD;
BEGIN
  -- Drop all tables in public (cascades FKs)
  FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
    EXECUTE format('DROP TABLE IF EXISTS public.%I CASCADE;', r.tablename);
  END LOOP;
  -- Drop enums used by app (ignore failures)
  BEGIN
    DROP TYPE IF EXISTS public.dict_status CASCADE;
    DROP TYPE IF EXISTS public.menu_type CASCADE;
    DROP TYPE IF EXISTS public.admin_status CASCADE;
    DROP TYPE IF EXISTS public.role_status CASCADE;
    DROP TYPE IF EXISTS public.admin_role CASCADE;
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
END$$;
SQL

echo "Restoring schema from ${SCHEMA_SQL}..."
psql "${DATABASE_URL}" -f "${SCHEMA_SQL}"

echo "Restoring data from ${DATA_SQL} (disabling triggers for FK cycles)..."
psql "${DATABASE_URL}" <<'SQL'
SET session_replication_role = replica;
\i 'apps/web/backup/public-data-backup.sql'
SET session_replication_role = DEFAULT;
SQL

echo "Done."
