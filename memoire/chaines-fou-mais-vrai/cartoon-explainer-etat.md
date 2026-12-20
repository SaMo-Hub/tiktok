---
name: cartoon-explainer-etat
description: "Niche choisie, épisode pilote Agloe en cours et choix techniques de la chaîne cartoon explainer (maj 2026-10-26)"
metadata:
  type: project
---

Le 2026-10-26, Sacha a choisi une niche **généraliste comme RicksClips** (toutes curiosités racontées en mini-histoire), plutôt qu'une niche étroite.

Épisode pilote : **Agloe**, la ville inventée par les cartographes Otto G. Lindberg et Ernest Alpers (General Drafting, cartes Esso) comme piège anti-copie, retrouvée sur une carte Rand McNally, qui s'est défendu en citant un commerce local nommé Agloe dans les registres du comté. Nuance vérifiée (Wikipedia) : le « magasin général » est contesté, ce qui est documenté c'est un lodge rebaptisé Agloe Lodge en 1930 → dire « un commerce ». L'année de création (1925 ou années 1930) est à revérifier avant d'écrire le script.

Aucune clé API (ni `.env`) au 2026-10-26 : pilote en local, voix Piper, décors et marionnettes en SVG codé dans Remotion.

Avancement 2026-10-26 : image de contrôle validée, script vérifié, 21 plans animés, `render.mp4` (78 s, -15 LUFS) rendu avec la voix Piper fr_FR-tom. Sacha trouve la voix Piper trop plate : il veut **beaucoup d'émotion, quitte à en faire trop** → passer à ElevenLabs v3 avec balises d'émotion ([excité], [chuchote]…) dès qu'il aura mis sa clé dans `.env`. Pas de musique ni de SFX pour l'instant.

**Why:** pas de clé ElevenLabs/Gemini/OpenAI disponible ; Sacha veut voir le rendu avant d'investir.
**How to apply:** ne pas supposer de clés ; les demander avant de passer à la voix ElevenLabs ou aux décors IA. Prochaine étape : annoter le script avec des balises d'émotion v3, générer la voix ElevenLabs (with-timestamps → words.json), puis re-rendre. Voir [[valider-image-avant-video]].
