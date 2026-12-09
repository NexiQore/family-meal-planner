#!/bin/bash
# Beendet nur, was demo-start.sh gestartet hat (Backend per PID, DB-Container).
DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR" || exit 1
[ -f .demo/backend.pid ] && kill "$(cat .demo/backend.pid)" 2>/dev/null; rm -f .demo/backend.pid
docker stop nexiqore-fmp-db >/dev/null 2>&1
echo "Planner gestoppt."
