#!/usr/bin/env bash
set -euo pipefail

# --- CONFIGURATION (À adapter si besoin) ---
# L'IP de ton VPS (récupérée de tes logs précédents)
HOST="74.208.248.17"
# Ton utilisateur SSH
SSH_USER="liantsoa"
# Le dossier cible sur le serveur (Celui que Nginx regarde)
REMOTE_DIR="/var/www/portfolio/frontend/dist"
# Exclusions rsync
RSYNC_EXCLUDES=("--exclude" ".DS_Store" "--exclude" ".git" "--exclude" "node_modules")
# Par défaut, on simule (dry-run). Passer --live pour exécuter.
LIVE=0
# -------------------------------------------

# Gestion des arguments
while [[ "${1:-}" != "" ]]; do
  case "$1" in
    --live) LIVE=1 ;;
    *) echo "Option inconnue: $1"; exit 1 ;;
  esac
  shift || true
done

echo "=== [1/5] Vérifications de l'environnement ==="
for cmd in npm rsync ssh; do
  command -v "$cmd" >/dev/null || { echo "❌ Erreur: la commande '$cmd' est manquante."; exit 1; }
done

# Vérification du fichier d'environnement local
if [[ ! -f .env.production ]]; then
  echo "❌ Erreur: .env.production manquant localement."
  echo "   Assure-toi d'avoir VUE_APP_API_BASE=https://portfolio.babacode.ca dedans."
  exit 1
fi

# Petite vérification de sécurité sur l'URL de l'API
BASE=$(grep -E '^VUE_APP_API_BASE=' .env.production | sed 's/^VUE_APP_API_BASE=//')
echo "ℹ️  Build configuré pour l'API : $BASE"
if [[ "$BASE" != *"portfolio"* ]]; then
    echo "⚠️  ATTENTION : Tu sembles builder pour l'ancien site ($BASE) et pas le portfolio !"
    echo "   Appuie sur CTRL+C pour annuler ou ENTRÉE pour continuer quand même."
    if [[ "${LIVE}" -eq 1 ]]; then read -r; fi
fi

echo "=== [2/5] Build local de l'application ==="
# On installe les dépendances si nécessaire
if [[ ! -d node_modules ]]; then
    echo "Installation des dépendances..."
    npm ci
fi

echo "Compilation en cours (npm run build)..."
npm run build

if [[ ! -d dist ]]; then
    echo "❌ Erreur: Le dossier dist/ n'a pas été généré."
    exit 1
fi

# Génération du tag de version
VERSION=$(git rev-parse --short HEAD 2>/dev/null || date +%s)
echo "$VERSION" > dist/version.txt

echo "=== [3/5] Préparation du serveur (Backup) ==="
if [[ "${LIVE}" -eq 1 ]]; then
  TS=$(date +%Y%m%d-%H%M%S)
  echo "Création d'un backup distant..."
  # On sauvegarde le dossier dist actuel s'il existe
  ssh "${SSH_USER}@${HOST}" "if [ -d ${REMOTE_DIR} ]; then \
    mkdir -p /var/www/portfolio/frontend/_backups && \
    tar -czf /var/www/portfolio/frontend/_backups/dist-${TS}.tgz -C $(dirname ${REMOTE_DIR}) $(basename ${REMOTE_DIR}); \
    fi"
fi

echo "=== [4/5] Transfert des fichiers (Rsync) ==="
# -a: archive mode, -v: verbose, -z: compress
RSYNC_FLAGS=(-avz --delete "${RSYNC_EXCLUDES[@]}")

if [[ "${LIVE}" -eq 0 ]]; then
  echo "--- DRY RUN (Simulation) ---"
  echo "Ceci va synchroniser ton dossier local 'dist/' vers '${SSH_USER}@${HOST}:${REMOTE_DIR}/'"
  rsync "${RSYNC_FLAGS[@]}" --dry-run dist/ "${SSH_USER}@${HOST}:${REMOTE_DIR}/"
  echo "----------------------------"
  echo "Terminé. Tout semble OK."
  echo "Pour déployer réellement, lance : ./deploy.sh --live"
else
  echo "🚀 Envoi des fichiers vers la Prod..."
  rsync "${RSYNC_FLAGS[@]}" dist/ "${SSH_USER}@${HOST}:${REMOTE_DIR}/"
  
  # Correction des permissions à l'arrivée pour que Nginx puisse lire
  echo "🔧 Correction des permissions..."
  ssh "${SSH_USER}@${HOST}" "chown -R liantsoa:liantsoa ${REMOTE_DIR} && chmod -R 755 ${REMOTE_DIR}"
  
  echo "✅ Déploiement LIVE terminé avec succès !"
fi