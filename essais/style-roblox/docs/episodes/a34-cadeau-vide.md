# « Le cadeau vide » (a34-a36, Anime Cube, mini-série de Noël) — références

Bible et scripts : `episodes/serie-cadeau-vide.md` (partie 1 le 22/12, partie 2 le 23/12, partie 3 le 24/12). Références fabriquées le
18/12/2026 (troupe, décors, objets) ; aucun épisode ni voix encore.

## Fichiers

| Fichier | Contenu |
|---|---|
| `src/t4/TroupeCadeauVide.ts` | `SAM`, `PIA` (+ `piaEtoile(t, force)`), `GASPARD` (+ `gaspardFeu(age)`, `gaspardGlace(t, k)`), `MERE_SAM` (pelle à la main droite ; `MERE_SAM_MAINS` sans), `anselmeSuie(t, {ouvert, eteintes, fumee, yeux})` / `ANSELME_SUIE`, `ANSELME_VIEUX`, `bonhommeSuie(graine)` (réglages pour `<BonhommeSuie>`), `adoCeremonie(i, ruban)` (ados de 15 ans en manteau du dimanche, rosette à la couleur du ruban), `figurantHiver` (réexporté), `RUBANS`, `TROUPE_CADEAU_VIDE` |
| `src/t4/TenuesCadeauVide.ts` | habits `mesure` : `samManteau` (gris usé rapiécé, boutons dépareillés), `piaManteau` (moutarde à brandebourgs), `gaspardManteau` (bleu marine, double rangée d'or), `mereSamVeste` (orange à bandes réfléchissantes, « VOIRIE » au dos), `anselmeSuie` / `anselmeVieux` (long manteau en loques, noir / délavé), `ceremonie0..3` |
| `src/t4/AccessoiresCadeauVide.tsx` | `Moufle {c, cote}`, `Macarons`, `Pelle`, `Rosette`, `HautDeFormeCheminee {t, fumee}`, `YeuxBraise {t, k, y}`, `DoigtsLongs {cote, crochu}`, `RubanPoignet {cote, t, c, y}`, `PansFumee {t, fumee}`, `ManteauOuvert {t, ouvert, eteintes, n, lumiere}`, `BonhommeSuie {p, ry, s, t, graine, bras, penche, yeux}` |
| `src/t4/ObjetsCadeauVide.tsx` | `BoiteRuban {ruban, ouvert, fondGrave, fondLumiere, t, s, p, ry, rx, lumiere}`, `PORTE_BOITE` (bras), `posBoite(props, s)` (point entre les paumes), `EtoilePia {p, t, force, s, lumiere, flotte}`, `GlacePouvoir {p, t, k, s, lumiere}`, `FilPouvoir {de, vers, k, fin, t, couleur, arc, largeur, lumiere}`, `Bocal {p, t, s, etoile}`, `Lettre {p, ry, rx, s, lignes, aPlat}` (`TEXTE_LETTRE`), `Etiquette {p, texte, …}`, `SuieTombe {p, t, k, r, h, n}`, `RUBAN_C`, `POUVOIR_C` |
| `src/t4/LieuxCadeauVide.tsx` | `PlaceCV`, `RueCV`, `AtelierCV`, `Cadran {heure, r, envers, lum}`, `FumeeCheminees {tops, t, suie}`, `placesFouleCV(n)`, repères `CV`, lumières `ECL_CV` (`place`, `placeProche`, `minuit`, `rue`, `atelier`), registre `LIEUX_CV` (→ `LIEUX.cvPlace`, `cvRue`, `cvAtelier`) |
| `src/t4/FicheCadeauVide.tsx`, `src/t4/TestCadeauVide.tsx` | compositions de contrôle |
| `outils/planche_cadeau_vide.py` | planches `fiche.jpg`, `fiche-visages.jpg`, `decor-1.jpg`, `decor-2.jpg`, `objets.jpg` dans `out/t4/cadeau-vide/` |

## Contrôle

```
../../node_modules/.bin/remotion render src/index.ts TestCadeauVide out/t4/cadeau-vide/decors --sequence --image-format=jpeg --concurrency=1
../../node_modules/.bin/remotion render src/index.ts FicheCadeauVide out/t4/cadeau-vide/rendu --sequence --image-format=jpeg --concurrency=1
/usr/bin/python3 outils/planche_cadeau_vide.py tout
```
Une vue seule : `remotion still src/index.ts TestCadeauVide x.jpg --props='{"nom":"place-horloge"}'` (ou `{"vue":{…}}` pour régler un cadrage).

## Lieux (coordonnées locales)

- **Place** (`CV.place`, origine (41000, 0, 0)) : sapin en (0, 0, 0), hauteur 22, branches basses jusqu'à r ≈ 9 ; cadeaux sous les
  branches (r 6,5-9,5) ; cérémonie à r ≈ 11,5 devant (z +) ; foule en arcs à 14, 16,5, 19 (`foule` = nombre de figurants, derrière et
  sur les côtés, l'avant reste libre) ; huit réverbères à r 24, guirlandes en étoile depuis la cime ; tour de l'horloge en (13, 0, −40),
  cadran (rayon 3,3) centré en (13, 23, −34,75), petite porte de l'atelier en (16,8, 0, −34,9) (`porteLueur`) ; maisons en rectangle
  (x ±43, z −38 et +45), avenue au sud (x 0). `heure` en heures décimales (21, 22, 23, 23,833 = 23 h 50, 23,983, 24) ; `suie` 0…1 :
  fumée des cheminées blanche → noire, plus épaisse, braises.
- **Rue** (`CV.rue`, (42000, 0, 0)) : rue de 7,2 de large le long de z (−63 à 63), façades à x ±3,6, guirlandes en travers tous les
  14, la tour de l'horloge au bout (0, 0, −96).
- **Atelier** (`CV.atelier`, (43000, 0, 0)) : pièce x ±8, z ±9, H 12 ; dos du cadran dans l'oculus du mur du fond (0, 8,2, −8,85) ;
  rouages au plafond (y 10-12) ; étagères sur trois murs (~1 500 boîtes vides en instances) ; établi en (0, 0, 1,2), plateau à 2,75,
  lanterne (−1,6, 2,75, 1,0), lettre (0,7, 2,79, 1,5) ; porte (charnière x 2,3, z 9 ; `porteOuverte`), `suiePorte` (la suie passe
  sous la porte et rampe vers l'établi).

## Pièges relevés

- Le `GrandSapin` de LieuMontagne a des branches basses de rayon ~0,36 × h + 1 (9 pour h = 22) : un personnage à moins de ~9,5 du
  tronc a les jambes dans les branches ; les cadeaux se posent dessous (r 6,5-9,5).
- Une tour de l'horloge dans l'axe du sapin est cachée par lui depuis la place : tour décalée (x 13).
- `PansFumee` : la jupe découpée par `alphaTest` ne montre que la partie opaque de son masque ; dégradé tenu opaque jusqu'à 74 %, sinon
  le manteau s'arrête aux cuisses.
- Place : deux guirlandes en travers à z −26 et z +31 (y 8-11) : une caméra à moins de ~2 d'elles a une ampoule en aplat plein cadre
  et un fil noir en travers (garder la caméra à z ≤ 29 côté sud, ou au-dessus de y 12).
- `BoiteRuban` tenue devant la poitrine : couvercle rabattu à 172° (à 115° il cachait le visage du porteur) ; `PORTE_BOITE` garde la
  boîte sous le menton (bras levés à 34°, coude 52°) ; une boîte posée sur l'établi ne doit pas toucher la lanterne (−2, 2,75, 0,5).
- `Lettre` posée à plat : le lacet est appliqué dans un groupe extérieur (sinon, en ordre XYZ, il incline la feuille, qui passe sous
  l'établi) ; caméra de gros plan légèrement décalée vers +z (une caméra exactement à la verticale n'a pas de « haut »).
- Gros plan du ruban au poignet : caméra calculée sur la vraie main (`camPoignet` de FicheCadeauVide : `repereMain4` + 0,4 le long du
  bras, recul 9, côté extérieur), jamais en coordonnées devinées (l'Homme de suie est à l'échelle 1,6).
- Fumée sombre en `Sprites fumee` : `q` (lueur du feu par en dessous) teinte la fumée en brun-rouge ; `q` ≤ 0,06 pour une fumée de suie.
- Briques génériques de `LieuMontagne.tsx` exportées (simple ajout de `export`, rendu inchangé) : `MATS`, `pave`, `ajouteMaisonH`,
  `MaiH`, `DecoH`, `AMP`, `Inst`, `COURONNE`, `NOEUD_COUR`, `STALAC`, `AMPOULE`, `LANTERNE`, `BOULE`, `matCouronne`, `matInst`,
  `SAPIN_GEO`, `Guirlandes`, `Fleche`.
- Ajouts additifs à `Perso4` (rendu inchangé sans eux) : `extraMainD` / `extraMainG` (objet porté à la main dans le repère d'`objetD`,
  en plus de l'objet tenu) et `visageNu` (tête unie de la couleur `peau`, sans visage peint). `Cheveux4` : coupe `animeSam`.
  `outils/yeux2/oeil_doux.py` : `SANS_CILS=1` (œil masculin, sans les cils qui débordent).

## Partie 1 fabriquée (18/12/2026)

`src/t4/CadeauVideP1.tsx` (compositions `CadeauVideP1` 78,3 s avec carton et `RelectureCV1`, 65 plans de scène), objets `ObjetsCV1.tsx` (`Pousses`, `FleurBonnet`, `PanneauEcole`, `Bourse`, `TraineeEtoile`), `SAM_NU` (mains nues), sortie `out/t4/cv1/cadeau-vide-p1-v1.mp4`. Horloge `episodes/a34-cadeau-vide-p1/` (`lignes.json`, `mots.json`, `bouche.json`), sons `feuille.py` + `outils/musique/compose.py` (bruitages seuls). Rendu par morceaux muets + mixage : `TOTAL=2348 bash outils/assembler_cv1.sh rendre|mixer` ; relecture : `python3 outils/relecture_cv1.py <jpg> <plans> [instants]`.
Pièges : la caméra à z > 29 entre y 8 et 11 traverse une ampoule de guirlande (disque plein écran) ; un plan sans `sujet` n'éclaire pas les visages (contre-jour d'un réverbère : face noire) ; un réverbère se dresse en (−9,2 ; 22,2) ; `voix_episode.py` bloque sur `sox` manquant si `pia`/`mere` figurent dans `voix_commune` sans réplique (retirés du script.json).

## Partie 2 fabriquée (18/12/2026, a35 « L'Homme de suie »)

`src/t4/CadeauVideP2.tsx` (compositions `CadeauVideP2` et `RelectureCV2`, ~60 plans), `TroupeCV2.tsx` (`ANSELME_JEUNE`, `DONNEUR` en cape à capuche vue de dos seulement, `figurantEpoque`, `LanterneMain`), sortie `out/t4/cv2/cadeau-vide-p2-v1.mp4`. Horloge `episodes/a35-cadeau-vide-p2/`, sons `feuille.py` (bruitages seuls). Rendu : `TOTAL=2123 bash outils/assembler_cv2.sh rendre|mixer` ; relecture : `python3 outils/relecture_cv2.py <jpg> <plans> [instants] [--par 3]`. `PlaceCV` et `RueCV` ont un prop `guirlandes` (faux = souvenir pauvre, sans guirlandes électriques).
Flashback : sépia = filtre CSS sur le canevas (`FILTRES`) + vignette + grain SVG (`Voiles`). Pièges : l'Homme de suie (noir sur nuit bleue) disparaît sans lumière chaude près de sa main (`LumMain`) ; en 9:16 le champ horizontal est étroit (hFOV ≈ 0,56 × vFOV) : un personnage à 5 unités remplit l'image, d'où fov 55-66 dans l'atelier (9 de profondeur) ; un plan (cercle, plan) tourné vers +z est invisible d'une caméra à z plus petit (`DoubleSide`) ; une caméra derrière un personnage qui tient un objet sous le menton ne voit pas l'objet (tenir la lettre à hauteur du ventre, `LETTRE_BAS`) ; la foule de `PlaceCV` entoure le sapin sauf l'avant (+z) : filmer la foule depuis +z ou de côté, jamais en regardant vers +z.
