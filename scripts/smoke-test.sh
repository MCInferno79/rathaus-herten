#!/bin/sh
set -eu

echo "1/5 Docker-Compose-Konfiguration prüfen"
docker compose config >/dev/null

echo "2/5 Images bauen"
docker compose build

echo "3/5 Stack starten"
docker compose up -d

echo "4/5 Health-Status anzeigen"
docker compose ps

echo "5/5 API-Healthcheck im Backend-Container"
docker compose exec -T backend node healthcheck.mjs

echo "Smoke-Test abgeschlossen. Öffne anschließend Game und Admin im Browser."
