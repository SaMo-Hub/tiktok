#!/bin/bash
# Enregistre les identifiants Cloudinary dans le Trousseau (service cloudinary-url, compte tiktok),
# sous la forme cloudinary://<api_key>:<api_secret>@<cloud_name> attendue par buffer_publier.py.
# La clé et le secret sont demandés dans une fenêtre macOS : ils ne passent ni par le chat,
# ni en argument d'une commande (printf est une commande interne de bash, absente de `ps`).
set -euo pipefail
CLOUD="${1:-sw1bcza4}"

demander() {
  osascript -e "text returned of (display dialog \"$1\" default answer \"\" $2 with title \"Cloudinary ($CLOUD)\")"
}

KEY=$(demander "API Key (15 chiffres environ)" "")
SECRET=$(demander "API Secret (cliquer sur l'œil pour l'afficher, puis copier)" "with hidden answer")
KEY=$(printf '%s' "$KEY" | tr -d '[:space:]')
SECRET=$(printf '%s' "$SECRET" | tr -d '[:space:]')
[ -n "$KEY" ] && [ -n "$SECRET" ] || { echo "Clé ou secret vide, rien n'est enregistré."; exit 1; }

printf 'cloudinary://%s:%s@%s' "$KEY" "$SECRET" "$CLOUD" \
  | ~/.local/bin/keychain-set-token.py --service cloudinary-url --account tiktok
