---
name: production-automatique
description: "Sacha veut stickman (et flagrant-delire jusqu'au 01/11/2026, arrêtée) produits et publiés 100 % automatiquement chaque matin, sans validation (27/10/2026)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 4d18c84f-bc3d-44cb-857e-0b5b5a0f31ef
  modified: 2026-10-27T14:18:41.866Z
---

Le 27/10/2026, Sacha a demandé que chaque matin des sessions Claude produisent les vidéos de « Et si toi » (stickman) et de Flagrant Délire de A à Z, sans sa validation, puis les mettent sur Cloudinary et Buffer : « le workflow est 100 % automatique ».

**Why:** Sacha ne veut plus être un goulot d'étranglement ; le rythme visé est de 2 vidéos par jour et par chaîne. Sacha veut une production **tous les jours**, d'un **nombre fixe** de vidéos (2 pour stickman, flagrant-delire et, depuis le 28/10/2026, fou-mais-vrai ; 1 pour ca-se-construit), **sans rattrapage automatique** : Sacha fait lui-même les vidéos supplémentaires (27/10/2026, après avoir d'abord demandé 4 vidéos d'avance). La réserve n'arrête jamais la production, sauf le plafond de sécurité.

Le même jour, Sacha a ajouté **fou-mais-vrai** et **ca-se-construit** à 1 vidéo par jour, sur un **second compte Buffer** (autre clé API), et a choisi la voix **Henri edge-tts** pour cartoon-explainer en production automatique (ElevenLabs écarté : quota gratuit insuffisant).

**How to apply:** passe par `outils/production/production_quotidienne.py` et le `production-auto.md` de chaque chaîne. Pour flagrant-delire, cette autonomie lève les validations de [[valider-image-avant-video]] et [[voix-macos-rejetee]], mais impose des règles de fond plus strictes (deux sources par fait, aucune citation inventée, sujets exclus). Les autres chaînes gardent leurs validations. Voir [[stickman-autonomie]] et [[rythme-publication]].

Depuis le 01/11/2026, flagrant-delire n'est plus produite : voir [[flagrant-delire-arretee]].

Le 03/11/2026, Sacha a ajouté **les-regles-de-lou** à la production du matin (2 par jour) après lui avoir branché une TikTok sur le second compte Buffer ; son pilote a été publié sans relecture supplémentaire.
