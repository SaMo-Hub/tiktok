# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **92 bpm**, graine 55, 135.00 s, calcul 28 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-135.00 | 0.00-135.00 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.05 | 2 | vent (duree_s=2.9, fondu_s=0.6, gain_db=-6) | vent seul (« duree_s ») | -22.0 LU |
| 2.60 | 78 | whoosh (duree_s=0.8, gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 3.12 | 94 | impact (gain_db=-16) | choc sourd + craquement (secousse de caméra) | -21.0 LU |
| 3.89 | 117 | impact (gain_db=-15) | choc sourd + craquement (secousse de caméra) | -20.0 LU |
| 4.50 | 135 | vent (duree_s=1.2, fondu_s=0.3, gain_db=-5) | vent seul (« duree_s ») | -21.0 LU |
| 5.30 | 159 | pas (variante=dalle, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 5.77 | 173 | pas (variante=dalle, gain_db=0) | un pas (« dalle » résonnant, « paves », « herbe ») | -13.0 LU |
| 6.31 | 189 | pas (variante=dalle, gain_db=0) | un pas (« dalle » résonnant, « paves », « herbe ») | -13.0 LU |
| 6.95 | 208 | pas (variante=dalle, gain_db=1) | un pas (« dalle » résonnant, « paves », « herbe ») | -12.0 LU |
| 7.15 | 214 | extinction (gain_db=-10) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -16.0 LU |
| 7.30 | 219 | foule (variante=oh, duree_s=0.9, gain_db=-13) | foule : « murmure », « oh », « rires », « acclamation » | -22.0 LU |
| 7.90 | 237 | vent (duree_s=1.4, fondu_s=0.4, gain_db=-4) | vent seul (« duree_s ») | -20.0 LU |
| 8.20 | 246 | papier (variante=froisse, gain_db=-20) | papier : « feuille » (glissé + claquement) ou « froisse » | -28.0 LU |
| 9.21 | 276 | foule (variante=murmure, duree_s=2.0, gain_db=-20) | foule : « murmure », « oh », « rires », « acclamation » | -29.0 LU |
| 11.15 | 334 | porte_grince (duree_s=0.8, gain_db=-12) | porte lourde qui grince en s'entrouvrant (« duree_s ») | -21.0 LU |
| 11.15 | 334 | raclement (duree_s=0.85, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 12.06 | 362 | impact (gain_db=-5) | choc sourd + craquement (secousse de caméra) | -10.0 LU |
| 12.07 | 362 | volet (gain_db=-6) | volet de bois qui claque | -16.0 LU |
| 12.55 | 376 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 14.04 | 421 | volet (gain_db=-9, pan=-0.3) | volet de bois qui claque | -19.0 LU |
| 14.21 | 426 | volet (gain_db=-10, pan=0.3) | volet de bois qui claque | -20.0 LU |
| 14.46 | 434 | volet (gain_db=-13) | volet de bois qui claque | -23.0 LU |
| 14.55 | 436 | oiseaux (variante=chant, duree_s=1.1, gain_db=-12) | oiseaux : « envol » ou « chant » (« duree_s ») | -27.0 LU |
| 15.85 | 476 | rue (duree_s=2.6, gain_db=-6) | rue animée au loin (passants, oiseaux, marteau) ; « duree_s » | -24.0 LU |
| 15.95 | 478 | envol (duree_s=0.85, gain_db=-9) | ballon qui file dans l'air (« duree_s ») | -24.0 LU |
| 16.82 | 505 | foule (variante=oh, duree_s=0.8, gain_db=-21) | foule : « murmure », « oh », « rires », « acclamation » | -30.0 LU |
| 17.35 | 520 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 18.22 | 547 | rebond (gain_db=-6) | rebond d'un ballon sur les pavés | -16.0 LU |
| 18.73 | 562 | forge (gain_db=-13) | foyer de forge qui s'embrase (souffle, braises, enclume) | -21.0 LU |
| 18.82 | 565 | rebond (gain_db=-10) | rebond d'un ballon sur les pavés | -20.0 LU |
| 19.18 | 575 | feu (duree_s=2.0, gain_db=-4) | feu qui brûle et crépite (« duree_s ») | -18.0 LU |
| 20.85 | 626 | feu (duree_s=2.8, gain_db=-7) | feu qui brûle et crépite (« duree_s ») | -21.0 LU |
| 20.85 | 626 | foule (variante=murmure, duree_s=2.8, gain_db=-17) | foule : « murmure », « oh », « rires », « acclamation » | -26.0 LU |
| 23.62 | 709 | vent (duree_s=5.4, fondu_s=0.8, gain_db=-7) | vent seul (« duree_s ») | -23.0 LU |
| 24.00 | 720 | oiseaux (variante=chant, duree_s=2.0, gain_db=-14) | oiseaux : « envol » ou « chant » (« duree_s ») | -29.0 LU |
| 24.04 | 721 | pas (variante=dalle, gain_db=-5) | un pas (« dalle » résonnant, « paves », « herbe ») | -18.0 LU |
| 24.64 | 739 | pas (variante=dalle, gain_db=-5) | un pas (« dalle » résonnant, « paves », « herbe ») | -18.0 LU |
| 25.24 | 757 | pas (variante=dalle, gain_db=-5) | un pas (« dalle » résonnant, « paves », « herbe ») | -18.0 LU |
| 25.84 | 775 | pas (variante=dalle, gain_db=-5) | un pas (« dalle » résonnant, « paves », « herbe ») | -18.0 LU |
| 26.90 | 807 | pas (variante=dalle, gain_db=-6) | un pas (« dalle » résonnant, « paves », « herbe ») | -19.0 LU |
| 27.85 | 836 | pas (variante=dalle, gain_db=-4) | un pas (« dalle » résonnant, « paves », « herbe ») | -17.0 LU |
| 28.25 | 848 | pas (variante=dalle, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 28.34 | 850 | extinction (gain_db=-9) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -15.0 LU |
| 28.55 | 856 | porte_grince (duree_s=0.5, gain_db=-15) | porte lourde qui grince en s'entrouvrant (« duree_s ») | -24.0 LU |
| 29.08 | 872 | impact (gain_db=-9) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 30.90 | 927 | prise (gain_db=-22) | deux mains qui empoignent des manches (étoffe + claque) | -30.0 LU |
| 31.15 | 934 | pouf (gain_db=-26) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -33.0 LU |
| 32.25 | 968 | whoosh (gain_db=-18) | souffle filé de gauche à droite (panoramique, transition rapide) | -27.0 LU |
| 32.92 | 988 | rebond (gain_db=1) | rebond d'un ballon sur les pavés | -9.0 LU |
| 33.75 | 1012 | rebond (hauteur=1.05, gain_db=-2) | rebond d'un ballon sur les pavés | -12.0 LU |
| 34.35 | 1030 | rebond (hauteur=1.1, gain_db=-5) | rebond d'un ballon sur les pavés | -15.0 LU |
| 34.75 | 1042 | rebond (hauteur=1.18, gain_db=-10) | rebond d'un ballon sur les pavés | -20.0 LU |
| 35.18 | 1055 | pas (variante=paves, gain_db=-6) | un pas (« dalle » résonnant, « paves », « herbe ») | -19.0 LU |
| 35.45 | 1064 | pas (variante=paves, gain_db=-5) | un pas (« dalle » résonnant, « paves », « herbe ») | -18.0 LU |
| 35.72 | 1072 | pas (variante=paves, gain_db=-4) | un pas (« dalle » résonnant, « paves », « herbe ») | -17.0 LU |
| 35.99 | 1080 | pas (variante=paves, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 36.12 | 1084 | prise (gain_db=-14) | deux mains qui empoignent des manches (étoffe + claque) | -22.0 LU |
| 36.26 | 1088 | pas (variante=paves, gain_db=-2) | un pas (« dalle » résonnant, « paves », « herbe ») | -15.0 LU |
| 36.30 | 1089 | foule (variante=murmure, duree_s=1.3, gain_db=-18) | foule : « murmure », « oh », « rires », « acclamation » | -27.0 LU |
| 38.49 | 1155 | ding (hz=2093, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 41.00 | 1230 | papier (variante=froisse, gain_db=-20) | papier : « feuille » (glissé + claquement) ou « froisse » | -28.0 LU |
| 44.67 | 1340 | vent (duree_s=1.4, fondu_s=0.4, gain_db=-9) | vent seul (« duree_s ») | -25.0 LU |
| 45.90 | 1377 | vent (duree_s=1.8, fondu_s=0.5, gain_db=-5) | vent seul (« duree_s ») | -21.0 LU |
| 47.75 | 1432 | gratte (duree_s=0.13, gain_db=-10) | grattage (ticket à gratter, ongle, crayon) | -18.0 LU |
| 47.90 | 1437 | gratte (duree_s=0.13, gain_db=-12) | grattage (ticket à gratter, ongle, crayon) | -20.0 LU |
| 48.05 | 1442 | gratte (duree_s=0.13, gain_db=-10) | grattage (ticket à gratter, ongle, crayon) | -18.0 LU |
| 48.20 | 1446 | gratte (duree_s=0.13, gain_db=-12) | grattage (ticket à gratter, ongle, crayon) | -20.0 LU |
| 48.35 | 1450 | gratte (duree_s=0.13, gain_db=-10) | grattage (ticket à gratter, ongle, crayon) | -18.0 LU |
| 48.50 | 1455 | gratte (duree_s=0.13, gain_db=-12) | grattage (ticket à gratter, ongle, crayon) | -20.0 LU |
| 48.65 | 1460 | gratte (duree_s=0.13, gain_db=-10) | grattage (ticket à gratter, ongle, crayon) | -18.0 LU |
| 48.80 | 1464 | gratte (duree_s=0.13, gain_db=-12) | grattage (ticket à gratter, ongle, crayon) | -20.0 LU |
| 48.95 | 1468 | gratte (duree_s=0.13, gain_db=-10) | grattage (ticket à gratter, ongle, crayon) | -18.0 LU |
| 49.10 | 1473 | gratte (duree_s=0.13, gain_db=-12) | grattage (ticket à gratter, ongle, crayon) | -20.0 LU |
| 50.40 | 1512 | oiseaux (variante=envol, duree_s=2.4, gain_db=-3) | oiseaux : « envol » ou « chant » (« duree_s ») | -18.0 LU |
| 50.50 | 1515 | vent (duree_s=4.6, fondu_s=0.6, gain_db=-8) | vent seul (« duree_s ») | -24.0 LU |
| 52.75 | 1582 | extinction (gain_db=-14) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -20.0 LU |
| 53.85 | 1616 | oiseaux (variante=envol, duree_s=1.6, gain_db=-4) | oiseaux : « envol » ou « chant » (« duree_s ») | -19.0 LU |
| 54.10 | 1623 | prise (gain_db=-18) | deux mains qui empoignent des manches (étoffe + claque) | -26.0 LU |
| 55.18 | 1655 | grillons (duree_s=6.6, gain_db=0) | grillons de nuit (« duree_s ») | -21.0 LU |
| 55.30 | 1659 | pas (variante=paves, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 55.63 | 1669 | pas (variante=paves, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 55.96 | 1679 | pas (variante=paves, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 56.29 | 1689 | pas (variante=paves, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 56.62 | 1699 | pas (variante=paves, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 56.95 | 1708 | pas (variante=paves, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 57.28 | 1718 | pas (variante=paves, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 57.61 | 1728 | pas (variante=paves, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 57.94 | 1738 | pas (variante=paves, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 58.19 | 1746 | vent (duree_s=3.6, fondu_s=0.7, gain_db=-7) | vent seul (« duree_s ») | -23.0 LU |
| 61.85 | 1855 | porte_grince (duree_s=1.1, gain_db=-5) | porte lourde qui grince en s'entrouvrant (« duree_s ») | -14.0 LU |
| 62.30 | 1869 | vent (duree_s=2.6, fondu_s=0.25, gain_db=2) | vent seul (« duree_s ») | -14.0 LU |
| 62.35 | 1870 | papier (variante=feuille, gain_db=-16) | papier : « feuille » (glissé + claquement) ou « froisse » | -24.0 LU |
| 63.95 | 1918 | prise (gain_db=-17) | deux mains qui empoignent des manches (étoffe + claque) | -25.0 LU |
| 64.20 | 1926 | rebond (hauteur=0.8, gain_db=-14) | rebond d'un ballon sur les pavés | -24.0 LU |
| 64.90 | 1947 | grillons (duree_s=8.4, gain_db=-1) | grillons de nuit (« duree_s ») | -22.0 LU |
| 64.90 | 1947 | vent (duree_s=8.4, fondu_s=0.6, gain_db=-8) | vent seul (« duree_s ») | -24.0 LU |
| 65.15 | 1955 | pas (variante=herbe, gain_db=-5) | un pas (« dalle » résonnant, « paves », « herbe ») | -18.0 LU |
| 65.65 | 1970 | pas (variante=herbe, gain_db=-5) | un pas (« dalle » résonnant, « paves », « herbe ») | -18.0 LU |
| 66.30 | 1989 | pas (variante=dalle, gain_db=-5) | un pas (« dalle » résonnant, « paves », « herbe ») | -18.0 LU |
| 66.84 | 2005 | pas (variante=dalle, gain_db=-4) | un pas (« dalle » résonnant, « paves », « herbe ») | -17.0 LU |
| 67.38 | 2022 | pas (variante=dalle, gain_db=-4) | un pas (« dalle » résonnant, « paves », « herbe ») | -17.0 LU |
| 67.92 | 2038 | pas (variante=dalle, gain_db=-4) | un pas (« dalle » résonnant, « paves », « herbe ») | -17.0 LU |
| 68.60 | 2058 | pas (variante=dalle, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 69.25 | 2078 | pas (variante=dalle, gain_db=-6) | un pas (« dalle » résonnant, « paves », « herbe ») | -19.0 LU |
| 69.50 | 2085 | clic (gain_db=-22) | clic mécanique (bouton, appareil photo) | -32.0 LU |
| 69.80 | 2094 | clic (gain_db=-22) | clic mécanique (bouton, appareil photo) | -32.0 LU |
| 69.95 | 2098 | pas (variante=dalle, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 70.10 | 2103 | clic (gain_db=-22) | clic mécanique (bouton, appareil photo) | -32.0 LU |
| 70.40 | 2112 | clic (gain_db=-22) | clic mécanique (bouton, appareil photo) | -32.0 LU |
| 70.70 | 2121 | clic (gain_db=-22) | clic mécanique (bouton, appareil photo) | -32.0 LU |
| 71.00 | 2130 | clic (gain_db=-22) | clic mécanique (bouton, appareil photo) | -32.0 LU |
| 71.10 | 2133 | pas (variante=dalle, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 71.89 | 2157 | pas (variante=dalle, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 72.41 | 2172 | pas (variante=dalle, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 73.38 | 2202 | vent (duree_s=3.850000000000006, fondu_s=0.45, gain_db=5) | vent seul (« duree_s ») | -11.0 LU |
| 77.23 | 2317 | vent (duree_s=10.0, fondu_s=1.0, gain_db=-7) | vent seul (« duree_s ») | -23.0 LU |
| 77.28 | 2319 | grillons (duree_s=11.3, gain_db=-2) | grillons de nuit (« duree_s ») | -23.0 LU |
| 78.00 | 2340 | papier (variante=froisse, gain_db=-24) | papier : « feuille » (glissé + claquement) ou « froisse » | -32.0 LU |
| 80.09 | 2403 | raclement (duree_s=0.5, gain_db=-18) | semelles traînées sur la pierre (« duree_s ») | -30.0 LU |
| 81.51 | 2445 | extinction (gain_db=-13) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -19.0 LU |
| 84.00 | 2520 | pas (variante=herbe, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 84.55 | 2536 | pas (variante=herbe, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 84.96 | 2549 | porte_grince (duree_s=0.9, gain_db=-15) | porte lourde qui grince en s'entrouvrant (« duree_s ») | -24.0 LU |
| 85.10 | 2553 | pas (variante=herbe, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 85.65 | 2570 | pas (variante=herbe, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 88.45 | 2654 | grillons (duree_s=1.5, gain_db=-5) | grillons de nuit (« duree_s ») | -26.0 LU |
| 89.72 | 2692 | pas (variante=herbe, gain_db=-2) | un pas (« dalle » résonnant, « paves », « herbe ») | -15.0 LU |
| 89.86 | 2696 | pas (variante=herbe, gain_db=-2) | un pas (« dalle » résonnant, « paves », « herbe ») | -15.0 LU |
| 90.00 | 2700 | pas (variante=herbe, gain_db=-2) | un pas (« dalle » résonnant, « paves », « herbe ») | -15.0 LU |
| 90.12 | 2704 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 90.42 | 2713 | prise (gain_db=-6) | deux mains qui empoignent des manches (étoffe + claque) | -14.0 LU |
| 90.75 | 2722 | whoosh (gain_db=-15) | souffle filé de gauche à droite (panoramique, transition rapide) | -24.0 LU |
| 91.25 | 2738 | grillons (duree_s=8.0, gain_db=-4) | grillons de nuit (« duree_s ») | -25.0 LU |
| 91.30 | 2739 | foule (variante=murmure, duree_s=3.6, gain_db=-15) | foule : « murmure », « oh », « rires », « acclamation » | -24.0 LU |
| 91.30 | 2739 | feu (duree_s=7.2, gain_db=-9) | feu qui brûle et crépite (« duree_s ») | -23.0 LU |
| 95.60 | 2868 | gratte (duree_s=1.0, gain_db=-13) | grattage (ticket à gratter, ongle, crayon) | -21.0 LU |
| 97.45 | 2924 | whoosh (gain_db=-13) | souffle filé de gauche à droite (panoramique, transition rapide) | -22.0 LU |
| 97.50 | 2925 | envol (duree_s=1.1, gain_db=-10) | ballon qui file dans l'air (« duree_s ») | -25.0 LU |
| 98.62 | 2959 | extinction (gain_db=-14) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -20.0 LU |
| 99.43 | 2983 | pouf (gain_db=-20) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -27.0 LU |
| 99.45 | 2984 | envol (duree_s=1.4, gain_db=-14) | ballon qui file dans l'air (« duree_s ») | -29.0 LU |
| 101.00 | 3030 | rebond (gain_db=-9) | rebond d'un ballon sur les pavés | -19.0 LU |
| 101.32 | 3040 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 101.75 | 3052 | forge (gain_db=-15) | foyer de forge qui s'embrase (souffle, braises, enclume) | -23.0 LU |
| 101.80 | 3054 | feu (duree_s=1.7, gain_db=-2) | feu qui brûle et crépite (« duree_s ») | -16.0 LU |
| 103.45 | 3104 | grillons (duree_s=1.9, gain_db=-5) | grillons de nuit (« duree_s ») | -26.0 LU |
| 104.00 | 3120 | raclement (duree_s=0.6, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 104.05 | 3122 | pas (variante=paves, gain_db=-5) | un pas (« dalle » résonnant, « paves », « herbe ») | -18.0 LU |
| 104.21 | 3126 | pas (variante=paves, gain_db=-5) | un pas (« dalle » résonnant, « paves », « herbe ») | -18.0 LU |
| 104.37 | 3131 | pas (variante=paves, gain_db=-5) | un pas (« dalle » résonnant, « paves », « herbe ») | -18.0 LU |
| 104.53 | 3136 | pas (variante=paves, gain_db=-5) | un pas (« dalle » résonnant, « paves », « herbe ») | -18.0 LU |
| 104.60 | 3138 | porte_grince (duree_s=0.9, gain_db=-6) | porte lourde qui grince en s'entrouvrant (« duree_s ») | -15.0 LU |
| 104.69 | 3141 | pas (variante=paves, gain_db=-5) | un pas (« dalle » résonnant, « paves », « herbe ») | -18.0 LU |
| 105.50 | 3165 | vent (duree_s=5.6, fondu_s=0.3, gain_db=-4) | vent seul (« duree_s ») | -20.0 LU |
| 105.52 | 3166 | pas (variante=herbe, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 105.55 | 3166 | halete (n=12, pas_s=0.42, gain_db=-1) | souffle court de coureur (« n », « pas_s ») | -16.0 LU |
| 105.60 | 3168 | whoosh (gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 105.72 | 3172 | pas (variante=herbe, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 105.92 | 3178 | pas (variante=herbe, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 106.12 | 3184 | pas (variante=herbe, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 106.20 | 3186 | porte_grince (duree_s=0.5, gain_db=-7) | porte lourde qui grince en s'entrouvrant (« duree_s ») | -16.0 LU |
| 106.32 | 3190 | pas (variante=herbe, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 106.52 | 3196 | pas (variante=herbe, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 106.72 | 3202 | pas (variante=herbe, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 106.92 | 3208 | pas (variante=herbe, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 107.12 | 3214 | pas (variante=herbe, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 107.30 | 3219 | foule (variante=murmure, duree_s=2.4, gain_db=-10) | foule : « murmure », « oh », « rires », « acclamation » | -19.0 LU |
| 107.32 | 3220 | pas (variante=herbe, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 107.52 | 3226 | pas (variante=herbe, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 107.72 | 3232 | pas (variante=herbe, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 107.90 | 3237 | porte_grince (duree_s=0.6, gain_db=-7) | porte lourde qui grince en s'entrouvrant (« duree_s ») | -16.0 LU |
| 107.92 | 3238 | pas (variante=herbe, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 108.12 | 3244 | pas (variante=herbe, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 108.32 | 3250 | pas (variante=herbe, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 108.50 | 3255 | whoosh (gain_db=-13) | souffle filé de gauche à droite (panoramique, transition rapide) | -22.0 LU |
| 108.52 | 3256 | pas (variante=herbe, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 108.72 | 3262 | pas (variante=herbe, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 108.92 | 3268 | pas (variante=herbe, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 109.12 | 3274 | pas (variante=herbe, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 109.32 | 3280 | pas (variante=herbe, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 109.52 | 3286 | pas (variante=herbe, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 109.70 | 3291 | porte_grince (duree_s=0.3, gain_db=-8) | porte lourde qui grince en s'entrouvrant (« duree_s ») | -17.0 LU |
| 109.72 | 3292 | pas (variante=herbe, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 109.92 | 3298 | pas (variante=herbe, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 109.95 | 3298 | eclatement (gain_db=1) | ballon qui éclate | -5.0 LU |
| 110.12 | 3304 | pas (variante=herbe, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 110.32 | 3310 | pas (variante=herbe, gain_db=-1) | un pas (« dalle » résonnant, « paves », « herbe ») | -14.0 LU |
| 110.52 | 3316 | pas (variante=herbe, gain_db=-3) | un pas (« dalle » résonnant, « paves », « herbe ») | -16.0 LU |
| 110.73 | 3322 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 110.74 | 3322 | bois (gain_db=-12) | barrière de bois qui éclate | -19.0 LU |
| 111.03 | 3331 | impact (gain_db=-9) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 111.30 | 3339 | raclement (duree_s=1.2, gain_db=-7) | semelles traînées sur la pierre (« duree_s ») | -19.0 LU |
| 111.40 | 3342 | halete (n=8, pas_s=0.4, gain_db=-3) | souffle court de coureur (« n », « pas_s ») | -18.0 LU |
| 112.00 | 3360 | pas (variante=herbe, gain_db=-6) | un pas (« dalle » résonnant, « paves », « herbe ») | -19.0 LU |
| 112.11 | 3363 | pas (variante=herbe, gain_db=-6) | un pas (« dalle » résonnant, « paves », « herbe ») | -19.0 LU |
| 112.22 | 3367 | pas (variante=herbe, gain_db=-6) | un pas (« dalle » résonnant, « paves », « herbe ») | -19.0 LU |
| 112.33 | 3370 | pas (variante=herbe, gain_db=-6) | un pas (« dalle » résonnant, « paves », « herbe ») | -19.0 LU |
| 112.44 | 3373 | pas (variante=herbe, gain_db=-6) | un pas (« dalle » résonnant, « paves », « herbe ») | -19.0 LU |
| 112.45 | 3374 | raclement (duree_s=2.0, gain_db=-6) | semelles traînées sur la pierre (« duree_s ») | -18.0 LU |
| 112.55 | 3376 | pas (variante=herbe, gain_db=-6) | un pas (« dalle » résonnant, « paves », « herbe ») | -19.0 LU |
| 112.60 | 3378 | impact (gain_db=-13) | choc sourd + craquement (secousse de caméra) | -18.0 LU |
| 112.66 | 3380 | pas (variante=herbe, gain_db=-6) | un pas (« dalle » résonnant, « paves », « herbe ») | -19.0 LU |
| 112.77 | 3383 | pas (variante=herbe, gain_db=-6) | un pas (« dalle » résonnant, « paves », « herbe ») | -19.0 LU |
| 112.88 | 3386 | pas (variante=herbe, gain_db=-6) | un pas (« dalle » résonnant, « paves », « herbe ») | -19.0 LU |
| 113.20 | 3396 | foule (variante=murmure, duree_s=2.6, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 113.30 | 3399 | porte_grince (duree_s=1.3, gain_db=-6) | porte lourde qui grince en s'entrouvrant (« duree_s ») | -15.0 LU |
| 115.92 | 3478 | whoosh (duree_s=1.2, gain_db=-3) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 115.95 | 3478 | extinction (gain_db=-4) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -10.0 LU |
| 116.15 | 3484 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 116.75 | 3502 | foule (variante=murmure, duree_s=3.4, gain_db=-20) | foule : « murmure », « oh », « rires », « acclamation » | -29.0 LU |
| 116.95 | 3508 | pas (variante=paves, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 117.45 | 3524 | pas (variante=paves, gain_db=-8) | un pas (« dalle » résonnant, « paves », « herbe ») | -21.0 LU |
| 117.95 | 3538 | pas (variante=paves, gain_db=-9) | un pas (« dalle » résonnant, « paves », « herbe ») | -22.0 LU |
| 118.55 | 3556 | prise (gain_db=-20) | deux mains qui empoignent des manches (étoffe + claque) | -28.0 LU |
| 119.00 | 3570 | bois (gain_db=-17) | barrière de bois qui éclate | -24.0 LU |
| 119.02 | 3571 | extinction (gain_db=-18) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -24.0 LU |
| 120.45 | 3614 | oiseaux (variante=chant, duree_s=8.0, gain_db=-4) | oiseaux : « envol » ou « chant » (« duree_s ») | -19.0 LU |
| 120.45 | 3614 | vent (duree_s=8.0, fondu_s=1.0, gain_db=-9) | vent seul (« duree_s ») | -25.0 LU |
| 128.64 | 3859 | vent (duree_s=6.36, fondu_s=0.8, gain_db=-7) | vent seul (« duree_s ») | -23.0 LU |
| 128.65 | 3860 | oiseaux (variante=chant, duree_s=3.6, gain_db=-11) | oiseaux : « envol » ou « chant » (« duree_s ») | -26.0 LU |
| 129.00 | 3870 | pas (variante=herbe, gain_db=-10) | un pas (« dalle » résonnant, « paves », « herbe ») | -23.0 LU |
| 129.42 | 3883 | pas (variante=herbe, gain_db=-10) | un pas (« dalle » résonnant, « paves », « herbe ») | -23.0 LU |
| 129.84 | 3895 | pas (variante=herbe, gain_db=-10) | un pas (« dalle » résonnant, « paves », « herbe ») | -23.0 LU |
| 130.26 | 3908 | pas (variante=herbe, gain_db=-10) | un pas (« dalle » résonnant, « paves », « herbe ») | -23.0 LU |
| 130.68 | 3920 | pas (variante=herbe, gain_db=-10) | un pas (« dalle » résonnant, « paves », « herbe ») | -23.0 LU |
| 131.95 | 3958 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 132.00 | 3960 | envol (duree_s=3.0, gain_db=-4) | ballon qui file dans l'air (« duree_s ») | -19.0 LU |
| 134.40 | 4032 | whoosh (duree_s=0.9, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 81.2 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 22.2 LU, 10e centile 16.4 LU, minimum 4.6 LU.
- Bruitages : -34.1 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -2.5 dBTP.
- Durées des mp3 : musique.mp3 135.000 s, bruitages.mp3 135.000 s (vidéo 135.000 s).
