#!/usr/bin/env bash
# Backup the SQLite database (online-safe via VACUUM INTO) + media manifest.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p backups
STAMP=$(date +%Y%m%d-%H%M%S)
node -e "
const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync(process.env.DATABASE_PATH||'data/centrico.db');
db.exec(\"VACUUM INTO 'backups/centrico-$STAMP.db'\");
console.log('backup: backups/centrico-$STAMP.db');
"
# Restore: stop the app, copy the backup over data/centrico.db, restart.
# Postgres production: use pg_dump/pg_restore instead (see DEPLOYMENT.md).
