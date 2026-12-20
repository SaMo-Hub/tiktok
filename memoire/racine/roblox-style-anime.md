---
name: roblox-style-anime
description: "22/11/2026 — style Roblox validé par Sacha (« ça me paraît good ») sur « Prénom » : animé image par image à 30 i/s, gros visages v7, membres d'un bloc, pouvoirs visibles, narrateur garçon voix GTA"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 4a4d341d-8001-43f4-a102-80162d0fb932
  modified: 2026-11-22T14:01:31.679Z
---

Sacha a rejeté les images fixes (« peu d'animation », « bras qui se coupent », « pouvoirs en texte », fps bas) et validé la version animée de « Prénom » (`studio/B01B.lua`, `episodes/b01b-prenom-garcons`).

Règles qui en sortent, pour tous les épisodes Roblox :
- **Tournage image par image à 30 i/s**, pas d'images fixes ni d'interpolation. Les personnages vivent en permanence : tête, respiration, clignements, et lèvres synchronisées sur la voix de qui parle à l'image.
- **Visages v7** : yeux et bouche 45 % plus gros et rapprochés (`KitV7`). Gros plans à 4-5 studs.
- **Bras et jambes d'un seul bloc** (`P.MEMBRES_DROITS = true`) : jamais de coude, poignet, genou ou cheville plié.
- **Pouvoirs montrés physiquement**, pas en texte : effets dessinés à chaque image. Prénoms sur un badge de poitrine plutôt qu'en étiquette au-dessus de la tête.
- **Narrateur garçon avec la voix du narrateur de GTA 6** (Rémy +52 % +45 Hz, locuteur `lucas`). Sacha voulait d'abord que tous les personnages soient des garçons, puis a accepté de garder Clémence, la petite sœur, avec sa voix d'origine.
- **Musique : toujours celle de l'épisode GTA 6**, « TEMPOREX - Numbers » (`musique-gta/temporex-numbers.mp3`, `outils/musique_gta.py`). C'est un morceau tiers : risque de détection par TikTok, signalé à Sacha le 22/11/2026.
- Les tenues du catalogue restent (Sacha : « c'est pas grave »).

**Why:** la vidéo de référence (noirfilmsanimations « prénom ») est bien plus animée et imagée ; Sacha la juge meilleure.
**How to apply:** refaire les autres épisodes avec cette méthode après la review de Sacha. Un test Three.js est prévu plus tard sur un épisode court, à comparer avec Roblox. Voir [[deux-chaines-roblox]].
