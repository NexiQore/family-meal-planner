#!/bin/bash
# Setzt die Demo-Daten zurueck (Backend/DB muessen laufen).
DIR="$(cd "$(dirname "$0")" && pwd)"
. "$DIR/demo-env.sh"
cd "$DIR/backend" || exit 1
npx tsx src/demo/seed.ts && echo "Demo-Daten zurueckgesetzt."
