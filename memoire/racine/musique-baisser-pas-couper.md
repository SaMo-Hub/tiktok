---
name: musique-baisser-pas-couper
description: "Sacha (21-22/11/2026) — sur les chutes, baisser la musique par défaut ; coupure nette rare (2-3 chutes fortes, ex. la blague de maman) pour garder l'effet comique"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 4a4d341d-8001-43f4-a102-80162d0fb932
  modified: 2026-11-21T23:36:33.441Z
---

Sur la v3 GTA de « Dans cette ville… », Sacha a trouvé que la musique se coupait trop souvent : « souvent tu peux juste la réduire ». Puis : « tu peux quand couper le son par exemple pour la blague avec maman mais ça doit rester rare pour le côté comique ».

**Why:** la coupure nette fait rire parce qu'elle surprend ; répétée neuf fois en 80 s, elle ne surprend plus et casse l'énergie.
**How to apply:** par défaut, baisse de -12 dB sur les chutes (`baisses_musique` de `outils/musique_coupee.py`) ; coupure nette (`coupes_musique`) sur les 2 ou 3 meilleures chutes seulement (GTA v3b : maman « C'est quoi, ça ? », « Zéro », la fin). Voir [[chaine-dans-cette-ville]].
