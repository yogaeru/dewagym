#!/usr/bin/env bash
# ==============================================================================
# Dewa Gym - Automated Database Backup Script
# Creates compressed SQL dumps with date rotation.
# Can be scheduled via cron (e.g. 0 2 * * * /path/to/dewagym_3/scripts/backup.sh)
# ==============================================================================

set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-$(pwd)/backups}"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${BACKUP_DIR}/dewagym_backup_${TIMESTAMP}.sql.gz"
RETENTION_DAYS=14

mkdir -p "${BACKUP_DIR}"

echo "[$(date '+%Y-%m-%d %H:%M:%S')] 🚀 Starting Dewa Gym database backup..."

# Check if running in Docker/Podman or local
if docker ps --format '{{.Names}}' 2>/dev/null | grep -q "dewagym_db"; then
  echo "📦 Backing up via Docker container 'dewagym_db'..."
  docker exec dewagym_db mariadb-dump -u root -pdewagym_root_password dewagym | gzip > "${BACKUP_FILE}"
elif podman ps --format '{{.Names}}' 2>/dev/null | grep -q "dewagym_db"; then
  echo "📦 Backing up via Podman container 'dewagym_db'..."
  podman exec dewagym_db mariadb-dump -u root -pdewagym_root_password dewagym | gzip > "${BACKUP_FILE}"
elif [ -S "$(pwd)/.mariadb_data/mariadb.sock" ]; then
  echo "🖥️ Backing up via local MariaDB socket..."
  mariadb-dump -S "$(pwd)/.mariadb_data/mariadb.sock" -u root dewagym | gzip > "${BACKUP_FILE}"
else
  echo "🌐 Backing up via TCP localhost:3306..."
  mariadb-dump -h 127.0.0.1 -P 3306 -u root dewagym | gzip > "${BACKUP_FILE}"
fi

BACKUP_SIZE=$(du -h "${BACKUP_FILE}" | cut -f1)
echo "[$(date '+%Y-%m-%d %H:%M:%S')] ✅ Backup created successfully: ${BACKUP_FILE} (${BACKUP_SIZE})"

# Retention: Delete backups older than $RETENTION_DAYS days
echo "🧹 Cleaning backups older than ${RETENTION_DAYS} days..."
find "${BACKUP_DIR}" -type f -name "dewagym_backup_*.sql.gz" -mtime +"${RETENTION_DAYS}" -exec rm -f {} \; || true

echo "[$(date '+%Y-%m-%d %H:%M:%S')] 🎉 Backup process complete."
