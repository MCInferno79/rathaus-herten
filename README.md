# Rathaus Herten – Dein erster Tag

Vollständig selbst hostbares Browsergame für eine spielerische Erkundung kommunaler Verwaltungsarbeit. Das Projekt verbindet eine frei begehbare 2D-Rathauswelt mit leichten RPG-Elementen, fiktiven Mitarbeitenden, Quests, Achievements und kurzen Praxissituationen.

> **Wichtiger Hinweis zur Karte:** Die Innenraumaufteilung ist eine fiktive, spielerisch optimierte Rathauswelt und **kein realer Gebäudegrundriss**. Die Außenansicht ist eine eigenständige Pixelart-Interpretation erkennbarer öffentlicher Merkmale des Rathauses Herten.

## 1. Projektbeschreibung

Das Spiel startet vor dem Rathaus. Zu Beginn kann zwischen drei neutralen Avatar-Farbvarianten gewählt werden. Der Avatar wird mit WASD, Pfeiltasten oder auf Touch-Geräten über ein virtuelles Steuerkreuz bewegt. Am Eingang gelangt man in die spielerische Rathauswelt. An der Infotheke folgt ein kurzes Onboarding. Danach können die sechs Startbereiche frei erkundet werden:

- Infotheke / Eingangsbereich
- Bürgerbüro
- Personal
- Organisation
- Interne Logistik
- Sozialverwaltung

Die Demo enthält 12 fiktive NPCs, 20 Praxissituationen, Quests und Achievements. Für das eigentliche Spiel ist kein Benutzerkonto notwendig. Der Spielstand liegt ausschließlich im Browser.

## 2. Architektur

```text
Browser
  ├─ /        -> Phaser-Game
  ├─ /admin/  -> React-Administration
  └─ /api/    -> Fastify REST-API
                    |
                    └─ Prisma -> PostgreSQL
```

Technologien:

- Game: Phaser 3, TypeScript, Vite
- Admin: React, TypeScript, Vite
- Backend: Node.js, TypeScript, Fastify
- Datenbank: PostgreSQL, Prisma ORM
- Deployment: Docker, Docker Compose, Portainer, Nginx-kompatibel
- Authentifizierung: Passwort-Hashing mit bcrypt, HTTP-only JWT-Cookie, Rate-Limit

## 3. Voraussetzungen

Für den produktiven Betrieb reichen:

- Docker Engine
- Docker Compose bzw. Portainer
- ausreichend freier Speicher für PostgreSQL und Container-Images
- optional ein vorhandener Nginx Reverse Proxy für TLS und öffentliche Domain

Auf dem Docker-Host müssen **Node.js, npm, PostgreSQL oder Prisma nicht separat installiert** werden.

## 4. Ordnerstruktur

```text
rathaus-herten-game/
├── admin/                  React-Administrationsoberfläche
├── backend/                Fastify-API, Prisma, Seed und Tests
│   └── prisma/
│       ├── migrations/
│       ├── schema.prisma
│       └── seed.ts
├── game/                   Phaser-Browsergame und Tests
├── nginx/                  Reverse-Proxy-Beispiel
├── scripts/                Backup und Restore
├── data/                   persistente Host-Daten (PostgreSQL wird hier angelegt)
├── backups/                logische PostgreSQL-Dumps
├── docker-compose.yml
├── .env.example
└── README.md
```

## 5. Konfiguration

1. Projektordner vollständig nach **`/volume1/docker/h-spiel`** kopieren.
2. `.env.example` nach `.env` kopieren.
3. alle `CHANGE_ME_...`-Werte ersetzen.
4. `PUBLIC_ORIGIN` auf die spätere öffentliche HTTPS-Adresse setzen.
5. Stack starten.

Beispiel auf dem Zielserver:

```bash
cd /volume1/docker/h-spiel
cp .env.example .env
nano .env
docker compose up -d --build
```

Die PostgreSQL-Daten werden durch den Bind-Mount automatisch dauerhaft unter **`/volume1/docker/h-spiel/data/postgres`** gespeichert. Das Verzeichnis `data/postgres` sollte vor der ersten Initialisierung leer sein.

## 6. Environment-Variablen

| Variable | Zweck |
|---|---|
| `PROJECT_ROOT` | fester Projektpfad auf dem Docker-Host; für dieses Paket `/volume1/docker/h-spiel` |
| `POSTGRES_DB` | Datenbankname |
| `POSTGRES_USER` | PostgreSQL-Benutzer |
| `POSTGRES_PASSWORD` | PostgreSQL-Passwort |
| `DATABASE_URL` | Prisma-Verbindungsstring |
| `ADMIN_USERNAME` | Benutzername des initialen Admins |
| `ADMIN_PASSWORD` | Passwort des initialen Admins |
| `SESSION_SECRET` | Signaturschlüssel für Admin-Cookies; lang und zufällig setzen |
| `PUBLIC_ORIGIN` | öffentliche Origin, z. B. `https://game.example.de` |
| `API_BASE_URL` | Browserseitige API-Basis, im Normalfall `/api` |
| `GAME_PORT` | lokaler Host-Port des Spiels |
| `ADMIN_PORT` | lokaler Host-Port der Administration |
| `BACKEND_EXPOSE_PORT` | lokaler Host-Port der API |

**Keine echten Secrets in Git einchecken.**

## 7. Lokaler Entwicklungsstart

Für Entwicklung außerhalb von Docker werden Node.js und eine erreichbare PostgreSQL-Instanz benötigt.

Backend:

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

Game:

```bash
cd game
npm install
npm run dev
```

Admin:

```bash
cd admin
npm install
npm run dev
```

Die Vite-Entwicklungsserver leiten `/api` an `http://localhost:3000` weiter.

## 8. Docker-Start

Auf deinem Server:

```bash
cd /volume1/docker/h-spiel
docker compose up -d --build
```

Standardmäßig:

- Game: `http://SERVER:4080/`
- Admin: `http://SERVER:4081/admin/` (für den produktiven Login bevorzugt über die in `PUBLIC_ORIGIN` konfigurierte Reverse-Proxy-Adresse öffnen)
- API: `http://SERVER:4000/api/health`

Die Frontend-Container können `/api/` zusätzlich direkt an den Backend-Container weiterleiten. Dadurch funktioniert ein Test auch ohne vorgeschalteten Reverse Proxy.

## 9. Installation über Portainer

Der Projektordner ist für **`/volume1/docker/h-spiel`** vorbereitet. Die Datenbank nutzt ausdrücklich den Hostpfad `/volume1/docker/h-spiel/data/postgres`.

**Empfohlener Weg bei lokal auf dem NAS liegenden Build-Dateien:**

```bash
cd /volume1/docker/h-spiel
cp .env.example .env
nano .env
docker compose up -d --build
```

Der danach laufende Compose-Stack kann vollständig in Portainer überwacht und verwaltet werden. Dieser Weg ist besonders robust, weil `game`, `admin` und `backend` lokale Docker-Build-Kontexte enthalten.

Wenn deine Portainer-Installation lokale Stack-Build-Kontexte aus `/volume1/docker/h-spiel` lesen kann, kannst du alternativ direkt einen Stack anlegen:

1. In Portainer **Stacks** öffnen.
2. neuen Stack anlegen.
3. `docker-compose.yml` aus diesem Projekt verwenden.
4. Variablen aus `.env.example` als Stack-Environment setzen; `PROJECT_ROOT=/volume1/docker/h-spiel` beibehalten.
5. sichere Werte für Datenbankpasswort, Adminpasswort und Session-Secret vergeben.
6. Stack deployen.
7. warten, bis `db`, `backend`, `game` und `admin` healthy sind.

**Wichtig:** Einige Portainer-Installationen können beim Web-Editor nicht auf beliebige lokale Hostordner als `build.context` zugreifen. Falls Portainer `./game`, `./admin` oder `./backend` nicht findet, ist das kein Fehler der Compose-Datei: in diesem Fall den oben empfohlenen `docker compose up -d --build`-Start direkt aus `/volume1/docker/h-spiel` verwenden.

Beim ersten Start führt der Backend-Container automatisch Prisma-Migrationen aus und lädt die Demo-Inhalte.

## 10. Nginx Reverse Proxy

Unter `nginx/reverse-proxy.example.conf` liegt eine Beispielkonfiguration für:

- `/` → Game-Port 8080
- `/admin/` → Admin-Port 8081
- `/api/` → Backend-Port 3000

Für den produktiven Betrieb HTTPS verwenden. `PUBLIC_ORIGIN` muss exakt zur öffentlichen Origin passen, damit CORS und sichere Cookies korrekt funktionieren.

## 11. Datenbankinitialisierung

Der Backend-Entrypoint führt aus:

```text
prisma migrate deploy
node dist/prisma/seed.js
node dist/src/server.js
```

Der Seed legt beim ersten Start an:

- 6 Fachbereiche
- 10 spielerische Räume
- 12 fiktive NPCs
- 6 Einführungsdialoge
- 20 Praxissituationen mit je 3 Antwortmöglichkeiten
- 6 Quests
- 10 Achievements
- Level-Konfiguration
- initialen Admin

Nach erfolgreichem Erst-Seed wird `seedVersion` gespeichert. Spätere Containerneustarts überschreiben administrativ geänderte Inhalte **nicht**.

## 12. Admin-Login

Administration unter `/admin/`.

Die initialen Zugangsdaten kommen ausschließlich aus:

```env
ADMIN_USERNAME=...
ADMIN_PASSWORD=...
```

Das Passwort liegt nur gehasht in PostgreSQL. Loginversuche werden rate-limitiert. Nach erfolgreicher Anmeldung wird ein HTTP-only Cookie gesetzt.

Das Adminpasswort kann in der Oberfläche über **Passwort ändern** ersetzt werden. Die Passwort-Richtlinie verlangt mindestens 12 Zeichen sowie Groß-/Kleinbuchstaben und eine Zahl.

## 13. Backup

Die persistenten PostgreSQL-Dateien liegen unter **`/volume1/docker/h-spiel/data/postgres`**. Für normale Sicherungen wird zusätzlich ein logischer PostgreSQL-Dump empfohlen; dabei muss der laufende Datenordner nicht manuell kopiert werden.

Ein Dump kann erstellt werden mit:

```bash
cd /volume1/docker/h-spiel
./scripts/backup.sh
```

Das Skript lädt `.env` selbstständig und legt standardmäßig einen komprimierten PostgreSQL-Custom-Dump unter **`/volume1/docker/h-spiel/backups/`** an.

## 14. Update

Empfohlener Ablauf:

```bash
cd /volume1/docker/h-spiel
./scripts/backup.sh
docker compose pull
docker compose up -d --build
```

Datenbankmigrationen werden beim Start des Backends automatisch mit `prisma migrate deploy` ausgeführt.

## 15. Wiederherstellung

```bash
cd /volume1/docker/h-spiel
./scripts/restore.sh backups/rathaus-game-YYYYMMDD-HHMMSS.dump
```

Vor einer Wiederherstellung immer ein aktuelles Backup erstellen.

## 16. Neue Fachbereiche anlegen

In der Administration:

1. **Fachbereiche** öffnen.
2. neuen Datensatz anlegen.
3. eindeutigen `slug` vergeben.
4. Beschreibung, Aufgaben, Standort und Icon-Schlüssel pflegen.
5. anschließend passende Räume, NPCs und Situationen mit der angezeigten Fachbereich-ID verknüpfen.

Neue Inhalte werden über `/api/game/bootstrap` geladen. Für neue Fachbereiche ist daher grundsätzlich keine Änderung des Game-Codes erforderlich, solange sie auf der vorhandenen Etage positioniert werden.

## 17. Neue NPCs anlegen

Unter **NPCs** werden verwaltet:

- Schlüssel
- Anzeigename
- Rolle
- Beschreibung
- Sprite-Schlüssel
- X/Y-Position
- Fachbereich-ID
- Raum-ID
- optionale Interaktionsbedingung als JSON

Für die Demo stehen mehrere programmgenerierte Farbvarianten zur Verfügung. Ein unbekannter Sprite-Schlüssel fällt auf einen neutralen Standard-NPC zurück.

## 18. Neue Dialoge anlegen

1. unter **Dialoge** einen Dialog anlegen und mit einer NPC-ID verknüpfen.
2. unter **Dialogschritte** einzelne Schritte mit `dialogId` und `orderIndex` anlegen.
3. optional unter **Dialogoptionen** verzweigende Antworten pflegen.

Lange Texte werden im UI automatisch umbrochen und in einem scrollbar begrenzten Dialog dargestellt.

## 19. Neue Praxissituationen anlegen

1. **Praxissituationen** öffnen.
2. Fachbereich-ID, Titel, Ausgangslage, Rolle des Gegenübers, Aussage, Erklärung, XP und Tags erfassen.
3. unter **Situationsantworten** mindestens eine Antwort verknüpfen.
4. Bewertung wählen: `BEST`, `PARTIAL` oder `POOR`.
5. Feedback pflegen.

Das Spiel sucht pro Bereich automatisch die nächste noch ungelöste Situation. Neue Fälle benötigen daher keine Codeänderung.

## 20. Neue Etagen/Karten ergänzen

Die Datenstruktur unterstützt bereits `Room.floor`. Version 1 rendert eine zusammenhängende spielerische Etage. Für echte weitere Karten sollte eine zusätzliche Phaser-Scene bzw. ein datengetriebener Karten-Loader ergänzt werden. Die Raumdaten sind bereits so gehalten, dass X/Y/Größe und Etage aus dem Backend kommen.

Wichtig: reale Grundrisse nur übernehmen, wenn dafür eine verlässliche und zur Nutzung freigegebene Quelle vorliegt. Keine spielerisch erfundene Karte als realen Grundriss kennzeichnen.

## 21. Troubleshooting

### PostgreSQL kann `/volume1/docker/h-spiel/data/postgres` nicht beschreiben

Prüfen, ob `/volume1/docker/h-spiel` auf dem Docker-Host existiert und Docker dort schreiben darf. Der Unterordner `data/postgres` darf bei der allerersten Initialisierung keine fremden Dateien enthalten. Bei einem Berechtigungsfehler zuerst die Rechte des Ordners auf dem NAS prüfen; nicht mit zufälligen `chmod 777`-Befehlen arbeiten.

### Backend bleibt unhealthy

```bash
cd /volume1/docker/h-spiel
docker compose logs -f backend
docker compose logs -f db
```

Häufige Ursachen:

- `DATABASE_URL` passt nicht zu `POSTGRES_*`
- Passwort enthält Sonderzeichen, die in einer URL percent-encoded werden müssten
- `ADMIN_PASSWORD` wurde nicht gesetzt oder enthält noch `CHANGE_ME`
- PostgreSQL ist noch nicht healthy

### Admin-Login funktioniert hinter HTTPS nicht

Prüfen:

- `PUBLIC_ORIGIN` stimmt exakt mit Domain und Schema überein
- Reverse Proxy setzt `X-Forwarded-Proto`
- Browser akzeptiert Cookies

### Leerer Bildschirm im Spiel

Das Game zeigt bei nicht erreichbarem Backend eine eigene Fehlerseite mit Retry-Schaltfläche. Zusätzlich prüfen:

```bash
docker compose logs game
docker compose logs backend
curl http://SERVER:4000/api/health
```

### Inhalte fehlen

Über `/api/game/bootstrap` prüfen, ob Daten vorhanden sind. Im Admin können versehentlich gelöschte oder unvollständig verknüpfte Inhalte korrigiert werden. Relationale Löschungen werden soweit möglich durch Datenbank-Constraints blockiert.

### Browser speichert Fortschritt nicht

Das Spiel verwendet `localStorage`. Wenn der Browser lokalen Speicher blockiert, bleibt das Spiel bedienbar, zeigt aber einen Hinweis, dass der Fortschritt nicht gespeichert werden konnte.

## Spielmechanik und Fortschritt

XP gibt es u. a. für neue Bereiche, abgeschlossene Dialoge, Situationen, Quests und Achievements. Ein Fall vergibt XP nur beim ersten Abschluss. Dadurch entsteht kein Grinding. Schwächere Entscheidungen schließen einen Trainingsfall ebenfalls ab, geben aber weniger XP und zeigen erklärendes Feedback.

Der Fachbereichsfortschritt setzt sich aus Besuch, Dialogen und gelösten Situationen zusammen. Der Rathaus-Gesamtfortschritt ist der Mittelwert der sechs Fachbereiche.

## Datenschutz und Sicherheit

- kein Benutzerkonto für Spielende
- keine personenbezogenen Daten erforderlich
- keine Analytics- oder Trackingdienste
- keine Werbenetzwerke
- keine externen Schriftarten
- keine verpflichtenden Cloud-APIs
- Admin-Endpunkte geschützt
- Passwort gehasht
- HTTP-only Auth-Cookie
- Rate-Limit für Login
- Eingabevalidierung
- sichere HTTP-Header via Helmet
- Prisma statt dynamisch zusammengesetzter SQL-Abfragen

## Grafik und Rathaus-Inspiration

Es werden **keine fremden Bildassets** in das Projekt eingebettet. Alle Figuren und Umgebungsobjekte der ersten Version werden programmgesteuert gezeichnet.

Für die eigenständige Außeninterpretation wurden lediglich öffentlich sichtbare Merkmale als Referenz betrachtet, insbesondere Backsteinfassade, lange Fensterreihen, verglaster Treppenbereich und Fassadenuhr. Quellen zur manuellen Gegenprüfung:

- Stadt Herten – Kontakt und Öffnungszeiten: `https://www.herten.de/kontakt-und-oeffnungszeiten`
- Baukunst NRW – Rathaus Herten: `https://www.baukunst-nrw.de/objekte/Rathaus-Herten--2716.htm`

## Qualitätsstatus dieses Projektpakets

Die Projektdateien, Datenstruktur, Migration, Seed-Inhalte, Frontend- und Backend-Implementierung wurden vollständig erzeugt und statisch geprüft. In der Erstellungsumgebung standen jedoch **weder Docker noch ein erreichbares npm-Paketregister** zur Verfügung. Deshalb konnten in dieser Umgebung keine echten `npm install`, Vite-/TypeScript-Builds, Prisma-Migration gegen PostgreSQL oder Docker-Builds ausgeführt werden. Die dafür vorgesehenen Befehle und Tests sind vollständig im Projekt enthalten und sollten nach dem Kopieren auf den Zielserver einmal ausgeführt werden.
