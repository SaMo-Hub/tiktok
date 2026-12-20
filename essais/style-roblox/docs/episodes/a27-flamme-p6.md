# a27 « La flamme blanche » partie 6 (fin de la saison 1) — notes de fabrication (20/12/2026)

Sortie actuelle : `out/t4/flamme6/flamme-p6-v3.mp4` (v3, 20/12/2026 : visage sur coque, une seule bouche, sauts corrigés ; voir « v3 » plus bas). Sortie d'origine : `out/t4/flamme6/flamme-p6-v1.mp4` (scène 87,5 s + carton `CartonFin` 1 s, 1080×1920, 30 i/s, −14 LUFS, une piste stéréo), planche `planche-v1.jpg` (un plan par image), `rythme-v1.jpg`. Script `episodes/a27-flamme-blanche-p6/script.json` (34 lignes), plan `plan-fabrication.md`, sons `feuille.py` (bruitages seuls, aucune musique ni rire).

## Chaîne
1. Voix : `PATH=/opt/homebrew/bin:$PATH ../../outils/python/.venv/bin/python outils/voix_episode.py episodes/a27-flamme-blanche-p6` (≈ 5 min, `vitesse_commune` 1,05), copie de `voice.mp3` dans `public/ep/a27-flamme-blanche-p6/`.
2. Sons : `python3 episodes/a27-flamme-blanche-p6/feuille.py` puis `../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a27-flamme-blanche-p6` ; les temps de `feuille.py` recopient ceux de `FlammeP6Sim.ts`. `feuille.py` baisse tous les gains (−3 dB, et plus pour les impacts) : sans cela un impact passait au niveau de la voix (marge min −0,05 LU ; après : +5 LU).
3. Relecture : `/usr/bin/python3 outils/relecture_p6.py out/t4/flamme6/x [--liste "0a:0.1+0.5+0.9,…"]` (tous les plans à mi-plan, 3 instants pour les plans d'effets), `outils/liste_plans_p6.sh`, `outils/controle_distance_p6.sh`.
4. Rendu : `outils/silence.sh ../../node_modules/.bin/remotion render src/index-a27.ts FlammeP6 out/t4/flamme6/flamme-p6-brut.mp4 --concurrency=1`, carton `CartonFin {"fond":"ep/a27-flamme-blanche-p6/fin-fond.jpg","partie":null,"titre":"SAISON 2 : LA DEUXIÈME OMBRE","suite":"FIN DE LA SAISON 1","haut":200,"tailleSuite":92,"tailleTitre":80}` (fond = `RelectureFlammeP6 {"liste":[["33a",0.995]],"sansTexte":true}` en `remotion still`), assemblage `bash outils/assembler_a27.sh <brut> <carton> <sortie>`.

## Architecture
- `FlammeP6Sim.ts` : horloge (`L`, `M`) et repères de temps ; ombre géante (`geantS`, `geantBouche`, `geantPale`, spirale `geantPos/geantLacet`), ville (`lumVille` : noire dès la ligne 0 sauf la dernière fenêtre, rallumée de partout, aspirée par la paume de Milo, rendue par l'onde), lanternes du village, passants arrachés (`priseOmbre`), mère, salve de feu, compteur.
- `ObjetsFlammeP6.tsx` : `OmbreP6` (six yeux, gueule ellipse noire à lueur violette et crocs, pâleur avec coupe qui monte et particules), `RubanOmbre`, `Filets` (lumière aspirée), `ColonneFeu`, `Convergence`, `BouleBlanche`, `PointsChauds`, `Insigne` (flamme nacrée), `Toque`, `OeilsRouges`, `Grimoire` (double page peinte).
- `FlammeP6.tsx` : plans (95), `Scene`, texte de la règle du monde, compteur, contrôle des distances (personnages entre eux, caméra, ligne de vue).
- Additif : `LieuVillage` prop `nuit` (fenêtres éteintes, tapis sombre, un fanion sur deux) ; `CartonFin` prop `tailleSuite`.

## Pièges relevés
- Une caméra de rue au bout d'un figurant : le contrôle de distance ne regarde que les centres ; vérifier aussi la ligne de vue (figurant entre caméra et sujet = bloc flou).
- `fantome.corps` rend tout le corps bleuté translucide : bras levés devant la caméra = bloc laiteux ; garder les bras bas pour les « effacés » et limiter à 2-3 par plan.
- Une gueule faite de volumes opaques devient un rectangle plat vu de face : une texture ellipse (noir, lueur au fond, liseré, crocs) se lit mieux.
- Milo vu de la ville ne montre pas l'ombre géante (elle est derrière la caméra) : plan 1a, une copie lointaine dans le champ.
- Plan 33 : l'ombre debout cache Côme si elle est dans son axe ; Côme dérive en x.

## Écarts connus
Voir le message de rendu de la session : insert 4b trop de dos, `liseré violet` des effacés non fait, dissolution 20a sans dégradé, 24c sans cadrage net sur les mains, 28d insignes peu lisibles, Côme non visible à la dernière image (l'ombre le cache).

## v3 (20/12/2026) — visage de l'ombre sur coque, une seule bouche, sauts dans les plans
Retours de Sacha sur v2 : « l'ombre géante est ultra moche : yeux et bouche au-dessus, dans un overlay », « souvent l'ombre a deux bouches », « la vidéo est souvent saccadée ».
- **Visage sur coque** (`ObjetsFlammeP6.tsx`, `VisageOmbre`) : plus aucun plan flottant. Une coque de ±70° qui épouse la tête R6 de `Perso4` (même profil que `profilTete` : rayon 0,6, congés de 0,3), rayon ×1,012, posée dans le repère de la tête via la prop additive `extraTeteSil` de `Perso4` (elle suit position, lacet, cou, inclinaison ; `depthTest` actif, `depthWrite` false, `polygonOffset`). Texture canvas 1024 redessinée seulement quand un paramètre change : six yeux en trois rangées (0,31 / 0,11 / −0,09, rangée du milieu plus écartée), une bouche dans le tiers bas. Les coordonnées de dessin sont physiques (x à plat sur la tête, y de −0,6 à +0,6), converties en arc par `rTete(y)` : un objet de largeur donnée garde sa largeur sur le congé. `paup`, `tord` (yeux agrandis, pupilles réduites, tremblement), `pale`, `o`, `bouche`, `sourire` marchent comme avant.
- **Une seule bouche** : le sourire (croissant blanc à dents) et la gueule (intérieur noir, lueur violette, crocs) sont le même tracé, fondu en fonction de `bouche` (0,05 à 0,35). Avant, `sm > 0.02 && bouche < 0.3` et `bouche > 0.02` s'affichaient ensemble. `gueuleP` vise la nouvelle bouche (y −0,42·s, z 0,55·s, tête à 4,6·s) : le filet de lumière de 0a et le feu de 9a y entrent.
- **Yeux rouges de Côme** (plan 33) : `VisageRouge`, deux yeux peints sur la tête de la silhouette (`extraTeteSil`) ; `OeilsRouges` supprimé.
- **Cheveux reculés** : la frange de la silhouette cachait les yeux du haut ; prop additive `cheveuxReculs` (échelle z des cheveux : 0,7 pour l'ombre géante, 0,8 pour Côme).
- **Fiche de contrôle** : composition `FicheVisageOmbreP6` (14 vignettes, `--sequence`, la 1re image est vide : chargement des textures), montage dans `out/t4/flamme6/fiche-visage-ombre.jpg`.
- **Sauts mesurés sur v2** (différence moyenne image à image sur 54 × 96 en gris, pic = plus de 3 fois ses deux voisines ; tous les plans listés par `outils/liste_plans_p6.sh` sont des coupes) :
  - 6,87 / 7,90 / 9,00 / 26,13 / 27,60 : le sourire apparaissait ou disparaissait d'un coup selon le seuil `bouche < 0,3` (deux bouches). Corrigé par la bouche unique.
  - 24,07 / 28,13 / 43,40 : changement de bloc de sous-titre (mot de largeur différente sur un plan presque noir ou très simple), voulu.
  - 52,40 (19a) : la caméra passait par la verticale (plongée de y 26 à 9 en visant z 30 puis z 14) : `lookAt` avec le haut `(0,1,0)` fait pivoter l'image de 180° en une image. La cible d'arrivée est maintenant z 27 (la caméra regarde toujours vers +z).
  - 63,90 (25a) : z-fighting entre le dessus du bloc de pierre de `TerrasseNuit` et sa dalle (même plan y = 0) : le sol changeait de motif d'une image à l'autre. `SolTerrasse` (FlammeP6) recouvre le sol de 1,2 cm avec la même matière, sans toucher à `LieuNuit.tsx`.
  - 80,53 (31c) : la poussière du grimoire (`Poussiere5`) disparaissait d'un coup à la fin de l'ouverture alors que sa vie dure 1,6 s ; condition prolongée jusqu'à sa fin, grains plus petits (0,12 au lieu de 0,28).
  - 28,80 / 28,87 / 28,97 (10b) : l'ombre du soleil (carte d'ombre de 4 096 px qui suit la cible) glissait d'un texel à l'autre quand la cible bougeait. Prop additive `ombreFixe` d'`Eclairage4` (centre de la carte calé sur la grille de ses texels), activée sur tous les plans de l'épisode.
  - 45,47 (16b) : la lumière du boulanger qui s'allume (`Lumiere5`, naissance 0,14 s avec un flash ×1,2) éclaire d'un coup le visage : flash voulu de quelques images, gardé.
- **Mesure** : `scratchpad` de la session (`pics.py`) ; commande : `ffmpeg -i <mp4> -vf scale=54:96,format=gray -f rawvideo x.raw`, numpy sur la moyenne des différences absolues.
- **Pièges** : un `lookAt` qui passe par la verticale pivote l'image (garder la direction horizontale de la caméra du même signe tout au long du plan) ; un bloc et sa dalle dans le même plan scintillent (décaler de 1 cm) ; `remotion` avec plusieurs sessions en parallèle : ajouter `--port=<aléatoire>` (le port 3000 est pris, « bundle.js introuvable » quand une autre session vide `$TMPDIR/remotion-webpack-bundle-*`).
