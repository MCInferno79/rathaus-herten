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
FILE="${1:-}"

if [ -z "$FILE" ]; then
  echo "Aufruf: ./scripts/restore.sh /volume1/docker/h-spiel/backups/datei.dump" >&2
  exit 1
fi

case "$FILE" in
  /*) ;;
  *) FILE="$PROJECT_DIR/$FILE" ;;
esac

if [ ! -s "$FILE" ]; then
  echo "FEHLER: Backup-Datei nicht gefunden oder leer: $FILE" >&2
  exit 1
fi

cd "$PROJECT_DIR"
echo "Stelle Backup wieder her: $FILE"
cat "$FILE" | docker compose exec -T db pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner
echo "Wiederherstellung abgeschlossen."
