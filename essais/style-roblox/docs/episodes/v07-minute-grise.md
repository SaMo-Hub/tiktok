# « La minute grise » (v07, ville-absurde, 19/12/2026)

Plan : `episodes/v07-minute-grise-p1/plan-fabrication.md`. Script : `chaines/ville-absurde/scripts/13-minute-grise-p1.md`.

## Personnages

Fichiers : `src/t4/TroupeMinuteGrise.ts` (distribution), `src/t4/TenuesMinuteGrise.ts` (tenues sur mesure `pyjamaLune`, `mamieNuit` + jupe,
`pyjamaRaye`), `src/t4/AccessoiresMinuteGrise.tsx` (accessoires portés) ; objets et animaux génériques dans la bibliothèque
(`bibliotheque/three/objets/ObjetsMaison.tsx`, `Oiseaux.tsx`, `bibliotheque/three/effets/Faisceau.tsx`, planche
`bibliotheque/catalogue/planches/objets-maison-oiseaux.jpg`). Les constantes d'avant (`TroupeVille.ts`, `TroupeLutins.ts`) ne changent pas.
Ajouts additifs à des modules partagés (rendu des autres épisodes inchangé) : `Cheveux4.ts` (coupes `animeLune`, `animeMamie` ; options
de `ReglageAnime` `calotteK`, `dosEtroit`, `chignonY`, `chignonK` ; `calotte()` prend `k` et `dos` avec les anciennes valeurs par défaut),
`VisageAnime.ts` (`VISAGE_PERSO.lune`), `Visage4.ts` (`tete-lune-1` dans `VISAGES_A_CHARGER`), `outils/yeux2/exporter.py` (`"lune": "37"`).

### Fiches de contrôle (validées par deux relectures, 19/12/2026)

Entrée réduite `src/index-v07-fiche.tsx` (compositions `FicheMinuteGrise` 1080², `FicheMinuteGriseGroupe` 1920 × 1080), code `src/t4/FicheMinuteGrise.tsx`.
Une section par dossier, **toujours avec `--frames`** (la composition dure le total de toutes les sections : sans `--frames`, une section
rend ses images puis répète la dernière jusqu'au bout) :

```
../../node_modules/.bin/remotion render src/index-v07-fiche.tsx FicheMinuteGrise episodes/v07-minute-grise-p1/fiches/brut-<section> \
  --sequence --image-format=jpeg --concurrency=2 --props='{"section":"<section>"}' --frames=0-<n-1>
../../node_modules/.bin/remotion render src/index-v07-fiche.tsx FicheMinuteGriseGroupe episodes/v07-minute-grise-p1/fiches/brut-groupe --sequence --image-format=jpeg --concurrency=1
/usr/bin/python3 outils/planche_minute.py
```

Sections (n) : `gp` (44 : 11 tenues × face, 3/4, 3/4 de l'autre côté, profil), `nuit` (4 : Lune sous `Eclairage4` `nuit` + débouchage
frontal de `ECL_REF.toitNuit`), `bustes` (10 : papi et sa clé de face, 3/4, profil, penché, couché, clé sur la main ouverte, pantoufles ;
le maire et ses fiches), `animaux` (13), `objets` (10). `--props='{"section":"bustes","faces":true}'` = essai de `ClefDansMain` sur les
quatre faces de la main. Planches : `fiches/gros-plans-<nom>.png`, `lune-nuit.png`, `papi-cle.png`, `groupe.png`, `animaux-objets.png`.

### Distribution et exports

| Export | Ce que c'est | Options |
|---|---|---|
| `LUNE`, `LUNE_LAMPE`, `lune(o)` | Lune, 12 ans, côté nuit (taille 0,97) : tête `tete-lune-1`, **œil 37**, visage doux par défaut (`VISAGE_PERSO.lune` : neutre plus ouvert, pupille ronde, sourcils relevés, petit sourire), carré court noir bleuté `animeLune`, pyjama `pyjamaLune`, chaussons lavande à pompon, lampe frontale | `o` : `lampe` 0…1, `lumiere` (vrai projecteur, 0 = aucun ; 20-40 la nuit), `faisceau` (0,2-0,4), `incline` (°, faisceau baissé), `lacet` (°, + = vers sa gauche : « tourné hors champ »), `clignote` 0…1 (tapotée), `long`, `t` |
| `mamieFenetre(lanterne, lumiere)`, `MAMIE_FENETRE`, `POSE_LANTERNE` | la vieille dame de la tour = `MAMIE` (tête, œil 28, lunettes + `BranchesLunettes`) : gris argent froid en chignon bas sur la nuque `animeMamie`, **mèche blanche**, robe longue `mamieNuit` + jupe 3D, châle = mantelet 3D `pelerine` ; `POSE_LANTERNE` = bras droit qui tient la lanterne devant la jupe | `lanterne` 0…1 (null = sans), `lumiere` (≤ 6 sous le visage) ; lanterne en main droite |
| `MAMAN_MECHE` | `MAMAN_MAISON` + la même mèche blanche | — |
| `papiCle(o)`, `PAPI_CLE`, `PAPI_CLE_MAIN`, `POSE_PAUME` | `PAPI` + clé au soleil sur cordon (poitrine, `extraBuste`, suit la taille pliée), barbe un peu raccourcie (0,72) pour que la clé se voie, djellaba à 0,9 (pantoufles visibles), pantoufles écossaises mouillées ; `PAPI_CLE_MAIN` = clé portée par la main droite (`ClefDansMain`) ; `POSE_PAUME` = bras droit tendu devant | `eclat` 0…1, `mouille` 0…1 (défaut 0,7), `balance` (°), `clef: false`, `t` |
| `maireFiches(droite)`, `MAIRE_FICHES`, `POSE_MAIRE_FICHES` | le maire, une fiche de paie dans chaque main, tenue face à nous ; **à jouer avec `POSE_MAIRE_FICHES`** (avant-bras devant, coude 78°) : avec les bras le long du corps les feuilles se mettent à l'horizontale | `droite` "jour" \| "nuit" |
| `enfantMasque(front)`, `ENFANT_MASQUE` | enfant (taille 0,78) en pyjama rayé `pyjamaRaye`, masque de nuit sur les yeux | `front` = masque remonté sur le front |
| `MONSIEUR_CHAPEAU`, `MONSIEUR_SANS_CHAPEAU` | le monsieur qui s'effondre (taille 1,04), chauve à moustache (le crâne nu quand le chapeau roule) ; le chapeau seul = `ChapeauFeutre` | — |
| `figurantNuit(g, {genre})` | habitant du côté nuit (tirage de `figurantVille(g, "sable")`, teintes indigo, prune, ardoise ; jamais de cheveux bleutés) ; jouer `sourire` (les têtes de figurants ont l'air dur au neutre) | — |

Accessoires (`AccessoiresMinuteGrise.tsx`) : `surfaceCheveux(coif, c, c2)` (rayon de la vraie coiffure dans une direction, par lancer de
rayons sur la géométrie de `coiffure()` posée comme dans Perso4), `anneauCheveux` (anneau posé dans les cheveux, moyenne glissante),
`MecheBlanche` (`coif`, `cheveux`, `cheveux2` = ceux de la tenue ; trajet commun `TRAJET_MECHE`, un point qui tombe sur la peau glisse vers
l'extérieur jusqu'aux cheveux), `LampeFrontale2` (élastique sur le crâne, devant et sur les côtés seulement, sous la frange ; boîtier devant la
frange juste au-dessus des sourcils, y 0,33 ; verre jaune en dégradé ; faisceau `FaisceauLampe` et projecteur qui partent de la lentille vers
l'avant), `CordonClef` + `CLEF_POITRINE` (y 0,95), `ClefDansMain` (`face` "+z" | "-z" | "+x" | "-x", `decale`, `rot`), `MasqueNuit`
(`front` ; bande qui fait le tour du visage et rentre sous les cheveux, sans élastique visible), `ChapeauFeutre` + `CHAPEAU_SUR_TETE`,
`BranchesLunettes`.

Bibliothèque (`@brique objets` / `effets`, voir `bibliotheque/catalogue/index.md`) : `ClefSoleil`, `PierreChaude`, `BocalVerre`,
`BocalLucioles` + `positionsLucioles` (taches au plafond en phase, 13c), `Chausson` (gouttes sur le dessus et sur le bout), `FichePaie`,
`BolSoupe`, `CadrePhoto`, `Telephone`, `CombineTelephone`, `Pigeon` (`marche`, `chute`), `Coq` (`gonfle`, `bec`, `toile`, `paupiere`),
`FaisceauLampe`.

Pour les plans : **26b (main ouverte)** : poser `ClefSoleil` EN MONDE couchée sur le dessus de la main (`repereMain4` + 0,53 vers le haut,
`rotation x −90°`, gravure vers le ciel), comme `paumeV` de la fiche : la face de la main qui regarde le ciel dépend du bras (aucune des
quatre faces latérales n'est en haut avec `POSE_PAUME`). **16a** : `Chausson` seul (`mouille` 1, `goutte` = s depuis la chute). **8a, 23a** :
faisceau `faisceau` 0,3 ; **9a** : `lacet` ±30 (faisceau hors champ).

### Œil et tête de Lune

Œil 37 = œil 11 de Sacha (iris lavande argent) dérivé en œil de fillette curieuse : `AILE=0.5 oeil_doux.py 11 37 58 16 0.34 4 1.42`
(plus ouvert et rond, masse des cils fine, aile courte, cils qui débordent), puis `expressions.py 37`, `exporter.py` (`"lune": "37"`).
Jamais utilisé par Nina (26, et 20), la petite fille de la boule (34), ni un héros d'Anime Cube (le 11 n'est porté que par la tête de
figurant fig5, sous sa forme d'origine). Tête `public/visages/tete-lune-1.png` = copie de fig1, déclarée dans `VISAGES_A_CHARGER` ;
`visageYeuxY` −0,04 (formule `(186 − moyenne(U) × 900/576) / 1800`). Pas encore importé dans Figma.

### Pièges

- **Ne jamais créer d'œil d'essai sous un numéro libre** dans `outils/yeux2/` : d'autres sessions réservent les numéros suivants
  (le 19/12, un essai en 38-40 a écrasé puis supprimé l'œil 40 de Céleste (v09), refait aussitôt par sa commande documentée). Essayer
  sous le numéro réservé au personnage, ou dans un dossier à part.
- `exporter.py` réécrit tout `yeux5.json` : un œil manquant (« manque … ») disparaît pour toutes les sessions. Vérifier la sortie.
- **Dans le repère de la tête, les yeux des têtes t4 (copies de fig1) sont vers y 0, pas +0,17** : un masque posé à +0,16 tombait sur le front.
- Coupes `anime*` à côtés courts (chignon, cheveux tirés) : la **calotte arrière** (sphère 0,67, azimuts 160 → 380°) sort de la tête en
  bande sombre (0,42 × la couleur) sur les joues et derrière l'oreille ; d'habitude les mèches des côtés la cachent. `dosEtroit` (calotte
  limitée au dos) et `calotteK` (teinte proche des cheveux) la font disparaître.
- Un élastique posé au **maximum** de la surface des cheveux flotte à 0,1 de la tête : le poser sur le crâne (sous les cheveux) ou à la
  moyenne glissante ; derrière, sur une nuque peu couverte, il sort en bloc noir (lampe : arc de ±105° seulement).
- `Lunettes` (AccessoiresLutins) a des branches qui passent dans la tête : en profil, les verres flottent ; ajouter `BranchesLunettes`.
- `MoustacheGuidon` sur une tête de figurant : la bouche est plus haute que chez le maire (moustache à y −0,255, pas −0,262 + gros).
- Le carré de `MAMAN` cache tout le visage en profil strict (coupe d'origine validée) : la filmer de 3/4.

## Décor (19/12/2026) : `src/t4/LieuMinuteGrise.tsx`

Ville de pisé pastel coupée net par la **ligne** (plan x = 0 local) : côté jour x < 0, côté nuit x > 0, une rue pile sur la ligne
(bande de laiton) jusqu'à la tour de l'horloge à cheval sur la ligne. Origine `MG.O` = [−20000, 0, 0]. Registre : `LIEUX_MG.minuteGrise`
(pas encore étalé dans `LIEUX` de Decors4, pour ne pas toucher au registre pendant que d'autres sessions rendent ; l'ajouter en une ligne si besoin).
Usage dans un plan : `<group position={MG.O}><LieuMinuteGrise t={t} {...props} />…acteurs…</group>` et `<Eclairage4 {...ECL_MG.ligne} cible sujets … />`.

**Props** : `t` ; `gris` 0…1 (minute grise) ; `heure` (aiguilles, 6 = six heures, 6 + 1/60 = 6 h 01 ; défaut 5,95) ; `fenetreHaut` 0…1
(fenêtre allumée en haut de la tour, défaut 1) ; `volets` 0…1 (dalles de béton de la façade 3a, et volets du salon : 1 = fermés) ;
`porteJour`, `porteNuit` 0…1 (battants de la tour, s'ouvrent vers l'intérieur) ; `rouages` (vitesse, 1 normale, 0,15 « à peine ») ;
`cloche` 0…1 (la cloche se balance) ; `zone` `"ville"` (dehors + dedans de la tour) ou `"maison"` (cuisine, salon, chambre) ;
`rosee` (force) ; `soleilCiel`, `luneCiel` = directions du soleil et de la lune DESSINÉS (la lumière vient d'Eclairage4) : les
défauts `SOLEIL_CIEL` / `LUNE_CIEL` sont cadrés pour la carte postale ; pour un plan qui veut la lune derrière un sujet, la passer
dans l'axe de la caméra (ex. muret du coq, caméra `muret-coq` : `[0.535, 0.454, -0.713]`, lune juste derrière le coq ; un verger sans maisons derrière le muret laisse le ciel libre).

**Repères `MG`** (locaux) : `rue` (façades |x| 13, trottoirs |x| 9,4 → 13 hauts de 0,35, chaussée z −96 → 300), `place` [0,0,−124]
(rayon 36), `tour` (24 × 24, x ±12, z −136 → −112, face avant z −112 ; plancher du haut y 18, plafond 33, beffroi → 45, toit → 63),
`cadran` [0, 25,5, −111,9] (rayon `rCadran` 5,2), `serrureSoleil` / `serrureLune` (±1,9 ; 22,9), `porteJour` [−12,0,−130,5] /
`porteNuit` [12,0,−130,5] et `devantPorte…` (dehors), `fenetreHaut` [8,2 ; 24,6 ; −112] (nuit, allumée), `fenetreHautJour`,
`fenetreHautDedans` [8,2 ; 18 ; −114,6] (où se tient la vieille dame, face à +z), `escJour` / `escNuit` (`bas`, `palier`, `haut`),
`mecanisme` [0,18,−126], `couche` [0,18,−120] (place libre en travers de la ligne pour papi couché), `fenetreJourDedans` /
`fenetreLuneDedans`, `leoLigne` [−2,4;0;−58] / `luneLigne` [2,4;0;−58], `maireLigne` [0;0,36;120], `maisonLeo` [−13,0,24] (façade
jaune, volets bleus), `facade3a` [−13,0,78] (rose, deux fenêtres de l'étage à z 74 et 82, y 14,2), `muretCoq` [22 ; 3,62 ; 150]
(haut du muret, jardin autour). Intérieurs (`zone: "maison"`, origine propre ajoutée) : `cuisine` (O [−4000,0,0], 28 × 22 × 11 :
`table`, `bol`, `chaisePapi`, `frigo`, `buffet`, `cadre` (le cadre photo se pose là), `marche` (marche de l'escalier où papi dort)),
`salon` (O [−4000,0,120] : `fauteuil`, `telephone` (guéridon), `maman`, `table`, `assiette`), `chambre` (O [−4000,0,240] : `lit`,
`tableNuit` (le bocal s'y pose)). Bol, cadre, téléphone, bocal : objets de la session personnages, pas dans le décor.

**Lumières `ECL_MG`** : `ligne` (dehors, les deux côtés : le patch fait la nuit ; sert aussi aux plans « jour » et « nuit »), `carte`
(plan aérien : ombres sur ±170, plus saturé), `facade` (soleil au zénith un peu de face, pour 3a), `gris` (avec `gris: 1` dans le lieu),
`tour` (dedans de la tour : soleil bas venu de l'ouest pour la fenêtre du jour et les fentes), `cuisine`, `salon`, `chambre`.

**Jour / nuit** : `JourNuitGlobal` (posé par le lieu) patche toutes les matières (onBeforeCompile chaîné) ; au-delà de la ligne le
soleil d'Eclairage4 devient clair de lune (même direction, mêmes ombres : `JN.solN`), l'hémisphère s'éteint (`ambN`), la brume
vire au bleu, les projecteurs de personnage prennent une teinte lavande (`spotN`) ; lumières ponctuelles et émissifs intacts.
Matières de personnage repérées par `userData.perso4` (ajouté à la racine de `Perso4`, sans effet sur le rendu) : forces à part
(`pSolN`, `pAmbN`, `pSpotN`) → visage lisible côté nuit, Léo et une fille côté nuit dans la même image marchent (vue `deux-ligne`).
Rosée : points qui scintillent sur les surfaces tournées vers le haut, côté nuit seulement, taille réglée sur la taille du pixel
(perles de ~0,03 en gros plan, rares éclats vus d'avion), jamais sur les personnages, coupée dans le volume de la tour (`boite`) et du
beffroi (`abri`). `boite` = intérieur de la tour : lumière ambiante ×0,42 (le dedans reste sombre). Le ciel `CielMG` (dôme) est coupé
selon la direction (point du ciel à 650 de la caméra) : bord net, vertical au centre de l'image quand la caméra est sur la ligne.

**Contrôle** : `TestMinuteGrise` dans l'entrée réduite `src/index-v07-decor.tsx` (20 vues : carte, rue-axe, ligne-sol, deux-ligne,
deux-ligne-gris, tour-large, cadran, serrure-soleil, serrure-lune, fenetre-haut, tour-escalier, tour-haut, cuisine, salon, chambre,
gris, facade-3a, rouages, cloche, muret-coq) :
`../../node_modules/.bin/remotion render src/index-v07-decor.tsx TestMinuteGrise out/t4/minute/decor-brut --sequence --image-format=jpeg --concurrency=1`
(~25 s) puis `/usr/bin/python3 outils/planche_minute_decor.py` → `out/t4/minute/decor-1.jpg`, `-2`, `-3`. Une vue :
`remotion still … --props='{"nom":"carte"}'` ; surcharge de cadrage `{"nom":"…","vue":{"de":[…],"vers":[…],"fov":…}}`. Les caméras
des vues (dans `VUES_MG`) se copient telles quelles dans les plans (coordonnées locales). Briques nées ici, dans la bibliothèque :
`Engrenage`, `Balancier`, `Cloche` (`bibliotheque/three/objets/Horlogerie.tsx`).

**Pièges** : les maisons des rangées sont tirées au hasard (graine fixe) ; changer l'ordre des tirages déplace toutes les maisons
suivantes (une caméra posée contre une façade peut alors tomber dedans : garder les caméras de rue à |x| ≤ 9) ; les dalles de béton
de la façade 3a supposent la maison réservée de 16 de large (deux fenêtres) ; une caméra à moins de ~45 de la carte voit les maisons
des îlots sans volets ni fleurs (détail réservé aux rangées de la rue et de la place) ; le soleil et la lune dessinés ne bougent pas
avec la lumière (`soleilCiel` / `luneCiel` par plan) ; `Cam4` doit recevoir `far` 2400 dehors (sinon collines coupées) ; la brume
et l'horizon du ciel ont la même couleur par côté (sinon une ligne dure à l'horizon) ; le Bloom compte peu ici : le soleil et la lune
sont dessinés avec leur halo dans le shader du ciel.

## Épisode (partie 1, 19/12/2026)

Code `src/t4/MinuteGrise.tsx` (compositions `MinuteGrise` = scène + `CartonFin`, `RelectureMinuteGrise`), entrée réduite `src/index-v07.tsx`, atelier `episodes/v07-minute-grise-p1/` (`feuille.py` → `musique.json` → `outils/musique/compose.py` → `bruitages.mp3`, `fond-carton.jpg` = 28a figée sans sous-titres ; `public/ep/v07-minute-grise-p1` est un lien vers lui). 78 plans (`PLANS`), un seul chronomètre : la voix (`L(i)`, `M(i, "mot")`, indices de ligne depuis 0). Pas de musique ni de rire.

Outils : `outils/relecture_minute.py <jpg> <plans> [instants] --w --par` (planche de relecture), `outils/vue_minute.py <jpg> <plan> <u> '[{de,vers,fov},…]'` (caméras de débogage ; décor intérieur : coordonnées absolues), `outils/planche_dense_minute.py <jpg> <t0> <t1> --pas 0.25` (relecture dense), `outils/controle_minute.py <json> [plans] --u …` (contrôle chiffré : racines des personnages, résidu de l'IK des mains `CTRL3`). Props de rendu : `controle`, `vueDebug`, `portee` (essai de portée des bras).

Modules et pièges nés ici :
- **Décor** (`LieuMinuteGrise.tsx`, additif) : la bande de laiton de la ligne est à fleur des pavés (0,08 de large, moitié dorée côté jour, moitié argentée côté nuit, plus de bordures beiges) ; `Chaise` a un paramètre `h` (assise de cuisine 1,6 au lieu de 1,9 ; les jambes des personnages font 2 : assis, l'assise « naturelle » est à 0,55) ; prop `aimant` (l'aimant rouge du frigo, retiré en 15d pour qu'il tombe). `ChapeauFeutre` : défaut plus clair (#8c6c48) pour qu'on le lise en roulant.
- **IK des mains** : `tendre` (amorces multiples, Gauss-Newton) n'atteint que des points à 1,4-1,8 de l'épaule, bras presque tendus (grille mesurée avec la prop `portee`) ; plus près, le résidu monte à 0,2-0,5. Conséquence : **un objet tenu est toujours posé d'après les paumes obtenues** (milieu des deux paumes, ou paume + 0,45), et la trajectoire d'un objet lancé finit sur la vraie position des mains (`PRISE_PIERRE`, `PRISE_BOCAL`), jamais sur le point rêvé ; le cadre photo est ORIENTÉ d'après la paume. Les blocs de main font 1 de large : les paumes d'un objet tenu à deux mains sont à ± (rayon + 0,5).
- `imp` (ressort) est une marche qui reste à 1 : pour une secousse qui s'éteint, utiliser `ressaut`.
- Un corps couché : `poser({...COUCHE, …})` (sans `poser`, il flotte ou s'enfonce) ; il se filme du côté de la face (Léo allongé : caméra en haut à côté du lit).
- Poses assises : `pose("assis")` + `poser` met les pieds au sol et les fesses à 0,55 ; pour une chaise plus haute, monter `pos.y` de (assise − 0,55).
- Une caméra frontale sur un personnage qui lève la main vers sa joue ou son oreille : la main cache le visage ; choisir le bras du côté opposé à la caméra et un point d'oreille décalé de 0,9 (combiné de maman).
- Oiseaux de la bibliothèque : l'avant est +z (`ry` = lacet) ; le coq se lit en 3/4 (yeux), pas de face.
- 6d : les gens sont dans la rue (le décor n'a pas de fenêtres qui s'ouvrent).

### v2 (19/12/2026, corrections de la relecture de Sacha)
- Plans refaits : 2c (chute d'un bloc vers la nuit, caméra fixe), 3a/3a2 (habitants différents, volets en béton qui se ferment sur « volets »), 8b (bras le long du corps), 11c/12a (la pierre passe à côté du visage, jamais devant ; `T_BAS` avant 12a), 13b/13c (bocal tenu bas ; bocal lumineux sur la table de nuit, taches douces au mur et au plafond), 15b (petites gouttes de soupe), 17a (cadre posé face contre le buffet, la main le suit : le centre du cadre a un trajet fixe `CADRE_REST → CADRE_UP`, papi à 1,4 du cadre, caméra qui regarde le long du buffet), 19b (dame derrière la croisée, cheveux plus sombres), 20a (maman debout près de la table, téléphone posé dessus, `tendre0` : la multi-amorce la mettait la main sur le front), 21a (grue plus haute), 23a, 25c (Léo de face, caméra en haut de l'escalier), 26a, 27a (cage de l'escalier de la nuit vue du vide de la tour, lanterne qui monte).
- Cheveux de la vieille dame `MAMIE_CH` assombris (#636b80) pour que la mèche blanche ressorte sous la lumière de nuit.
- Bibliothèque : `Chausson` a un paramètre `fin` (taille des gouttes ; 0,3 = petites perles).
- Le « gros objet doré » à gauche de Léo en 26a n'est pas à lui : c'est un rouage du mécanisme de l'horloge (décor), derrière lui ; Léo a été décalé.

## v5 (19/12/2026)

v4 + images 2905 à 2909 (fin de 27a : tête de la mamie derrière le plancher, puis 2 images d'un ancien cadrage) remplacées par la 1re image de 27b (ffmpeg `overlay` avec `enable=between(n,…)`, libx264 crf 16, son copié), sans nouveau rendu. Piège : un recollage d'images rendues peut laisser une ou deux images d'une version précédente à la jointure ; vérifier image par image autour de chaque recollage.

## v6 (20/12/2026, validée par Sacha)

Sauts de bras et de têtes signalés par Sacha. Cause commune : la couche vivante changeait de jeu de parties selon un seuil sur un angle de bras (> 50°), et des expressions changeaient par seuil `t < x ? A : B` ; corrigé (parties décidées par les clés, expressions en pistes fondues, IK multi-amorce gardée seulement si l'écart baisse de plus de 0,08). Détecteur de sauts image à image (sous-titres masqués : bloc 12 × 9 dont la différence dépasse 3 fois la médiane des voisines, hors coupes) puis triplets avant / image / après : à passer sur tout épisode avant de le présenter.
