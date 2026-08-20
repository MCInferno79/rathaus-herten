# Persistente Daten

PostgreSQL wird beim ersten Docker-Start unter `/volume1/docker/h-spiel/data/postgres` angelegt.

Der Unterordner `postgres` wird absichtlich nicht mit einer Platzhalterdatei vorbefüllt, da PostgreSQL für die Erstinitialisierung ein leeres Datenverzeichnis erwartet.
