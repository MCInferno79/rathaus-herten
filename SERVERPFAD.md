# Serverpfad `/volume1/docker/h-spiel`

Dieses Projektpaket ist für folgenden Zielordner vorbereitet:

```text
/volume1/docker/h-spiel
```

Nach dem Entpacken sollte die Struktur so aussehen:

```text
/volume1/docker/h-spiel/
├── admin/
├── assets/
├── backend/
├── backups/
├── data/
├── game/
├── nginx/
├── scripts/
├── .env.example
├── docker-compose.yml
└── README.md
```

Beim ersten Start wird PostgreSQL dauerhaft unter
`/volume1/docker/h-spiel/data/postgres` angelegt.

## Erststart

```bash
cd /volume1/docker/h-spiel
cp .env.example .env
nano .env
docker compose up -d --build
```

Vor dem Start alle `CHANGE_ME_...`-Werte in `.env` ersetzen.

## Backup

```bash
cd /volume1/docker/h-spiel
./scripts/backup.sh
```

Backups landen standardmäßig in `/volume1/docker/h-spiel/backups`.

## Verwendete Host-Ports

- Spiel: `4080` → Container-Port `80`
- Admin: `4081` → Container-Port `80`
- Backend/API: `4000` → Container-Port `3000`
- PostgreSQL wird nicht auf einen Host-Port veröffentlicht und ist nur intern im Docker-Netz erreichbar.

Die Werte können später in der `.env` über `GAME_PORT`, `ADMIN_PORT` und `BACKEND_EXPOSE_PORT` geändert werden.
