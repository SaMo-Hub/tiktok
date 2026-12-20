# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **96 bpm**, graine 25, 68.19 s, calcul 9 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-68.19 | 0.00-68.19 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | pluie (duree_s=3.95, gain_db=-17) | pluie continue (« duree_s ») : souffle + gouttes | -29.0 LU |
| 0.99 | 30 | foudre (duree_s=0.55, gain_db=-3) | foudre qui file (crépitement, grésillement, claquement) | -12.0 LU |
| 1.09 | 33 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 1.57 | 47 | foudre (duree_s=0.5, gain_db=-5) | foudre qui file (crépitement, grésillement, claquement) | -14.0 LU |
| 1.69 | 51 | impact (gain_db=-9) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 2.18 | 66 | foudre (duree_s=0.3, gain_db=-7) | foudre qui file (crépitement, grésillement, claquement) | -16.0 LU |
| 2.40 | 72 | foudre (duree_s=0.3, gain_db=-7) | foudre qui file (crépitement, grésillement, claquement) | -16.0 LU |
| 2.74 | 82 | foudre (duree_s=0.3, gain_db=-7) | foudre qui file (crépitement, grésillement, claquement) | -16.0 LU |
| 3.10 | 93 | foudre (duree_s=0.3, gain_db=-7) | foudre qui file (crépitement, grésillement, claquement) | -16.0 LU |
| 3.15 | 94 | impact (gain_db=-12) | choc sourd + craquement (secousse de caméra) | -17.0 LU |
| 3.39 | 102 | foudre (duree_s=0.3, gain_db=-7) | foudre qui file (crépitement, grésillement, claquement) | -16.0 LU |
| 3.44 | 103 | impact (gain_db=-12) | choc sourd + craquement (secousse de caméra) | -17.0 LU |
| 3.68 | 110 | foudre (duree_s=0.3, gain_db=-7) | foudre qui file (crépitement, grésillement, claquement) | -16.0 LU |
| 3.73 | 112 | impact (gain_db=-12) | choc sourd + craquement (secousse de caméra) | -17.0 LU |
| 4.12 | 123 | ombre (duree_s=2.2, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 4.86 | 146 | ding (hz=2637, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 5.95 | 179 | ding (hz=1568, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 6.14 | 184 | foule (variante=acclamation, duree_s=2.4, gain_db=-9) | foule : « murmure », « oh », « rires », « acclamation » | -18.0 LU |
| 7.68 | 230 | ding (hz=2093, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 9.04 | 271 | gong (gain_db=-1) | gong de bronze (coup + résonance) | -10.0 LU |
| 10.25 | 307 | foudre (duree_s=0.6, gain_db=-3) | foudre qui file (crépitement, grésillement, claquement) | -12.0 LU |
| 10.25 | 307 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 10.41 | 312 | foudre (duree_s=1.5, gain_db=-8) | foudre qui file (crépitement, grésillement, claquement) | -17.0 LU |
| 10.76 | 323 | whoosh (sens=gauche, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 11.21 | 336 | whoosh (gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 11.69 | 351 | whoosh (sens=droite, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 11.73 | 352 | foudre (duree_s=0.22, gain_db=-4) | foudre qui file (crépitement, grésillement, claquement) | -13.0 LU |
| 11.81 | 354 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 12.48 | 374 | whoosh (sens=gauche, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 12.52 | 376 | foudre (duree_s=0.22, gain_db=-4) | foudre qui file (crépitement, grésillement, claquement) | -13.0 LU |
| 12.60 | 378 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 13.66 | 410 | whoosh (sens=droite, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 13.70 | 411 | foudre (duree_s=0.22, gain_db=-4) | foudre qui file (crépitement, grésillement, claquement) | -13.0 LU |
| 13.78 | 413 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 13.88 | 416 | foudre (duree_s=0.4, gain_db=-14) | foudre qui file (crépitement, grésillement, claquement) | -23.0 LU |
| 14.25 | 428 | ding (hz=2093, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 14.30 | 429 | whoosh (sens=gauche, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 14.34 | 430 | foudre (duree_s=0.22, gain_db=-7) | foudre qui file (crépitement, grésillement, claquement) | -16.0 LU |
| 14.42 | 433 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 14.58 | 437 | whoosh (sens=droite, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 14.62 | 439 | foudre (duree_s=0.22, gain_db=-7) | foudre qui file (crépitement, grésillement, claquement) | -16.0 LU |
| 14.66 | 440 | whoosh (gain_db=-3) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 14.70 | 441 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 14.78 | 443 | ding (hz=1760, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 14.86 | 446 | whoosh (sens=gauche, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 14.90 | 447 | foudre (duree_s=0.22, gain_db=-7) | foudre qui file (crépitement, grésillement, claquement) | -16.0 LU |
| 14.98 | 449 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 15.12 | 454 | whoosh (gain_db=-3) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 15.14 | 454 | whoosh (sens=droite, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 15.18 | 455 | foudre (duree_s=0.22, gain_db=-7) | foudre qui file (crépitement, grésillement, claquement) | -16.0 LU |
| 15.24 | 457 | ding (hz=2060, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 15.26 | 458 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 15.42 | 463 | whoosh (sens=gauche, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 15.46 | 464 | foudre (duree_s=0.22, gain_db=-7) | foudre qui file (crépitement, grésillement, claquement) | -16.0 LU |
| 15.54 | 466 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 15.58 | 467 | whoosh (gain_db=-3) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 15.70 | 471 | whoosh (sens=droite, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 15.70 | 471 | ding (hz=2360, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 15.74 | 472 | foudre (duree_s=0.22, gain_db=-7) | foudre qui file (crépitement, grésillement, claquement) | -16.0 LU |
| 15.82 | 475 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 16.12 | 484 | whoosh (sens=gauche, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 16.16 | 485 | foudre (duree_s=0.22, gain_db=-4) | foudre qui file (crépitement, grésillement, claquement) | -13.0 LU |
| 16.24 | 487 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 16.44 | 493 | foule (variante=oh, duree_s=1.2, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 16.54 | 496 | chute (gain_db=-6) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -11.0 LU |
| 17.48 | 525 | ombre (duree_s=3.0, gain_db=-4) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -11.0 LU |
| 19.31 | 579 | ombre (duree_s=3.4, gain_db=-5) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -12.0 LU |
| 22.29 | 669 | foule (variante=murmure, duree_s=1.4, gain_db=-12) | foule : « murmure », « oh », « rires », « acclamation » | -21.0 LU |
| 23.44 | 703 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 23.77 | 713 | ding (hz=1760, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 23.79 | 714 | whoosh (gain_db=-5) | souffle filé de gauche à droite (panoramique, transition rapide) | -14.0 LU |
| 23.84 | 715 | coulisse (sens=descend, gain_db=-8) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -17.0 LU |
| 24.34 | 730 | ombre (duree_s=1.0, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 26.10 | 783 | foudre (duree_s=0.35, gain_db=-4) | foudre qui file (crépitement, grésillement, claquement) | -13.0 LU |
| 26.15 | 785 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 26.61 | 798 | foudre (duree_s=0.3, gain_db=-6) | foudre qui file (crépitement, grésillement, claquement) | -15.0 LU |
| 27.41 | 822 | foudre (duree_s=1.2, gain_db=-9) | foudre qui file (crépitement, grésillement, claquement) | -18.0 LU |
| 27.41 | 822 | whoosh (gain_db=-3) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 28.21 | 846 | ding (hz=3136, gain_db=-5) | clochette accordée sur la tonique (idée, bonne réponse) | -13.0 LU |
| 29.34 | 880 | forge (gain_db=-8) | foyer de forge qui s'embrase (souffle, braises, enclume) | -16.0 LU |
| 30.45 | 914 | forge (gain_db=-9) | foyer de forge qui s'embrase (souffle, braises, enclume) | -17.0 LU |
| 31.28 | 938 | whoosh (gain_db=-3) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 31.58 | 947 | raclement (duree_s=0.6, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 32.55 | 977 | forge (gain_db=-2) | foyer de forge qui s'embrase (souffle, braises, enclume) | -10.0 LU |
| 32.56 | 977 | ding (hz=3136, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 32.61 | 978 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 32.68 | 980 | whoosh (sens=droite, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 32.87 | 986 | whoosh (sens=gauche, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 32.90 | 987 | ding (hz=2349, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 32.96 | 989 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 33.05 | 992 | whoosh (sens=droite, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 33.14 | 994 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 33.24 | 997 | whoosh (sens=gauche, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 33.27 | 998 | ding (hz=3136, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 33.33 | 1000 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 33.42 | 1003 | whoosh (sens=droite, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 33.51 | 1005 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 33.61 | 1008 | whoosh (sens=gauche, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 33.64 | 1009 | ding (hz=2349, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 33.70 | 1011 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 33.79 | 1014 | whoosh (sens=droite, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 33.88 | 1016 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 33.98 | 1019 | whoosh (sens=gauche, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 34.01 | 1020 | ding (hz=3136, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 34.07 | 1022 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 34.16 | 1025 | whoosh (sens=droite, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 34.25 | 1028 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 34.35 | 1030 | whoosh (sens=gauche, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 34.38 | 1031 | ding (hz=2349, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 34.44 | 1033 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 34.53 | 1036 | whoosh (sens=droite, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 34.62 | 1039 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 34.72 | 1042 | whoosh (sens=gauche, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 34.75 | 1042 | ding (hz=3136, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 34.81 | 1044 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 34.90 | 1047 | whoosh (sens=droite, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 34.99 | 1050 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 35.09 | 1053 | whoosh (sens=gauche, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 35.12 | 1054 | ding (hz=2349, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 35.18 | 1055 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 35.27 | 1058 | whoosh (sens=droite, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 35.36 | 1061 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 35.46 | 1064 | whoosh (sens=gauche, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 35.49 | 1065 | ding (hz=3136, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 35.55 | 1066 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 35.64 | 1069 | whoosh (sens=droite, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 35.73 | 1072 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 35.86 | 1076 | ding (hz=2349, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 35.88 | 1076 | foudre (duree_s=0.35, gain_db=-3) | foudre qui file (crépitement, grésillement, claquement) | -12.0 LU |
| 35.92 | 1078 | foudre (duree_s=0.15, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 36.03 | 1081 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 36.31 | 1089 | forge (gain_db=-6) | foyer de forge qui s'embrase (souffle, braises, enclume) | -14.0 LU |
| 36.36 | 1091 | ding (hz=2349, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 37.16 | 1115 | whoosh (gain_db=-5) | souffle filé de gauche à droite (panoramique, transition rapide) | -14.0 LU |
| 37.50 | 1125 | foudre (duree_s=0.35, gain_db=-3) | foudre qui file (crépitement, grésillement, claquement) | -12.0 LU |
| 37.65 | 1130 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 38.17 | 1145 | forge (gain_db=-5) | foyer de forge qui s'embrase (souffle, braises, enclume) | -13.0 LU |
| 38.27 | 1148 | ding (hz=2637, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 38.37 | 1151 | whoosh (gain_db=-5) | souffle filé de gauche à droite (panoramique, transition rapide) | -14.0 LU |
| 39.92 | 1198 | foudre (duree_s=0.25, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 40.12 | 1204 | foudre (duree_s=0.2, gain_db=-14) | foudre qui file (crépitement, grésillement, claquement) | -23.0 LU |
| 40.51 | 1215 | foudre (duree_s=0.2, gain_db=-13) | foudre qui file (crépitement, grésillement, claquement) | -22.0 LU |
| 40.62 | 1219 | foudre (duree_s=0.5, gain_db=-4) | foudre qui file (crépitement, grésillement, claquement) | -13.0 LU |
| 40.66 | 1220 | ombre (duree_s=0.9, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 40.82 | 1225 | whoosh (gain_db=-2) | souffle filé de gauche à droite (panoramique, transition rapide) | -11.0 LU |
| 41.10 | 1233 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 41.12 | 1234 | foudre (duree_s=0.25, gain_db=-5) | foudre qui file (crépitement, grésillement, claquement) | -14.0 LU |
| 41.12 | 1234 | ding (hz=2349, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 41.62 | 1249 | chute (gain_db=-6) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -11.0 LU |
| 42.55 | 1276 | verre (duree_s=1.7, gain_db=-3) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -13.0 LU |
| 42.70 | 1281 | ding (hz=3520, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 42.90 | 1287 | ding (hz=2793, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 43.15 | 1294 | ding (hz=4186, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 45.40 | 1362 | ding (hz=1568, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 47.61 | 1428 | foule (variante=acclamation, duree_s=2.5, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 49.87 | 1496 | foule (variante=acclamation, duree_s=1.2, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 50.44 | 1513 | ombre (duree_s=0.9, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 50.88 | 1527 | extinction (gain_db=-8) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -14.0 LU |
| 51.17 | 1535 | ombre (duree_s=2.3, gain_db=-13) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -20.0 LU |
| 51.32 | 1540 | raclement (duree_s=0.9, gain_db=-14) | semelles traînées sur la pierre (« duree_s ») | -26.0 LU |
| 53.99 | 1620 | ombre (duree_s=1.2, gain_db=-9) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -16.0 LU |
| 55.83 | 1675 | forge (gain_db=-14) | foyer de forge qui s'embrase (souffle, braises, enclume) | -22.0 LU |
| 56.73 | 1702 | ding (hz=1760, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 59.61 | 1788 | ding (hz=1568, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 60.42 | 1813 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 62.15 | 1865 | bois (gain_db=1) | barrière de bois qui éclate | -6.0 LU |
| 62.17 | 1865 | impact (gain_db=3) | choc sourd + craquement (secousse de caméra) | -2.0 LU |
| 62.34 | 1870 | chute (gain_db=-6) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -11.0 LU |
| 62.49 | 1875 | raclement (duree_s=0.5, gain_db=-10) | semelles traînées sur la pierre (« duree_s ») | -22.0 LU |
| 63.92 | 1918 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 63.97 | 1919 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 63.99 | 1920 | clic (gain_db=-6) | clic mécanique (bouton, appareil photo) | -16.0 LU |
| 64.05 | 1921 | ding (hz=2093, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 66.39 | 1992 | ombre (duree_s=3.2, gain_db=-10) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -17.0 LU |
| 67.75 | 2032 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-16.5 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 82.5 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 17.9 LU, 10e centile 8.4 LU, minimum -2.3 LU.
- Bruitages : -28.1 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -5.9 dBTP.
- Durées des mp3 : musique.mp3 68.195 s, bruitages.mp3 68.195 s (vidéo 68.195 s).
