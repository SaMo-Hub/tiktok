---
name: figma-par-mcp
description: "Pour lire ou exporter du Figma (visages, yeux, têtes des persos), passer par le MCP Figma, pas par Chrome"
metadata:
  node_type: memory
  type: feedback
  originSessionId: e7b2e47e-92e9-48d0-a593-f4a25a141614
  modified: 2026-12-15T14:30:43.800Z
---

Sacha (15/12/2026) : « utilise le MCP de Figma, c'est plus rapide et fait pour ça » ; « les prochaines fois utilise le MCP ».
Le serveur `figma-remote-mcp` a été retiré de `deniedMcpServers` dans `.claude/settings.json` de la racine ce jour-là.

**Why:** piloter Figma par la console de Chrome était lent et fragile (téléchargements bloqués, export par presse-papiers, page à recharger).
**How to apply:** pour toute lecture, capture ou export de nœud Figma, appeler d'abord les outils du MCP Figma ; Chrome seulement en dernier recours si le MCP ne sait pas faire (ex. modifier le fichier), en le disant. Lié : [[reference-qualite-black-orb]].

17/12/2026 : les yeux reconstruits (composants à expressions + extras du visage) sont désormais dans le fichier Figma de Sacha `loAcY3DZUYs2mJtGTDMLci`, page « EYES » (84:14656). C'est la source à lire et à modifier.
