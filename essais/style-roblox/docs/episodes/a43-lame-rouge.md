# « La lame rouge » (a43-a48, Anime Cube) : décors de référence et sabre de l'âme (20/12/2026)

Bible et scripts : `episodes/serie-lame-rouge.md` ; plan de la partie 1 : `episodes/a43-lame-rouge-p1/plan-fabrication.md`.
Personnages : `src/t4/TroupeLameRouge.ts` (autre session, `docs/personnages-t4.md` § 10).
Planches : `out/t4/lame-rouge/decors.jpg` (lieux), `out/t4/lame-rouge/sabre.jpg` (sabre), bibliothèque `bibliotheque/catalogue/planches/objets-forge.jpg`.

## Fichiers

- `src/t4/SabreAme.tsx` : `SabreAme`, `FourreauSabre`, `FourreauHanche` + `FOURREAU_HANCHE`, `MoitieSabre`, `LameNue`, `ChocLames`,
  `priseDeuxMains`, `PRISE_SABRE`, `repereSabre`, `pointSabre`, `longueurSabre`, `PAL_SABRE`.
- `src/t4/LieuxLameRouge.tsx` : `CourLR`, `ForgeLR`, `ChambreLR`, `MaisonLR`, `LanternePapier`, `Bokken`, `placesRangs`, `placesCercle`,
  repères `LR`, lumières `ECL_LR`, registre `LIEUX_LR` (branché dans `LIEUX` de `Decors4` : `lrCour`, `lrForge`, `lrChambre`, `lrMaison`).
- Bibliothèque (génériques) : `bibliotheque/three/objets/Forge.tsx` (`Enclume` avec `dore`, `Marteau`, `Pinces`, `Soufflet`, `BacTrempe`,
  `PotPeinture`, `Pinceau`, `RatelierOutils`), `bibliotheque/three/effets/OndeSon.tsx` (`OndeSon`).
- Contrôle : `src/t4/TestLameRouge.tsx` (39 vues), entrée à part `src/index-lame-rouge-decors.tsx` :
  `../../node_modules/.bin/remotion render src/index-lame-rouge-decors.tsx TestLameRouge out/t4/lame-rouge/vues --sequence --image-format=jpeg --concurrency=1`
  (~1 à 2 min) puis `/usr/bin/python3 outils/planche_lame_rouge_decors.py`. Une vue : `remotion still … --props='{"nom":"cour-rouge"}'`.
  Le champ `surSabre: {d, az, el, s}` d'une vue cadre automatiquement sur la lame du premier acteur (az autour de l'acteur, 0 = devant).
- Le sabre provisoire `Sabre` / `FourreauSabre` de `AccessoiresLameRouge.tsx` (fiche des personnages) est remplacé par `SabreAme` /
  `FourreauSabre` de `SabreAme.tsx` (même nom d'export, fichiers différents : ne pas importer les deux dans un même fichier).

## `SabreAme` (objet signature)

Katana : lame courbe à 6 pans (dos, arête, tranchant, pointe kissaki), 3,1 de long × `long` ; collier (habaki), garde ronde ajourée
(tsuba, deux croissants et deux jours), poignée tressée en losanges (1,5), pommeau. Total ~4,8 pour un personnage de 5.

| Prop | Effet |
|---|---|
| `couleur` | `"eteint"` (acier poli, ligne de trempe) · `"bleu"` · `"or"` · `"rouge"` |
| `allume` 0…1 | la couleur monte de la garde à la pointe, front clair tant que < 1 |
| `age` | temps du plan (s) : pulsation, énergie qui file, reflet qui glisse |
| `tremble` 0…1 + `tire` | vibration rapide ; avec `tire` = direction MONDE (ex. vers le directeur), la lame pivote dans la main jusqu'à 30° vers elle |
| `peinture` 0…1 | couche d'or peinte opaque (or trop brillant, coups de pinceau, coulures), de la garde à la pointe ; cache la lumière de couleur (un faux éclat doré la remplace) |
| `ecaille` 0…1 | la peinture part par éclats (Voronoï) ; chaque éclat tombe en paillettes d'or (chute en monde) ; le rouge luit dessous. Le 1er éclat (≈ 0,03-0,15) est au milieu de la lame, côté tranchant. `dureeEcaille` (s de la montée 0 → 1, 0,8) et `apresEcaille` (s depuis qu'elle ne monte plus) règlent la chute |
| `casse`, `casseS` (0,5), `casseAge` | lame brisée net (bris dentelé) ; la moitié haute part en tournoyant pendant ~0,7 s, étoile + étincelles au bris ; ensuite poser `MoitieSabre` (repère : origine = bris, pointe +y) plantée au sol |
| `chiffon` 0…1 | lame emmaillotée depuis la garde, la couleur brille à travers |
| `chant` | s depuis qu'on l'a fait chanter : ondes de sa couleur (`OndeSon`) + vibration ; < 0 = rien |
| `lumiere` (14) | vraie lumière ponctuelle de la couleur (deux points le long de la lame) ; **≤ 18 et à plus d'une unité d'un visage** |
| `garniture` | `yuna` (fer bruni, tresse sombre), `darius` (garde dorée, tresse blanche et or), `eleve` ; alias `fer`/`or`/`ecole` |
| `sobre`, `ombre`, `sansLame`, `long` | sans halo large ni ondes ; lumière à ombres ; poignée seule ; échelle |

**Repère et prise** (comme `EpeeLumiere`) : `cadre: "main"` (défaut) en `objetD` d'un `Perso4` : garde à 0,55 de la paume, `angle` 0 =
lame perpendiculaire à l'avant-bras (90 = dans son prolongement), `roule` = autour de la lame, `tourne` = torsion du poignet ; tranchant
côté doigts. `cadre: "lame"` : origine = garde, lame +y, tranchant +z. `repereSabre(repereMain4(propsVif(p), -1), angle, roule, tourne)`
= repère monde de la lame ; `pointSabre(mMain, s, …)` = point monde (s 0 garde … 1 pointe), pour viser une caméra ou poser un choc.
**Deux mains** : `priseDeuxMains(propsVif(p), angle, roule, tourne)` → `{brasG, ecart}` (paume gauche sur la poignée à `PRISE_SABRE.paume2`
= 0,75 sous la droite ; ~1 000 évaluations de `repereMain4`, quelques ms) ; mettre `brasG` dans `a`, et passer les mêmes props à
`repereMain4`/`propsVif`.

Réglages validés sur la planche :
- **garde à deux mains** (duel, tremblement) : `brasD: [52, -12, 38, 0, 0]`, `angle: 18`, `brasG` = `priseDeuxMains` ; filmer à ~70° du
  personnage (az 70 ou −65), à 7,5 de la lame, fov 38 : on voit le plat de la lame ;
- **lame dressée d'une main** (gardes des remparts, chevaliers d'or) : `brasD: [34, 30, 80, -4, 0]`, `angle: 0`, `roule: 90` ;
- **lame levée** (« Rouge. ») : `brasD: [165, 18, 12, 0, 0]`, `angle` 25 ;
- **en travers des genoux** (image choc) : pas tenue : `SabreAme cadre="lame"` posé en monde à
  `[LR.chambre.yuna.x − 1,35, LR.chambre.genouxSabre (2,05), yuna.z + 1,15]`, `rotation [0, 0, −π/2]` (garde côté droit de Yuna), bras
  `[22, -6, 34]` des deux côtés, pose `assis` (voir `surGenoux` dans `TestLameRouge`).

**Fourreau** : `<FourreauHanche garni garniture="yuna" />` en `extraBassin` (hanche gauche, presque à l'horizontale, poignée vers l'avant) ;
`FourreauSabre` seul : embouchure à l'origine, fourreau +y, `garni` = garde et poignée qui dépassent ; laque et cordon pris de la garniture.
**Choc** : `<ChocLames p={pointMonde} age={t − tChoc} couleur="or" />` (étincelles de la couleur, étoile, anneau, éclair de lumière ≤ 18).
**Forge** : `LameNue` (acier nu, soie, collier ; repère de la lame) pour le râtelier et les lames en cours.

## Lieux, repères, caméras sûres (coordonnées locales, `LR.<lieu>`)

### `lrCour` — cour de l'école (origine [44000, 0, 0])
- Cour dallée x ±22, z −10…30 ; galeries de bois (plancher y 0,6, piliers tous les 4,4) au-delà de x ±22 et de z 30 ; porte de la ville
  dans la galerie de devant (z 30-36, x ±4).
- **Estrade** : plateau y 2, x ±8, z −22…−14, 5 marches de 0,4 jusqu'à z −10,8 ; directeur `LR.cour.estrade.directeur` = (0, 2, −17) ;
  auvent à deux pans sur 4 piliers, bannières à x ±4,8.
- **Rangs d'élèves** : `placesRangs(n)` (2 × n places face à l'estrade, z −3 et 0,2, pas de 2,5 ; marques de laiton au sol, `marques`).
  **Aire du duel** : cercle de dalles sombres centre (0, 0, 6), rayon 6,5 ; `placesCercle(n, r)` = élèves en cercle tournés vers le centre.
- **Prison** : passage voûté en plein cintre dans un bloc de pierre sombre, axe x 13,5, façade z −21,6 (ouverture 3,2 × 4,8), tunnel et
  marches qui descendent dans le noir ; grille de fer `grille` 0 (levée) … 1 (baissée) ; pied de la grille dehors (13,5, 0, −18,5).
- Vieux pin `LR.cour.pin` (−15, 0, 21) dans sa bordure ; râteliers de sabres de bois (galeries et (17,5, 0, 12)) ; lanternes de papier
  sous les avant-toits (`nuit` 0…1 les allume) ; toits de la ville, remparts à tours et château au-delà (visibles dès y ≥ 10).
- **Caméras sûres** : dans la cour, y 2-16 ; pas à moins de 7 du pin (ses branches bouchent) ; au milieu d'un cercle d'élèves (r 9,5)
  rester à ≤ 5 du centre ou monter à y ≥ 7,5 ; une caméra sous l'auvent de l'estrade (z −22…−12, y < 8,5) a le dessous du toit en bande
  noire en haut de l'image ; pas de caméra dans la galerie derrière un pilier. Vues de référence : `cour-large`, `cour-estrade`,
  `cour-contrechamp`, `cour-galerie`, `cour-grille`, `cour-duel`, `cour-rouge-large` (`TestLameRouge`).

### `lrForge` — forge de nuit (origine [45000, 0, 0])
- Pièce x ±9, z ±8, H 7 (murs de pierre noircie, poutres) ; **foyer** au fond (braises vivantes à y 1,5, flammes, hotte, vraie lumière
  orange à ombres) ; **soufflet** sur son support à droite du foyer (`souffle` 0…1, sinon animé seul) ; **enclume** (0, 0, −1,2), table à
  y 2,3, bigorne vers +x (`dore` 0…1 : peinture d'or par taches, coulures, flaques au sol à 1) ; **bac de trempe** (−4, 0, −5,4) ;
  marteaux et pinces pendus mur x +9 ; **râtelier de 7 lames nues** mur x −9 (`LR.forge.lames`) ; **établi** (7,9, 2,4, 3) avec 3 pots
  d'or, pinceaux et une bougie (`bougie` 1 → 0 raccourcit) ; **porte sur la rue** mur z 8, axe x −4 (`porte` 0…1, s'ouvre vers
  l'intérieur) ; **fenêtre à barreaux** mur z 8, axe x 3,6 (bleu nuit, `aube` 0…1 → aube) ; **trappe de cave** (−5,4, 0, 2,6) (`trappe`
  0…1, noir dessous) ; tabouret (−7,4, 0, 5,6) ; place du forgeron (0, 0, 0,9).
- **Caméras sûres** : x ±8,5, z −4…7,5, y 1-6,5 ; jamais dans la hotte (x ±3,4, z < −4,8, y 3,9-7) ni derrière le râtelier (x < −8).

### `lrChambre` — chambre de Yuna la nuit (origine [46000, 0, 0])
- Pièce x ±5,5, z ±4, H 5,6 (soubassement de bois, enduit, poteaux sombres, tatamis) ; **lit bas** contre le mur du fond (dessus du futon
  y 1,05 = assise ; Yuna assise au bord `LR.chambre.yuna` = (−0,6, 0, −1,25)) ; **fenêtre de papier** derrière le lit (lune et ombre de
  branche de pin peintes sur le papier, faisceau froid sur le lit, `lune` 0…1) ; coffre (3,9, 0, −2,6) ; sabre de bois au mur x 5,5 ; porte
  coulissante mur x −5,5 ; lanterne de sol éteinte.
- **Image choc** : `de [0.7, 4.2, 3.5]`, `vers [-0.6, 2.7, -1.4]`, fov 50, `ecl: ECL_LR.chambreRouge(1)`, `props: {rouge: 1}`, sabre sur les
  genoux `allume` 0,5 → 1, `lumiere` 10.
- **Caméras sûres** : z ≤ 3,6 (au-delà la caméra est dans le mur : image en aplat), y ≤ 5,2, |x| ≤ 5.

### `lrMaison` — souvenir de la nuit rouge (origine [47000, 0, 0])
- Couloir x −9…9, z −2,5…2,5 ; porte de papier de la chambre des parents (mur z −2,5, cadre x 0,2…3,8) : panneau de droite = **ombre de la
  lame levée** peinte en rouge sur le papier (`lame` 0…1 la lève, 13 pas) ; panneau de gauche qui glisse (`ouvert`), la lumière rouge passe
  par l'entrebâillement (vraie lumière à ombres derrière) ; `rouge` 0…1 (au-delà de 0,7 le rouge envahit le couloir). Petite fille cachée
  contre l'encadrement `LR.maison.enfant` (−0,4, 0, −1,3), lacet ~130 (vers l'entrebâillement). Jamais de corps : la lame et le poing ne
  sont que des ombres.
- **Caméras** : côté +x du couloir (ex. `de [6.4, 3, 1.6]`, `vers [0.8, 2.4, -2]`) pour voir la porte et le visage de l'enfant ; z −2…2,2.

## Lumières par type de plan (`ECL_LR`, à mettre en `ecl` du plan, avec les props du lieu)

| Plan | `ecl` | props du lieu |
|---|---|---|
| cour au matin (cérémonie) | `ECL_LR.cour` (= `LIEUX.lrCour.ecl`) | — |
| « Rouge. Devant toute l'école. » | `ECL_LR.courRouge(k)` (k 0 → 1 en 0,3 s) | `{rouge: k, rougeP: [x, y, z] de la lame}` |
| cour au crépuscule (élève rouge traîné) | `ECL_LR.courSoir` | `{grille: 0…1}` |
| cour la nuit | `ECL_LR.courNuit` | `{nuit: 1}` |
| forge, braises | `ECL_LR.forge` (= `LIEUX.lrForge.ecl`) | — |
| forge éclairée par la lame rouge | `ECL_LR.forgeRouge(k)` | `{rouge: k, rougeP}` |
| forge à l'aube (« un aveugle qui peint à l'or ») | `ECL_LR.forgeAube` | `{aube: 1, braises: 0.3, dore: 1, bougie: 0.05}` |
| chambre, nuit bleue | `ECL_LR.chambre` | — |
| chambre, lame rouge sur les genoux | `ECL_LR.chambreRouge(k)` (clé rouge par en dessous) | `{rouge: k}` (`rougeP` = genoux par défaut) |
| souvenir | `ECL_LR.souvenir(k)` (désaturé, vignette, le rouge reste) | `{rouge: k, lame, ouvert}` |
| « Bleu : remparts » | `LIEUX.terrasse` (LieuNuit) + `ECL_LR.remparts` | lames bleues `lumiere` 9 |
| « Or : le roi » | `LIEUX.dvTrone` + `ECL_LR.trone` | `{cristalK: 0}`, lames d'or garniture `darius` |
| grille de prison | `lrCour` `{grille: 1}` (passage noir derrière) | caméra de biais (`cour-grille`) |

Mesure sur les 39 vues (`outils/brulures.py`) : brûlé 0,00 %, visage 0,00 % (aucune image > 1 %).

## Pièges

- **Origine lointaine** (x 44 000-47 000) : la précision float32 des sommets est de ~0,004 ; une couche « gonflée » de quelques centièmes
  au-dessus d'une autre (lame lumineuse sur l'acier) se bat en profondeur et disparaît. `SabreAme` dessine l'acier seulement sur la part
  éteinte (drawRange par anneau) et la lumière sur les MÊMES sommets ; la peinture d'or est gonflée de 60 % en épaisseur.
- `instancedMesh args={[geo, materiau, n]}` : changer le matériau recrée le maillage sans ses matrices (toutes les instances à l'origine) :
  passer le matériau en prop `material` (fenêtres de la ville, `nuit`).
- Une caméra de la chambre à z > 4 est dans le mur (le mur vu de dos ne se dessine pas, image en aplat rouge).
- Le sabre en main se cadre sur la lame (`pointSabre`) et pas sur le visage : à 10 unités du visage la lame sort du champ.
- Le chiffon brille fort (émissif 0,9 × `allume`) : en gros plan, le baisser par `allume` si on veut un rouge sourd.
- Les lanternes des galeries (une sur trois porte une vraie lumière) et le halo de l'estrade sont faibles de jour : `nuit` les allume.

## Règle de lumière (21/12/2026, retour de Sacha sur a43 p1 v2 : « on ne voit que du rouge »)

**La lame garde sa couleur franche, le décor et les visages gardent les leurs.** Le rouge (ou l'or) n'est jamais une teinte posée sur toute l'image : c'est la lame, son halo, un liseré sur le côté du visage et des vêtements tournés vers elle, une flaque de lumière sur le sol ou le mur proche. Peau, cheveux, uniformes, bois, pierre et ciel restent lisibles ; visée : moins de ~30 % de l'image dominée par la couleur de la lame, hors plans « flash ».

Réglages (avant → après) :
- `SabreAme` : la lumière jetée par la lame est multipliée par `LUM_ECHELLE` 0,4 (un `lumiere` 14 → ~5,6) et sa portée passe de 18/12 à 6/4,8 (éclat d'or 8 → 5) ; l'éclat de la lame elle-même (émissif, halo) est inchangé.
- `ECL_LR.courRouge(k)` : teintes du ciel, du brouillard, de l'hémisphère, du soleil et de l'étalonnage mélangées à 0,28·k au lieu de k (soleil 3,6 → 2,6 au lieu de 0,9, hémisphère 1,35 → 1,15 au lieu de 1,1, clé rouge i 1,2) ; lumières rouges de `CourLR` 420/260 (portée 70/60) → 90/40 (24/22). À k = 1 la cour reste lisible (dalles claires, uniformes gris) ; le flash se fait par la surimpression de la composition (0,35 s), pas par le lieu.
- `forgeRouge` : mélange rouge × 0,35, clé i 0,8, lumière rouge de la forge 70/22 → 22/10.
- `chambreRouge` : clé froide à peine rosée (mélange 0,25·k), venue d'en haut (el 30 → 14 au lieu de −32 : plus de masque rouge par en dessous), face bleutée neutre ; points rouges de la chambre 9/5 (portée 9/7) → 2,2/1,8 (5/4,5).
- `souvenir(k)` : face × 0,5, saturation −0,3 au lieu de −0,45, hémisphère 0,45 ; `MaisonLR` : lumière à ombres 180 (portée 26) → 60 (14), fond teinté 0,3 → 0,12, reflet 8+90 → 4+35. La porte de papier porte maintenant l'**ombre d'un adulte debout qui lève un sabre rouge vif** (`texOmbreLame`, prop `lame` = bras qui se lève).
- `trone` (or) : hémisphère `#ffd890/#7a4a10` 0,85 → `#ffe8c8/#6a5a50` 0,8, soleil 2,8 → 2,3 (`#ffe4b8`), saturation 0,45 → 0,28, balance `#fff8ee` : l'or vient des armures et des lames, pas d'un voile.
- Épisode : teintes « overlay » des plans de l'échelle 0,34/0,32/0,30 → 0,2/0,12/0,12.
Vérifier à chaque plan : visage = peau (pas de masque), `brulures.py` à 0 %.
