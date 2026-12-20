# « Le Système » (a37-a42, Anime Cube, série 4) — références

Bible et scripts : `episodes/serie-systeme.md`. Partie 1 (a37) : `episodes/a37-systeme-p1/` (`script.json`, voix faite le 20/12/2026,
103 s ; `essais-voix/bao-{-2,-3,-4}.mp3` = essais de la voix de Bao). Références fabriquées le 20/12/2026 dans la session principale.
Aucun fichier partagé modifié, sauf un ajout additif à `Cheveux4.ts` (coupes `animeNoa`, `animeBao`, `animeSeraphin`).

## Fichiers

| Fichier | Contenu |
|---|---|
| `src/t4/TroupeSysteme.ts` | `NOA`, `noaTartine(mordue)`, `noaDeuxDoigts(mordue)`, `BAO`, `baoTartine(mordue)`, `SERAPHIN`, `seraphinEpee(angle, lueur)`, `correcteur(t, {fendu, rouge, allume})` / `CORRECTEUR`, `eleveSys(g)` (figurants en blazer, cravate de couleur), `TROUPE_SYSTEME` ; enregistre à l'import les yeux de `yeuxSysteme.json` dans `YEUX5` et les têtes `tete-<nom>-1` |
| `src/t4/TenuesSysteme.ts` | habits `mesure` : `noa` (blazer marine ouvert sur sweat gris, liseré cyan), `bao` (blazer fermé qui tire, cravate et brassard verts, bandoulière), `seraphin` (uniforme blanc croisé, galons et boutons d'or, épaulettes à franges, insigne « S », aiguillette), `correcteur` (combinaison blanche sans couture), `eleveSys0..5` |
| `src/t4/AccessoiresSysteme.tsx` | `MasqueCorrecteur {t, fendu, rouge, allume}` (extraTete), `EpeeEntrainement` (API d'`EpeeFermier`), `DeuxDoigts {peau, ecart}` (extraMainD), `Tartine {mordue, cadre, s}`, **`EcranTete {p, l1, l2, etat, t, glitch, s, lumiere, opacite}`** (Sprite toujours face caméra ; `etat` bleu / or / rouge qui grésille / blanc / curseur) + `posEcran(pos, taille, haut)`, `dessineEcran` (même dessin pour un écran en 2D), `SYS` (couleurs) |
| `src/t4/LieuxSysteme.tsx` | `CourSys` (sysCour), `CouloirSys` (sysCouloir), `CantineSys` (sysCantine), `ChambreSys` (sysChambre, `heure`), `BlancSys` (sysBlanc) ; repères `SYS`, lumières `ECL_SYS`, registre `LIEUX_SYS` |
| `src/t4/FicheSysteme.tsx`, `src/t4/TestSysteme.tsx` | fiche des personnages (+ 11 extras : écrans, gestes) ; 14 vues 9:16 des décors (`VUES_SYS`, `--props='{"nom":…}'`) |
| `src/index-a37.tsx` | entrée de rendu réduite (FicheSysteme, TestSysteme ; y ajouter l'épisode) |
| `outils/planche_systeme.py` | `fiche` → `out/t4/systeme/fiche.jpg` + `extras.jpg` ; `decors` → `decors.jpg` |
| `outils/yeux2/exporter_systeme.py` | écrit `src/t4/yeuxSysteme.json` (yeux 121-123, commandes en tête) |

Contrôle :
```
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a37.tsx FicheSysteme out/t4/systeme/rendu --sequence --image-format=jpeg --concurrency=1
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a37.tsx TestSysteme out/t4/systeme/decors --sequence --image-format=jpeg --concurrency=1
/usr/bin/python3 outils/planche_systeme.py tout
```

## Personnages

| Constante | Qui | Œil | Coiffure, teinte | Tenue |
|---|---|---|---|---|
| `NOA` | 17 ans, narrateur, écran ERREUR | 121 = 17 un peu fermé, sans cils, iris cyan | `animeNoa` noir d'encre #14161c, mèche entre les sourcils | blazer marine ouvert, sweat gris, liseré cyan, baskets à bande cyan |
| `BAO` | 17 ans, soigneur niv. 6, gourmand | 122 = 24 rond, sans cils, iris brun chaud | `animeBao` brun-noir, ronde | blazer fermé qui tire, cravate et brassard verts à croix blanche, bandoulière, `sacoches` |
| `SERAPHIN` | 18 ans, épéiste niv. 99, rang S (taille 1,06) | 123 = 16 mi-clos, sans cils, iris or | `animeSeraphin` argent froid #c4ccdc, mi-longs | uniforme blanc et or, cape courte blanche doublée d'or, `Fourreau` blanc |
| `correcteur()` | agent du Système (taille 1,12) | aucun (`visageNu` + masque) | — | combinaison blanche, gants, masque lisse à fente-curseur (`fendu` = le Premier) |
| `eleveSys(g)` | élèves | têtes de figurants | `figurant()` | blazer marine, cravate de 6 couleurs |

## Lieux (coordonnées LOCALES)

- **Cour** (71000) : dalles x ±28, z −28 (marches) → +30 (grille sur la rue) ; bâtiment principal au nord (z −28 à −40, 24 de haut, bandes de baies et néons cyan, écran « ACADÉMIE » à (0, 10,6, −27,7)) ; ailes à |x| 28-40 ; arbres en bacs (±12, −10), (−14, 14), (14, 18) ; bancs ; lampadaires à néon (±7, −16/10/24) ; charrette (16, 0, 6), boulanger (17,9, 0, 6) ; pigeons autour de (−8, 0, 12) ; tours de la ville au sud (z 70-130) et au nord.
- **Couloir** (72000) : x ±4,5, z ±40, H 7,5 ; casiers face à x −3,5 ; fenêtres à x +4,5 tous les 6 ; néons au plafond.
- **Cantine** (73000) : x ±16, z ±13, H 9 ; tables le long de z à x −9 / 0 / 9 (plateau 2,4, de z −8 à +8), bancs à ±1,9 (assise 1,42 = `pose("assis")` à y 0) ; Noa (−1,9, 0, 1,5) lacet 90, Bao (1,9, 0, 1,5) lacet −90 ; comptoir du self au fond (z −11,6), enseigne « CANTINE ».
- **Chambre** (74000) : x ±6, z ±5, H 6,5 ; lit le long de x −6 (centre −3,9 ; matelas à 1,6 ; oreiller vers z −4,1) ; réveil (−1,4, 2,05, −3,9) ; fenêtre (2,2, 3,6, −5).
- **Salle blanche** (75000) : sol blanc brillant r 90, fond cylindrique blanc ; Correcteurs posés par le plan.

## Pièges relevés (20/12/2026)

- Les murs en `enduit` sous les néons faisaient des taches grises (« grotte ») : intérieurs en `matUni` lisse.
- La capuche 3D (`capuche`) de Tenue4 sur un blazer fait un anneau gris autour de la tête de profil : Noa n'en a pas.
- Les écrans de la foule au premier plan sont énormes (Sprite à taille fixe) : foule à ≥ 6 unités de la caméra, ou `s` 0,7 pour les écrans proches.
- La police Outfit des écrans est dessinée dans une toile : elle doit être chargée avant la première image (entrée `index-a37.tsx` : `loadFont`).
- Une main R6 n'a pas de doigts : `DeuxDoigts` en `extraMainD` pour la lame bloquée.

## Partie 1 fabriquée (20/12/2026, a37 « Erreur »)

`src/t4/SystemeP1.tsx` (compositions `SystemeP1` et `RelectureSys1` dans `src/index-a37.tsx`, 65 plans), objets `src/t4/ObjetsSys1.tsx`
(`FenetreQuete`, `GlitchPlein`, `InsertLame`, mouche, baguettes…), sons `episodes/a37-systeme-p1/feuille.py` + `outils/sfx_a37.py`, rires
`outils/rires_a37.py` (clone de Sacha), assemblage `outils/assembler_sys1.sh`, relecture `outils/relecture_sys1.py`, planche
`outils/planche_finale_sys1.py`. Rendu final `out/t4/sys1/systeme-p1-v4.mp4` (v3 + flou coupé) (103,9 s, −14,9 LUFS : crêtes du CLANG), livré dans
`chaines/anime-cube/episodes/2026-12-23-systeme-p1/`, programmé le 23/12 à 14 h (mode rappel).
Piège : une lame « arrêtée entre deux doigts » ne se lit pas sur les squelettes R6 (doigts collés, caméra de côté : le doigt de devant
cache la lame). Il faut un insert « maquette » sans les personnages (`InsertLame` : avant-bras, main, deux gros doigts écartés de 0,16,
lame à liseré doré dans le vide), filmé de 3/4 avant-dessus. Plans restés faibles en v3 : 10b (soin de Bao), 15b (tartine volée),
18a, 27a (mouche, on voit surtout le poing), 37a.
