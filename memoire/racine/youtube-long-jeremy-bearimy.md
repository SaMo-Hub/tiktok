---
name: youtube-long-jeremy-bearimy
description: Chaîne YouTube longue « La Théorie de Max » (chaines/la-theorie-de-max, 06/11/2026) : titres des chaînes « Et si tu… ? » les plus vues (JBT, ConChaser, DOOMPERK…), courtes dérivées ; pilote crush fabriqué sans validation le 18/11/2026
metadata:
  type: project
---

Décisions de Sacha, prises le 05 et le 06/11/2026 :
- **Nouvelle chaîne YouTube de vidéos longues**, en français, distincte d'Et si toi. Nom : **« La Théorie de Max »** (dossier `chaines/la-theorie-de-max/`). Le héros récurrent, Max, est « toi » à l'écran.
- **Sujets** : on reprend les titres et thèmes des vidéos les plus vues de @JeremyBearimyTheory, dans l'ordre de leurs vues. L'histoire est réécrite par nous, jamais copiée.
- **Courtes** : chaque vidéo longue est découpée en chapitres autonomes, rendus une seconde fois en vertical.
- **Production de nuit, de 23 h à 4 h 45**, pour ne pas chevaucher la production du matin des chaînes TikTok (5 h).

**Why:** JBT a fait ~8,6 M de vues en 26 jours avec une 3D très simple. Sacha pense qu'on peut faire mieux en qualité.

**Style choisi le 06/11/2026 : cartoon 2D plat en SVG** (`remotion/src/plat/`). Sacha a d'abord pris la 3D toon (piste A), puis a voulu des bras d'un seul trait qui se plient, puis a préféré l'essai dans l'esprit d'on-en-connait-tous-un. À garder distinct de cette chaîne : palette et fond propres.

**How to apply:** le pilote est « voir qui a un crush sur toi ». Voix choisie le 06/11/2026 : « pote énergique », créée avec Qwen3-TTS (local, gratuit, Apache 2.0) et figée dans `assets/voix/`. Sacha trouvait les autres voix « trop narrateurs ». Il faut toujours faire valider la voix complète avant les images, cf. [[valider-image-avant-video]]. Voir le CLAUDE.md de la chaîne pour le détail.

**18/11/2026** : Sacha a demandé « fais tout en une traite sans me faire rien valider » → pilote fabriqué de bout en bout (vidéo longue, 6 courtes, miniature, SRT, `publication.md`), sans arrêt pour validation : cf. [[stickman-autonomie]] pour le même esprit. Il a aussi envoyé d'autres chaînes à reprendre (ConChaser, DOOMPERK, Ton_Histoire99, SiMagine, et des chaînes d'histoire pure) : la liste des sujets est désormais **une seule liste triée par vues toutes chaînes confondues** (prochain : « voir le QI de tout le monde », 2,52 M chez ConChaser). Bloquant pour publier : aucun compte YouTube/TikTok créé pour la chaîne.

**19/11/2026** : Sacha a jugé le pilote « trop lent ». Mesure sur 17 vidéos de référence (`references/analyse-rythme.md`, outil `pipeline/rythme.py`) : nos plans durent 5,8 s en médiane contre 2-3 s, 8 coupes en 1ʳᵉ minute contre 20-28, et en français les chaînes qui marchent parlent à 230 mots/min contre 188 chez nous. **How to apply:** découper chaque scène en cadrages coupés net (un plan par proposition), schéma ≤ 4 s, script ~2 400 mots pour 10 min 30, et passer `rythme.py` avant de publier.

**20/11/2026** : Sacha veut 4 chaînes longues (Max FR/EN, histoire FR/EN), style 2D plate au découpage rapide (« le plus important c'est le rythme »). Il a demandé « fais direct une vidéo de 10 min, je la posterai ce soir » → v2 du pilote faite le soir même sans validation (voix resserrée, ~280 coupes, 8 min 52). **How to apply:** quand Sacha dit « direct », livrer d'une traite ; signaler les écarts (ici 8 min 52 au lieu de 10).
