# Tenues, coiffures et figurants t4

Texte déplacé tel quel depuis le `CLAUDE.md` de l'essai (allègement du 17/12/2026). Les pièges généraux sont aussi résumés dans la section « Pièges relevés » du `CLAUDE.md`.

  **Coiffure `anime` (Côme, 15/12/2026)** : chaque mèche part de l'**épi** (`EPI`, en arrière du sommet), suit le crâne en arc
  jusqu'à sa cible puis finit en pointe déviée de côté (`animee()` : `dx`, `out`, `long`, `bombe`) ; plus de raie au milieu ni de
  mèches en étoile (rejeté : « pas naturel »). Contrôle sous 4 angles : `TestTete` images 0/2/4/6 (face, trois quarts, profil, dos ;
  `LACETS` en degrés). Pièges : la cible d'`animee` est une **direction** (y = −1,3 vise ≈ −0,55 de hauteur réelle) ; le gonflement
  (`bombe`) ne pousse qu'à 35 % vers le haut (sinon coupe trop haute et front immense) ; la tête étant un cylindre, la calotte
  sphérique ne couvre pas le bas de l'arrière : demi-cylindre de nuque ajouté.
  **Pièces de tenue en 3D (`Vetements4.ts`, 15/12/2026)** : elles épousent le cou et les épaules au lieu d'être des blocs
  posés (rejeté : « mal incrusté ») : `echarpeGeo` (deux tours en tube irrégulier sur les épaules, nœud, pan en ruban qui suit
  le torse, franges), `colGeo` (col montant courbe autour de la nuque, ouvert devant, doublure sombre en `BackSide`), `etoleGeo`
  (boudin de fourrure ébouriffé derrière la nuque et sur les épaules, deux pans sur la poitrine, attaches dorées aux bouts).
  Ne pas monter l'écharpe au-dessus de y ≈ 2,17 (sinon elle cache la bouche). Contrôle : `TestTete` images 8 à 15 (buste,
  4 angles, Côme puis Milo).
  **Tenues actuelles (15/12/2026)** : Côme en « rival » (`perso: "rival"` : veste prune-marine à losanges, chemise et cravate
  rouge, blason, manches à grands losanges rouges ; col noir doublé rouge `colDoublure`, étole brune, `chaine` d'or entre les
  attaches), Milo en « mage de combat » (`perso: "mage"` : manteau bleu nuit à runes lumineuses, plastron de cuir lacé,
  baudrier et fiole, brassards, bottes ; `epauliere` en manchon de cuir **attachée au bras** pour suivre ses gestes,
  `capeCourte` + `capeDoublure` = `capeGeo`). Anciennes tenues signature `milo`/`come` gardées. Pièges : une épaulière ronde
  sur un bras carré fait chapeau, des plaques fines vues de face font bâtons : manchon carré à peine plus grand que le bras ;
  `MILO_ECOLE` hérite de la cape et de l'épaulière de `MILO`.
  Côme a été recalé plan par plan sur le rival de la référence (`out/t4/come-vs-rival.jpg`) : col montant visible de face
  (ouvert à 50°, évasé, liseré `colDoublure`, bouts reculés pour ne pas couvrir la joue de trois quarts), `plaques` carrées
  sur le haut de la poitrine, fourrure en arc sur la poitrine (`etoleGeo().attaches` pour les boules et la chaîne), pas de
  ceinture 3D (brandebourg peint), losanges hauts et fins sur les manches.
  **Milo a deux tenues** : `MILO` = tenue de départ « paysan » (`perso: "paysan"`, recalée sur le héros de la référence :
  tunique kaki à col lacé, une pièce rouille, ceinture fine, manches courtes sur chemise crème, pantalon brun rapiécé ;
  écharpe gardée comme signe distinctif) et `MILO_MAGE` = **uniforme de l'académie** comme les autres élèves de la référence
  (`perso: "academie"`, recalé sur 4 gros plans de l'épisode du tournoi, `out/t4/ref/uniforme/`) : **indigo** (pas bleu roi)
  à losanges, mantelet (`pelerine`, `pelerineGeo`) sur les épaules du torse seulement, bord inférieur en W relevé sur la référence (y 1,56 au bout de l'épaule, 1,25 à |x| 0,62, 1,41 à l'ouverture de ±0,2) et galon d'or **peint dans la texture du mantelet** (UV : v = distance depuis le bord inférieur, bande de `PEL_BANDE` ; plus de pièce 3D séparée, donc aucun liseré décollé) ;
  `fermoir` (plaque claire, deux perles ; cravate d'or peinte dans le torse, comme Côme) ; brandebourgs argentés, écusson doré à étoile, large ceinture
  d'or ; manches à trois losanges d'or ; col indigo doublé d'or (`colAcademieGeo`, propre à Milo : deux ailes qui flanquent la tête, ouverture de 26° en bas à 72° en haut, pointes relevées, liseré d'or sur le bord avant et le haut ; plus bas ou plus ouvert devant il couvre la joue de trois quarts ; `colGeo` reste celui de Côme) ; petite cape jaune (`capeCourte`). Les épisodes de référence
  se téléchargent avec `yt-dlp https://www.instagram.com/reel/<id>/` (ids : Dg6Gv4eRhix, Dg8GdiUR-lI, Dg63r-hxMMD, Dg8z53ERZ3f)
  quand Chrome ne répond pas. Rejetés : plaques plates, pèlerines qui couvrent les bras, bleu électrique.
  **Pièces de tenue réutilisables (15/12/2026)** : peintes, dans `Tenues4.ts` (exportées), appelées par `rival*` (Côme) ET `academie*` (Milo) avec leurs couleurs :
  `cravate(g, {cx?, haut, bas, rayures|null})` (forme de Côme, or pour Milo), `ecusson(g, {x, y, w?, bord, champ, motif: "chevron"|"etoile", couleur})`,
  `brandebourgs(g, {ys, x0, x1, ganse, ganseOmbre?, tirets?, bouton, rayon?})`, `ceintureLarge(g, S, {y, h, fond, lisere?, bords?, reflet?, boucle?, r?})`,
  `basque(g, S, {y, fond, lisere?, ombre?})`, `losangesManche(g, {xs, y, w, h, bord, haut, bas})` (+ `losangeManche`), `bandesManche(g, W, {bandes, poignet})`.
  En 3D (`Vetements4.ts` / `Perso4.tsx`) : `plaques` = pièce d'épaule en blocs de Côme (`galon`), `pelerine` = mantelet enveloppant de Milo (`galon`) ;
  `boules` (perles d'or sur l'étole) et `fermoir` (`fermoirGeo` : plaque claire + deux perles + rangée de perles, sans jabot) suivent le même principe.
  Pas de cravate en 3D : toujours peinte. Une nouvelle tenue à col/cravate/écusson/ceinture/manches à losanges réutilise ces fonctions.
  `MILO_COMBAT` = mage de combat (invention, gardé de côté : manteau runique à sceaux, cape, capuche baissée, épaulière,
  sacoches). Le liseré du col ne couvre que les côtés (derrière, il perçait les cheveux). Méthode : comparer un personnage à la fois à sa
  référence (même cadrage), corriger, vérifier sous 4 angles. Plus d'ombres peintes dans les textures (`ombreBords` désactivé : elles salissaient
  les mains et les bords) ; textures du rival en aplats sobres ; col ouvert à 30°. Pièges : « Frame 13 » est en **mise en page automatique horizontale**, donc c'est l'ordre des calques qui place
  les yeux, pas `x` ; Chrome finit par bloquer les téléchargements lancés par Figma : exporter par le presse-papiers (bouton
  temporaire dans la page, `navigator.clipboard.write` sur un vrai clic, puis `osascript … the clipboard as «class PNGf»`) ;
  Remotion garde en cache une image de `public/` du même nom : changer de nom à chaque nouvelle version (`tete-come-4.png`…).
  **Retouches du 15/12/2026 (soir)** : indigo de l'uniforme relevé sur gp0-3/hd (violet-indigo, `ACA.bleu` #27247a, `bleuS` #1a1858, même teinte sur torse, manches, col, mantelet) ; **emblème de pouvoir** peint par `ecusson` (`motif: "lumiere"` = étoile blanche à 4 grands rayons sur bouclier orangé à bord clair pour Milo ; `"flamme"` orange à cœur jaune sur écu rouge et sombre pour Côme, même place sur la poitrine) ; Côme a liseré rouge et surpiqûres sur les revers, deux boutons d'or, surpiqûre de basque, revers de manche (bande sombre, liseré, boutons) et trame de tissu ; cheveux : `matCheveux(couleur)` / `matCheveuxDoux(couleur)` de `Perso4.tsx` = MeshPhysical par teinte (couleur de base plus saturée, reflet spéculaire teinté, rugosité 0,7-0,8, aucun émissif), le blond est tiré vers le jaune doré : il ne blanchit plus sous `crepuscule` ni `grosplan`.
  **Côme, 2e retouche (15/12/2026)** : plus d'étole, de `plaques` ni de chaîne en 3D ; il porte le mantelet de Milo (`pelerine` #2a2440, `galon` rouge) et un `fermoir` en or (`fermoirOr: true` = métal 0,55, rugosité 0,3 ; boules #f2c248, chaînette #f6cc5a, reflet doré en lumière neutre et sous Eclairage4) ; blond de Côme à mi-chemin (teinte du matériau 0,112 / l 0,78) : doré sans orange ni blanc.
  **Manches (15/12/2026, retour de Sacha)** : proportions relevées sur gp0 (épaule = 0 %, fin de manchette = 100 %) : losanges 6-36 %, contour jaune à 40 % juste sous eux et à la hauteur de la pointe du mantelet, bleu qui continue, filet jaune à 86 %, bracelet blanc 89-100 %, puis la peau ; `academieManche` et `rivalManche` les reprennent (texture 512 : losanges en **grains** (`losangeManche`/`losangesManche` acceptent `forme: "grain"` : amande debout à deux arcs, liseré plus clair ; 46 × 124 centrés y 67), bande épaisse y 130-160, filet y 314-328, bracelet blanc grisé y 330-396 à trame et grain ; plus de revers sombre sur Côme) et Côme a **3 losanges** par face comme Milo (`bandesManche`, `losangesManche` communs). Planche : `out/t4/bras-vs-ref.jpg`.
  **Coupes des figurants (16/12/2026)** : coupes lisses et texturées dans `Cheveux4.ts` (`COUPES_LISSES`, coque posée sur la tête R6 + lames, `matCheveuxDoux` via `coiffureDouce`) ; tirées par `figurant()` selon peau et `genre` (facultatif) : garçons `raieCote`, `raieMilieu`, `miLongs` (+ `bol` 1 sur 30), filles `longsLisses`, `couettes`, `carreFrange`, peaux foncées `afroCourt` ; `courtNet` et `fonduTexture` gardées mais plus tirées. Planche `TestCoupes` + `python3 outils/planche_coupes.py` → `out/t4/coupes.jpg`. Détails : `docs/personnages-t4.md` § Figurants.
