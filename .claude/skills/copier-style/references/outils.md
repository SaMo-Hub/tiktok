# Choisir l'outil, et les outils qui existent déjà

## Quel moteur pour quelle brique

Règle : le moteur suit **le rendu de la référence** et **le kit déjà validé par la maison**, pas l'habitude. Si la référence est en 3D éclairée, une copie en aplats SVG ne passera jamais ; si la maison a un corps validé, on ne le refait pas.

| Ce qu'on copie | Outil | Pourquoi / exemple |
|---|---|---|
| Yeux, bouches, sourcils, visages 2D (anime, cartoon, plat) | **SVG écrit à la main** (Bézier absolus, calques nommés) + petit moteur Python à paramètres, rendu `rsvg-convert` | précision au pixel, variantes par paramètres, calques animables (`essais/style-toro/outils/visages.py`) |
| Formes très complexes ou que Sacha veut retoucher lui-même ; bibliothèque d'yeux de Sacha | **Figma par le MCP** (`use_figma` pour construire en calques nommés, `get_screenshot` pour comparer, export SVG) | Sacha peut ouvrir et corriger ; ses ~25 yeux y sont (fichier `loAcY3DZUYs2mJtGTDMLci`, page « EYES »). Jamais par la console de Chrome. Pièges : la mise en page automatique réordonne les calques ; préférer la création depuis un SVG. Charger le skill `figma-use` avant `use_figma`. |
| Personnage cubique façon Roblox | **Kit t4** (`essais/style-roblox/src/t4/`, `Perso4`) + textures peintes (canevas) + visage en image projetée | corps validé : seules les textures changent (`TroupeToro.ts`, `TenuesToro.ts`) |
| Personnage 3D organique (low poly, skinning) | **Blender par script** → glb, textures peintes côté Three.js | étalon pixel (`essais/style-pixel/blender/etalon.py`, `src/Etalon.tsx`) ; jamais VRoid |
| Décors 3D | Three.js ; Blender par script pour les modèles complexes | vrais modèles, vraies textures |
| 2D animée (style Historically, cartoon plat) | SVG en composants React dans Remotion, rig par pièces | `essais/style-histoire/` |
| Effets | shaders en code (aplats + bruit + érosion, lumière projetée) | `essais/style-roblox/src/t4/FX5.tsx` |

**Interdits** (tous déjà rejetés) : image IA dans une scène, vectorisation automatique (potrace…), déformation de pixels d'une image aplatie, VRoid/VRM, pièces rigides à la place d'un corps continu, textures CC0 pour les effets, musique extraite de vidéos d'autres créateurs, tournage dans Roblox Studio.

**Pièges de rendu** : `rsvg-convert` ne charge pas une image liée hors du dossier du SVG ; Remotion garde les images en cache : versionner les noms de PNG (`v3/`) ; rendus de fiches en `--concurrency 1` (mosaïques sinon) ; après un chargement asynchrone en Three.js, `advance()` avant `continueRender` ; le chargeur glTF retire les points des noms d'os (`bras.L` → `brasL`) ; jamais deux copies de `three` dans un rendu.

## Outils de ce skill (`$S` = `.claude/skills/copier-style/scripts`)

| Script | Rôle |
|---|---|
| `refs.py <dossier> <url…>` | télécharge, découpe en plans, une image pleine résolution par plan, planche contact, `resume.json` (plan médian, plans/min) ; `--instants`, `--dense`, `--trois` |
| `aligner.py <img> x1,y1,x2,y2 -o out.png [--cible] [--taille]` | remet une image sur un gabarit par deux repères |
| `comparer.py -o planche.jpg ref nous [ref nous…]` | planche référence / nous / 50 % / contours / écarts, zoom quadrillé, taille téléphone, chiffres et journal |
| `palette.py <img…> [--zone] [--points]` | couleurs dominantes ou ponctuelles, en hex et TSL, sur une ou plusieurs images |
| `cote_a_cote.py ref.mp4 nous.mp4 -o out.mp4` | vidéo côte à côte, avec ralenti |

Tous se lancent avec `$PY -I` (numpy, scipy, PIL).

## Outils du dépôt déjà écrits

**Relevé et calage de visages** (`essais/style-toro/outils/`, propres à l'étude Toro mais réutilisables comme modèles) : `recadrer.py` (références sur gabarit), `blobs.py` (taches sombres), `mesure.py` (bords colonne par colonne), `sourcils.py`, `loupe.py` (zoom quadrillé, `a.png+b.png` = superposition), `contours.py` (référence en gris + nos contours), `planche_grille.py`, `planches.py`, `visages.py` (moteur SVG à paramètres, `persos.py` = données, `persos_chaine.py` = version publiable).

**Yeux de Sacha** (`essais/style-roblox/outils/yeux2/`) : `reconstruire.py NN`, `comparer.py NN`, `calques_vue.py NN`, `expressions.py NN`, `exporter.py`, `figma_lots.py`. Guide : `essais/style-roblox/docs/personnages-t4.md`.

**Lumière et couleur** (`essais/style-roblox/outils/`) : `contraste.py ref|nous <dossier>`, `stats_lumiere.py`, `stats_decors.py`, `brulures.py <mp4|dossier>`, `planche_contraste.py`, `planche_contrejour.py`.

**Mouvement et contrôle** (`essais/style-roblox/outils/`) : `sauts.py <mp4>`, `triplets.py <mp4> <jpg> n1,n2`, `controle_images.py <mp4>`, `planche_extrait.py`, `planche_rythme.py`, `planche_anim.py`, `anim_refs.py`, `membres_vs_ref.py`, `controle_rythme.py episodes/<ep>`. Ailleurs : `chaines/et-si-tu/pipeline/glitchs.py`.

**Veille, rythme, caméra** (`docs/veille/outils/`) : `analyse_videos.py <dossier>`, `camera.py <dossier>`, `comparer.py <dossier…>` (médianes de rythme et de son), `fetch_videos.py` (statistiques publiques TikTok). Dans `essais/style-toro/ref/animation/outils/` : `camera2.py` (OpenCV), `secousse.py`, `debit.py`, `effets.py`.

**Planches de comparaison en Remotion** : composition `Comparaison` de `essais/style-pixel/src/Comparaison.tsx` (une vue par image, cadrée comme les plans de la référence).
