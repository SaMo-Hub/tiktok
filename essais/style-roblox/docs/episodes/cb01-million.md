# « On m'a payé un million pour larguer ma copine devant tout le monde » (cb01, Costard blanc) : références (21/12/2026)

Plan de fabrication : `episodes/cb01-million/plan-fabrication.md` ; script : `episodes/cb01-million/script.json`.
Planches : `out/t4/cb01/references/tenues.jpg`, `decors.jpg`, `objets.jpg` (versions de travail `-v1` … dans le même dossier).

## Fichiers

- `src/t4/TenuesCostard.ts` : modèles d'habit `mesure` peints (aucune pièce 3D) : `romyFete`, `inesChic`, et 14 styles de figurants
  `cbfig-<nom>` (`STYLES_FIG_CB` : garçons chemise / pull sur chemise / blazer ouvert sur t-shirt / chemise à motif ; filles robes unies
  manches longues ou à bretelles, top pailleté + jupe plissée, collants). Ombrage peint (exception de ce style, comme le costume de Dorian).
- `src/t4/TroupeCostard.ts` : `DORIAN` (= `TORO`, costume validé), `ROMY`, `INES`, `cb(qui, expr)` (expression), `figurantFete(graine, {genre, style})`.
- `src/t4/LieuxCostard.tsx` : `CafeCB`, `ChambreCB`, `FeteCB`, `RueCB`, `LimoCB`, repères `CB`, lumières `ECL_CB`, `placesFete(n)`, registre `LIEUX_CB`
  (branché dans `LIEUX` de Decors4 : `cbCafe`, `cbChambre`, `cbFete`, `cbRue`, `cbLimo`).
- `src/t4/ObjetsCostard.tsx` (identité de la chaîne) : `FigurineSucre` (Dorian / Romy en pâte à sucre, vrais visages-images, `casse`),
  `FigurinesCouple`, `GateauRomy` (`bascule`, `figurines`), `GateauRomyEcrase`.
- Bibliothèque (génériques) : `bibliotheque/three/objets/ObjetsSoiree.tsx` (`Mallette`, `Liasse`, `Collyre`, `MicroMain`, `MicroPied`,
  `SmartphoneFilme`, `GateauEtages`, `GateauEcrase`, `HAUT_GATEAU`, `SacMain`, `GuirlandeLumineuse`, `BouleFacettes`, `ArcheBallons`,
  `BanderoleTexte`) et `bibliotheque/three/objets/Limousine.tsx` (`Limousine`, `LIMO`).
- Contrôle : `src/t4/TestCostard.tsx` (`TestCostard` 9:16 = vues des lieux et inserts ; `FicheCostard` carrée = tenues), entrée à part
  `src/index-cb01.tsx` :
  `../../node_modules/.bin/remotion render src/index-cb01.tsx TestCostard out/t4/cb01/vues --sequence --image-format=jpeg --concurrency=1` (~30 s),
  `… FicheCostard out/t4/cb01/fiche …` (~10 s), puis `/usr/bin/python3 outils/planche_cb01.py [suffixe]`.
  Une vue : `remotion still src/index-cb01.tsx TestCostard x.jpg --props='{"nom":"cafe-1a"}'` ; `{"vue":{…}}` surcharge un cadrage.
  Les vues sont écrites avec `orb(cible, d, az, el)` (caméra en orbite : `az` depuis +z, 90 = côté +x) et `tete(pos, assis, taille)`.

## Personnages

| Qui | Tenue | Code |
|---|---|---|
| Dorian | costume blanc croisé validé (`toro`) | `DORIAN`, `cb("dorian", "sourire_coin")` |
| Romy | robe courte de satin rose poudré, larges bretelles, encolure en cœur, ceinture de ruban champagne nouée, jupe froncée au-dessus du genou doublée de tulle, bras et jambes nus, ballerines champagne ; bracelet de perles roses et blanches (3D, `BraceletPerles` en `extraMainG`) | `ROMY`, `cb("romy", "pleurs")` |
| Inès | robe-blazer croisée de velours bordeaux, revers châle de satin noir, 4 boutons dorés, ceinture fine à boucle d'or, top noir et fine chaîne d'or à médaille dans le V, bracelet d'or, collants noirs, mocassins vernis à mors doré | `INES`, `cb("ines", "moue")` |
| Figurants | `figurantFete(graine)` : tête, peau et coupe de `figurant()` (village), une peau sur trois retirée dans toute la gamme, tenue tirée dans `STYLES_FIG_CB` selon le genre, taille 0,92-1 | à la fête : `expr: "sourire"` |

Expressions : Dorian `neutre, sourire, sourire_leger, sourire_coin, moue, agace, cri, clin` ; Romy `neutre, sourire, clin, choc, colere,
triste, pleurs, fermes` ; Inès `sourire, rire, moue, suppliant` (pas de neutre). Toujours combiner `usePret4()` et `usePretToro()` avant de
poser un Perso4 de la troupe ou une `FigurineSucre` (leurs visages viennent des mêmes toiles) ; en scène, `BLANC_YEUX.k = 1.4` (voir FicheToro).

## Lieux, repères, caméras sûres (coordonnées LOCALES, `CB.<lieu>`)

Hauteurs utiles : centre de la tête debout 4,6 × taille ; assis (assise 1,05, pose `assis`) ≈ 3,4-3,65 × taille. Tous les sièges du décor
ont leur dessus à ~1,05 (banquettes, pouf, bord du lit, banquette de la limousine).

### `cbCafe` — café chic de jour (origine [0, 0, 9000])
- Salle x ±12, z ±8, H 7 : sol de carreaux de ciment à cabochons, lambris vert sapin, peinture crème, corniche ; **baie vitrée** sur tout
  le mur z +8 (petits bois noirs), rue haussmannienne au soleil derrière (façades crème à balcons, auvents, arbres, terrasse, passage piéton).
- **Table de la scène** contre la baie : plateau de marbre y 2,3 en `CB.cafe.table` (0, 2,3, 4,6) ; banquettes de velours vert : **Inès**
  `ines` (−2,55, 0, 4,6) lacet 90 (regarde +x), **Dorian** `dorian` (2,55, 0, 4,6) lacet −90 ; **mallette** `mallette` (0,15, 2,3, 4,6),
  rotation y `malletteRy` 90 (charnière côté Inès : le couvercle s'ouvre vers elle, Dorian voit les billets) ; props `mallette` 0…1
  (ouverture ; −1 = pas de mallette), `tasses`.
- Comptoir de zinc le long du mur x −12 (`comptoir` (−9,6, 0, −1)) : percolateur, vitrine de pâtisseries, tabourets, étagères de tasses,
  ardoise « CAFÉ · THÉ » ; banquettes et tables le long du mur du fond (z −8) sous des miroirs ; cadres et plantes côté +x.
- **Caméras sûres** : y ≤ 6,4 (plafond à 7) ; |x| ≤ 11, z −7…7,6. Plan 1a : `orb([−1,1, 3,3, 4,6], 9, 112, 20)` fov 38 ; gros plan
  Dorian `orb(tete(dorian, assis), 8,5, −72, 4)` fov 30 (baie et cadre derrière) ; Inès `orb(tete(ines, assis, 0,96), 9, 68, 20)` fov 30
  (comptoir derrière ; **el ≥ 20 sinon le couvercle ouvert cache sa bouche**).

### `cbChambre` — chambre de Romy le soir (origine [0, 0, 9500])
- Pièce x ±8, z ±6,5, H 6,4 : murs rose lilas, lambris clair, parquet en chevrons ; fenêtre (mur z −6,5, x 5,6) sur la ville à l'heure
  bleue, voilages ; lit à tête capitonnée contre le mur du fond (`lit` (1,6, 0, −2,6), dessus de couette 1,04), peluche, lampes de chevet
  allumées ; **coiffeuse** contre le mur x −8 (plateau y 2,4) avec **miroir** (`miroir` (−7,85, 3,95, 0,6), 2,7 × 2,5) et ampoules ;
  pouf rose ; guirlandes lumineuses (lit, fenêtre, mur x −8), polaroïds, néon cœur, étagères, plante.
- **Romy** sur le pouf `romy` (−5,1, 0, 0,6) lacet −90 (face au miroir) ; **Dorian** assis au bord du lit `dorian` (−0,35, 0, −1,6) lacet −70 ;
  **sac** posé sur la coiffeuse `sac` (−7,25, 2,4, 2,3) (`sac` prop) ; le miroir est une glace argentée rosée à reflets peints (`glace()`) ;
  `reflet: true` = vrai miroir (`Reflector` de three) : **à éviter**, ses teintes sortent fausses (pas d'étalonnage : Dorian gris et olive dans le reflet).
- **Caméras sûres** : |x| ≤ 7,6, |z| ≤ 6, y ≤ 5,8. Plan 6a : `de [−7,3, 4,5, 5,2] vers [−3, 3, −1,6]` fov 56 (Romy de 3/4 face devant la
  coiffeuse, Dorian derrière sur le lit ; vue de la pièce = Romy de dos, inévitable) ; plan large `de [7, 5,4, 5,8]` ; gros plan Dorian `orb(tete(dorian, assis), 6,8, −62, 4)` fov 36 (à 9, la caméra sort par le mur x −8).

### `cbFete` — salle de fête (origine [0, 0, 10000])
- Salle x ±17, z ±15, H 10 : parquet en chevrons, lambris blancs, pilastres blanc et or, hautes fenêtres de nuit à rideaux rouges, porte
  d'entrée (mur z +15) ; **estrade** plateau y 1, x ±6, z −15…−9,5, deux marches, rideau de satin rose plissé, banderole
  « JOYEUX ANNIVERSAIRE ROMY » (y 7,6), arche de ballons rose, blanc et or, grappes de ballons ; **pied de micro** `micro` (−1,6, 1, −10,5) ;
  Dorian au micro `dorianMicro` (0,7, 1, −11,4) (à côté du pied : jamais le tube devant son visage) ; **table du gâteau** `tableGateau`
  (7,6, 0, −6,4), gâteau sur le plateau à y 2,45 (`gateau` prop : 0…1 = bascule, 2 = écrasé par terre avec figurines cassées) ;
  **buffet sans alcool** le long du mur x −17 (jus, citronnade, cupcakes, bols) ; guirlandes lumineuses en éventail, boule à facettes,
  quatre projecteurs colorés qui balaient (`fete` 0…1 : 0 = coupés, après « Je te quitte »).
- **Romy** au premier rang `romy` (2,2, 0, −5,2), **Inès** `ines` (−3,4, 0, −5,0), lacet 180 (vers l'estrade). Figurants :
  `placesFete(40)` (groupes debout tournés vers l'estrade, allée centrale |x| < 1,6, table du gâteau et places de Romy et d'Inès libres).
- **Caméras sûres** : y ≤ 9,2 (plafond à 10 : au-dessus, image noire) ; |x| ≤ 16, |z| ≤ 14 ; au milieu de la foule, monter à y ≥ 6.
  Grue 9a : `de [9, 9, 13,5] vers [−1, 2,4, −6]` fov 58 ; contre-plongée 10a : `de [2,2, 3,2, −3,2] vers [0, 5,6, −11,5]` ;
  Inès qui filme : `orb([ines.x + 0,6, 4,1, ines.z − 0,8], 9, 205, 3)` fov 34 (visage et dos du téléphone) ; son écran par-dessus
  l'épaule : `de [−0,9, 5, −2] vers [−1,9, 4,2, −7]` fov 32 ; Romy en larmes : `orb(tete(romy, debout, 0,96), 9, 165, 4)` fov 30
  avec `ECL_CB.feteSilence` et `{fete: 0}` ; gâteau : `orb([7,6, 3,7, −6,4], 7,5, −15, 12)`.

### `cbRue` — rue de nuit devant la salle (origine [0, 0, 10600])
- Façade de pierre blonde de la salle (z −10) aux fenêtres roses et violettes (la fête), entrée « LE PAVILLON » à marquise de verre et fer,
  marches (jusqu'à z −7,6), tapis rouge, potelets dorés, plantes ; trottoir z −10…−3, bordure z −3, chaussée mouillée z −3…10, passage
  piéton, trottoir et immeubles d'en face (z 28), réverbères (x −9 et 14 côté salle, 3 en face), arbres.
- **Limousine** garée `limo` (2, 0, 0,1), avant vers +x, porte arrière côté trottoir (x −4,4…−1,6) : prop `porte` 0…1 ; **seuil** où se tient
  Dorian `seuil` (−3, 0, −4,2) (lacet ~10 : face à la porte).
- **Caméras sûres** : jamais dans la limousine (x −10…14, z −2,8…3) ; plan 18 : `de [−15, 5,4, −8,6] vers [−1,6, 2,8, −2,6]` fov 50 ;
  façade : `de [4, 3,2, 9] vers [0, 7, −10]`.

### `cbLimo` — intérieur de la limousine (origine [0, 0, 11200])
- Habitacle x ±3, z −6…8 (cloison du chauffeur à vitre fumée dans un cadre de noyer à z 8), plancher y 0, plafond y 4,9 étoilé ;
  banquette arrière de cuir capitonné (assise 1,05, dossier à z −5,9), banquette latérale côté +x, console de noyer côté −x avec bouteilles
  d'eau ; bandeaux bleu-violet au plafond et au sol ; vitres teintées où défilent les lumières floues de la ville (`t`, `ville` 0…1).
- **Romy** `romy` (1,75, 0, −4,7), **Dorian** `dorian` (−1,75, 0, −4,7), lacet 0 (vers +z) ; **mallette** entre eux `mallette` (0, 1,05, −4,85)
  (sans rotation : charnière vers l'arrière, billets lisibles à l'endroit depuis l'avant ; rotation π = billets à l'envers ; `lueur` 2 = reflets
  verts-dorés des billets sur les visages).
- **Caméras sûres** : |x| ≤ 2,8, z −3…7,6, y ≤ 4,6. Révélation 19 : `de [−2,2, 4, 2,6] vers [1, 3,2, −4,7]` fov 40 ; mallette ouverte 20 :
  `de [0,3, 4,4, 1,2] vers [0, 2,2, −4,7]` fov 50 ; gros plan Romy `orb(tete(romy, assis, 0,96), 8, −18, 4)` fov 30.

## Lumières (`ECL_CB`, à étaler en `ecl` du plan)

| Lieu / moment | `ecl` | props |
|---|---|---|
| café de jour | `ECL_CB.cafe` (= `LIEUX.cbCafe.ecl`) | `{mallette}` |
| chambre le soir | `ECL_CB.chambre` | `{reflet, sac}` |
| fête | `ECL_CB.fete` | `{micro, gateau, fete: 1}` |
| après « Je te quitte » (silence, larmes) | `ECL_CB.feteSilence` | `{fete: 0}` |
| rue de nuit | `ECL_CB.rue` | `{porte}` |
| limousine | `ECL_CB.limo` | — |

Toutes ont `etal.blanc` 0,86 (blanc des yeux pur des visages-images) et un débouchage frontal `face` : les visages restent lisibles, y compris
la peau foncée d'Inès. Mesure sur les 41 vues (`outils/brulures.py out/t4/cb01/vues`) : brûlé 0,07 %, visages 0,07 % (aucune image > 1 %).
Peau foncée (Inès, figurants foncés) devant le fond rose de la fête : ajouter `...PEAU_FONCEE` (EclRef) à l'`ecl` du plan, sinon le visage
sort plus sombre que le fond.

## Objets (API en bref, détail dans le catalogue de la bibliothèque)

- `Mallette` : posée à plat (base y 0, long de x, charnière à −z) ; `ouvert` 0…1 (couvercle jusqu'à 118°), `plein`, `lueur` ;
  `cadre: "main"` = portée à la main (objetD, bras qui pend : `brasD [3, 9]`), elle pend sous le poing.
- `Liasse` : liasse de 100 € stylisés avec bague « 10 000 ».
- `Collyre` : `s` 0,7-1 posé, **≈ 2,2 tenu** (la main R6 fait 1 de large) ; `ouvert`, `goutte`.
- `MicroMain` : en objetD, `angle` (0 = perpendiculaire à l'avant-bras), `s` 2,2 ; pose « micro à la bouche » utilisée au banc :
  `brasD [48, −28, 98, 10, 0]`. `MicroPied` : `h` 4,1 (pince à hauteur de bouche), `micro` (false = pris).
- `SmartphoneFilme` : `cadre: "main"`, `roule` 180 = écran vers celle qui tient, `s` 1,7, `sec` (minuteur), `lumiere` (lueur sur le visage) ;
  pose « filmer » : `brasD [62, 2, 38, 0, 0]` (téléphone devant l'épaule droite, à hauteur du visage, **à côté** du visage, jamais devant).
- `GateauRomy` (`bascule` 0…1 vers +z, `figurines`), `GateauRomyEcrase` (au sol, figurines cassées à côté), `FigurineSucre qui casse`.
- `SacMain` (`ouvert` = rabat relevé pour y glisser le collyre, `anse`), `GuirlandeLumineuse`, `BouleFacettes`, `ArcheBallons`, `BanderoleTexte`.
- `Limousine` (`porte`, `cote`, `phares`, `feux`, `interieur`), repères `LIMO`.

## Pièges

- **Objets tenus à l'échelle réelle invisibles** : la main R6 est un bloc de 1 de large ; un micro, un téléphone ou un flacon réel disparaît
  dans le poing : `s` 1,7-2,2 en main (défauts de `MicroMain` et `SmartphoneFilme`), et la mallette pend 0,3 sous la paume.
- **`matJeu` sur une `boxGeometry`** : les UV vont de 0 à 1, la tuile (en unités du monde) agrandit alors la texture d'autant (façades
  floues, fenêtres géantes) : toujours `boite()` d'Archi4 avec `matJeu`.
- **`enduit` de Mat4** a des manques qui montrent la pierre : intérieurs soignés = `peint()` (LieuxCostard).
- Caméra au-dessus du plafond (fête y > 10, café y > 7) = image noire ou pièce vue du dessus.
- Le couvercle ouvert de la mallette (côté Inès) cache le bas de son visage dans un plan horizontal : caméra à el ≥ 20.
- Pied de micro : Dorian se tient à côté (`dorianMicro`), sinon le tube passe devant son visage dans les plans de face.
- `FicheCostard` : toutes les vues de studio d'abord, puis une image d'amorce, puis les scènes (la première image d'une scène après le studio
  sort avec l'image précédente).
- Les têtes de figurants t4 ont des yeux étroits aux paupières mi-closes (air dédaigneux, même en `sourire`) : à la fête `expr: "sourire"`,
  `choque`/`surpris` après la rupture ; `figurantFete` remplace les têtes aux iris rouges ou rose vif (fig1, fig2, fig4).
- Couche vivante et gestes : le banc pose des angles fixes (`ASSIS`, `ASSIS_TABLE`, `FILME`, `MICRO_BOUCHE`, `PORTE` de TestCostard) ;
  à deux sur une banquette, bras écartés au plus de 4° (sinon un bras traverse le voisin) et personnages à ≥ 3,5 l'un de l'autre.

## Relecture (relecteur, 21/12/2026) et écarts restants

Corrigé après relecture : objets tenus invisibles (échelle), téléphone sans main, écran filmé ambigu (silhouette redessinée en personnage
en costume blanc avec micro), gâteau écrasé en « nuages » (traînées plates, étage du haut couché, tranches à couches), figurines cassées
cachées sous la crème, collyre en « pot de colle » (compte-gouttes à capuchon pointu), iris rouges des figurants, ballerines de Romy
confondues avec la peau, rouge de la robe trop saturé, caméras dans les murs ou au-dessus des plafonds, pied de micro devant Dorian, banquette
et couvercle devant les visages, rue noire (réverbères plus forts, reflets sur la chaussée mouillée), limousine illisible (laque gris anthracite,
chromes plus larges), percolateur en « boîte ».
Restent : yeux de Romy plus grands que ceux des autres (visages validés, non touchés) ; figurants au regard mi-clos ; poing R6 en gros plan
quand Dorian tient le micro (bloc beige devant la poitrine : cadrer de 3/4 du côté opposé à la main) ; vues de la chambre depuis la pièce =
Romy de dos ; mallette peu lisible entre les genoux dans la limousine (préférer l'insert `obj-liasses`) ; la limousine reste une longue masse
sombre en plan très large (la filmer de 3/4 arrière depuis le trottoir, porte ouverte et intérieur violet visibles, comme `obj-limousine`).

## Épisode (fabriqué le 21/12/2026) : `out/t4/cb01/million-v1.mp4`, copie dans `chaines/costard-blanc/episodes/2026-12-22-million/`

Fichiers : `src/t4/CostardHorloge.ts` (module pur : horloge de la voix, `JALONS` = plans datés par ligne / mot, `ALERTES`), `src/t4/CostardMillion.tsx` (scènes `SCENES` par plan, `SceneR`, `Couche`, compositions `MillionCB` et `RelectureMillionCB`, entrée `src/index-cb01.tsx`), `episodes/cb01-million/` (`script.json`, `feuille.py` → `musique.json` → `outils/musique/compose.py`), outils `outils/cb01_relire.sh` (relecture ciblée `plan:instant,…`), `planche_cb01_3.py` (3 instants par plan), `planche_cb01_plans.py`, `cb01_rythme.mjs` (médiane, plans trop courts / longs), `cb01_fx.mjs` + `cb01_filtre.py` + `assembler_cb01.sh` (aberration et glitch par ffmpeg, loudness), `cb01_voile.py`. Rendu : `remotion render src/index-cb01.tsx MillionCB out/t4/cb01/million-brut.mp4 --concurrency=1 --codec=h264 --crf=14` (~4 min, 2 151 images) puis `outils/assembler_cb01.sh <brut> <sortie>`.

Résultat : 71,7 s, 109 plans (107 détectés sur la vidéo), plan médian 0,67 s (p25 0,49, p75 0,78, aucun plan > 1,3 s), voix 65,2 s + montage muet de 7,4 s, −14,3 LUFS, crête −0,6 dBFS.

Réglages et pièges :
- **Une expression = une image** : la bouche s'anime en alternant deux dessins (`OUVRE` : base à bouche fermée → `sourire` / `rire` / `cri` quand l'énergie de `bouche.json` dépasse 0,2, tenue 2 images). Avant le retournement, Dorian est « froid » : `fige: "moue"` alterne deux dessins fermés (jamais de dents) sinon il spoile la complicité.
- **Caméra** : vrai travelling avant dans `Cam4` (`zoom` 0,24 par défaut = +24 % d'échelle, vif au début) + roulis et dérive 2D (`PlanCam` zoom 0, roulis ×1,45) ; `FOV_K` = 1,12 (cadrer plus large, le roulis recadre). Un travelling qui part **hors de la pièce** montre la vitre ou le plafond : café, caméra à z > 8 = voile laiteux (baie vitrée) ; lampe pendante du café sur la table à el ≈ 14-30° côté +x ; couvercle de la mallette cache la bouche d'Inès si el < 20° → vues `az` 100-134° / `el` 22-26°.
- **Chambre** : acteurs à z −1,7 et caméra à z 5,9 (la pièce est petite : deux R6 côte à côte remplissent déjà le cadre 9:16) ; le chignon de Romy cache Dorian en plan à deux, la voir de profil.
- **Souvenir** (3b0 à 3e) : café vu côté comptoir + `filter` CSS sépia 0,9 / flou 3,4 px / luminosité 0,8 (à 0,96 les visages dépassaient 2 % brûlés) ; écharpe « DÉLÉGUÉE » en `extraBuste` de Romy.
- **Écrans** : messages, virement (`t` accéléré ×1,35 pour que la coche arrive dans un plan de 0,7 s), photo verrouillée (`CadreVerrou` autour d'une image 3D), vues « REC » (`HudRec` sur la 3D). Sous-titres rehaussés (`st`) sur les très gros plans et les écrans.
- **Aberration et glitch par ffmpeg** (segments `trim` : seuls les plans touchés passent dans les filtres ; un graphe de 80 `split` sur tout le film prenait > 10 min). Les flashs (images blanches voulues) et les secousses sont dans Remotion ; ils comptent comme « brûlé » dans `brulures.py` (2 images à 2,7 % de visage = flash du plan 3e).
- **Voix** : 22 lignes clonées en ~1 h sous charge machine (Qwen3-TTS, une ligne ≈ 2-5 min) ; une commande en tâche de fond est tuée à 30 min (relancer, le cache par texte reprend). Whisper entend « Sans inviter » pour « Cent invités » (faux : avec `initial_prompt` il transcrit juste). Débit rapide (~3,5 mots/s, pauses 0,3-0,8 s) : les plans prévus sur un mot tombent parfois à < 0,2 s, `ALERTES` les décale (≥ 0,2 s d'écart).
- **Objets** : collyre en 19b = bouteille bleue sous le menton de Romy (hors cadre sinon) ; billets du montage = boîtes plates vertes en balistique (`Billets`) ; canettes = `Canette` locale.

Écarts restants : écrans de téléphone 5 plans (~5 %, cible 10-15 %) ; pas de clignement (les visages sont des images fixes, seul `fermes` de Romy existe) ; Romy et Dorian au regard fixe (les yeux sont dessinés) ; peau de Romy et blanc des yeux un peu violacés dans la limousine (blanc médian 241 au lieu de ≥ 245) ; limousine « qui démarre » = caméra seule (le décor de rue ne déplace pas la voiture) ; poignée de main du plan 5d = bloc de main entre les deux actrices ; plans à bras R6 devant le visage de Dorian (4b, 7a) car la chambre est trop petite pour reculer.
