---
name: voix-commune-max
description: Depuis le 07/11/2026, toutes les chaînes utilisent la voix « Max » (Qwen3-TTS local, gratuit), outil commun outils/voix/, repli edge-tts
metadata:
  type: project
---

Le 07/11/2026, Sacha a validé la voix « pote énergique » créée avec Qwen3-TTS pour La Théorie de Max. Il a demandé : « je veux que cette voix soit pour toutes les chaînes ».

La référence est figée dans `voix/max/` à la racine. C'est une exception à l'isolation, comme `musique/`. L'outil commun est `outils/voix/client.py` (synthèse dans `.venv-qwen-tts`, alignement MMS dans `.venv-align`, verrou global). Chaque chaîne garde un repli automatique sur son ancienne voix edge-tts.

**Why:** Sacha trouvait les voix edge-tts « trop narrateurs » et voulait une voix gratuite plus humaine.
**How to apply:** ne plus proposer edge-tts comme voix de narration. Les répliques de personnages d'et-si-toi restent en edge-tts. La voix Max lit plus vite (~3,2 mots/s) : les consignes de longueur des chaînes sont recalées sur ce débit. Remplace l'ancienne règle de [[voix-macos-rejetee]] sur Henri. Voir [[youtube-long-jeremy-bearimy]].
16/12/2026 : voix/max supprimé à la demande de Sacha (mis à la corbeille macOS : ~/.Trash/voix-max-20261216). La chaîne la-theorie-de-max garde sa propre copie (assets/voix/max-reference.*).
