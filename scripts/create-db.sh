#!/usr/bin/env bash
# Creates the physical PostgreSQL database for the DBS module only.
set -euo pipefail

DB_NAME="${DB_NAME:-easybuy_dbs}"

if command -v createdb >/dev/null 2>&1; then
  if createdb "$DB_NAME" 2>/dev/null; then
    echo "Created database: $DB_NAME"
  else
    echo "Database '$DB_NAME' already exists or could not be created."
    echo "If PostgreSQL is not running, start it first, then retry."
  fi
else
  echo "createdb not found. In psql run: CREATE DATABASE $DB_NAME;"
fi
