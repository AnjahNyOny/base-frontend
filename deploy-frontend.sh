#!/usr/bin/env bash
set -euo pipefail

# --- Configuration ---
HOST="babacode.ca"
SSH_USER="liantsoa"
REMOTE_DIR="/var/www/hs-conseil/frontend/public"
RSYNC_EXCLUDES=("--exclude" ".DS_Store")
LIVE=0
# ---------------------

while [[ "${1:-}" != "" ]]; do
  case "$1" in
    --live) LIVE=1 ;;
    *) echo "Option inconnue: $1"; exit 1 ;;
  esac
  shift || true
done

echo "=== [1/5] Vérifications ==="
[[ -f .env.production ]] || { echo "Fichier .env.production requis."; exit 1; }

echo "=== [2/5] Build ==="
npm ci && npm run build
echo "$(date +%s)" > dist/version.txt

echo "=== [3/5] Backup distant ==="
if [[ "${LIVE}" -eq 1 ]]; then
  ssh "${SSH_USER}@${HOST}" "mkdir -p ${REMOTE_DIR}/../_backup && tar -C ${REMOTE_DIR}/.. -czf ${REMOTE_DIR}/../_backup/last-deploy.tgz public || true"
fi

echo "=== [4/5] Rsync ==="
RSYNC_FLAGS=(-avz --delete "${RSYNC_EXCLUDES[@]}")

if [[ "${LIVE}" -eq 0 ]]; then
  rsync "${RSYNC_FLAGS[@]}" --dry-run dist/ "${SSH_USER}@${HOST}:${REMOTE_DIR}/"
  echo "Dry-run fini. Ajoutez --live."
else
  rsync "${RSYNC_FLAGS[@]}" dist/ "${SSH_USER}@${HOST}:${REMOTE_DIR}/"
  echo "✅ Déployé sur https://${HOST}"
fi