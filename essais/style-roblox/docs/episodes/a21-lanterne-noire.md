# « La lanterne noire » (a21) : notes de fabrication

Texte déplacé tel quel depuis le `CLAUDE.md` de l'essai (allègement du 17/12/2026). Les pièges généraux sont aussi résumés dans la section « Pièges relevés » du `CLAUDE.md`.

  **« La lanterne noire » (`src/t4/Lanterne.tsx`, 15/12/2026, a21)** : épisode t4 complet (51 plans, 69,7 s, compositions `Lanterne` et `RelectureLanterne`). `FX4.tsx` (effets en volumes à facettes : `Feu`, `Glace`, `Eclairs`, `FlammeNoire`, `Yeux`, `AnneauxVide`, impacts, débris, poussière, étincelles ; `age` en secondes), `Lieux4.tsx` (`Lanterne`, `BougiesSalle`, `Chaumiere`, `Rue`, `Rempart`, `Quai`, `Vide`, `Tribune`, `Chaise`). `Lumiere4` accepte aussi `salleNuit` et `or`. Voix `come`, `directrice`, `nuit` ajoutées à `outils/voix_episode.py` ; musique et bruitages par `outils/musique/compose.py` (`episodes/a21-lanterne-noire/musique.json`), copiés dans `public/ep/a21-lanterne-noire/`. Pièges : en 9:16 le champ horizontal est de ~20° (demi-largeur à d unités ≈ 0,19 d à fov 38) : pour montrer deux sujets distants de 6 il faut ~25 de recul ; viser le centre de la tête (y ≈ 4,7 pour un personnage de taille 1), pas le haut ; un plan « écran noir » ne doit pas vider la scène (le rendu suivant sortait noir) : surimpression noire par-dessus un plan normal ; une bougie qui doit s'éteindre pendant un plan se choisit par sa distance à la lanterne (`choisir`).
  **Premier épisode t4 : « La lanterne noire », partie 1 (15/12/2026)** : `src/t4/Lanterne.tsx` (compositions `Lanterne`, 51 plans, 69,8 s,
  et `RelectureLanterne` : une image par plan), `FX4.tsx` (feu en nappes, gerbe de glace, éclairs, flamme noire, yeux, anneaux du vide,
  débris, poussière), `Lieux4.tsx` (`Lanterne`, `Chaumiere`, `Rue`, rempart, quai et `Navire`, `Vide`, tribune, chaise, `PlafondSalle`,
  `Nuage`, `TourLoin`). Épisode dans `episodes/a21-lanterne-noire/`, rendu `out/t4/lanterne/lanterne-noire-p1.mp4`. Leçons : gros plan =
  caméra à ~10 unités, fov 32 (tête ≤ 55 % de la largeur, jamais de très gros plan) ; aucune caméra dans un volume d'effet (image en
  aplat) ; un monstre géant = `Perso4 silhouette` agrandi, pas un bloc ; le carton de fin ne couvre jamais un visage. Reste sous la
  référence : feu surexposé, effets et murs plus simples, chutes de corps peu lisibles.
