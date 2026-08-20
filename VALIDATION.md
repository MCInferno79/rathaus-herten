# Validierungsbericht

Stand: 20.08.2026

## In der Erstellungsumgebung erfolgreich geprüft

- alle `package.json`-Dateien sind valides JSON
- `docker-compose.yml` ist valides YAML und enthält `db`, `backend`, `game`, `admin`
- Shell-Skripte bestehen `bash -n`
- TypeScript/TSX-Dateien enthalten keine Parser-/Syntaxfehler
- dependency-freie Fortschrittslogik wurde kompiliert und ausgeführt
- XP-Bewertung BEST/PARTIAL/POOR wurde geprüft
- Levelauflösung wurde geprüft
- Spielstand-Normalisierung wurde geprüft
- Seed enthält 6 Fachbereiche
- Seed enthält 12 NPCs
- Seed enthält exakt 20 Praxissituationen
- Projekt enthält Prisma-Schema und Initialmigration
- Projekt enthält Healthchecks, Reverse-Proxy-Beispiel und Persistenzkonfiguration

## In dieser Umgebung nicht ausführbar

Die Erstellungsumgebung hatte keinen Docker-Daemon und keinen erreichbaren npm-Paketregistry-Zugriff. Deshalb waren folgende echte Integrationsschritte hier nicht möglich:

- `npm install`
- vollständiger TypeScript-Typcheck mit den realen npm-Typdefinitionen
- Vite-Produktionsbuild
- Prisma Client Generate gegen installierte Prisma-Pakete
- Migration gegen eine echte PostgreSQL-Instanz
- Docker Image Build
- End-to-End-Browsertest

Auf dem Zielserver kann dafür nach Konfiguration von `.env` ausgeführt werden:

```bash
./scripts/smoke-test.sh
```

Das Skript prüft Compose, baut die Images, startet den Stack und führt den Backend-Healthcheck aus.


## Anpassung für den Zielserver

Dieses Paket ist auf den Hostpfad `/volume1/docker/h-spiel` vorbereitet. `docker-compose.yml` bindet PostgreSQL nach `/volume1/docker/h-spiel/data/postgres`; die Backup-Skripte verwenden standardmäßig `/volume1/docker/h-spiel/backups`. Der Projektpfad bleibt über `PROJECT_ROOT` in `.env` änderbar.
