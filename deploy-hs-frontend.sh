# #!/usr/bin/env bash
# set -euo pipefail

# ### --- Config modifiable ---
# HOST="hsconseil.ca"
# SSH_USER="anjah"
# REMOTE_DIR="/var/www/hs-conseil/frontend/public"
# RSYNC_EXCLUDES=( "--exclude" ".DS_Store" )
# # Utilisation:
# #   ./deploy-hs-frontend.sh                 # dry-run (ne déploie pas)
# #   ./deploy-hs-frontend.sh --live          # déploie réellement
# #   ./deploy-hs-frontend.sh --live --force-patch  # déploie même si /api/api, en patchant
# #
# # Options facultatives:
# #   --host <h>        Override de HOST
# #   --user <u>        Override de SSH_USER
# #   --remote-dir <d>  Override de REMOTE_DIR
# LIVE=0
# FORCE_PATCH=0
# # ----------------------------

# # --- Parse des options ---
# while [[ "${1:-}" != "" ]]; do
#   case "$1" in
#     --live) LIVE=1 ;;
#     --force-patch) FORCE_PATCH=1 ;;
#     --host) shift; HOST="${1:-${HOST}}" ;;
#     --user) shift; SSH_USER="${1:-${SSH_USER}}" ;;
#     --remote-dir) shift; REMOTE_DIR="${1:-${REMOTE_DIR}}" ;;
#     *) echo "Option inconnue: $1"; exit 1 ;;
#   esac
#   shift || true
# done

# echo "== Vérifs préalables =="
# command -v npm >/dev/null || { echo "npm manquant"; exit 1; }
# command -v rsync >/dev/null || { echo "rsync manquant"; exit 1; }
# command -v ssh >/dev/null   || { echo "ssh manquant"; exit 1; }

# if [[ ! -f package.json ]]; then
#   echo "Lance ce script à la racine du projet frontend (où se trouve package.json)."; exit 1;
# fi

# if [[ -f .env.production ]]; then
#   BASE="$(grep -E '^VUE_APP_API_BASE=' .env.production | sed 's/^VUE_APP_API_BASE=//; s:/*$::')"
#   echo "VUE_APP_API_BASE (.env.production) → ${BASE:-<vide>}"
#   if [[ -n "${BASE}" ]] && echo "${BASE}" | grep -Eq '/api/?$'; then
#     echo "❌ Ton VUE_APP_API_BASE se termine par /api. Retire-le (le code l’ajoute)."; exit 1;
#   fi
# else
#   echo "⚠️  .env.production absent (ok si tu relies RUNTIME_BASE autrement)"
# fi

# echo "== Build =="
# # Installe sans modifier package-lock; commente si tu préfères "npm install"
# npm ci
# npm run build

# [[ -d dist ]] || { echo "Build manqué: dist/ introuvable"; exit 1; }

# # Info de version (utile pour cache-busting)
# VERSION_FILE="dist/version.txt"
# ( git rev-parse --short HEAD 2>/dev/null || date +%s ) > "${VERSION_FILE}" || true

# echo "== Garde-fou contre /api/api =="
# if grep -R --line-number --no-color '"/api/api"' dist/ >/dev/null 2>&1; then
#   if [[ "${FORCE_PATCH}" -eq 1 ]]; then
#     echo "⚠️  /api/api trouvé → patch in-place"
#     # .bak pour compat macOS/gnu; ignore si pas de fichiers
#     sed -i.bak -e 's#"/api/api"#"/api"#g' dist/js/*.js 2>/dev/null || true
#   else
#     echo "❌ /api/api détecté dans le bundle. Corrige l'env ou relance avec --force-patch si tu es sûr."
#     grep -R --line-number '"/api/api"' dist/ | head -n 10
#     exit 1
#   fi
# fi

# echo "== Dry-run rsync =="
# RSYNC_FLAGS=(-avz --delete "${RSYNC_EXCLUDES[@]}")
# if [[ "${LIVE}" -eq 0 ]]; then
#   rsync "${RSYNC_FLAGS[@]}" --dry-run dist/ "${SSH_USER}@${HOST}:${REMOTE_DIR}/"
#   echo "Dry-run terminé. Ajoute --live pour déployer."
#   exit 0
# fi

# echo "== Déploiement (live) =="
# # Sauvegarde simple côté serveur (optionnelle, best effort)
# TS="$(date +%Y%m%d-%H%M%S)"
# ssh "${SSH_USER}@${HOST}" "mkdir -p ${REMOTE_DIR}/../_backup && \
#   tar -C ${REMOTE_DIR}/.. -czf ${REMOTE_DIR}/../_backup/public-${TS}.tgz public || true"

# # Push
# rsync "${RSYNC_FLAGS[@]}" dist/ "${SSH_USER}@${HOST}:${REMOTE_DIR}/"

# # Sanity check serveur
# echo "== Vérif serveur =="
# ssh "${SSH_USER}@${HOST}" "grep -R '\"/api/api\"' -n ${REMOTE_DIR} || echo 'OK: pas de /api/api'"

# echo "✅ Déploiement terminé sur https://${HOST}"
# echo "ℹ️  Version: $(cat ${VERSION_FILE} 2>/dev/null || echo '?')"


#!/usr/bin/env bash
set -euo pipefail

# --- Configuration ---
HOST="hsconseil.ca"
SSH_USER="anjah"
REMOTE_DIR="/var/www/hs-conseil/frontend/public"
RSYNC_EXCLUDES=("--exclude" ".DS_Store" "--exclude" ".git")
LIVE=0
# ---------------------

while [[ "${1:-}" != "" ]]; do
  case "$1" in
    --live) LIVE=1 ;;
    *) echo "Option inconnue: $1"; exit 1 ;;
  esac
  shift || true
done

echo "=== [1/5] Vérifications de l'environnement ==="
for cmd in npm rsync ssh; do
  command -v "$cmd" >/dev/null || { echo "Erreur: $cmd est manquant."; exit 1; }
done

if [[ ! -f .env.production ]]; then
  echo "❌ Erreur: .env.production manquant. Le build risque d'être invalide."
  exit 1
fi

# Vérification préventive du .env
BASE=$(grep -E '^VUE_APP_API_BASE=' .env.production | sed 's/^VUE_APP_API_BASE=//')
if [[ "$BASE" == *"/api"* ]]; then
  echo "⚠️  Attention: VUE_APP_API_BASE contient '/api'. Avec le nouveau http.ts, c'est redondant."
fi

echo "=== [2/5] Build de l'application ==="
npm ci
npm run build
[[ -d dist ]] || { echo "Erreur: Le dossier dist/ n'a pas été généré."; exit 1; }

# Génération du tag de version
VERSION=$(git rev-parse --short HEAD 2>/dev/null || date +%s)
echo "$VERSION" > dist/version.txt

echo "=== [3/5] Préparation du serveur (Backup) ==="
if [[ "${LIVE}" -eq 1 ]]; then
  TS=$(date +%Y%m%d-%H%M%S)
  ssh "${SSH_USER}@${HOST}" "mkdir -p ${REMOTE_DIR}/../_backup && \
    tar -C ${REMOTE_DIR}/.. -czf ${REMOTE_DIR}/../_backup/public-${TS}.tgz public || true"
fi

echo "=== [4/5] Transfert des fichiers ==="
RSYNC_FLAGS=(-avz --delete "${RSYNC_EXCLUDES[@]}")

if [[ "${LIVE}" -eq 0 ]]; then
  echo "--- DRY RUN (Simulé) ---"
  rsync "${RSYNC_FLAGS[@]}" --dry-run dist/ "${SSH_USER}@${HOST}:${REMOTE_DIR}/"
  echo "Terminé. Utilisez --live pour déployer réellement."
else
  rsync "${RSYNC_FLAGS[@]}" dist/ "${SSH_USER}@${HOST}:${REMOTE_DIR}/"
  echo "✅ Déploiement LIVE terminé."
fi

echo "=== [5/5] Sanity Check ==="
if [[ "${LIVE}" -eq 1 ]]; then
  echo "Vérification de la santé du bundle..."
  ssh "${SSH_USER}@${HOST}" "grep -R \"/api/api\" ${REMOTE_DIR} && echo '❌ ERREUR: /api/api détecté !' || echo '✅ OK: Structure propre.'"
fi