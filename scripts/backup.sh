#!/bin/sh
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

if [ -f "$PROJECT_DIR/.env" ]; then
  set -a
  . "$PROJECT_DIR/.env"
  set +a
fi

: "${POSTGRES_DB:?POSTGRES_DB fehlt. Bitte .env prüfen.}"
: "${POSTGRES_USER:?POSTGRES_USER fehlt. Bitte .env prüfen.}"

PROJECT_ROOT="${PROJECT_ROOT:-$PROJECT_DIR}"
OUT_DIR="${1:-$PROJECT_ROOT/backups}"
STAMP="$(date +%Y%m%d-%H%M%S)"
FILE="$OUT_DIR/rathaus-game-$STAMP.dump"

mkdir -p "$OUT_DIR"
cd "$PROJECT_DIR"

echo "Erstelle PostgreSQL-Backup nach: $FILE"
docker compose exec -T db pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc > "$FILE"

if [ ! -s "$FILE" ]; then
  echo "FEHLER: Backup-Datei ist leer." >&2
  rm -f "$FILE"
  exit 1
fi

echo "Backup erstellt: $FILE"
