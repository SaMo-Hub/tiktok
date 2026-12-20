---
name: style-lowpoly-pixel
description: "Style « jeu indé low-poly à textures pixel » (réf. cat.explains.it, sinaboto, Hina et Saki) — perso étalon modélisé dans Blender par script, puis version dérivée ; pas de VRoid"
metadata:
  node_type: memory
  type: feedback
  originSessionId: f52ee994-82be-4074-86fd-98dfcf7cbc53
  modified: 2026-11-02T18:16:08.815Z
---

Pour ce style (essai `essais/style-pixel/`), le personnage se modélise **dans Blender par script** (maillage continu + squelette + poids, exporté en .glb), les textures pixel étant peintes côté Three.js. Historique du 02/11/2026 :
- un modèle VRoid a été jugé « grave moche » ;
- les versions construites en pièces rigides dans Three.js ont été jugées « pas encore de qualité » ;
- Sacha a alors demandé de reproduire **au pixel près** le perso de cat.explains.it (fille aux cheveux noirs à oreilles de chat, haut lilas à fleurs, jean évasé), en le comparant à la vidéo dans plusieurs poses.

Décision de Sacha : ce perso sert d'**étalon** de qualité. Une **version dérivée** (couleurs, coiffure, tenue changées) servira à la publication, pour ne pas faire clone.

Le 02/11/2026, Sacha a jugé le visage prioritaire. Ses remarques : « forme trop ronde », « je veux littéralement les mêmes yeux », « les cheveux manquent de volume ». Les yeux et la bouche ont donc été relevés texel par texel sur la vidéo. C'est réservé à l'étalon : jamais dans une vidéo publiée.

**Why:** la qualité vient d'une peau continue qui plie aux articulations (skinning) et de formes organiques (mèches plates à bords crénelés). Le moteur n'y est pour rien : Three.js suffit.

**How to apply:**
- Partir de `blender/etalon.py` et `src/Etalon.tsx`.
- Juger sur une planche référence / rendu (composition `Comparaison`) avant toute vidéo.
- Ne pas reproposer de VRM/VRoid ni de personnage en pièces rigides.

Voir aussi [[valider-image-avant-video]].
