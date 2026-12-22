---
name: ai-creative
description: Récupère les enregistrés Instagram « Ai Creative » de Sacha et les regarde vraiment (téléchargement, transcription, planche d'images, analyse rapide du visuel), puis dit quelle chaîne pourrait reprendre chaque histoire. Lance-le quand Sacha tape /ai-creative ou dit « récupère mes enregistrés insta », « quoi de neuf dans Ai Creative ».
argument-hint: "[N]"
allowed-tools: Bash(outils/veille/insta_ai_creative.sh:*), Bash(outils/silence.sh:*), Bash(gallery-dl:*), Bash(grep:*), Bash(ls:*)
---

# /ai-creative : enregistrés Instagram « Ai Creative »

Arguments reçus : `$ARGUMENTS` — un nombre N = combien d'enregistrés lire (10 par défaut, **50 au plus** : Instagram bloque vers 150 requêtes). Les autres mots sont ignorés.

**Règle de Sacha (21/12/2026) : une veille se regarde toujours.** On ne classe jamais une vidéo sur son titre : chaque nouvelle vidéo est téléchargée, transcrite et sa planche d'images regardée avant d'en dire quoi que ce soit.

Toutes les commandes se lancent depuis la racine de l'espace (`git rev-parse --show-toplevel`).

## Étapes

1. **Lister** : `outils/veille/insta_ai_creative.sh N` → `compte | code | date | titre`, la plus récemment enregistrée en premier. Sortie vide : Chrome n'est plus connecté à `sacha_moricet` ou Instagram bloque ; le dire et s'arrêter (pas de nouvel essai en boucle).
2. **Repérer les nouvelles** : « déjà vue » si `docs/veille/ai-creative/videos/<code>.mp4` existe ou si le code apparaît dans `docs/veille/` (`grep -rl <code> docs/veille`). S'il n'y a aucune nouvelle, le dire et s'arrêter.
3. **Télécharger et analyser** : `outils/silence.sh outils/veille/insta_ai_creative.sh --telecharger N`. Le script ne prend que les vidéos absentes de l'archive, puis lance `docs/veille/outils/analyse_videos.py` : `asr/<code>.json` (transcription Whisper, langue, durée), `coupes/<code>.json` (temps des coupes), `son/<code>.json`, `planches/<code>.jpg` (17 images) et `videos/<code>.mp4.json` (compte, légende, likes).
4. **Regarder** chaque nouvelle vidéo : lire le texte de `asr/<code>.json` en entier, le nombre de coupes (rythme = durée / coupes), les likes, et **ouvrir la planche** `planches/<code>.jpg`.
   - Jusqu'à 3 nouvelles vidéos : la session ouvre elle-même les planches.
   - Au-delà : un sous-agent (`model: "sonnet"`) ouvre les planches et renvoie, par vidéo, 3 lignes sur le visuel (style, personnages, décors, effets, sous-titres, ce qui accroche à la 1re image). La session ne rouvre pas les planches.
5. **Classer** selon `docs/plan-2026-12-20-chaines.md` (familles A à F) à partir de **l'histoire réelle** : Anime Cube (A pouvoirs, B seconde vie, C monstres et règles de mort), Ville absurde (D mondes coupés, E comédie de règle, règles d'amour ou de temps), Costard blanc (F couple, amitié, argent). Signaler si l'histoire copie une œuvre connue (film, animé) : à réécrire franchement.
6. **Noter** une fiche par vidéo à la fin de `docs/veille/ai-creative/fiches.md` (date du relevé, compte, code, lien, likes, durée, coupes, règle du monde, histoire en 2 lignes, chute, visuel en 1 ligne, famille et chaîne).
7. **Répondre** en français, court : un tableau des nouvelles (compte, lien `https://www.instagram.com/reel/<code>/`, likes, durée, règle du monde, chaîne proposée et pourquoi en une demi-ligne), puis 2 ou 3 lignes sur ce que leur visuel a de commun ou de remarquable. Le nombre de vidéos déjà vues, sans détail.
8. **Ne pas** écrire de script ni de veille longue sans que Sacha le demande : proposer seulement l'étape suivante (en tirer des scripts). Vidéo américaine ou anglaise : le script français reprend presque mot pour mot l'original (règle de Sacha, 21/12/2026, `docs/retours-sacha.md` §6).
