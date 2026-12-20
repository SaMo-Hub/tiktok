---
name: voix-sacha
description: 14/12/2026 — la voix commune de toutes les chaînes est le clone de la voix de Sacha (voix/sacha/), Max gardée en réserve
metadata:
  type: project
---

Le 14/12/2026, Sacha a envoyé le mp3 d'une de ses vidéos (« Et si tu pouvais choisir ta vitesse chaque matin ») et demandé : « branche la voix de Sacha partout ». Le clone Qwen3-TTS de sa voix (`voix/sacha/`) remplace [[voix-commune-max]] comme voix par défaut de `outils/voix/` (`client.VOIX = "sacha"`), et de la voix longue de la-theorie-de-max.

**Why:** Sacha veut narrer toutes les vidéos avec sa propre voix.

**How to apply:** ne pas revenir à Max sans sa demande ; `voix/max/` reste en place. Débit ~4 mots/s (Max : 3,2) : ajuster les longueurs de script. **17/12/2026 : Sacha (« LA VOIX DOIT ÊTRE CELLE DE SACHA ») l'impose aussi aux séries Roblox t4** : le narrateur (Milo, `narr`) de « La flamme blanche » passe à sa voix ; les répliques des autres personnages peuvent garder des voix distinctes. La référence a un léger fond musical : s'il fournit un enregistrement sans musique, refaire `reference.wav`.
17/12/2026 (retour v9 a22) : Côme = voix de Sacha +2 demi-tons, validé « parfait » ; Orbe à -6 trop grave/peu audible → -4 et plus fort ; rires = faits avec la voix de Sacha (les rires synthétiques sont « trop artificiels ») ; voix féminines edge-tts jugées trop robotiques → essais d'une version féminine (Sacha décalé ou Qwen VoiceDesign).
16/12/2026 : toutes les voix sont rangées dans `assets/voix/` (lien `voix/` gardé) : sacha, come (Sacha +2), ombre, mere, directrice (créées par Sacha dans ElevenLabs, clonées telles quelles par outils/voix — Sacha : « dès que tu modifies un peu trop, ça part en couille », donc pas de décalage ni d'effet lourd).
