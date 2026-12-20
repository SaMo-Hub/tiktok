---
name: style-svg-reserve
description: "Le style « SVG codé » de la chaîne cartoon (épisodes 1 à 4 v1) est gardé en réserve pour d'autres chaînes, ne jamais le supprimer"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 2f2d8e8e-e3b4-4319-968f-bba3c9dc1382
  modified: 2026-10-26T20:49:07.231Z
---

Le 2026-10-26, la chaîne cartoon-explainer est passée aux décors peints générés en local (Z-Image). Sacha demande de garder l'ancien style en réserve : décors et personnages entièrement codés en SVG, sans modèle ni téléchargement. Le code est dans `src/episodes/agloe`, `rats`, `jarre` et `expulsion`, avec `src/lib/camera.ts`.

**Why:** ce style est plus simple et peut convenir à une autre chaîne.
**How to apply:** ne jamais supprimer ce code ni ses rendus. Pour une autre chaîne, copier les fichiers dans son projet, sans les importer, à cause de la règle d'isolation. Voir [[projet-chaines-tiktok]].
