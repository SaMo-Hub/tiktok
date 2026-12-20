---
name: reference-qualite-black-orb
description: "15/12/2026 — qualité visuelle à atteindre = « The Black Orb » (@elseworldorigin) ; kit t4 ; itérer seul jusqu'à ressemblance"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 562a33d7-66bd-47d9-ba3d-c1da20b28838
  modified: 2026-12-15T08:00:45.061Z
---

Le 15/12/2026, Sacha a désigné la série Roblox « The Black Orb » de @elseworldorigin (Instagram, collection « Ai Creative ») comme
niveau de qualité à atteindre pour l'animation et les assets (personnages, cheveux, vêtements, effets, caméra, décors, monstres).
Consigne de Sacha : analyser dans le détail, puis refaire « un truc similaire » en français, en itérant seul (regarder le résultat,
recommencer tant que ce n'est pas au niveau), sans lui demander son avis à chaque étape.

**Why:** il juge leur animation et leurs assets « d'une très très bonne qualité » ; notre style t3 (aplats, lumière plate) en est loin.

**How to apply:** pour tout épisode des séries Roblox, partir du kit `essais/style-roblox/src/t4/` et du cahier des charges
`docs/veille/2026-12-15-black-orb-analyse.md` ; comparer chaque planche à la référence avant de montrer. Sacha a dit « tu peux presque
copier » : mon choix (interprétation à moi) a été de reprendre le genre et la structure mais avec histoire, noms, personnages et
monstres originaux (« La lanterne noire », héros Milo), à cause du risque « inauthentique » et du droit d'auteur. Voir
[[style-threejs-cubique]], [[tout-en-threejs]], [[qualite-soignee]].

16/12/2026 — **Effets spéciaux : option 1 retenue** (« magnifique, extrêmement bien ») : tout en code, `src/t4/FX5.tsx` (formes stylisées, shader à aplats + bruit qui défile + érosion à liseré, timing naissance/tenue/érosion, lumière projetée). Les textures CC0 (option 2) ont été jugées inutiles : ne pas les reproposer.

17/12/2026 — **Rythme** : la référence est bien plus soutenue que nos versions : voix accélérée (~×1,15), plans courts (0,6-1,5 s en action), animations lancées dès la 1re image, beaucoup de choses à l'écran. À appliquer à tout épisode t4. **Milo** a la lumière ET l'ombre (l'ombre naît d'une grande lumière) : en public il n'utilise que la lumière (jusqu'au tournoi), l'ombre reste cachée, montrée par indices. Il est chassé de l'académie (« aucun pouvoir ») comme le héros de la référence ; l'animation d'expulsion doit égaler la leur.
Bible « La flamme blanche » (Sacha, 17/12/2026) : la mère de Milo a un tout petit pouvoir d'ombre — des ombres chinoises avec les mains, il lui faut une bougie ; Milo a le même pouvoir, boosté (en plus de la lumière).
Bible (suite, 17/12/2026, validé par Sacha) : la lumière est le pouvoir le plus banal (sert à éclairer, personne ne se bat avec) ; l'ombre est le pouvoir rare et craint ; Milo a les deux et sera le seul à entraîner la lumière pour combattre.
17/12/2026 (retour v5) : **personne n'est jamais statique** (respiration, poids, tête, réactions) ; un lancer de pouvoir = anticipation, action de tout le corps, impact, suivi — jamais « un bras qui bouge ». Montrer les pouvoirs dans la ville au début (comme la réf). Bible : l'orbe de Milo devient sombre (couleur de l'ombre, pas noire à 100 %), la salle croit qu'elle est vide.
17/12/2026 (retour v9) : lumières dorées (ECL_REF villeSoir/jour) « archi bien, parfait » ; mais un personnage à contre-jour doit garder un visage lisible (pas de visage noir devant un fond clair).
