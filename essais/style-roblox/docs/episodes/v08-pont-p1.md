# « Le pont d'une seule fois » partie 1 (v08, 19/12/2026) — références (phase A : voix, décor, personnages, accessoires, fiche)

Données : `episodes/v08-pont-p1/` (`script.json` 21 lignes, `prononcer` : « pull » → « pul » ; voix 86,4 s ; plan `plan-fabrication.md`).
Entrée de rendu réduite : `src/index-pont.tsx` (FichePont + CartonFin ; l'épisode `PontP1` s'y ajoutera). Bundle propre :
`remotion bundle src/index-pont.tsx --out-dir=out/t4/pont/bundle`, puis `remotion render out/t4/pont/bundle FichePont episodes/v08-pont-p1/fiches/brut --sequence --image-format=jpeg --concurrency=1 --port=<libre>`
(~20 s), planches `fiches/persos-{1,2,3}.jpg` et `fiches/decor-{1,2,3}.jpg` (`/usr/bin/python3 outils/planche_pont.py`, noms des vues relus dans FichePont.tsx : à mettre à jour si la liste `STUDIO` change).
Une vue : `remotion still out/t4/pont/bundle FichePont x.jpg --props='{"nom":"7a-etroit"}' --frame=0` ; surcharge `{"vue":{…}}` ;
une section : `{"section":"persos"|"decor"}`. **Les cadrages de `VUES` (FichePont.tsx) sont des exemples qui marchent pour les plans.**

## Le lieu : `src/t4/LieuPont.tsx` (`LieuPont`, `PONT`, `ECL_PONT`, `LIEUX_PONT` → `LIEUX.pont`)

Origine monde `PONT.O` = (−48000, 0, 0). Rivière le long de z (coule vers +z), x < 0 = hiver, x > 0 = été ; surface de l'eau
`PONT.eauY` −1,4 ; largeur `largRiviere(z)` = 30 en ville, 12 à l'étroit (z 54-72). Pont à z = 0 : tablier `yPont(x)` (4,2 au milieu,
0,25 aux bouts x ±24,5), arche de 27 (|x| < 13,5), parapets à z ±2,95 (haut `yPont + 1,28`).

Repères (`PONT`) : `pont` (milieu du tablier), `bouts` (entrées hiver / été, x ∓26), `parapet(x)` (dessus du parapet aval),
`echarpe` (nœud, x 0,9, côté aval), `panneaux` (hiver (−27,5 ; −5) face −x enneigé, été (27,5 ; 5) face +x), `lanternes`,
`etroit` (`lou` (−7,6 ; 0 ; 62) replat enneigé, `leo` (7,7 ; 0,62 ; 62) rocher plat chaud), `parterre` (−11,5 ; 59,5), `valise`,
`jardin` (−36 ; 30, maison enfouie derrière), `boulangerie` (29 ; 22, étal face −x, file vers +z), `plageMaire` (22 ; −30),
`maisonLeo` (44 ; 76), `thermometre` (24 ; −12, face −x), `cheminMaman.droit` / `.detour` (points de marche, x 20 → 31), `montagne` (−380 ; −400 : le pic de 15b).

Props : `nuit`, `neige` (vrai), `neigeTaille` (flocons du rideau : 0,42 ; plans larges ~1), `neigeProche` (flocons autour de la
caméra, 1 500), `echarpe` (vrai ; faux quand maman la tient), `lanternes` 0…1 (nuit), `parterre`, `valise`, `jardin`, `etal`.
Lumière : `ECL_PONT.hiver | ete | aerien | etroit | crepuscule | nuitPont | nuitProche`.

Contenu : ciel coupé en deux (shader : couvert gris à gauche, bleu et soleil à droite, étoiles côté été la nuit), nuages gris bas
sur l'hiver, cumulus côté été ; rivière en shader (courant plus rapide à l'étroit, glace pâle au bord gauche, turquoise sur sable à
droite, reflets du ciel, éclats du soleil, écume) ; berges en pente sous l'eau (neige / sable) ; plaques de glace et glaçons côté
hiver ; maisons d'hiver de `LieuMontagne` (`ajouteMaisonH`) enterrées par des congères (`ajouteConges` : demi-sphères contre les
quatre murs, tranchée devant la porte), cheminées qui fument ; maisons d'été pastel à toits de tuiles (`ajouteMaisonEte`), jardinières ;
sapins chargés, réverbères enneigés ; palmiers (`Palmier` de LieuMurEau), parasols, serviettes ; montagnes enneigées au loin, mer et
dunes à droite ; `NeigeRideau` (x < 0 seulement) et lucioles la nuit.

## Personnages : `src/t4/TroupePont.ts` (+ `TenuesPont.ts`, `VisagesPont.ts`)

- `LOU` : tête `tete-lou-1` = **alias** de nina20 (même dessin, iris recoloré en vert doux, joues rouges permanentes via
  `VISAGE_PERSO.lou`) ; tresses rousses `Tresses`, `BonnetTorsade` (cache-oreilles), doudoune `louDoudoune` (+ jupe 3D), moufles
  (`gant`), nez rouge `Rougeurs`. Taille 0,97.
- `LEO_ETE` (tête `tete-leoete-1`, alias de Léo avec pommettes rouges), `leoPull(sac)` / `LEO_PULL` (pull à torsades, `ColRoule`,
  `SacRando` porté). `mamanEte({remonte, sueur, lunettes, t})` / `MAMAN_ETE`, `MAMAN_NUIT` (écharpe `EcharpeRayeeCou` au bout brûlé).
  `maireSki({skis, t})` / `MAIRE_SKI` (tête `tete-maireski-1`, `MasqueSki`, `Ski` aux pieds ; bâtons : `objetD/G = <BatonSki/>`).
  `BOULANGER_ETE` (marcel ; pince : `objetD = <PinceSucre t/>`). Figurants : `figurantHiverPont(g, {enfant})`, `figurantEte(g, {genre, enfant})`.
- `VisagesPont.ts` : `aliasVisage(source, alias, {teinte, sat, perso})` enregistre à l'import un visage alias (copie des yeux de
  `YEUX5[source]`, iris recoloré, `VISAGE_PERSO[alias]`, image `public/visages/tete-<alias>-1.png` = copie du PNG source) sans
  toucher aux fichiers partagés : le visage d'origine reste inchangé dans les autres épisodes.

## Accessoires : `src/t4/AccessoiresPont.tsx`

`EcharpeRayeeCou {brule, long, remonte}` (buste), `EcharpePendue {t, long, brule, vent}` (nœud à l'origine, pend vers −y côté +z),
`EcharpeEnMain`, `ECHARPE` (couleurs, période des rayures) ; `PanneauUneFois {p, ry, neige, lanterne}` ; `FleurLaine`, `JardinLaine`,
`Fleur {givre, ouvre}`, `ParterreNeige` ; `FloconGlace`, `PinceSucre`, `EtalGlace` ; `BouleNeigeFond {p, k, r, t, dir}`, `GerbeEau` ;
`Valise`, `SacRando {porte, ouvert}`, `PullPlie`, `Thermometre`, `AiguillesFleur` ; `BonnetTorsade`, `Tresses`, `Rougeurs`, `Sueur`,
`ColRoule`, `MasqueSki`, `Ski`, `BatonSki`, `ChapeauPaille`, `LunettesSoleilTete` ; effets `NeigeRideau`, `Vapeur`, `Lucioles` ;
`matTricot({c, rep, pas, torsade})` (laine à mailles visibles).

## Pièges

- Repère de la tête : les yeux sont vers y −0,1, le nez vers −0,24, la bouche vers −0,4 (et non +0,17 comme noté ailleurs) ; le crâne
  est un cylindre r 0,6 entre y ±0,3, arrondi au-delà (`rayonTete` dans AccessoiresPont) : un calque sur le visage doit suivre ce profil.
- Col roulé : sous y 2,05 du buste, sinon il mange le menton et la bouche.
- L'iris d'un visage-image vient des calques vectoriels de `yeux5.json` (couleurs figées) : la prop `iris` ne le change pas ; passer
  par un alias (`VisagesPont.ts`).
- Le visage du boulanger (œil 07) a un bloc noir devant l'œil de profil et de 3/4 **même dans sa tenue d'origine** (`BOULANGER`, vue `boulanger-origine-profil`) : ce n'est pas un accessoire de cet épisode ; éviter le profil strict du boulanger.
- La neige qui tombe (`NeigeRideau`) se lit en plan large par une couche dense au-dessus de la rivière (x −34 à 0) ; trop de flocons près de la caméra voilent la rive hiver : en plan aérien `neigeTaille` 0,75, `neigeProche` 0.
- Montagnes au loin : derrière la brume, elles deviennent des triangles pâles ; brume des préréglages repoussée (1 500 à 1 800).

## Phase B (19/12/2026) : l'épisode `PontP1`

Code `src/t4/PontP1.tsx` (compositions `PontP1` 86,8 s dont carton de 1 s, et `RelecturePontP1` : `liste`, `pas`, `t0`, `sansTexte`), enregistrées dans `src/index-pont.tsx` ; 58 plans `{n, t, vue, lum (ECL_PONT), lieu (props de LieuPont), ecl, sujet, jeu}` datés par `L(ligne)` / `M(ligne, mot, k, n)` (les mots d'une ligne ont leur apostrophe : `"l'autre"`, `"qu'une"`). Les plans ajoutés au tableau pour couper une phrase : 3c, 4d, 6a2, 9a2, 11b2, 12a2, 15c, 20b2. Chaîne : voix (phase A) → `episodes/v08-pont-p1/feuille.py` → `musique.json` → `../../outils/python/.venv/bin/python outils/musique/compose.py episodes/v08-pont-p1` → `bruitages.mp3` ; `public/ep/v08-pont-p1` = lien vers le dossier d'épisode ; `fond-carton.jpg` = still `RelecturePontP1 {"pas":1,"t0":999,"sansTexte":true}` (image figée de 21a). Rendu : `remotion bundle src/index-pont.tsx --out-dir=out/t4/pont/bundle`, puis `TOTAL=2605 VER=N bash outils/assembler_pont_p1.sh rendre` (7 morceaux muets, 2 processus, ~20 min) puis `… mixer` (voix + bruitages, −14 LUFS, alimiter). Relecture : `python3 outils/relecture_pont_p1.py <jpg> <plans|tous> [instants] --w 240 --par 2 --port 35xx` ; planche finale tirée de la vidéo : `python3 outils/planche_finale_pont.py <mp4> <dossier>` (une image par plan à mi-plan, 6 × 4).

Corrections de décor faites en phase B (dans `LieuPont`, additives) : rideau de neige dense au-dessus de la rivière coupé en vue aérienne (`rideau2: false`) et remplacé par une couche large sur toute la rive hiver (`neigeLarge: true`) ; eau de la moitié hiver bleu acier à plaques de glace (shader), moitié été turquoise ; montagnes = champs de hauteurs à facettes (pics de tailles variées, neige là où la pente le permet, `fog: false` : le brouillard chaud de l'été les rendait beiges, assombries la nuit) ; terrasse de la maison de Léo (`TerrasseLeo`, `TABLE_LEO`, lampion, prop `crep`) ; `lampes` (lanternes du pont allumées au crépuscule) ; `parasols: false` (gros plans de maman). Accessoires : `MasqueSki` refait (cadre rose arrondi courbé sur le bonnet, verre miroir orangé bombé, sangle noire plate), panneau « UNE FOIS. / PAS DE RETOUR. » avec marge.

Pièges de la phase B :
- **Parasols et rochers dans le champ** : un parasol (cône clair) ou un rocher de berge bouche souvent une caméra à hauteur d'homme sur la plage ou l'étroit ; la plage a des parasols aléatoires (z hors ±9) : `parasols: false` pour les gros plans de maman, caméra à y ≥ 9 pour passer au-dessus des rochers de l'étroit.
- **Soleil bas du crépuscule** : la maison de Léo (h 5,4) jette son ombre sur toute la rive été (x 11 à 39) et la fait noire ; `CREP` (soleil plus haut, visage de face renforcé) pour 16a-17b.
- **Lou et Léo de profil** : la frange de Léo cache tout le visage de profil strict ; le caméraman se place à 30° de sa face. Une tête qui regarde en bas (humeur `triste`) montre le dessus du bonnet de Lou : `humeur: "calme"` et `cou` négatif sur ses gros plans.
- **Objet de main** : avec le bras levé, le repère de la main pointe vers le haut (`-y` = doigts) : une fleur tenue droite demande `rx: 90` (bras à l'horizontale) ou `rx: 180` (bras plié, doigts en l'air) ; l'écharpe du parapet tenue par maman est posée dans le monde à la paume (`palmeDe`) et non en `objetD` (le poing la cachait) ; l'IK `tendre` ramène la paume devant la poitrine (`mamanNuit`).
- Une caméra qui suit un objet lancé se pense en `de`/`a` + `vers`/`aVers` avec `kf: lineaire` ; le plan large fixe (9a2 : caméra à z 94, fov 56) montre mieux la fleur qui traverse que le suivi.
- `memoG(...)` renvoie la géométrie (pas une fonction) : `geometry={geoCadreMasque}`.
- Bras « en T » d'un acteur dont `a` ne donne qu'un bras : toujours passer les deux bras.
- Le tsc de l'essai s'arrête sur l'erreur de syntaxe d'une autre session : utiliser `out/t4/pont/tsconfig.pont.json` (n'inclut que `index-pont.tsx`).
