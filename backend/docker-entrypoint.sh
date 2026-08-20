#!/bin/sh
set -eu
npx prisma migrate deploy
node dist/prisma/seed.js
exec node dist/src/server.js
