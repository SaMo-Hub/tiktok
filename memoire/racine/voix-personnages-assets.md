---
name: voix-personnages-assets
description: 16/12/2026 — les personnages parlent avec les voix clonées de assets/voix/ (créées par Sacha), plus avec edge-tts
metadata:
  type: feedback
---

Toutes les voix de personnages viennent de `assets/voix/<nom>/` (clones Qwen de voix créées par Sacha dans ElevenLabs, ou de sa propre voix : sacha, come, ombre, mere, directrice…), comme dans « La flamme blanche ». Plus de voix edge-tts (clemence, zoe…) pour un nouveau personnage : s'il manque une voix (ex. Nina, petite fille), Sacha en fournit une à cloner.

**Why:** Sacha, 16/12/2026, quand je lui ai proposé les voix edge-tts de Clémence et Zoé pour Nina : « les voix qu'on utilise, c'est les voix que j'ai faites dans la vidéo de magie […] je vais t'envoyer une voix de petite fille ».

**How to apply:** dans `script.json`, `voix_commune` par locuteur vers une voix d'`assets/voix/` ; nouvelle voix = `assets/voix/<nom>/` avec `reference.wav` 24 kHz mono, `reference.txt` (texte exact), `reglages.json`, original gardé. Voir [[voix-sacha]].

**17/12/2026 — voix de base** : Sacha a décidé que `sacha`, `come`, `ombre`, `mere`, `directrice` et `nina` sont les voix de base de toutes les chaînes (tableau dans `assets/voix/README.md`, renvoi dans le CLAUDE.md racine). Un nouveau personnage prend l'une d'elles ; les candidats Qwen VoiceDesign faits pour La deuxième vie sont rejetés (`assets/voix/essais-non-retenus/`). Lina = `nina`.
