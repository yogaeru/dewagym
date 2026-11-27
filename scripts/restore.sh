#!/usr/bin/env bash
# ==============================================================================
# Dewa Gym - Database Restore Script
# Restores a compressed SQL dump into MariaDB.
# Usage: ./scripts/restore.sh backups/dewagym_backup_xxx.sql.gz
# ==============================================================================

set -euo pipefail

if [ "$#" -ne 1 ]; then
  echo "Usage: $0 <path_to_backup.sql.gz>"
  exit 1
fi

BACKUP_FILE="$1"

if [ ! -f "${BACKUP_FILE}" ]; then
  echo "❌ Error: Backup file '${BACKUP_FILE}' does not exist!"
  exit 1
fi

echo "⚠️ WARNING: This will overwrite data in database 'dewagym'."
read -p "Are you sure you want to proceed? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo "Restore aborted."
  exit 0
fi

echo "🔄 Restoring ${BACKUP_FILE} into MariaDB 'dewagym'..."

if docker ps --format '{{.Names}}' 2>/dev/null | grep -q "dewagym_db"; then
  gunzip -c "${BACKUP_FILE}" | docker exec -i dewagym_db mariadb -u root -pdewagym_root_password dewagym
elif podman ps --format '{{.Names}}' 2>/dev/null | grep -q "dewagym_db"; then
  gunzip -c "${BACKUP_FILE}" | podman exec -i dewagym_db mariadb -u root -pdewagym_root_password dewagym
elif [ -S "$(pwd)/.mariadb_data/mariadb.sock" ]; then
  gunzip -c "${BACKUP_FILE}" | mariadb -S "$(pwd)/.mariadb_data/mariadb.sock" -u root dewagym
else
  gunzip -c "${BACKUP_FILE}" | mariadb -h 127.0.0.1 -P 3306 -u root dewagym
fi

echo "✅ Database restore completed successfully!"
