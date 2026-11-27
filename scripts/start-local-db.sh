#!/usr/bin/env bash
# ==============================================================================
# Dewa Gym - Start Local MariaDB Server Daemon
# ==============================================================================

set -euo pipefail

DATA_DIR="$(pwd)/.mariadb_data"

if [ ! -d "${DATA_DIR}/mysql" ]; then
  echo "🚀 Initializing local MariaDB data directory at ${DATA_DIR}..."
  mkdir -p "${DATA_DIR}"
  mariadb-install-db --datadir="${DATA_DIR}" --auth-root-authentication-method=normal
fi

echo "🟢 Starting MariaDB daemon on port 3306 and socket ${DATA_DIR}/mariadb.sock..."
mariadbd --datadir="${DATA_DIR}" --port=3306 --socket="${DATA_DIR}/mariadb.sock" --innodb-use-native-aio=0 &

sleep 2
echo "✅ MariaDB is ready for connections!"
