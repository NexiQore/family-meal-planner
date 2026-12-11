#!/bin/bash
# Startet DB (Docker), baut Produktions-Build, setzt Demo-Daten zurueck, startet Backend+Frontend (ein Port 4421).
# Aufruf: demo-start.sh [--fast]   (--fast = Build ueberspringen, wenn dist vorhanden)
set -u
DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR" || exit 1
. ./demo-env.sh
mkdir -p .demo
DB=nexiqore-fmp-db
FAST=0; [ "${1:-}" = "--fast" ] && FAST=1

command -v docker >/dev/null || { echo "FEHLER: docker fehlt"; exit 1; }
docker info >/dev/null 2>&1 || { echo "FEHLER: Docker laeuft nicht (Docker Desktop starten)"; exit 1; }

if docker ps -a --format '{{.Names}}' | grep -qx "$DB"; then
  docker start "$DB" >/dev/null
else
  docker run -d --name "$DB" -e POSTGRES_PASSWORD=demo -e POSTGRES_DB=familymealplanner \
    -p 127.0.0.1:54329:5432 -v nexiqore_fmp_demo:/var/lib/postgresql/data postgres:17 >/dev/null || exit 1
fi
for i in $(seq 1 40); do
  docker exec "$DB" pg_isready -U postgres >/dev/null 2>&1 && break
  sleep 1
done
docker exec "$DB" pg_isready -U postgres >/dev/null 2>&1 || { echo "FEHLER: Datenbank startet nicht"; exit 1; }

# eigenen alten Backend-Prozess beenden (nur per PID-Datei)
if [ -f .demo/backend.pid ]; then
  kill "$(cat .demo/backend.pid)" 2>/dev/null; rm -f .demo/backend.pid; sleep 2
fi
if lsof -nP -iTCP:4421 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "FEHLER: Port 4421 ist belegt (nicht von diesem Skript gestartet)"; exit 1
fi

if [ "$FAST" = 0 ] || [ ! -f backend/dist/server.js ] || [ ! -f frontend/dist/index.html ]; then
  echo "Build ..."
  (cd backend && npx prisma generate >/dev/null 2>&1; npx tsc >/dev/null 2>&1; true)
  [ -f backend/dist/server.js ] || { echo "FEHLER: Backend-Build fehlgeschlagen"; exit 1; }
  (cd frontend && npx vite build >../.demo/frontend-build.log 2>&1) || { echo "FEHLER: Frontend-Build fehlgeschlagen (.demo/frontend-build.log)"; exit 1; }
fi

(cd backend && npx prisma migrate deploy >/dev/null 2>&1) || { echo "FEHLER: Migration"; exit 1; }
(cd backend && npx tsx src/demo/seed.ts > ../.demo/seed.log 2>&1) || { echo "FEHLER: Seed (siehe .demo/seed.log)"; exit 1; }

export SERVE_FRONTEND=true
cd backend; nohup node dist/server.js > ../.demo/backend.log 2>&1 &
echo $! > "$DIR/.demo/backend.pid"; cd "$DIR"
for i in $(seq 1 30); do
  curl -sf http://localhost:4421/health >/dev/null 2>&1 && break
  sleep 1
done
curl -sf http://localhost:4421/health >/dev/null 2>&1 || { echo "FEHLER: Backend startet nicht (.demo/backend.log)"; exit 1; }
echo "Planner laeuft: http://localhost:4421/demo/basis/dashboard"
