---
name: voix-personnages-float32
description: "Clones Qwen des voix ElevenLabs (nina, mere) en float32 ; en float16 Sacha les trouvait robotiques"
metadata:
  node_type: memory
  type: feedback
  originSessionId: d089da2a-075f-4361-9593-dd3f91bb0a80
  modified: 2026-12-18T11:49:06.965Z
---

Sacha (18/12/2026) trouvait Nina et la mère « robotiques » (clones Qwen3-TTS de ses voix ElevenLabs, float16). Essai à
l'oreille fp16 vs fp32 : il a choisi des prises fp32. `outils/voix/synthese.py` lit `"precision": "float32"` dans
`assets/voix/<nom>/reglages.json` (mis pour nina et mere). La clé de cache ne contient pas la précision : supprimer les
entrées `.voix-max/` pour regénérer. Il veut aussi que chaque réplique de personnage soit au niveau du narrateur (mère trop basse).

**Why:** le narrateur (sacha) passe bien en fp16, les voix ElevenLabs clonées non.

**How to apply:** nouvelle voix ElevenLabs clonée → `precision: float32` d'office ; caler chaque réplique sur le niveau du
narrateur ; en cas de doute sur un timbre, faire écouter des fichiers (dossier d'épisode, Régie), jamais une page Artifact ;
Sacha écoute depuis son téléphone. Voir [[series-ecrites-en-entier]].
