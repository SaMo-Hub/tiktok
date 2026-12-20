---
name: fou-mais-vrai-style-v2
description: "Style v2 de Fou mais vrai (03/11/2026) tiré du dépôt mromidev/claude-animated-shorts — rendu encré, caméra, toon2, musique composée ; épisode test Tickets3D en attente de validation"
metadata:
  node_type: memory
  type: project
  originSessionId: 4339d58a-fa30-4435-a045-cab92e5b07a6
  modified: 2026-11-03T09:39:23.969Z
---

Le 03/11/2026, Sacha a montré le dépôt GitHub mromidev/claude-animated-shorts (skill MIT qui a mesuré 20 shorts RicksClips) en disant « c'est le style de fou-mais-vrai », puis a demandé de **produire le prochain épisode avec toutes ces nouvelles règles pour tester**. Il n'aime pas les musiques du catalogue commun et voulait « leur musique » (en fait un compositeur synthétisé en code).

Fait : rendu v2 en option (`look: 'v2'`), marionnette `toon2`, caméra `lib/camera2.ts`, voix `resserrer.py --serre`, compositeur `pipeline/musique/compose.py`, épisode 15 `episodes/2026-11-03-tickets-gagnants` (Mohan Srivastava, 68 s) publié par Buffer le 03/11 à 12 h 30. Détails dans le CLAUDE.md de la chaîne, section « Style v2 ».

Le 03/11/2026, Sacha a vu l'épisode 15 : « c'est parfait ! la prod doit être en V2 ». `production-auto.md` impose donc le v2 (référence `src/episodes/tickets3/`), fin = arrêt net sur la chute (pas de question finale dans la vidéo). Il a aussi demandé 3 vidéos par jour « jusqu'à ce nouveau style » pour écouler l'ancien stock : grille `creneaux.temporaire` jusqu'au 04/11/2026 inclus dans `outils/publication/config.json` (le stock ne faisait que 3 épisodes).

**Why:** viser la qualité RicksClips mesurée plutôt qu'estimée ; Sacha n'aime pas les morceaux du catalogue commun.
**How to apply:** tout nouvel épisode de fou-mais-vrai est en v2 (look v2, toon2, camera2, voix +4 % --serre, musique composée, 61-75 s). Les anciens épisodes restent en v1 (ne pas les re-rendre sans demande). Voir aussi [[skill-narration-virale]] et [[catalogue-musical-commun]].
