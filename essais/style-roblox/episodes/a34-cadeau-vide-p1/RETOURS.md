# Retours de Sacha — « Le cadeau vide » partie 1

## 18/12/2026, sur la v3 (traités en v4)
- Le début va un peu trop vite : la voix est trop accélérée → `vitesse_commune` 1,15 → 1,05 (aussi sur les parties 2 et 3).
- L'explication des pouvoirs (rubans) ne se comprend pas entièrement → paliers plus lents, un texte à l'écran par ruban.
- « La garde te paie » (ruban bleu) n'était pas compris → nouvelle phrase « Ruban bleu : la glace. Tu deviens garde de la ville. » et image claire.
- Les cadeaux s'ouvrent du mauvais côté : le couvercle bascule sur la tête ou dans le corps de celui qui tient la boîte → il doit basculer loin du porteur (vaut pour les 3 parties).
- Rires : avec la voix de Sacha (clone), jamais de rires synthétiques (vaut pour toutes les vidéos).

## v4 (18/12/2026) : traité
Voix à 1,05 ; ligne 3 « Tu deviens garde de la ville » (garde qui pose cape et casque, bourse retirée) ; un texte coloré par ruban ; `BoiteRuban` (charnière avant par défaut : le couvercle bascule loin du porteur et pend en visière ; `charniere="arriere"` pour une boîte posée) ; rires = clone de Sacha (`outils/rires_cv1.py`, `rires-foule.wav`, `rires-gaspard.wav`, `out/t4/cv1/rires.mp3`).

## 19/12/2026 (à traiter)
- Chaque vidéo d'Anime Cube commence par « Dans ce monde, … » (règle de Sacha). Première(s) ligne(s) réécrite(s) dans `script.json` : ligne 0 : « Dans ce monde, à quinze ans, un cadeau de Noël te donne ton pouvoir. Le mien était vide. » / ligne 1 : « Tu l'ouvres sous le grand sapin. Devant toute la ville. ».

## v6 (19/12/2026) : traité
Ouverture « Dans ce monde, à quinze ans… Le mien était vide. » (0a image 0 inchangée, 0b grue sur le sapin et les cadeaux aux rubans, 0c plongée dans la boîte), ligne 1 = file des ados puis foule qui regarde ; voix des lignes 0 et 1 régénérées (1,05) ; couvercles v5 (charnière avant, 268°) ; rires de Sacha.
