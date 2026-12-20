# a30 « La nuit des cendres » — Bête des cendres et décors (v2, 20/12/2026)

Fichiers : `src/t4/BeteDV3.tsx` (Bête), `src/t4/LieuxDV3.tsx` (puits, beffroi, charrette, choc contre le mur, repères `DV3`,
éclairages `ECL_DV3`), grenouille commune `bibliotheque/three/objets/Grenouille.tsx` (réexportée par `LieuxDV3`).
Fiche de contrôle : `src/index-bete-dv3.tsx` → `FicheBeteDV3` (`src/t4/FicheBeteDV3.tsx`, toutes les vues ci-dessous y sont écrites
en code : les copier) ; planche `out/t4/dv3/fiche-bete.jpg` (`/usr/bin/python3 outils/planche_bete_dv3.py`).
Tout se pose **dans le groupe du village** (`<group position={VILLAGE_FEU.O}>`), sauf l'intérieur du puits (`DV3_PUITS_O`).

## Repère du village (rappel) et implantation
- Rue principale le long de z, façades à x = ±6 de z = 26 à −38 (maisons de 13 de haut toit compris). **Une caméra à |x| > 5,5 pour
  z < 26 est dans une maison (image noire).** Le nord = −z (ciel rouge, `CielRouge` dir 180 par défaut), la colline de la mine au sud (z ≈ 72).
- **Place** = terrain plat au sud de la rue, z 26 → 44, x −16 → 16 (au-delà de z ≈ 45 la colline monte). Les caméras larges se posent là.
- Puits : `DV3.puits.p` = (−11,5, 0, 31,5), au coin sud-ouest de la place. Beffroi : (17, 0, 37), à l'est de la place.
- Bête : `DV3.bete.entree` p (0, 0, −60) (derrière la maison du bout de la rue ; l'avancer vers `combat` en `marche`) ;
  `combat` p (0, 0, 0) lacet 0 : elle est dans la rue, poitrine z ≈ 6, pattes avant z ≈ 9, tête au-dessus de la place (museau z ≈ 30),
  queue jusqu'à z ≈ −33 ; `chute` p (0, 0, 7) : effondre 0 → 1 depuis là ; couchée, le crâne est vers (2,4, 3,6, 27,6), le museau vers
  (−0,5, 2, 40), **la gorge (écaille pâle + épée) vers (−0,7, 2,4, 26,3) regarde −x (vers le puits)**, l'**œil droit** (−0,1, 6,3, 31,5) regarde
  le ciel (l'œil gauche est contre le sol : pour 18a-21a, animer `oeil: [0, k]`), le corps dans la rue, la queue droite dans la rue.
- Kael face à elle : `DV3.kael.rue` (1,5, 0, 31) lacet 180. Mur où il s'écrase : `DV3.mur` p (−5,55, 2,8, −25,2), n (1, 0, 0) (façade
  côté x < 0, sous la queue, là où elle passe à hauteur d'homme). Charrette renversée : `DV3.charrette` p (2,6, 0, 18,5), `dessus` (3,9, 2,45, 18).

## `<BeteCendres …/>` (repère du parent ; G = +x quand lacet = 0)
Échelle : épaule (garrot) ≈ 21, tête 26-31 (tête ×1,25), cornes jusqu'à ~36, longueur ≈ 62 avec la queue. Props (toutes animables) :
- `p`, `lacet` (deg, 0 = regarde +z), `t` (s, obligatoire : respiration, queue, braises qui courent), `s` (échelle).
- `tete` [lacet, tangage] deg : + lacet = vers sa gauche (+x) ; tangage + = lève (rugir vers le ciel : `[−10, 62]`), − = baisse
  (regarder Kael à ses pieds : ≈ −30). Le cou suit (moins vers le haut que vers le bas).
- `gueule` 0…1, `parle` (énergie de voix 0…1, s'ajoute à la gueule ×0,55 : « Encore toi. », « Combien de fois… »).
- `queue` deg (balayage autour de la hanche) : **+ = le bout part vers −x (sa droite), − = vers +x** ; à z ≈ −27 la queue est à hauteur
  de poitrine (y ≈ 3,8) : de −40 à +25 en 0,6 s elle balaie la rue de x ≈ +6 à x ≈ −8 (13d de la v2).
- `patte` {lequel: "avG" | "avD" | "arG" | "arD", leve 0…1} : patte levée (≈ +7,5 en hauteur, +3 vers l'avant).
- `marche` = phase en cycles (absent = debout) ; avancer `p` de `FOULEE_BETE` (7) par cycle ; secousse caméra à chaque pose de patte
  (diagonales : avG+arD au début du cycle, avD+arG à mi-cycle).
- `effondre` 0…1 : pattes avant qui cèdent (0 → 0,5), arrière (0,22 → 0,72), la tête frappe le sol (0,32 → 0,74) et rebondit un peu
  (0,74 → 1) ; finit couchée sur le ventre, roulée sur le flanc gauche ; cou et tête couchés davantage (gorge vers −x, œil droit en haut).
  Durée conseillée 1,6-2 s. Morte : `lueurEcaille` 0,3-0,5 (l'écaille ne brûle pas mais ne luit plus).
- `oeil` [g, d] 0…1 (ouverture), `oeilEteint` 0…1 (braise → gris cendre), `pupille` 0…1 (fente fine → large ; « se resserre » = 0,5 → 0,1),
  `regard` [x, y] −1…1.
- `braises` 0…1 : les fissures s'allument **une à une au hasard** (0b : animer 0 → 1 en ~1,5 s) ; `cascadeExtinction` 0…1 : elles
  s'éteignent du cou vers la queue (16d : 0 → 1 en ~1,2 s) ; les fissures éteintes restent visibles en gris.
- `fumee` 0…1 (naseaux), `feu` 0…1 (jet de flammes de la gueule, ~26 de long, avec `gueule` ≥ 0,7 : 11b), `cendres` 0…1 (braises qui
  tombent de ses flancs : 0a, 5c, 26a), `lueurEcaille` 0…1 (lueur de l'écaille pâle, 1 par défaut), `visee` 0…1 (anneau blanc qui se
  resserre sur l'écaille : 12b), `epee` (épée du fermier plantée pointe d'abord jusqu'à la garde dans l'écaille pâle, poignée dehors),
  `lumiere` (lumière orangée sous le ventre, 40 par défaut, ×braises ; **la mettre à 0-10 quand Kael est à moins de 4 de son ventre ou de
  sa poitrine**, ex. accroché à la patte), `lisere` (liseré orangé, 0,3).
- Le jet de feu porte une lumière (140 × feu) à 9 devant la gueule : garder les têtes des soldats à plus de 5 de ce point.

## `reperesBete(props)` → repères dans le repère du parent (mêmes props que le rendu, `t` compris)
`gorge` (0,4 devant l'écaille pâle), `ecaille` {p, n, versTete}, `teteHaut` (dessus du crâne entre les cornes : pieds de Kael ;
l'incliner selon `hautTete` — voir `inclinaison()` dans la fiche), `corne` / `corneD` (prise près de la base), `patteAvant` (mains de
Kael sur l'avant-bras de avG, ou de `patte.lequel`) + `patteDehors` (direction où décaler son corps de ~0,9 pour qu'il pende devant la
patte), `pattes`, `pieds` (par patte), `queueBout`, `oeilG` / `oeilD` + `nOeilG` / `nOeilD` (normales : caméra = oeil + n × 7,5),
`naseaux`, `crane`, `museau`, `avantTete`, `hautTete`, `garrot`, `nuque` (escalade 15a : de `garrot` à `nuque` puis `teteHaut`),
`lacetTete` (deg).

Valeurs utiles (t = 1,3) : debout `combat`, tête [0, −8] : gorge (0,3, 23,1, 19,5), crâne (0, 26,4, 18,1), museau (0, 21,2, 30),
`teteHaut` (0, 29,5, 20,3), patte avant G levée (`leve` 1, tête [−40, 22]) : `patteAvant` (5,1, 9,4, 10,9).
Pour obtenir les repères d'une pose hors rendu : `src/t4/BeteDV3.tsx` se charge sous Node avec esbuild + un faux `document`
(`reperesBete` ne touche pas au canvas), mais le plus simple est de poser une sphère repère et de rendre une image.

## Vues prêtes (repère du village ; toutes dans `FicheBeteDV3.tsx`, à reprendre telles quelles puis animer)
| Plan | Vue | de → vers, fov | Bête |
| --- | --- | --- | --- |
| 0a, 5a | `entree` | (2,2, 2,2, 32) → (0, 17, −50), 56 | p (0,0,−46), `marche`, tête [0, 5] ; Kael (−0,8, 0, 19) |
| 5a/11a | `rue-34` | (1, 3, 44) → (0, 16, 4), 62 | `combat` lacet 18 (3/4, quatre pattes visibles, maisons au genou) ; Kael (−2,4, 0, 35) |
| 12a-12b | `gorge` | gorge + (0,25, −0,55, 0,8) × 11 → gorge, 40 | `combat`, `visee` |
| 14b | `patte` | (−1,5, 3, q.z + 15) → q − (1, 2,5, 0), 48 | patte avG levée, tête [−40, 22], `lumiere` 0 ; Kael = q + dehors × 0,8 − (0, 6,3, 0), lacet 160, bras levés (il pend au poignet, côté intérieur, entre les pattes) |
| 15b | `rugit-kael` | teteHaut + (−10, −7, 36) → teteHaut + (2, −1, 0), 40 | **lacet 50**, tête [25, 62], gueule 1 (profil de la tête sur le ciel rouge) ; Kael sur `teteHaut`, `incline` = `inclinaison(r)` |
| 17a, 26a, 27b | `effondree` | (−18, 5, 45) → (−1,5, 3, 26,5), 48 | `chute`, effondre 1, épée, cascade 1, `lueurEcaille` 0,4 ; Kael et Lina (−8,5, 0, 36,5) |
| 19a, 21a | `oeil` | oeilD + nOeilD × 7,5 → oeilD, 32 | `chute`, effondre 1, `oeil` [0, 0,9] |
| 20a | `deux-profil` | (−34, 6,5, 38,5) → (−1,5, 4,5, 38,5), 34, `CielRouge dir={90}` | `chute`, effondre 1 : tête à gauche (crocs), Kael petit à droite en (−2,5, 0, 42,6) lacet 200 |
| 7a, 22a, 23a | `puits-ext` | (−18,5, 5,2, 44) → (−10,5, 3,4, 31,5), 42 | — ; Kael à la manivelle (côté +x), Lina dans le seau |
| 8a | `puits-bas` (lieu intérieur) | (0,35, −8,7, 0,25) → (0, 3,5, 1,2), 58 | — ; Kael penché au rebord (0, 0, 2,5) lacet 180, `taille` [62,0,0] |
| 7b, 9a | `puits-haut` (intérieur) | (0,95, −1,6, 0,95) → (0,25, −7,4, 0,25), 32 | `seauRy` π/4 (anse face caméra) ; Lina assise décalée de (0,3, 0, 0,3) vers la caméra, lacet 45, `cou` −45 |
| 2a | `beffroi` | (21, 12, 56) → (17, 23,5, 37), 46 | — ; `Beffroi balance` (cloche éclairée par sa lanterne) |
| 23b, 24a | `grenouille` | (−6,6, 4,3, 41,5) → (−7,6, 3,75, 33,6), 30 | — ; Lina + grenouille en `extraTete` |
| 14a | `charrette` | (−2,2, 3,6, 26) → (3, 1,4, 18,5), 44 | `combat` |
| 13d | `mur-choc` | (3,4, 3,4, −14,5) → (−5,5, 2,8, −22), 46 | `combat` ; `ChocMur age` ; Kael plaqué dos au mur (−4,85, 0,4, −22) lacet 90 |
| 3b | `cendres-matin` | `VILLAGE_FEU.vues.rue`, `VillageEnFeu k={0.1}` + `<DecombresMatin t />`, `ECL_DV3.cendresMatin` | — |
| 28a-30a | `froid` | gros plan, `ECL_DV3.aurelFroid(k)` | — |

## Puits
- `<Puits p={DV3.puits.p} t seau manivelle creuse? ondes ciel seauVisible />` (village : sans `creuse`, le trou est un disque noir).
  Dimensions `PUITS` : margelle R 2,25 / r 1,55, haute 1,15 ; tambour à y 4,3 entre deux poteaux à x ±2,05 ; **manivelle côté +x**
  (`mainManivelle(angle)` = main de Kael, repère du puits) ; grand seau (rayon 1,05, haut 1,3) au bout de la corde.
- `seau` = hauteur du fond du seau : 1,35 = à hauteur de margelle (au plus haut ≈ 1,4 : l'anse touche alors le tambour), −9,25 = sur
  l'eau (lieu intérieur). La corde va du sommet de l'anse (haute, au-dessus de la tête de Lina) au tambour. `seauRy` = rotation du seau
  (tourner l'anse face à la caméra pour qu'elle ne barre pas le visage de Lina). `mou` 0…1 = seau posé sur l'eau, corde molle : l'anse
  retombe vers le −z du seau et la corde part du bord (9a, 17c : `seauRy` −π/4, `mou` 1, Lina décalée de (−0,35, 0, −0,35)).
  Remonter = `manivelle` croissante pendant que `seau` monte (≈ 1 tour = 1,5 de corde).
- Lina **assise dans** le seau : pose `pose("assis")` (Poses4), `pos = assiseSeau(seau) − [0, 1,5 × 0,8, 0]` (repère du puits).
- Intérieur : `<PuitsDedans t seau manivelle ondes rouge seauVisible />` dans un groupe à `DV3_PUITS_O` (36000, 0, 0), éclairage
  `ECL_DV3.puits`. Puits creusé (profond 9,5, pierres humides bleutées), eau du fond qui reflète le rond de ciel (`ondes` 0…1 = cercles :
  17b), rond de ciel rouge au-dessus (`rouge` 0 → nuit bleue), petite lumière froide dans le puits (6, loin des têtes). Le décor autour
  n'est qu'un sol de pavés : filmer vers le haut (ciel) ou vers le bas (eau), jamais à l'horizontale au-dessus de la margelle.

## Autres pièces
- `<Beffroi t balance />` (posé en `DV3.beffroi.p` par défaut) : tour de pierre 20 + chambre des cloches à 4 arcs, cloche de bronze
  (`Cloche` de la bibliothèque, joug à `DV3.beffroi.cloche`) ; `balance` en radians (volée : 0,45 × sin(2,4 t)).
- `<CharretteRenversee />` (défauts = `DV3.charrette`) : couchée sur le flanc droit, essieu vertical (une roue à plat au sol, une en
  l'air), caisse ouverte vers +x, sacs et foin ; Kael prend appui sur `DV3.charrette.dessus`.
- `<DecombresMatin t />` (PREMIÈRE VIE) : tas de cendres, poutres calcinées en travers, pans de toit noircis, fumerolles.
- `<ChocMur age p n s />` : plâtre étoilé de fissures (reste après l'impact), poussière le long du mur, éclats qui tombent.
- `<Grenouille p ry s t paupiere saut gorge regard mouille />` : sur la tête de Lina en `extraTete` à `[0, 0.78, 0.05]`, `s` 1,1 ;
  clignement automatique ; `saut` 0 → 1 pendant que le parent la déplace (ramassée 0,15, détente 0,3, en vol 0,35-0,85).

## Éclairages `ECL_DV3`
`rue` (nuit, ciel bleu nuit → rouge-orangé sur l'horizon, rebond orange, clé de face chaude ; avec `<CielRouge k={1} t={t} />` dans le
groupe du village pour le contre-jour derrière la Bête), `puits` (bleu nuit), `cendresMatin` (PREMIÈRE VIE, gris), `aurelFroid(k)`
(fonction : 0 = `rue`, 1 = clé bleu-blanc et couleurs éteintes ; l'animer sur 28a).

## Limites connues
- Charrette renversée encore peu lisible de loin (la roue du dessus, à plat, se lit comme une table) : la filmer de près, caisse face caméra.
- `mur-choc` : la poussière reste des bouffées ; le plâtre fissuré se lit en gros plan seulement.
- Paupières de la Bête peintes dans le shader de l'œil (pas de relief) ; cornes un peu plates de face.

## Pièges
- La Bête noire devant un ciel noir : toujours `CielRouge` derrière elle (caméra au sud qui regarde vers −z, ou contre-plongée), ses
  fissures (`braises` ≥ 0,6) et son liseré. Quand `cascadeExtinction` = 1, il ne reste que le liseré : ciel rouge obligatoire.
- Kael accroché à elle : `lumiere` de la Bête à 0-10 (sinon son corps brûle) ; ses mains sur `patteAvant` / `corne`, le corps décalé
  (`patteDehors`), jamais dans le volume de la patte.
- `reperesBete` doit recevoir **les mêmes props** que le rendu (dont `t`, `marche`, `effondre`, `tete`), sinon Kael flotte.
- La rue est étroite : une Bête de 3/4 s'obtient en tournant la Bête (`lacet` 20-30), pas en sortant la caméra de la rue.
- **La colline de la mine monte dès z ≈ 42 sur la place** (1,2 de haut à z 45, 11 à z 60 près de x 0) : une caméra basse à z > 45
  est dans la colline (bande noire, sol orange plein cadre).
- L'épée plantée « jusqu'à la garde » ne laisse dépasser que la poignée (≈ 1,5) : sur une créature de 60, elle se lit en gros plan
  (`gorge`, 27b serré), pas dans un plan large.
- Le `CielRouge` est au nord (dir 180) : une caméra qui regarde vers l'est ou l'ouest a un ciel violet sombre derrière la Bête ;
  passer `dir` (90 = est, 270 = ouest) au `CielRouge` du plan.
- La Bête lointaine dans la brume rouge (5a, `entree`) tourne au rouge sur fond rouge : `lisere` 0,7 et une caméra plus proche, ou
  un ciel moins rouge (`CielRouge k` 0,6) dans ce plan.
- Rendre en `--concurrency=1` ; la fiche se rend en ~30 s (18 vues).
