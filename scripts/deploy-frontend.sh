#!/usr/bin/env bash
set -euo pipefail

REMOTE="liantsoa@babacode.ca"
TARGET="/var/www/hs-conseil/frontend/public"

echo "▶ Build…"
npm ci
npm run build

echo "▶ Dry-run rsync…"
rsync -avz --dry-run --delete dist/ "${REMOTE}:${TARGET}"

read -p "Continuer le déploiement ? (y/N) " ans
[[ "${ans:-N}" == "y" || "${ans:-N}" == "Y" ]] || { echo "Annulé."; exit 0; }

echo "▶ Déploiement…"
rsync -avz --delete dist/ "${REMOTE}:${TARGET}"

echo "✅ Terminé."
