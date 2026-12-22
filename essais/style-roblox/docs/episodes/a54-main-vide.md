# « La main vide » (a54, Anime Cube, épisode unique, 22/12/2026)

Script : `episodes/a54-main-vide/script.md`. Style Anime Cube façon Moussa City (`StyleAC.ts`) + forme a52 (`formeRD` : tête carrée 0,8, corps 0,82).

## Personnages

Fichiers neufs : `src/t4/TroupeMainVide.ts` (distribution), `src/t4/TenuesMainVide.ts` (tenues peintes `mesure`), `src/t4/AccessoiresMainVide.tsx`,
`src/t4/yeuxMainVide.json` (yeux à part, enregistrés dans `YEUX5` à l'import), `src/t4/FicheMainVide.tsx` + entrée `src/index-a54-fiche.tsx`,
`outils/planche_main_vide.py`, `outils/yeux2/exporter_main_vide.py` (commandes de dérivation des yeux dans son en-tête). Têtes
`public/visages/tete-{eli,nao,gamine,costaud,vieille,vainqueur,vaincu}-1.png` = copies de `tete-fig1-2`.
Ajouts additifs dans des fichiers partagés (rendu des autres épisodes inchangé : sans les nouvelles props, même arbre React) :
- `Perso4.tsx` : `extraBrasD` / `extraBrasG` = fonction `(geo) => ReactNode` appelée avec la géométrie du bras de l'image (droite ou pliée,
  `membrePlie`), rendue dans le repère du maillage du bras (suit épaule, torsion, coude). Sert au bandage de Nao ; réutilisable (manche
  nue d'un seul côté, bras de pierre, tatouage…).
- `Cheveux4.ts` : coupes `animeEli` (frange relevée au-dessus des sourcils), `animeNao`, `animeGamine`, `animeVieilleMV` (raie au milieu,
  bandeaux sur les tempes, chignon bas visible de côté).

| Export | Qui | Œil | Notes |
|---|---|---|---|
| `ELI` | héros, 15 ans, taille 0,92 | 171 (07 ouvert, coin relevé, noisette → or sous `styleAC`) | `animeEli` brun chocolat #2e2626 / #3a302e (rendu ~#5e2a10 → lit brun, jamais orange) ; tunique `eliMV` orange vif #d8581c à col montant, pièce recousue sable, ceinture cuir ; capuche rabattue orange foncé (`capuche`) ; avant-bras et tibias bandés de toile sable ; pantalon sable, bottes |
| `NAO` = `naoBandage()` | grand frère, ~19 ans, 1,05 | 172 (03 un peu fermé, gris-bleu) | `animeNao` noir bleuté mi-longs, une mèche au milieu du front ; veste `naoMV` blanc cassé #e9e7e2 croisée sur un haut intérieur bleu nuit #24346e (côté gauche et centre) ; seuls l'épaule droite et le haut du bras restent nus jusqu'au bandage, liseré et ceinture bleu franc #1f4fb8, pans `manteauNaoMV` ; manche gauche crème ; bras droit = `BandageNao` ; expressions : `malice` = sourire en coin, `calme` = las / fatigué |
| `naoBandage({veines, lueurs, sortie, tombe, t})` | Nao animé | 172 | à rappeler à chaque image (rien de coûteux n'est créé) |
| `NAO_GUERI` | Nao à la fin | 172 | bras droit nu et sain (`BrasNuNao`) |
| `GAMINE` = `gamineMV(0)`, `gamineMV(lueurMain, couleur)` | gamine moqueuse, ~10 ans, 0,75 | 173 (09 rond d'enfant, cils, coin relevé, brun-orangé) | `animeGamine` brun très foncé #24201f, frange droite, petite queue haute ; robe-tablier vert pomme à col blanc (`gamineMV`, jupe `jupeGamineMV`), chaussettes blanches, souliers rouges ; neutre = effrontée (sourire en coin, un sourcil levé) ; `lueurMain` 0…1 = `LueurMain` dans la paume droite (couleur par défaut #ff9a1a) |
| `COSTAUD` | homme de la foule, 1,2 | 174 (23 mi-clos, brun) | `courtNet` brun, `BarbeCostaud` (coque peinte, bouche dégagée), tunique sans manches rouille, bras nus, brassards ; neutre = rieur, `rire` |
| `VIEILLE` | vieille dame de la foule, 0,9 | 175 (10 adouci, bleu-gris) | `animeVieilleMV` blanc #d8d8de nuancé de gris #a8a8b2 (raie, bandeaux, chignon bas : visibles de face), robe prune #5e2c5e longue (`robeVieilleMV`), châle bleu = `pelerine` + galon crème, pattes d'oie ; `emu` = pleure de joie |
| `VAINQUEUR`, `VAINCU` | ados de l'ouverture, 0,94 / 0,9 | 176 (05, iris brun, `styleAC(…, {sat: 0.55})` sinon il sort orange) / 177 (24, bleu franc) | tunique bleu roi / jaune moutarde (`tuniqueMV0-3`, `tuniqueMV3-1`) ; `vide` pour les yeux qui se vident |
| `adoMV(g)`, `fouleMV(g)` | ados du tournoi (0,88-0,96), gradins (adultes 1-1,15, un sur quatre enfant 0,7-0,8) | fig3, fig5, fig7 | tunique (`tuniqueMV<couleur>-<bas>`) ou robe (`robeMV<i>` + `jupeMV<i>`), 10 couleurs franches `COULEURS_MV`, 4 bas `BAS_MV`, coupes lisses variées, 6 peaux ; les pouvoirs en main viennent de FX5 |

### `BandageNao` (AccessoiresMainVide, via `extraBrasD`)
- Deux coques qui suivent la géométrie du bras de l'image (`gonfler(geo, off)` : copie poussée le long des normales lissées, attribut
  `aFace`, en cache par géométrie et libérée avec sa source) : peau (0,014, jusqu'au poignet, la main peinte du bras reste visible ;
  porte aussi les veines du haut du bras) et bandage (0,05). Matériau du bandage par instance (`useMemo`, libéré au démontage).
- Bandage : toile 1024 × 512 = les 4 faces côte à côte (le shader recalcule u = (rang de face + u) / 4) : spirale continue d'une face à
  l'autre (10 bandes par tour, ~17°), toile mate blanc cassé #ebe6da (roughness 1, aucun reflet), bords de bande plus sombres
  #b4a892, léger chevauchement, deux bandes effilochées, trois tours croisés au coude, tour droit au poignet. Le bandage commence sous
  l'épaule (toile y ≈ 64 ondulé) : le haut du bras reste nu, dessus de l'épaule et bout des doigts jetés.
- `lueurs` 0…1 : 47 lueurs (`LUEURS_NAO`, grille 8 × 6 tirée au hasard) = petits points nets (cœur dur + petit halo doux) en 12
  couleurs franches (orange, cyan, violet, vert, bleu, ocre, blanc, rouge, jaune, rose, turquoise, ambre), chacune son rythme (0,2 à
  0,8 Hz) ; entre elles, le tissu reste blanc cassé. `sortie` 0…1 : elles s'éteignent une à une. `tombe` 0…1 : le bandage se déroule de l'épaule vers le
  poignet le long de la spirale (1 = bras nu). `t` absent = temps de la composition.
- Veines (`veines` 0…1, pousse dans l'ordre, texture d'ordre lue sans conversion sRGB) : 0 → 0,3 sur la peau du haut du bras (coque
  peau, du bandage vers l'épaule) ; 0,3 → 1 `VeinesNao` (extraBuste, posé quand `veines` > 0,3) sur le petit triangle de peau de
  l'épaule : vers le cou (1 = au cou), sous la clavicule (0,8), vers l'aisselle (0,6). Violet sombre, palpite faiblement. Transparent :
  pas de contour.

### Repères
- Yeux (`visageYeuxY`) : Eli −0,0756, Nao −0,0812, gamine −0,0457, costaud −0,0588, vieille −0,0916, vainqueur −0,0835, vaincu −0,0553 ; dans le repère d'`extraTete`
  les yeux agrandis restent vers y −0,1, θ ±25° (`OEIL_RD`).
- Nao (taille 1,05 × corps 0,82 = 0,861) : épaule droite (pivot du bras) en (−1,29 ; 3,36 ; 0) depuis ses pieds, lacet 0 ; bras de y 1,72
  à 3,44 ; poitrine nue de x −1,0 à ~0,2 et y 2,6 à 3,44 (monde). Main droite : `repereMain4(props, -1)`. Gros plan du bras de la fiche :
  lacet 40, caméra (−0,65 ; 2,95 ; +6,4) vers (−0,65 ; 2,7 ; +0,94) depuis ses pieds, fov 32.
- Centre de la tête : (4 × 0,82 + 0,6) × taille (Eli 3,57, Nao 4,07, gamine 2,91, costaud 4,66).

### Fiche
`FicheMainVide` (71 vues 1080 × 1350, de jour dans `lrCour` de La lame rouge, `eclAC(ECL_LR.cour)`) et `FicheMainVideRang` (3 rangs
1920 × 1080) → `../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a54-fiche.tsx FicheMainVide out/t4/main-vide/rendu --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --frames=0-70`,
idem `FicheMainVideRang out/t4/main-vide/rang --frames=0-2`, puis `/usr/bin/python3 outils/planche_main_vide.py` → `out/t4/main-vide/fiche.jpg`,
`fiche-visages.jpg` (~40 s de rendu en tout).

### Pièges relevés
- `eclAC` + `styleAC` poussent tout brun chaud vers l'orange vif : cheveux châtain #a8743e et brun roux #6a2e1a sortaient orange comme la
  tunique d'Eli ; figurants presque tous roux. Teintes de cheveux peu saturées (`CHEVEUX_MV`), prune #5e2c5e (et non #7a3274, magenta).
- Une veste crème (#e6dac2) se confondait avec la peau nue : veste blanc cassé froid.
- Coque de bras : seuil de la main à uv.y 0,2246 (toile y 397) ; à 0,232 un liseré de la manche (revers bleu) dépassait au poignet.
- Bandage : le seuil de `tombe` doit partir de −PENTE × 1024 − PAS (w = y − PENTE·x descend jusque-là sur la dernière face), sinon le
  haut de deux faces disparaît même à `tombe` 0.
- Tête fig6 écartée aussi des figurants (yeux roses / violets sous `styleAC`).
- Bandage « holographique » (1ʳᵉ version) : lueurs larges et diffuses sur un tissu brillant → tissu mat, lueurs petites et nettes.
- Grand rectangle de peau nue sur le torse de Nao (1ʳᵉ version) : haut intérieur bleu nuit, seule l'épaule reste nue.
- Iris brun (vainqueur) : sous `styleAC` (saturation × 1,5) + `eclAC`, il sort orange ; passer `{sat: 0.55}` à `styleAC`.
- Fiche : vue « coude » à lacet 70 (de face, l'avant-bras plié cachait tout le bandage).

### Défauts restants
- Yeux des figurants (fig5, fig7) très pâles sous `styleAC` : lisibles de loin, un peu vides en gros plan (vainqueur et vaincu ont
  maintenant leurs yeux propres ; vaincu : expression `vide` pour le gros plan des yeux qui se vident).
- Coude très plié : la texture des bandes s'écarte en éventail sur la face du pli et une petite pointe sombre apparaît en haut du bras
  plié (géométrie `membrePlie`) ; à éviter en gros plan, ou cadrer le coude de profil.
- Veines : fines, lisibles en plan poitrine sur l'épaule ; peu visibles en plan large.
- Le bandage qui tombe se déroule en disparaissant (pas de bandes qui pendent ni ne tombent au sol) : à ajouter en effet si le plan le montre.
- `LueurMain` est additive : discrète sur fond clair, à renforcer par FX5 dans le plan final.

## Décors et objets

Fichiers : `src/t4/LieuxMainVide.tsx` (`MV`, `ECL_MV`, `LIEUX_MV`, `placesFouleMV`, `ciblesFouleMV`), `src/t4/ObjetsMainVide.tsx` (`Carnet`, `Lumieres47`, `PlaquesTirage`, `Lueurs`, `Flocons`, ré-exports `Baton`, `BougieC`), brique `bibliotheque/three/armes/Baton.tsx`. Banc `TestMainVide` (38 vues, entrée `src/index-a54-decors.tsx`, jamais dans `src/index.ts`) → `/usr/bin/python3 outils/planche_main_vide_decors.py` → `out/t4/main-vide/decors.jpg` (une vue par image, nom en bas). Rendu du banc : `../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a54-decors.tsx TestMainVide out/t4/main-vide/vues --sequence --image-format=jpeg --concurrency=1 --timeout=120000`.

Coordonnées locales : chaque lieu a son origine `MV.<lieu>.O` (le registre décale tout) ; les repères ci-dessous sont locaux. `flouFond` est défini dans tous les `ECL_MV` (5).

| Lieu (registre) | Props | Repères (`MV`) | Caméras sûres (banc) |
| --- | --- | --- | --- |
| Le Cercle (`mvCercle`) : arène ronde en pierre claire en plein jour, piste gravée de dalles concentriques (main ouverte au centre, 47 symboles), rebord, allée, mur à 47 torches, 12 rangs de gradins pleins, couronne à arcades et 16 mâts à drapeaux, loge à colonnes au fond (−z), portique d'entrée (+z), ville et collines au loin | `t`, `foule` (bool), `exalte` 0…1, `vague` 0…1, `torches` 0…47 (nombre allumé, ordre de `angleTorche`), `plaques` (bool), `allume` (nombre ou `[eli, nao]`), `noms`, `ville` | piste rayon `RP` 17 ; rebord 17–18,3 (assise 1,42) ; mur 20,2–21,8 ; torches r 20,75, flammes à y ≈ 7,7 ; rang k : r 22,6 + 1,8k, assise 5,4 + 1,25k ; loge −z (plateforme y 12,9) ; entrée +z (\|x\| < 3,5) ; `duel` [±3,4, 0, 0] lacets 90/−90 ; plaques [0, 0, −13,6] ; `bord` (frères assis sur le rebord, de dos) à 149,5° et 157° | `cercle-contreplongee`, `cercle-zenith`, `jour-du-cercle` (contre-plongée symétrique), `cercle-large`, `duel-face/epaule/bas`, `gradins-face/vague/premiers-rangs`, `cercle-vide-dos` (plongée cadrée entre deux torches), `piste-vide-entrainement`, `plaques`, `plaques-allumees`, `plaque-eli`, `carnet-ferme-bord` |
| Toit de nuit (`mvToit`) : terrasse à parapet, cabane, banc, lanterne, arbre, ville aux fenêtres allumées, Cercle au loin avec ses torches, lune et étoiles | `t`, `lune` 0…1 (position de la lune sur la nuit), `saison` `"neige"`/`"feuilles"`/aucune, `cercle`, `lanterne` | terrasse X 8 × Z 6 ; rue à −14 ; cabane [−5,6, 0, −3,8] ; `eli` [−2,2, 0, 1], `nao` [2,2, 0, 1] ; Cercle lointain [−30, −14, −160] | `toit-duel`, `toit-nao-gros`, `toit-ville`, `toit-lune-debut/fin` (avec `ECL_MV.toitLune(l)`), `toit-neige`, `toit-feuilles` |
| Chambre de Nao (`mvChambre`) : chambre à poutres éclairée par une bougie, table, tabouret, lit, coffre, étagère, fenêtre de nuit, porte entrouverte sur un couloir bleu | `t`, `bougie` (bool), `porte` 0…1 (ouverture), `carnet`, `ouvert` 0…1, `barres` 0…1, `lueurPorte` 0…1 (lueur chaude dans l'embrasure, vue du couloir) | X 6, Z 5, H 7,5 ; porte [3,6, 0, 5,3] (baie x 2,5–4,7) ; table plateau y 2,4 (x −3,8…−1,8, z −2,6…1) ; `nao` [−1,35, 0, −0,8] lacet −90, pose assise ; bougie [−3,3, 2,4, −2,2] ; carnet [−2,65, 2,4, −0,5] ; `eli` au couloir [3,6, 0, 7,6] lacet 180 | `chambre-nao-bougie`, `chambre-profil`, `chambre-large`, `couloir-eli`, `couloir-dos`, `carnet-ouvert`, `carnet-barre`, `carnet-double-page` |
| Cour d'entraînement (`mvCour`, en plus) : cour de jour entre murs, portail, poteaux, râtelier de bâtons, sacs de sable, banc, arbre, Cercle derrière | `t` | x ±16, z −24…8 ; Cercle [0, 0, −70] ; râtelier [−15,2, 0, −6] ; `eli`/`nao` | `cour-entrainement`, `cour-large` |

Éclairages (`ECL_MV`, tous sur `eclAC`) : `cercle` (jour, soleil haut), `cercleSol(az, el = 46)` (soleil orienté selon le plan), `cercleContre` (contre-jour pour les contre-plongées), `toit`, `toitLune(l)` (lune qui monte), `chambre` (bougie chaude, débouché bleu), `couloir` (vu du couloir), `cour`.

Objets :

- `Carnet {ouvert 0…1, barres 0…1, s, cadre "main"|"table", p, ry, angle}` : 47 noms inventés (`NOMS_CARNET`, 24 à gauche, 23 à droite), écrits à la main (Bradley Hand), un tiret devant chaque nom ; `barres` raye les noms un à un (traits à la longueur mesurée de chaque nom). `cadre "table"` : origine au dos, double page centrée et lisible depuis +z. `cadre "main"` (`objetG`/`objetD` de Perso4) : avec la pose TIENT, `angle` 90 = pages vers le visage (lecture), −90 = pages montrées vers l'avant ; `s` ≈ 0,6 en main (0,9 est trop grand).
- `Lumieres47 {t, k 0…1, centre, mode, cibles?, dir?, s, lumiere = 14}` : 47 lumières de couleurs (`COULEURS_47`) avec traînées, en billboards additifs instanciés (aucune géométrie recréée), 2 vraies lumières seulement. Modes : `spirale` (montent en spirale autour du centre), `hesite` (tournent autour du héros sans entrer), `traverse` (passent à travers lui dans la direction `dir`), `plonge` (descendent du ciel vers le centre) ; `cibles` = points d'arrivée (ex. `ciblesFouleMV(n)` pour partir vers les gradins), un éclair à chaque arrivée. `posLumiere(i, mode, k, t, centre)` donne la position d'une lumière pour y accrocher un effet.
- `PlaquesTirage {noms = ["ELI","NAO"], allume (nombre ou [a, b]), t, p, ry, s}` : deux stèles cintrées sur un socle (x ±1,55), noms gravés en capitales et anneau gravé au-dessus ; allumées, les lettres deviennent or vif (calque net + halo léger) avec une lumière chaude.
- `Baton {cadre "main"|"objet", angle, roule, tourne, s = 2, l = 2,3, prise = 0,35, bois, bande}` (bibliothèque) : même repère que `EpeeBois` ; `angle` 0 = perpendiculaire à l'avant-bras.
- `BougieC` (de `LieuChaumiere`) ; `Lueurs` (halos instanciés, additifs ou alpha) et `Flocons` (neige ou feuilles qui tombent) réutilisables.
- Foule : `placesFouleMV()` (places des gradins, InstancedMesh via `Foule`, jamais de Perso4 par spectateur) ; `ciblesFouleMV(n, a0, a1, graine)` = n points dans les gradins entre deux angles.

Pièges :

- En 9:16 à fov 38, la demi-largeur visible vaut ~0,19 × la distance : reculer franchement la caméra ou ouvrir le fov (duel de face : [0,8, 5,2, 16,5], fov 50). Au-delà de z ≈ 20, la caméra entre dans le mur du Cercle.
- Torches aux angles (i + 0,5) × 7,66° : un plan de dos au bord de la piste doit se placer entre deux torches (voir `bord`), sinon une torche bouche le premier plan.
- Couloir : la caméra doit rester sous le linteau (y < 4,6).
- Lettres des plaques : sans le calque net, le bloom les rendait pâles et floues ; ne pas remonter l'émissif du matériau gravé.

Défauts restants :

- Liseré rose du `flouFond` sur la loge claire contre le ciel (piège connu du `flouFond` sur les objets clairs lointains).
- `cercle-vide-dos` (corrigé, plans 88-89) : frères sur `MV.cercle.bordEntree`, caméra basse dans le passage d'entrée (0 ; 5,4 ; 33 → 0 ; 4,4 ; 8), props `rebordFerme` + `sansTorchesEntree` + `sansArche`, soleil rasant `cercleSol(-55, 22)`, `flouFond` 2.
- Le Cercle vu du toit se lit comme un mur sombre, ses torches se voient à peine ; flammes des torches = simple goutte orange (pas de feu animé détaillé).
- Chambre (corrigé) : table et Nao décalés de +2,2 ; plan de face depuis (−5,5 ; 4,3 ; 3,7).
- `Lumieres47` en plan large : `s` 1,3 (spirale) à 2,6 (plongée lointaine) ; `s` 1 seulement de près. Bokeh de fond chargé en spirale : `flouFond` 0 sur les plans de lumières (le flou les fond en aplat).
- Une tache de bokeh orange (lanterne) dans `toit-feuilles`.
- Pas de vraies lumières sur les torches de jour (aucune utile en plein soleil ; à ajouter pour un plan de nuit au Cercle).

## Film (phase 1 : plans 13 et 46)

`src/index-a54.tsx` (`MainVide` 141 s à 120 i/s, `RelectureMainVide` : `liste`, `pas`, `plan`, `debut`, `repere`) ; `src/t4/MainVide.tsx`
(assemblage, scène), `MainVideBase.tsx` (caméra, `Pj` avec écrasement-étirement `sq`, `rebondSq`), un fichier par bloc de plans
(`MainVideDebut.tsx` 9-16, `MainVideTirage.tsx` 41-47). Tant que tous les plans ne sont pas faits, la fin d'un plan est dans `FINS`
(`MainVide.tsx`). `CercleMV` : prop `trou {p, r}` (retire la foule instanciée autour d'un personnage modelé). Planche du test
d'animation : `out/t4/main-vide/test-bouncy.jpg`.

## Lot B (plans 41-88) : ajouts du 22/12 (rétrocompatibles)

- `PlaquesTirage` : `grave` (visibilité des noms éteints) et `orange` (allumage saturé lisible en plein soleil) ; les plans 41-42 les posent
  eux-mêmes (`plaques: false` sur le Cercle).
- `Carnet trait={c, ep}` (traits épais de couleur), `posNomCarnet(n)` ; `MainDoigts ecart`, `long` ; `naoBandage({teinte, teinteK})`
  (bandage émissif pendant un pouvoir) ; `Foudre5 de` (éclair partant d'un point).
- Pièges : le contour ignore le découpage du shader (bandage qui tombe = hexagone noir ; `userData.coqueContour4` pendant la chute) ;
  `ouvre`/`parle` > 0 remplace la bouche de l'expression (pour un rire, laisser 0) ; « rire » et « joie » ferment les yeux
  (`visageNet` ajoute l'expression `gene` = rire yeux ouverts) ; caméra du Cercle au-delà du rayon ~20 = dans le mur.

## Gabarit Moussa de 141 s : bilan (22/12/2026)

**Ce qui a marché**
- Voix calée sur la musique par ancres (`episodes/a54-main-vide/caler_pauses.py`) : chaque ligne ⏱ tombe à ± 0,3 s de son repère, la durée sort à 141,0 s pile, RYTHME OK du premier coup une fois les petites pauses ramenées à 0,3-0,35 s (au-delà de 11 pauses/min sinon). Garder la dernière ligne entière et non ancrée.
- Deux musiques (Sethron coupé sur « Moi, c'est Eli », 7 Weeks sur le calme, Sethron au Cercle et au combat) : montage par `musique_a54.py`, réutilisable.
- Fabrication en deux lots parallèles (plans 1-40 / 41-88), chacun dans ses fichiers (`MainVideA*`, `MainVideB*` + `CombatMV.ts`), socle commun `MainVide.tsx` / `MainVideBase.tsx` : aucun conflit. Relecteur Opus après chaque lot, puis planche finale lue par la session principale.
- Test « bouncy » sur deux plans avant le reste : l'énergie était bonne d'emblée, seul le cadrage était à reprendre.

**Ce qui a bloqué ou coûté**
- Les sous-agents ne se surveillent pas entre eux : un agent personnages a vidé le cache de bundle partagé, et `outils/rendu60_flou.sh` le vidait à chaque fin de rendu (corrigé : seulement avec `NETTOYER_BUNDLE=1`).
- Défauts récurrents trouvés en relecture : visages cachés par un bras ou un objet, sujet coupé au bord, actions dites par la voix mais invisibles (main vide, veines, garde baissée), poussière en boules opaques, fisheye à 145°. Les mettre dans le brief dès le départ.
- Main à doigts articulés pour les inserts (54, 72, 88) : lisible mais un peu « robot » ; à refaire en brique de bibliothèque si elle resert.
- Rendu final : ~80 min pour 141 s à 60 i/s (CONC=1, tranches de 10 s), pic mémoire 3,4 Go par processus.
