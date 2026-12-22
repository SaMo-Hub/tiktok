# Brique « visage » (J1) : style Historically, visage type de la chaîne

Têtes chauves en SVG écrit à la main (aucune vectorisation, aucune image de la référence dans le SVG), rendues par `rsvg-convert`. Version courante : **v13** (v12 + pleurs, peur et agacé refaits ; les 9 autres et `base` identiques au pixel à v12) (`v12/<expr>.svg` + `.png`, 1024 × 1024, fond transparent hors de la tête, plus `v12/base.svg`, le visage de base).

**Refait le 22/12/2026 sur le visage type de toute la chaîne** : v1-v7 étaient construites sur Andrew Jackson seul (« Why RISK a DUEL? », yeux ovales grands, sourcils gris fourchus), base refusée par Sacha (« prends la chaîne en global »). v1-v7 restent pour l'historique ; elles se refont avec `outils/visages_jackson_v7.py` + `outils/expressions_jackson_v7.py`. À partir de v8 : 12 visages de 11 vidéos, pris dans le relevé `ref/visages-chaine/releve.tsv` (58 visages, 22 vidéos).

## Commandes (depuis `essais/style-histoire/`)

```
PY=../../outils/python/.venv-qwen-tts/bin/python
$PY -I outils/visages.py v13 [expr ...]    # SVG + PNG dans briques/visage/v13/ (rien = les 12 + base)
bash outils/comparer_tout.sh v13           # comparer.py sur les 12 paires -> planches/comparer-v13.jpg + planches/journal.csv
$PY -I outils/ecarts.py v13                # écarts trait par trait (œil, sourcil s'il existe, bouche), dans la tête seulement
$PY -I outils/planche_j1.py v13            # planche pour Sacha : planches/J1-visages-v13.jpg
$PY -I outils/planche_base.py v13          # fiche du visage de base : planches/J1-base-v13.jpg
```

Références : `ref/choix.json` → `visages_chaine` (vidéo, instant, n° du relevé, centres des yeux sur l'image pleine résolution) → `ref/j1/alignees-chaine/<expr>.png` (aligner.py, yeux en 362,480 / 662,480). L'ancienne clé Jackson est `visages_jackson_cas_particulier`.

## Construction

- Données : `outils/expressions.py` (`BASE`, `COULEURS`, `BASE_NEUTRE` pour la fiche, puis un dictionnaire de paramètres par expression ; liste des paramètres en tête du fichier). Moteur : `outils/visages.py`.
- Calques (ordre d'empilement) : `tete` (disque blanc, rayon + 2 px sous le contour), `ombre_propre` (croissant : disque moins disque décalé, masqué par la tête), `contour_tete`, `oeil_g`, `oeil_d` (+ `paupiere_*` pour le mi-clos, `pupille_*` pour l'œil vide, `paupiere_bas_*` pour le plissé), `sourcil_g`, `sourcil_d` (groupes vides quand il n'y en a pas, cas par défaut), `bouche` (+ `bouche_interieur`, `langue`, `bouche_contour` pour une bouche ouverte), `marques` (larme, sueur, veine). Le blanc de la tête passe sous le contour, la paupière chevauche la coupe de l'œil.
- **Une seule tête** (disque ; par expression seulement `D`, `cx`, `cy` et le côté de l'ombre, pris sur le cercle ajusté de la référence), **un seul œil de base** (ovale 80 × 62) décliné par paramètres : `ovale` (± `ferme` + paupière plate qui déborde avec cil), `arc` (fermé, bout extérieur relevé, épais), `blanc` (vide cerclé), `trait` (plissé incliné, gras côté nez), `chevron` ; **sourcils absents par défaut**, sinon trait court effilé (`gros` : int, ext, milieu) ; **bouches** `trait` (fuseau à bouts ronds : arc, vague, chute, crochet), `D`, `O`.
- Visage de base (`BASE`) : D 590, centre (512, 470), contour 4 % de D, ombre 16 % vers 110°, yeux 80 × 62 inclinés de 10°, bouche trait 148 px centrée 23 px sous la ligne des yeux.

## Expressions (v12)

| Expression | Réf. (n° du relevé) | Tête D | Yeux | Sourcils | Bouche |
| --- | --- | --- | --- | --- | --- |
| neutre | 2IoM5KZNTvQ 56 s (6) | 503 | ovales 76 × 68, incl 20° | – | trait 172, crochet au bout droit |
| neutre_b | uuXVRRPaGfc 5 s (57) | 688 | ovales 88 × 65 | – | petit arc ⌒ 122 |
| blase | IQSpWEA1BL4 69,5 s (14) | 528 | mi-clos 50 %, paupière qui déborde + cil | – | trait 180 |
| blase_b | fXuWQg7uJKg 763,5 s (55) | 592 | barres 144 × 34 (ferme 0,45) | barres plates 18 px | arc + crochet |
| heureux | vEt2gMQmBJo 29,5 s (39) | 411 | arcs fermés 100 px, cil 30 | – | arc + crochet |
| joie | d2M7KDDePCM 28 s (24) | 519 | ovales 68 × 40 | traits arqués 15 px | D 275 × 74, coin gauche relevé |
| inquiet | fXuWQg7uJKg 134 s (54) | 564 | barres (ferme 0,3) | – | arc ⌒ 154 ; goutte de sueur |
| triste | mNUK-eiBXiU 36 s (27) | 628 | vides 84 × 112 | traits fins inquiets | vague 262 + crochet ; larme |
| peur | rLt4FaJOmqA 7 s (33) | 414 | vides 66 × 53 | traits verticaux entre les yeux | trapèze 190 × 62 |
| pleurs | 0YzfXACnnuc 437,5 s (48) | 520 | vides 70 × 50 | traits inquiets | D 270 × 185, haut creusé ; deux larmes |
| colere | IRCDYQvxs_g 9 s (17) | 619 | mi-clos 116 × 78 coupés en pente 20° | coins épais 26 px en V | O 125 × 150 |
| agace | 2-x3eXRnxZw 71 s (2) | 603 | plissés 168 px inclinés 18,5°, paupière basse | – | arc ⌒ (cachée par la moustache) ; veine |

Remplacées (image illisible pour le visage) : n° 35 rLt4FaJOmqA 16 s (casque et barbe) → n° 57 ; n° 12 G-4NtKNZYtw 10 s (tête coupée par le cadre) → n° 24 ; n° 4 2IoM5KZNTvQ 15 s (3/4 fort, second œil au bord) → n° 54.

## Suivi

`ecarts.py` (IoU moyen des traits, masque limité à l'intérieur de la tête) : v8 33,5 % → v10 40,3 % → v12 39,5 % (v12 rend volontairement à peur, pleurs et agacé une bouche qui ne sourit pas, au prix de quelques points). `comparer.py` (moyenne des 12) : écart couleur 23,6 → 23,3 %, contours 49,2 → 50,7 % ; ces deux chiffres sont dominés par les cheveux, chapeaux, capuches et la teinte de scène, qui ne comptent pas ici.

## v13 (22/12/2026)

- **pleurs** : référence réalignée (l'œil droit relevé avant était un morceau de larme, centre réel 597,530 sur l'image pleine) ; bouche `poly` en trapèze ouvert, lèvre du haut en accent circonflexe, coins qui tombent, langue au fond ; yeux vides avec paupière ondulée (`ondule`) et larmes en arcs « (( » (`arcs`) ; plis aux coins de la bouche.
- **peur** : tête D 456 centrée (530, 420) (cercle refait sur le bord visible sous la capuche) ; bouche `poly` de travers, coins tirés vers le bas ; deux traits verticaux entre les yeux, plis aux coins, ride de menton.
- **agacé** : veine = symbole de colère en coins rouges épais (22 px), pointe vers le centre, liseré rouge sombre, relevés sur la référence (3 coins visibles chez eux, pas 4).

## Écarts restants (v12, du plus visible au moins visible)

1. **Pleurs et peur** restent approximatifs : la référence est penchée et à demi cachée (cheveux, capuche) ; bouche de pleurs en trapèze penché, larmes en arcs « (( » non faites (nous : gouttes) ; IoU 9-16 %.
2. **Veine de colère** (agacé) : nos quatre crochets sont plus ronds et plus petits que les coins rouges épais de la référence.
3. **Yeux vides de triste** : anneaux réguliers alors que la référence a un trait irrégulier, un peu plus gras, et une courbe intérieure ; sourcils inquiets placés à ±20 px.
4. **Mi-clos de la princesse** (blase) : les cils inférieurs du coin extérieur ne sont pas faits ; le chiffre de l'œil gauche (IoU 17 %) compte les cheveux collés à l'œil.
5. **Bouches à détail** : la petite boucle sous la bouche de blase_b et le petit trait de lèvre de la princesse ne sont pas faits ; la joie a une lèvre du haut plus droite que la référence.
6. **Ombre propre** : aplat net, la référence montre parfois un liseré clair et un dégradé de scène.
7. Mesures d'`ecarts.py` peu fiables quand la zone attrape autre chose (moustache d'agacé, bord de capuche de peur, frange de joie) : juger ces cas sur la planche.

## v14 (22/12/2026, session principale)
Pleurs : bouche recentrée sous les yeux (trapèze à coins tombants, dans le disque), yeux vides agrandis (1,3), plis aux coins de bouche. Les 11 autres expressions identiques au pixel à v13. Planche J1 montrée à Sacha : `planches/J1-visages-v14.jpg`.

Planche de visages d un seul personnage (même tête, même lumière) : `FICHE=1 $PY -I outils/visages.py v14f` puis `$PY -I outils/planche_visages.py v14f` -> `planches/visages-v14f.jpg`.
