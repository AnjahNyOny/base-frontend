#!/usr/bin/env bash
set -euo pipefail

### --- Config modifiable ---
HOST="babacode.ca"
REMOTE_DIR="/var/www/hs-conseil/frontend/public"
RSYNC_EXCLUDES=( "--exclude" ".DS_Store" )
# Utilisation:
#   ./deploy-frontend.sh           # dry-run (ne déploie pas)
#   ./deploy-frontend.sh --live    # déploie réellement
#   ./deploy-frontend.sh --live --force-patch  # déploie même si /api/api, en patchant
LIVE=0
FORCE_PATCH=0
# ----------------------------

while [[ "${1:-}" != "" ]]; do
  case "$1" in
    --live) LIVE=1 ;;
    --force-patch) FORCE_PATCH=1 ;;
    *) echo "Option inconnue: $1"; exit 1 ;;
  esac
  shift || true
done

echo "== Vérifs préalables =="
command -v npm >/dev/null || { echo "npm manquant"; exit 1; }
command -v rsync >/dev/null || { echo "rsync manquant"; exit 1; }
command -v ssh >/dev/null   || { echo "ssh manquant"; exit 1; }

if [[ ! -f package.json ]]; then
  echo "Lance ce script à la racine du projet frontend (où se trouve package.json)."; exit 1;
fi

if [[ ! -f .env.production ]]; then
  echo "⚠️  .env.production absent (ok si tu relies RUNTIME_BASE autrement)"; 
else
  BASE=$(grep -E '^VUE_APP_API_BASE=' .env.production | sed 's/^VUE_APP_API_BASE=//')
  BASE="${BASE%/}" # trim slash fin
  echo "VUE_APP_API_BASE=.env.production → ${BASE:-<vide>}"
  if echo "${BASE}" | grep -Eq '/api/?$'; then
    echo "❌ Ton VUE_APP_API_BASE contient déjà /api. Retire-le (le code l’ajoute)."; exit 1;
  fi
fi

echo "== Build =="
# Installe sans modifier package-lock; commente si tu préfères "npm install"
npm ci
npm run build

[[ -d dist ]] || { echo "Build manqué: dist/ introuvable"; exit 1; }

# Info de version (utile pour cache-busting)
VERSION_FILE="dist/version.txt"
( git rev-parse --short HEAD 2>/dev/null || date +%s ) > "${VERSION_FILE}" || true

echo "== Garde-fou contre /api/api =="
if grep -R --line-number --no-color '"/api/api"' dist/ >/dev/null 2>&1; then
  if [[ "${FORCE_PATCH}" -eq 1 ]]; then
    echo "⚠️  /api/api trouvé → patch in-place"
    sed -i.bak -e 's#"/api/api"#"/api"#g' dist/js/*.js || true
  else
    echo "❌ /api/api détecté dans le bundle. Corrige l'env ou relance avec --force-patch si tu es sûr."
    grep -R --line-number '"/api/api"' dist/ | head -n 10
    exit 1
  fi
fi

echo "== Dry-run rsync =="
RSYNC_FLAGS=(-avz --delete "${RSYNC_EXCLUDES[@]}")
if [[ "${LIVE}" -eq 0 ]]; then
  rsync "${RSYNC_FLAGS[@]}" --dry-run dist/ "liantsoa@${HOST}:${REMOTE_DIR}/"
  echo "Dry-run terminé. Ajoute --live pour déployer."
  exit 0
fi

echo "== Déploiement (live) =="
# Sauvegarde simple côté serveur (optionnelle)
TS="$(date +%Y%m%d-%H%M%S)"
ssh "liantsoa@${HOST}" "mkdir -p ${REMOTE_DIR}/../_backup && \
  tar -C ${REMOTE_DIR}/.. -czf ${REMOTE_DIR}/../_backup/public-${TS}.tgz public || true"

# Push
rsync "${RSYNC_FLAGS[@]}" dist/ "liantsoa@${HOST}:${REMOTE_DIR}/"

# Sanity check serveur
echo "== Vérif serveur =="
ssh "liantsoa@${HOST}" "grep -R \"/api/api\" -n ${REMOTE_DIR} || echo 'OK: pas de /api/api'"

echo "✅ Déploiement terminé sur https://${HOST}"
echo "ℹ️  Version: $(cat ${VERSION_FILE} 2>/dev/null || echo '?')"
