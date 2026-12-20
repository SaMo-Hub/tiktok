# « La boule à neige » (v06-v08, ville-absurde) — références (18/12/2026)

Fichiers : `src/t4/LieuBoule.tsx` (lieu), `src/t4/AccessoiresBoule.tsx` (main, secousse, feuille, Léo au verre), `src/t4/TestBoule.tsx`
(fiche, composition `TestBoule`), `outils/planche_boule.py`. Planches : `episodes/v06-boule-neige-p1/fiches/references-boule-{1,2,3}.jpg`.
Contrôle : `remotion render src/index.ts TestBoule episodes/v06-boule-neige-p1/fiches/brut --sequence --image-format=jpeg --concurrency=1`
(~15 s, 24 vues) puis `/usr/bin/python3 outils/planche_boule.py` ; une vue : `--props='{"nom":"8b-leo-colle"}'`, surcharge `{"vue":{…}}`.

## Échelles et repères (`BOULE`, coordonnées locales, origine monde `BOULE.O` = (60000, 0, 0))

- Un seul monde à l'échelle de la ville (Léo = 5,2). Sol de la ville à y = 0 ; centre de la sphère `BOULE.C` = (0, 55, 0), rayon `R` 110 ;
  le verre descend jusqu'au col y = −11 (rayon 88) ; socle en bois de y −11 à −101 (`BOULE.base` = dessus de la commode).
- Salon à 18 unités par cm (`BOULE.ECH`) : `cm(x, y, z)` = point du salon en cm (x à droite de la commode, y depuis le plancher,
  z vers la cheminée). Plancher `BOULE.sol` = −1631. Boule ≈ 12 cm de diamètre ; pièce 6,4 × 5 m, plafond 2,6 m.
- Ville : place au centre (`place`, grand sapin `sapin`), église + clocher + horloge (`horloge`, face +z, y 26), mairie, boulangerie,
  maison de Léo, avenue vers l'avant (+z, x = 0, z 30-90), emplacements libres `libres`. Rayon utile ~85 (congère contre le verre au-delà).
- Salon : commode (`commode`), napperon, feutre bleu (`feutre`), sapin (`sapinSalon`, derrière-gauche), fenêtre de nuit (`fenetre`, mur du
  fond), lampadaire (`lampe`), cheminée en brique en face (`cheminee`, foyer `foyer`, z ≈ +8 000), tapis (`tapis`), `piedCommode` (la lettre
  tombe là, 17b).
- `surSphere(lat, lon, d)` : point du verre (lat ° au-dessus de l'équateur, lon ° depuis +z vers +x, d = distance au verre, + dehors).
  Sommet (fissure) `BOULE.sommet` = (0, 165, 0).

## Composants

- `<LieuBoule t … >{personnages}</LieuBoule>` dans `<group position={BOULE.O}>` : salon + boule. Props : `pose {p, r°}` (la boule
  entière : socle, ville, neige, verre, main, enfants ; pivote autour du centre de la sphère), `main` (nœud, voir secousse), `tempete` 0…1,
  `heure` (horloge du clocher, décimale : 18 + 1/60 = 18 h 01), `salon`/`ville`/`neige` (booléens), `lampe`, `sapinSalon`, `feu`,
  `guirlandes` (0…1), `sapinVille`, `reverberes`, `verre {flouSalon, loupe, reflet, arcs, fissure, lampe, empreintes, givre, sombre}`,
  `rai` (lumière qui tombe de la fissure), `dehors` (objets hors de la boule qui la suivent, ex. la feuille). Les `children` sont dans le
  repère de la ville et suivent la boule.
- Verre : dehors, loupe d'eau (la scène relue sous le verre), reflets du salon (cube 512 depuis le centre), reflet de lampe, liseré
  au bord ; dedans, salon flou (`flouSalon` 0 net … 1), deux reflets en arc, reflet de fenêtre, empreintes de doigts d'enfant (6),
  givre au ras de la neige ; fissure au sommet (fente à bord sombre qui laisse passer la lumière + éclats), vue des deux côtés.
- `NeigeBoule` (dans LieuBoule) : 700 flocons calmes, +9 000 en tempête (tourbillon), 260 qui glissent sur le verre ; taille agrandie
  automatiquement quand la caméra est dehors.
- `MainEnfant {p, r: [lacet, tangage, roulis]°, serre 0…1, ecarte 0…1, boule}` (AccessoiresBoule) : main droite d'enfant modelée en cm
  (× `ECH`), manche de pyjama bleu ciel à étoiles jaunes, bord-côte. `boule {c, r}` = sphère à empoigner : chaque phalange se replie
  jusqu'à toucher le verre. `posePrise(phi, roulis, dz, haut)` = main posée sur le haut de la boule (doigts vers +x, pouce devant).
- `etatSecousse(u)` (u = s depuis l'entrée de la main, `DUREE_SECOUSSE` 3 s) → `{pose, tempete, main}` :
  `<LieuBoule pose={s.pose} tempete={s.tempete} main={<MainEnfant {...s.main} />}>`. Approche 0-0,45, prise 0,45-0,65, soulève
  0,65-0,85 (+340), trois allers-retours 0,85-2,05 (roulis ±28°, ±230 en x), repose 2,05-2,35, lâche et repart 2,35-3. La tempête monte
  dès la 1re secousse, reste à 1 jusqu'à 2,4 s, retombe en ~6 s.
- `FeuilleVivants {retro, ecart, courbe, p, rx}` (dans `dehors`) : feuille de cahier Seyès arrachée, « Vous êtes / vivants ? » au feutre
  (Marker Felt), debout sur la commode contre l'avant de la boule. Dehors : à l'endroit ; dedans : verso en miroir, éclairé par
  `retro` (lampe derrière).
- `LeoAuVerre {tenue, lat, lon, t, expr, a, recul, ecrase, buee}` (dans les `children`) : collé contre la face intérieure du verre,
  aplati de 18 %, traces pâles de la joue et des paumes, buée. `POSE_COLLE` (étoile de mer, tête tournée), `poseEmporte(t)` (bras et
  jambes écartés qui ondulent). `surVerre(lat, lon, recul)` → `{pos, lacet, incline}` Perso4 pour tout autre personnage.
- `HorlogeBoule {p, ry, r, heure}` réutilisable. Lumière : `ECL_BOULE.dehors | dehorsProche | dehorsNuit | dedans | dedansProche |
  dedansNuit | dedansTempete`, `eclAllumage(k)` (21a, lampe 0 → 1). Registre : `LIEUX.boule`.

## Pièges

- Cam4 : `near`/`far` à passer (ajout du 18/12, défauts inchangés) : `far` 30 000 partout ; dehors `near` 10-20 (gros plans 1) ;
  dedans 0,1 ; traversée du verre (0b) : `near` 20 → `aNear` 0,3 (interpolation géométrique).
- Dehors, `plageNette` (Eclairage4, ajout du 18/12) ≥ 500 pour une boule entière nette et le salon flou ; sans, seule une tranche de
  3 unités de la boule est nette. Eclairage4 recopie désormais near/far de la caméra à chaque image dans la profondeur de champ (sinon
  un rendu en séquence gardait ceux du premier plan et floutait tout).
- Dedans, le flou du salon vient du verre (`flouSalon`), pas de la profondeur de champ (le verre n'écrit pas la profondeur).
- De face et de près, le verre est presque invisible (incidence normale) : Léo collé au verre se lit vu de 3/4 rasant, le bord
  brillant de la sphère en travers (vue `8b-leo-colle`) ; vu de face, il semble voler. Pour la fissure vue de dehors, baisser `loupe`
  (0,2) : la loupe grossit sinon le napperon et la commode derrière.
- Fond trop clair dedans = « ciel » : papier peint vert sapin, `sombre` 0,85. La neige ne se lit que sur fond sombre.
- La loupe raccourcit son décalage au bord de l'écran (sinon traînées) ; en tempête dedans, `ECL_BOULE.dedansTempete` (brume serrée)
  + `penche` 20-30 et `secousse` de la caméra plutôt que `pose` (la caméra sortirait de la boule qui bouge).

## Partie 1 (v06-boule-neige-p1) : fabrication (18/12/2026)
`src/t4/BouleP1.tsx` (compositions `BouleP1` 83,6 s dont carton, `RelectureBoule` : `liste`, `pas`, `sansTexte`), accessoires `AccessoiresBouleP1.tsx` (livre, visseuse, étal, statue, ceinture, médailles, pièce cheminée/armoire/soupe, fumée, lettre, agrafeuse), `Biscotte` a une prop `echarpe`. Voix `episodes/v06-boule-neige-p1/` (pause 1,0 s avant la dernière ligne), sons `feuille.py` → `compose.py`. Planche : `/usr/bin/python3 outils/relecture_boule.py <jpg> <plans> 0.5 --w 270 --par 5`. Sortie : `out/t4/boule/boule-p1-brut.mp4` puis ffmpeg (voix + bruitages, `loudnorm`, +1,4 dB, `alimiter`) → `chaines/ville-absurde/episodes/2026-12-20-boule-neige-p1/render.mp4`.
Pièges : **un rendu Remotion dont le bundle est dans `$TMPDIR` plante en fin de course si une autre session vide `remotion-webpack-bundle-*`** (image du carton introuvable à 80,9 s) : faire `remotion bundle src/index.ts --out-dir=out/t4/boule/bundle` puis `remotion render out/t4/boule/bundle BouleP1 … --port=<libre>` ; `remotion bundle` exige que les liens de `public/` soient valides (`public/tournage` → `../tournage/images`, dossier vide recréé) ; caméra dehors `near` ≥ 3 sans bruit de main ; armoire creuse (le fond plein cachait les écharpes) ; Maman lève la louche avec le bras gauche (le droit cachait le visage).

## v3 (épisode unique, 18/12/2026) : nouveaux éléments de référence

Fichiers : `src/t4/PersosBoule.tsx` (la fille, le Père Noël, géants), `src/t4/TenuesBoule.ts` (pyjama, manteau), `src/t4/AccessoiresBouleV3.tsx`
(accessoires, convoi), bibliothèque `bibliotheque/three/objets/TraineauNoel.tsx` (`TraineauNoel`, `Renne`, `AttelageNoel`, `Rene`,
`SIEGE_TRAINEAU`, `COLLIER_RENNE`, `RENES_TRAINEAU`, `placesRennes`) et `bibliotheque/three/effets/Etincelles.tsx` (`Etincelles`, `EclairClaque`).
Fiche : `src/t4/FicheBouleV3.tsx` (12 vues de studio + 30 vues en situation, une par plan nouveau : **les cadrages y sont des exemples
qui marchent**), entrée réduite `src/index-fiche-boule-v3.tsx` (le bundle de `src/index.ts` casse quand un autre épisode est en cours).
Contrôle : `remotion render src/index-fiche-boule-v3.tsx FicheBouleV3 episodes/v06-boule-neige-p1/fiches/brut-v3 --sequence --image-format=jpeg --concurrency=1`
(~40 s) puis `/usr/bin/python3 outils/planche_boule_v3.py` → `episodes/v06-boule-neige-p1/fiches/references-v3-{1..5}.jpg` ; une vue :
`remotion still … --props='{"nom":"22a-pn-verre","vue":{…}}'`.

### Échelles : deux façons de poser un personnage

- **Ville** (dans les `children` de LieuBoule, Léo = 5,2) : `PersoVif4 {...PERE_NOEL}` tel quel (le Père Noël fait 5,7, la fille 4,2).
- **Salon** (géants, hors des `children`, dans `<group position={BOULE.O}>` à côté de LieuBoule) : `<Geant {...FILLE} nom pos={cm(x, 0, z)} lacet t … />`
  = le même personnage × `GEANT` (540 : 1 unité de personnage = 30 cm). La fille fait 1,25 m (tête 29 cm, centre à 1,10 m), le Père Noël
  1,72 m (tête 40 cm, centre à 1,52 m). Commode : dessus à 85 cm ; boule de 12 cm, centre à 94 cm. Props : celles de PersoVif4 (+ `ech`,
  `vivant` false = Perso4 brut). **Cadrer avec les vraies tailles** : un gros plan de tête = caméra à ~1,5 m (fov 30) ; en pied = 3,5-4 m (fov 36-40) ;
  le salon va de x −320 à 320 cm et de z −42 (mur derrière la commode) à 460 (mur de la cheminée) : une caméra à z > 440 est dans le mur.
  Pour voir un visage de géant, le poser **à côté** de la commode (x ±50-70 cm) tourné de 3/4 vers la caméra (+z) : face à la boule depuis
  l'avant, on ne le voit que de dos. Exemples : `19a-fille-salon` (fille en `cm(62,0,16)`, lacet −28), `22b-loupe` (Père Noël en
  `cm(-58,0,14)`, lacet 90, penché), `29a-colle`, `30a-main-tete` (face caméra, lacet 0, fille à `PN_FILLE_ECART × GEANT`).
- Lumière d'un géant : `sujets` d'Eclairage4 vide (ses projecteurs portent à ~10 unités) et `<CleGeante sujet de d i c angle />` (projecteur
  sans décroissance à l'échelle du salon) ; `plageNette` ≥ 5 000 en plan large.
- **Tête collée au verre** (vue de dedans) : `<TeteAuVerre {...FILLE} nom t lat lon d vise expr … />` dans les `children` de LieuBoule : tête
  seule, le point `vise` du visage (`POINTS_VISAGE.oeilD | oeilG | bouche | visage`) posé à `d` unités du verre en (lat, lon), tournée vers le
  centre. Visage **haute définition** (`hd`, défaut oui : coque `VisageHD` avec le visage plat 1800², sinon l'œil est flou). **Triche
  d'échelle** `ECH_TETE_VERRE` 0,4 par défaut (à l'échelle exacte l'œil de 9 cm déborde de l'image prise de dedans) ; Père Noël : `ech`
  = GEANT × 1,1 × 0,26 pour que lunettes + moustache tiennent. Exemples : `17b-oeil-verre` (caméra [0, 58, −52], fov 50, `flouSalon` 0),
  `18a-sourire` (`d` 40, `vise` bouche, `expr` joie), `22a-pn-verre` (caméra [0, 30, −90]).
- **Rapetisser** : `echelleRapetisse(k)` = GEANT → 0,3 en géométrique (`k` 0…1) ; à poser en `scale` d'un groupe (`24a-rapetisse` : k 0,55 =
  4 cm sur la commode, avec `Etincelles mode="spirale"`). Claquement : `poseClaque(u)` (u = s depuis le claquement, anticipation −0,35 → 0),
  effet au bout des doigts = `repereMain4` × (0, −0,75, 0) × GEANT (au centre de la main R6 de 33 cm, l'effet est caché dedans) :
  `EclairClaque` (taille 40 cm) + `Etincelles mode="eclat"` (rayon 45 cm, taille 4 cm).

### Personnages (`PersosBoule.tsx`)

- `FILLE` (8 ans, taille 0,8) : couettes châtain (#6e3c1e), barrettes étoiles, pyjama `pyjamaFille` (même tissu que la manche de
  `MainEnfant`), chaussons roses, peau #f5cdb2 ; tête `tete-fille-1`, œil 34 (= 09 en œil d'enfant rond, `oeil_doux.py 09 34 72 22 0.26 -8 1.62`).
  **Dent de devant manquante** : `VISAGE_PERSO.fille` de `VisageAnime.ts` (`trou`, bouche ×1,5) : visible sur `sourire`, `joie`, `rire`,
  `tendre` (pas sur `neutre`, qui garde la bouche d'origine). Poses : `POSE_PINCE`, `POSE_FEUILLE`, `POSE_PENCHEE`, `POSE_COLLE`.
- `PERE_NOEL` (taille 1,1) : manteau ajusté `pereNoel` (fourrure, ceinture noire, boucle d'or, jupe aux genoux `jupeLong` 0,46), `VentrePN`,
  `ColPN`, tête chauve + `TouffesPN` (cheveux blancs sous le bonnet), barbe de papi agrandie (×1,16-1,22, `longueur` 1,2), `Lunettes` dorées
  sur la ligne des yeux (`LUNETTES_Y` 0,06), `BonnetPereNoel` (bas 0,22), joues rouges permanentes (`VISAGE_PERSO.perenoel.joues`), bottes
  noires peintes ; tête `tete-perenoel-1`, œil 35 (= 03 bleu adouci, coin externe tombant, `SANS_CILS=1 oeil_doux.py 03 35 2 6 0.8 -10 1.12`).
  `PERE_NOEL_TETE_NUE`. Poses : `POSE_LOUPE` (+ `objetD={<Loupe />}`), `POSE_MAIN_TETE` (+ `PN_FILLE_ECART`), `poseRirePN(t)`,
  `poseSoupirPN(k)`, `poseClaque(u)`.
- **Visage du Père Noël v3b (19/12/2026, retour de Sacha : air endormi, eye-liner, bouche jamais visible)** : œil **36** (= 03 ouvert
  et rond, sans cils : `SANS_CILS=1 oeil_doux.py 03 36 60 16 0.32 -2 1.4`) remonté (`visageYeuxY` −0,093), lunettes descendues
  (`LUNETTES_Y` 0,02) ; moustache remontée, pointes relevées (`Barbe` : `moustacheDy`, `moustacheReleve` 0,05, défaut 0 = papi
  inchangé) ; réglages propres dans `VISAGE_PERSO.perenoel` (VisageAnime : pupille ronde, bouches ×1,35, joues qui remontent et pattes
  d'oie quand il sourit, expressions retouchées) et `EPAIS_FERME` (Yeux5 : yeux fermés 2,6 fois plus épais). Expressions :
  `sourire` (bouche ouverte en croissant), `joie` (yeux en arc, bouche ouverte), `rire`, **`clin`** (vrai clin d'œil ; `malice` donne
  la même chose chez lui), `soupir` (mi-clos, petit « o »), `neutre` (léger sourire), `tendre`. Fiche :
  `episodes/v06-boule-neige-p1/fiches/fiche-pere-noel-v3b.jpg` (`FichePNV3`, `src/index-fiche-pn.tsx`).
- `noircir(tenue, k, {extra})` : tout personnage couvert de suie (le maire : `noircir(MAIRE_HIVER, 0.92)`), les yeux restent blancs.

### Accessoires (`AccessoiresBouleV3.tsx`) — échelle indiquée

- Ville : `PagesCharbon {p, ry, s, eventail, debout}` (3 pages de houille 2,4 × 3,4 ; tenues : `objetD` avec `debout`, s 0,5) ; `Pouf {p, age,
  s, c, n, duree}` (nuage qui gonfle et s'efface ; charbon s ≈ 2,2 ; suie du salon s ≈ 300-600, c #4a4440) ; `CadeauBoite {p, ry, s, w, h, d, c1,
  c2, ouvert, sort, children}` (couvercle qui saute, contenu qui monte) ; `CadeauEcharpe`, `CadeauCeinture` (la ceinture dépliée :
  `Ceinture` de la partie 1, réexportée) ; `GuirlandeFissure {t, k}` (posée sur le verre autour de la fente, vue de dedans : `30b-guirlande`).
- Convoi : `<ConvoiNoel k t n pn etincelles />` (ville, `children`) : 4 rennes en file + le traîneau (Père Noël assis), le long d'un trajet
  fixe : piqué de dehors, **passage de la fente à la verticale** (chaque élément s'y aplatit sur la largeur et s'étire : le gag), puis spirale
  de 2,25 tours qui regrandit (0,3 → 1) et pose devant le sapin (k = 1). `kFente(i)` = k où l'élément i (0 = renne de tête, 4 = traîneau)
  passe la fente ; `etatConvoi(k)` = positions (pour viser une caméra : `24c-spirale` vise `etatConvoi(0.5).elements[2].p`). Garé sur la
  place : `<AttelageNoel p={TRAINEAU_PLACE.p} r={[0, TRAINEAU_PLACE.ry, 0]} rangs={2} />`, le Père Noël descend en `TRAINEAU_PLACE.pnDescend`.
- Salon : `Croquette {p, r, s, debout}` (palet de 2,4 cm ; sur la place `p={[x, 21.6, z]} debout`, ~43 de haut : plus haute que la mairie et
  le sapin ; tourner sa face ronde vers la caméra) ; `LaitBiscuits {p, ry, bu, mange}` (pied du sapin : `21a-sapin`, la boule déplacée par
  `pose: {p: [-96 × ECH, sol − base, 84 × ECH]}`) ; `TubeColle {p, r, s, ouvert}` (dans la main d'un géant : `objetD`, `s={1 / 30}`) ;
  `Loupe {tourne}` (objet de main, unités de personnage) ; `FeuilleMot {lignes, retro, ecart, courbe, p, rx, ry}` / `FeuilleFille` («
  Le 24, je vous / mets sous / le sapin. », feutre rouge, un cœur ; à mettre dans `dehors` de LieuBoule comme `FeuilleVivants`) ;
  `posPNCheminee(k)` → `pos` d'un `<Geant {...PERE_NOEL} lacet={180} vivant={false}>` dans le conduit (k 0 = bottes au ras du linteau,
  1 = sur les braises ; ouverture du foyer x ±48 cm, y 0-84 cm) + `Pouf` de suie + `CleGeante` orangée depuis le feu (`21b-cheminee`).
- Main qui pince : `<MainEnfant doigts={PINCE_DOIGTS.doigts} pouce={PINCE_DOIGTS.pouce} />` (nouvelles props additives de `MainEnfant`,
  angles en degrés ; pince « clé » : pulpe du pouce contre l'index), `pointMain(p, r, local)` = point de la main dans le repère du parent
  (`PINCE_DOIGTS.bout`), `LettrePliee {p, r, s}` (ville ; s 10 pour qu'on la devine entre les doigts, `19a-pince`).

### Ajouts communs (additifs, rendu inchangé sans eux)

- `VisageAnime.ts` : `VISAGE_PERSO[nom] = {trou, joues, bouche}` (dent manquante, joues rouges permanentes, échelle des bouches dessinées).
- `AccessoiresBoule.tsx` : `MainEnfant` accepte `doigts` et `pouce` (courbures imposées).
- `Visage4.ts` (`VISAGES_A_CHARGER`), `outils/yeux2/exporter.py` (`fille` 34, `perenoel` 35), `src/Root.tsx` (`FicheBouleV3`).

### Limites connues

- Main R6 des géants : pas de doigts ; le pincement de la lettre se fait en insert avec `MainEnfant` (plus réaliste que le corps, comme la secousse).
- Le Père Noël penché sur la boule (`22b`) : son bras droit masque une partie du visage ; cadrer de son côté gauche ou en plongée.
- La loupe n'agrandit rien (verre presque transparent) : pour l'effet « lettre grossie », un insert de dedans suffit.
- `24b` : à l'échelle 0,3 un renne fait ~1 unité : caméra à moins de 10 unités de la fente (`near` 0,3).
- Le nuage de suie de la cheminée se lit comme de la fumée sombre en blocs (low poly), pas comme un nuage doux.

## v3 : épisode unique, fabrication (18/12/2026)
`src/t4/BouleP1.tsx` (composition `BouleP1` 97,7 s, sans `CartonFin` ; `RelectureBoule`) remonté sur la voix v3 (30 lignes, `lignes.json`/`mots.json` de l'épisode, voix v2 archivées dans `episodes/v06-boule-neige-p1/v2/`) ; plans v3 nommés 17c… 30d. Sortie : `chaines/ville-absurde/episodes/2026-12-20-boule-neige/`. Planche : `fiches/relecture-finale-v3-*.jpg`.
Pièges : une prise vocale ratée se voit au ton (f0 qui monte en fin d'affirmation) : la refaire ; un `remotion render` peut se bloquer des dizaines de minutes (Mac chargé) : rendre en 6 tronçons `--frames=a-b` avec `caffeinate`, puis `ffmpeg concat -c copy` ; `ConvoiNoel` : `kFente(1.5)` ± 0,03 pour voir le convoi à la fente, caméra de 24e limitée à k 0,7 (au-delà elle entre dans un sapin) ; crowd : x ±7 à 30-40 unités de la caméra, sinon hors champ ; `TeteAuVerre` du Père Noël `ech` GEANT × 1,1 × 0,2.
**v3b (19/12/2026)** : expressions du Père Noël recalées (`sourire` à la loupe et à « Non. Laisse-la. », `clin` sur « Comme ça, je pourrai revenir » et au claquement, `rire` au « Hô hô hô »), fille en `joie` devant le Père Noël (30c : `brasG` [34, 26, 36, −8, −12], fille à `ecart × (0,92 ; 1 ; 1,5)`), rires faits avec la voix de Sacha par `outils/rires_v06.py` (→ `episodes/v06-boule-neige-p1/rires/*.wav`, joués par `feuille.py` via le type `fichier`) ; seuls les tronçons de rendu 1960 et 2450 ont été refaits.
**v3c (19/12/2026)** : passage par la fissure refait (ligne 24, 4,5 s dont 1,5 s de pause ajoutée dans `script.json`) en 6 plans `24b`…`24g` calés sur `D23 = L(24) − L(23)` (claquement 0, rapetisse 0,19 D avec caméra qui suit le Père Noël et monte vers la commode, traîneau à sa taille 0,33 D, fissure vue de dehors 0,44 D, spirale suivie de dedans 0,68 D, atterrissage 0,905 D) ; `RelectureBoule` accepte `t0` + `pas` (fenêtre de temps : `--props='{"pas":0.25,"t0":76.3}'`). Pièges : `kFente(0) − 0,006` pour que la tête du convoi soit dans le champ dès la première image du plan fissure ; caméra de la spirale : proche près de la fissure, puis fixe à z 70 (sinon elle entre dans un sapin) ; Chrome ne démarre plus (« Timed out after 25000 ms ») quand la charge du Mac dépasse ~30 : attendre.
