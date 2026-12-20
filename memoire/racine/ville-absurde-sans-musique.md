---
name: ville-absurde-sans-musique
description: 17/12/2026 — chaîne ville-absurde : pas de musique composée dans les vidéos, voix et bruitages seulement
metadata:
  type: feedback
---

Dans les vidéos de la chaîne ville-absurde, aucune musique composée : voix + bruitages. Sacha ajoute un son dans l'appli TikTok s'il le veut (ex. *Allô doudou* placé au montage par Claude quand il le fournit).

**Why:** Sacha l'a dit pour le robot *Allô doudou* (16/12/2026) puis « et enlève la musique » sur « Le mur d'eau » v5 (17/12/2026).

**How to apply:** ne pas lancer `compose.py` pour cette chaîne ; garder les bruitages sous la voix. Voir [[musique-composee]] (règle des autres chaînes).

**Publication en brouillon (17/12/2026)** : le mur d'eau p1 est parti en automatique sans le son que Sacha voulait ajouter. Depuis, `rappel: true` pour ville-absurde dans `outils/publication/config.json` (notification Buffer → Sacha ajoute la musique dans TikTok). Une chaîne sans musique intégrée doit toujours partir en brouillon.
