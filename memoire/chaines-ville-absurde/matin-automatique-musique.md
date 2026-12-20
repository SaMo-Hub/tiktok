---
name: matin-automatique-musique
description: Vidéos du créneau du matin (7 h 30 / 10 h) publiées automatiquement avec une musique du catalogue très basse ; le soir reste en rappel
metadata:
  node_type: memory
  type: feedback
  originSessionId: 780fdd92-d52c-4960-989e-20f68e7002a9
  modified: 2026-12-17T23:41:57.255Z
---

Sacha (18/12/2026) : il ne se réveille pas à 7 h 30, donc les vidéos du matin partent seules (`"rappel": false` dans le meta.json),
avec un morceau du catalogue `musique/` mixé très bas (−34 LUFS sous une voix à −14). Le soir (17 h), brouillon-rappel : il ajoute le son lui-même.

**Why:** un brouillon-rappel à 7 h 30 n'est jamais publié s'il dort ; une vidéo sans aucun son passe mal.

**How to apply:** à chaque vidéo du matin, mixer la musique avant Buffer, garder `render-sans-musique.mp4`, noter `musique` dans meta.json. Voir [[series-ecrites-en-entier]].
