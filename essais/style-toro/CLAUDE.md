# Essai « style Toro » — visages de référence (20/12/2026)

But : nouveau style pour une chaîne inspirée de @Toromation (avatars Roblox à visages anime). **Rien du kit t4** (`essais/style-roblox` : ni `Visage4`, ni `outils/yeux2`, ni les yeux de Sacha). Étape 1 : les visages seuls, copiés le plus fidèlement possible des vidéos originales. C'est une **étude de référence** (comme l'étalon de `essais/style-pixel`) : copie pour viser la qualité, jamais publiée ; la version publiée sera dérivée plus tard.

## Structure

- `ref/brut/` : 7 Shorts de @Toromation (`yt-dlp`) ; `ref/cand/` : images candidates (`liste.txt` = source et instant) ; `ref/choix.json` : image retenue par personnage et expression, avec la zone du visage, et au besoin les yeux ou les reflets en cœur posés à la main.
- `ref/visages/<perso>-<expr>-01.png` : référence recadrée sur le **gabarit commun 1024 × 1024** (similitude : centres des yeux en (312, 440) et (712, 440) ; Mia calée sur ses reflets en cœur en (310, 478) / (714, 478)).
- `visages/<perso>/<expr>.svg` (calques), `.png` (décalque transparent), `-tete.png` (sur la tête en aplat), `-calque50.png` (superposé à 50 % sur la référence).
- `planche-visages.jpg` (référence | sur la tête | superposition) et `planche-calques.jpg` (œil de base calque par calque).
- `outils/` : `persos.py` (toutes les données : œil et sourcil de base, bouches, paramètres des expressions), `visages.py` (moteur), `planches.py`, `recadrer.py`, et les outils de relevé `mesure.py` (bords sombres/clairs colonne par colonne), `sourcils.py`, `blobs.py`, `loupe.py`, `contours.py` (référence en gris + nos contours : l'outil de calage), `planche_grille.py`.

## Version chaîne (publiable, 20/12/2026, étude validée par Sacha)

- `outils/persos_chaine.py` : copie profonde des données de l'étude (`persos.py` n'est jamais modifié) + la signature de chaque personnage ; même style, mêmes formes, mêmes bouches. Rendu : `VARIANTE=chaine $PY outils/visages.py` → `visages-chaine/<perso>/<expr>.svg`, `<expr>-tete.png` et **`png/<expr>.png` (décalques transparents 1024, pour la tête 3D)** ; planche `$PY outils/planches.py chaine` → `planche-visages-chaine.jpg` (étude | chaîne, sur la tête). Vérifier que l'étude ne bouge pas : empreinte `md5` des `visages/*/*-tete.png` avant/après une modification du moteur.
- Toro : iris gris-bleu `#34465a` (pupille `#1f2a38`, reflet blanc) ; **sourcil droit de l'écran fendu** au tiers extérieur (`sourcil.entaille` : forme en biais dans le calque masqué `entaille_sourcil`, appliquée en masque à `sourcil_d_trace`, elle suit les déplacements du sourcil) ; clin d'œil en fuseau sans crochets (`effile` + `ligne_cils`).
- Mia : reflet en étoile à 4 branches (`oeil_*_reflet_etoile`) + petit reflet rond (`oeil_*_reflet_rond`) ; iris émeraude sombre `#0a2a20` au bas `#2c7a5a` ; grain de beauté sous l'œil gauche de l'écran (calque `grain_beaute`, `marques` du personnage = présent dans toutes les expressions) ; clin d'œil sans blanc dans la fente (`sans_blanc`).
- Jade : iris ambre (dégradé `jade-iris`), anneaux à 10-14 % d'opacité.
- **v2 de la version chaîne (20/12/2026, « pas de la même qualité »)** : yeux agrandis (`agrandir` : groupe SVG transformé par côté autour du centre visuel de l'œil, sourcils agrandis autour de leur propre centre et remontés de `dy`), œil relevé (`ouvre`), iris de Toro en dégradé très sombre ; PNG copiés dans `essais/style-roblox/public/visages-toro/v3/` (détail : `style-roblox/docs/personnages-t4.md` § 12). Vérifier que l'étude ne bouge pas : comparer les SVG de `svg_visage` (sans `VARIANTE`) avant/après une modification du moteur.
- Paramètres ajoutés au moteur (sans effet sur l'étude) : `effile` (avec `ligne_cils` de l'œil de base : aplatit les bouts de la masse de cils), `sans_iris`, `sans_blanc`, `nom` d'un reflet (sous-calque nommé), `marques` (calques du personnage), `defs` (dégradés), `agrandir`, `ouvre`.

## Calques d'un SVG (ordre d'empilement)

`reference` (image recadrée, masquée) · `peau` (tête en aplat, masquée, pour la comparaison) · `ombres_joues` · `sourcil_g` · `sourcil_d` · `oeil_g` puis `oeil_d`, chacun avec `blanc`, `iris` (+ `pupille`, `reflets`, découpés par l'ouverture), `trait_bas`, `masse_cils_haut`, `pli_paupiere` · `bouche` · extras (`larmes`…). `g`/`d` = gauche/droite **de l'écran**.

## Règles de construction

- Formes dessinées à la main en courbes de Bézier (M/C/L/Z absolus) d'après les relevés chiffrés ; **jamais de vectorisation automatique** (potrace et autres rejetés).
- **Un œil de base par personnage** (dessiné à gauche, le droit est son miroir autour de x = 512). Une expression ne redessine pas l'œil : elle le déforme par paramètres (`ferme`, `monte`, `pente`, `courbe`, `haut_echy`, `rot`, `ech`, `iris`…, liste en tête de `persos.py`). Un œil fermé (`ferme` ≥ 0,98) cache blanc et iris ; `garder_bas` garde la paupière basse.
- L'iris est découpé par l'ouverture prolongée de `marge_iris` px sous la masse de cils (sinon liseré clair entre cils et iris).
- Toro : œil en amande, masse de cils noire à crochets, iris noir, reflet ovale, bouche en trait plein. Mia : grand œil rond à cils en pointes, iris noir à bas brun, reflet en cœur, paupière basse épaisse, joues orangées floues. Jade : œil mi-clos fin, iris rose à anneaux, sclère bleutée, long pli, bouche à croc blanc.

## Commandes (depuis ce dossier)

```
PY=../../outils/python/.venv-qwen-tts/bin/python     # numpy, scipy, PIL
$PY outils/recadrer.py [perso]                        # refait les références recadrées
$PY outils/visages.py [perso[:expr] ...]              # SVG + PNG (rsvg-convert)
COULEUR=1 $PY outils/contours.py <sortie.jpg> 400 4 100 150 924 974 toro:neutre ...   # calage
$PY outils/planches.py                                # les deux planches de l'étude
VARIANTE=chaine $PY outils/visages.py                 # version chaîne
$PY outils/planches.py chaine                         # planche étude | chaîne
```

Pièges : les références viennent de têtes 3D vues de biais (perspective, tête penchée) ; on cale chaque expression par paramètres, sans redessiner. Les sourcils de Jade et ceux de Toro « agacé » sont cachés par les cheveux dans les références : leur place est supposée. `rsvg-convert` ne charge pas l'image du calque `reference` (hors du dossier du SVG) : sans effet, le calque est masqué.

## Corps et costume (20/12/2026)

Corps façon Roblox R15 en blocs + premier costume blanc stylisé (allure du héros de Toromation sans sa signature : pas de croix, pas de rayures, pas de pochette ; pin's étoile doré sur le revers gauche du perso, fine chaîne sans pendentif). Tout en **Blender par script**, rien du kit t4.

```
B=/Applications/Blender.app/Contents/MacOS/Blender
$B -b --factory-startup -P blender/corps.py -- public/toro-corps.glb [scene.blend]   # glb + textures dans public/
$B -b --factory-startup -P blender/fiche_costume.py -- public/toro-corps.glb fiche [face,34,profil,dos,buste,aisselle]
$PY outils/planche_costume.py                     # planche-costume.jpg (références | 4 angles | buste)
```

- **Unités** : construit en studs (torse 2 × 2 × 1, bras et jambes 1 × 2 × 1, tête 1,26 de large), puis × 0,3 m (perso ≈ 1,6 m). Repère Blender : Z en haut, le perso regarde vers -Y, sa gauche en +X. Proportions relevées sur `ref/costume/` (images tirées des Shorts) : revers ≈ 0,21 de la largeur du torse, pointe du V à ≈ 0,45 de sa hauteur, veste un peu plus longue que le torse (ourlet à 1,85).
- **Squelette R15** (noms Roblox) : `HumanoidRootPart`, `LowerTorso`, `UpperTorso`, `Head`, `Left/Right` + `UpperArm`, `LowerArm`, `Hand`, `UpperLeg`, `LowerLeg`, `Foot`.
- **Pièces** (une mesh par pièce, toutes sur le même squelette) : `corps` (peau, blocs rigides), `tete` (super-ellipsoïde, visage projeté de face), `chemise` (noire, pied de col en anneau, V de peau ouvert, poignets), `col_chemise` (pointes posées sur les revers), `veste` (coque creuse par booléens + col, poches, couture et fente du dos), `revers` (satin un peu plus gris), `manches` et `pantalon` (une pièce par membre, poids fondus au coude et au genou), `boutons`, `pins`, `chaine`, `chaussures` (cuir verni + semelle).
- **Poids** : blocs rigides (un os) ; veste et chemise passent de `LowerTorso` à `UpperTorso` entre z 2,25 et 2,65 ; manches et pantalon fondus sur ±0,14 stud autour du coude et du genou. Ces fondus ne marchent que parce que les pièces sont **recoupées** à l'horizontale (`tranche`) : une boîte à 8 sommets interpole linéairement et la chemise ressortait à la taille.
- **Textures** générées par `corps.py` dans `public/` : `tissu-blanc.png` (grain + sergé, raccord périodique), `tissu-normal.png`, `toro-visage.png` (décalque `visages-chaine/toro/png/neutre.png`, sinon `visages/toro/neutre.png`, posé sur la peau `#f2d3a0`). Visage : gabarit 1024 où la tête va de x = 72 à 952 px ; seules les faces tournées vers l'avant le reçoivent, les autres pointent sur un coin de peau.
- **Pièges** : jamais de faces confondues entre deux pièces (le pied du corps de même largeur que la chaussure faisait ressortir la peau) ; décaler d'au moins 0,01 stud. Booléens en solveur `EXACT` avec `use_self` (outils faits de blocs qui se chevauchent). Biseau puis normales pondérées (`WEIGHTED_NORMAL`) appliqués avant l'export : arêtes arrondies, grandes faces plates. Le chargeur glTF de Three.js garde les noms d'os R15 tels quels.
- **Fiche** : Eevee, AgX « Punchy », exposition -0,3, clé chaude, débouchage froid, deux contre-jours (orangé / bleu) qui tournent avec la caméra ; `aisselle.png` = pose bras levés, coude plié, jambe avancée, pour vérifier que rien ne traverse.
