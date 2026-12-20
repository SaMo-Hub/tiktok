---
name: mixage-bruitages
description: "Mixage audio des vidéos : Sacha trouve les bruitages trop forts par défaut ; la voix doit dominer"
metadata:
  node_type: memory
  type: feedback
  originSessionId: a1d3b306-a89e-4c2e-a67c-2f2f7bb656c3
  modified: 2026-10-27T11:29:32.821Z
---

Le 2026-10-26, sur le premier épisode stickman, Sacha a trouvé les bruitages « un peu trop forts ». Ils ont été baissés à ×0,45 (nappe à 0,22) et Sacha a validé le rendu.

**Why:** les bruitages masquaient la voix, qui porte l'histoire.
Le 2026-10-27, Sacha a demandé une vraie **musique de fond** : sur stickman, piste Kevin MacLeod (CC BY, crédit en légende) qui s'efface sous la voix, à la place de la nappe synthétique. Sacha l'a ensuite trouvée un peu forte : baissée de 15 % (0,077 sous la voix, 0,136 dans les silences).

**How to apply:** partir d'un mixage où la voix domine nettement (bruitages discrets) ; dans le test audio livré avant le rendu, les bruitages doivent déjà être à ce niveau. Voir [[voix-macos-rejetee]].

Le 2026-10-27, sur la chaîne ça-se-construit, Sacha a aussi trouvé la **musique** trop forte à 0,11 (≈ 14 dB sous la voix) : baissée à 0,045 (≈ 22 dB sous la voix). Partir de ce niveau pour la musique de fond.

Le 2026-11-03, sur karma-au-volant (musique composée), Sacha a trouvé musique et bruitages « un peu trop forts » à 11 LU / 6 dB sous la voix : passés à **14 LU** (`sous_voix_lu`) et **9 dB** (`SFX_DB`). Retour à rebours de la demande du 02/11 (« musique plus forte » sur l'ancien catalogue) : le niveau ressenti dépend du style de musique, viser plutôt bas avec la musique composée (on-en-connait-tous-un est à 15 LU).
