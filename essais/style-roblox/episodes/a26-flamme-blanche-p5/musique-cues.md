# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **96 bpm**, graine 26, 66.24 s, calcul 10 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-66.24 | 0.00-66.24 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | ombre (duree_s=3.4, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 0.20 | 6 | raclement (duree_s=1.2, gain_db=-16) | semelles traînées sur la pierre (« duree_s ») | -28.0 LU |
| 1.43 | 43 | bois (gain_db=0) | barrière de bois qui éclate | -7.0 LU |
| 1.47 | 44 | impact (gain_db=-1) | choc sourd + craquement (secousse de caméra) | -6.0 LU |
| 1.59 | 48 | chute (gain_db=-9) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -14.0 LU |
| 1.67 | 50 | ding (hz=392, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 5.35 | 161 | ombre (duree_s=1.8, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 6.16 | 185 | pop (gain_db=-11) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -19.0 LU |
| 6.18 | 185 | ding (hz=3136, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 6.62 | 199 | pop (gain_db=-11) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -19.0 LU |
| 6.64 | 199 | ding (hz=2637, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 6.82 | 205 | pop (gain_db=-11) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -19.0 LU |
| 6.84 | 205 | ding (hz=2093, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 7.08 | 212 | foule (variante=acclamation, duree_s=2.2, gain_db=-15) | foule : « murmure », « oh », « rires », « acclamation » | -24.0 LU |
| 7.23 | 217 | impact (gain_db=-12) | choc sourd + craquement (secousse de caméra) | -17.0 LU |
| 7.78 | 233 | impact (gain_db=-11) | choc sourd + craquement (secousse de caméra) | -16.0 LU |
| 8.28 | 248 | impact (gain_db=-11) | choc sourd + craquement (secousse de caméra) | -16.0 LU |
| 9.33 | 280 | ombre (duree_s=2.9, gain_db=-4) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -11.0 LU |
| 9.43 | 283 | ding (hz=784, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 9.65 | 289 | ding (hz=659, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 9.87 | 296 | ding (hz=932, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 10.09 | 303 | ding (hz=698, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 10.31 | 309 | ding (hz=587, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 10.53 | 316 | ding (hz=523, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 12.31 | 369 | foudre (duree_s=2.0, gain_db=-17) | foudre qui file (crépitement, grésillement, claquement) | -26.0 LU |
| 12.87 | 386 | ombre (duree_s=1.6, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 13.23 | 397 | ding (hz=2349, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 14.52 | 436 | porte_grince (gain_db=-3) | porte lourde qui grince en s'entrouvrant (« duree_s ») | -12.0 LU |
| 14.90 | 447 | foudre (duree_s=0.5, gain_db=-9) | foudre qui file (crépitement, grésillement, claquement) | -18.0 LU |
| 14.93 | 448 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 15.53 | 466 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 15.59 | 468 | clic (gain_db=-5) | clic mécanique (bouton, appareil photo) | -15.0 LU |
| 15.63 | 469 | ding (hz=2093, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 16.95 | 508 | whoosh (gain_db=-5) | souffle filé de gauche à droite (panoramique, transition rapide) | -14.0 LU |
| 16.95 | 508 | raclement (duree_s=0.95, gain_db=-8) | semelles traînées sur la pierre (« duree_s ») | -20.0 LU |
| 17.59 | 528 | foule (variante=murmure, duree_s=2.2, gain_db=-12) | foule : « murmure », « oh », « rires », « acclamation » | -21.0 LU |
| 19.75 | 592 | ding (hz=1568, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 20.10 | 603 | bois (gain_db=-2) | barrière de bois qui éclate | -9.0 LU |
| 20.13 | 604 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 20.28 | 608 | whoosh (gain_db=-5) | souffle filé de gauche à droite (panoramique, transition rapide) | -14.0 LU |
| 20.48 | 614 | raclement (duree_s=1.8, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 20.58 | 617 | foule (variante=acclamation, duree_s=2.6, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 21.95 | 659 | foule (variante=acclamation, duree_s=1.2, gain_db=-5) | foule : « murmure », « oh », « rires », « acclamation » | -14.0 LU |
| 24.35 | 730 | forge (gain_db=-6) | foyer de forge qui s'embrase (souffle, braises, enclume) | -14.0 LU |
| 24.75 | 742 | whoosh (gain_db=-3) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 24.80 | 744 | forge (gain_db=-4) | foyer de forge qui s'embrase (souffle, braises, enclume) | -12.0 LU |
| 25.15 | 755 | forge (gain_db=-6) | foyer de forge qui s'embrase (souffle, braises, enclume) | -14.0 LU |
| 25.20 | 756 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 25.25 | 757 | forge (gain_db=-1) | foyer de forge qui s'embrase (souffle, braises, enclume) | -9.0 LU |
| 25.30 | 759 | foule (variante=oh, duree_s=0.9, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 25.60 | 768 | forge (gain_db=-1) | foyer de forge qui s'embrase (souffle, braises, enclume) | -9.0 LU |
| 25.60 | 768 | impact (gain_db=-7) | choc sourd + craquement (secousse de caméra) | -12.0 LU |
| 26.05 | 781 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 26.50 | 795 | forge (gain_db=-1) | foyer de forge qui s'embrase (souffle, braises, enclume) | -9.0 LU |
| 26.50 | 795 | impact (gain_db=-7) | choc sourd + craquement (secousse de caméra) | -12.0 LU |
| 26.66 | 800 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 27.11 | 813 | forge (gain_db=1) | foyer de forge qui s'embrase (souffle, braises, enclume) | -7.0 LU |
| 27.11 | 813 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 27.31 | 819 | foule (variante=oh, duree_s=1.2, gain_db=-7) | foule : « murmure », « oh », « rires », « acclamation » | -16.0 LU |
| 28.31 | 849 | bouillir (duree_s=1.4, gain_db=-8) | eau qui se met à bouillir (« duree_s ») : bulles qui grossissent, sifflement | -18.0 LU |
| 28.66 | 860 | ding (hz=1568, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 28.76 | 863 | ding (hz=1319, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 28.86 | 866 | ding (hz=1175, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 28.96 | 869 | ding (hz=988, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 29.06 | 872 | ding (hz=880, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 29.16 | 875 | ding (hz=740, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 29.56 | 887 | tremble (duree_s=0.9, gain_db=-8) | plafond qui craque et tremble (« duree_s ») | -17.0 LU |
| 30.47 | 914 | extinction (gain_db=-8) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -14.0 LU |
| 30.62 | 919 | chute (gain_db=-9) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -14.0 LU |
| 30.98 | 930 | ombre (duree_s=2.6, gain_db=-3) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -10.0 LU |
| 31.18 | 936 | forge (gain_db=-1) | foyer de forge qui s'embrase (souffle, braises, enclume) | -9.0 LU |
| 31.33 | 940 | whoosh (gain_db=-3) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 31.83 | 955 | ombre (duree_s=1.9, gain_db=-1) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -8.0 LU |
| 31.96 | 959 | foule (variante=oh, duree_s=1.4, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 32.76 | 983 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 33.89 | 1017 | forge (gain_db=-4) | foyer de forge qui s'embrase (souffle, braises, enclume) | -12.0 LU |
| 34.13 | 1024 | ding (hz=2349, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 34.62 | 1039 | ding (hz=3136, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 35.66 | 1070 | ding (hz=4186, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 36.12 | 1084 | ombre (duree_s=3.2, gain_db=-4) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -11.0 LU |
| 39.33 | 1180 | ombre (duree_s=2.0, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 42.44 | 1273 | ding (hz=1568, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 44.24 | 1327 | ombre (duree_s=2.6, gain_db=-1) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -8.0 LU |
| 44.28 | 1329 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 44.65 | 1339 | raclement (duree_s=0.8, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 45.11 | 1353 | ding (hz=523, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 45.24 | 1357 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 45.31 | 1359 | ding (hz=587, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 45.41 | 1362 | foule (variante=oh, duree_s=1.5, gain_db=-3) | foule : « murmure », « oh », « rires », « acclamation » | -12.0 LU |
| 45.51 | 1365 | ding (hz=659, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 45.71 | 1371 | ding (hz=698, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 45.91 | 1377 | ding (hz=784, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 46.11 | 1383 | ding (hz=880, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 46.16 | 1385 | foule (variante=acclamation, duree_s=1.3, gain_db=-7) | foule : « murmure », « oh », « rires », « acclamation » | -16.0 LU |
| 46.93 | 1408 | ombre (duree_s=1.6, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 48.42 | 1453 | whoosh (gain_db=-1) | souffle filé de gauche à droite (panoramique, transition rapide) | -10.0 LU |
| 48.52 | 1456 | forge (gain_db=-3) | foyer de forge qui s'embrase (souffle, braises, enclume) | -11.0 LU |
| 48.82 | 1465 | ombre (duree_s=1.2, gain_db=-3) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -10.0 LU |
| 49.49 | 1485 | whoosh (gain_db=-3) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 49.74 | 1492 | forge (gain_db=-4) | foyer de forge qui s'embrase (souffle, braises, enclume) | -12.0 LU |
| 50.34 | 1510 | impact (gain_db=0) | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 50.36 | 1511 | ombre (duree_s=1.0, gain_db=-5) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -12.0 LU |
| 50.42 | 1513 | extinction (gain_db=1) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -5.0 LU |
| 50.52 | 1516 | chute (gain_db=-6) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -11.0 LU |
| 51.51 | 1545 | ding (hz=392, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 52.81 | 1584 | ombre (duree_s=0.6, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 53.19 | 1596 | ding (hz=2093, gain_db=-5) | clochette accordée sur la tonique (idée, bonne réponse) | -13.0 LU |
| 53.21 | 1596 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 53.36 | 1601 | ombre (duree_s=0.9, gain_db=-5) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -12.0 LU |
| 54.01 | 1620 | whoosh (gain_db=-2) | souffle filé de gauche à droite (panoramique, transition rapide) | -11.0 LU |
| 54.31 | 1629 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 54.33 | 1630 | ding (hz=2349, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 54.73 | 1642 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 54.75 | 1642 | ombre (duree_s=0.5, gain_db=-6) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -13.0 LU |
| 54.93 | 1648 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 55.19 | 1656 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 55.23 | 1657 | ding (hz=2637, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 55.23 | 1657 | ombre (duree_s=0.9, gain_db=-1) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -8.0 LU |
| 55.23 | 1657 | foudre (duree_s=0.3, gain_db=-8) | foudre qui file (crépitement, grésillement, claquement) | -17.0 LU |
| 55.28 | 1658 | foule (variante=oh, duree_s=1.0, gain_db=-4) | foule : « murmure », « oh », « rires », « acclamation » | -13.0 LU |
| 55.53 | 1666 | bois (gain_db=2) | barrière de bois qui éclate | -5.0 LU |
| 55.55 | 1666 | impact (gain_db=3) | choc sourd + craquement (secousse de caméra) | -2.0 LU |
| 55.62 | 1669 | verre (duree_s=1.0, gain_db=-12) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -22.0 LU |
| 55.72 | 1672 | chute (gain_db=-5) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -10.0 LU |
| 55.87 | 1676 | raclement (duree_s=0.6, gain_db=-9) | semelles traînées sur la pierre (« duree_s ») | -21.0 LU |
| 57.20 | 1716 | ding (hz=1568, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 58.54 | 1756 | ding (hz=2093, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 58.88 | 1766 | ding (hz=2637, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 59.49 | 1785 | ombre (duree_s=1.2, gain_db=-10) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -17.0 LU |
| 60.13 | 1804 | ombre (duree_s=1.9, gain_db=-3) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -10.0 LU |
| 60.34 | 1810 | raclement (duree_s=0.7, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 61.08 | 1832 | ding (hz=1568, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 61.38 | 1841 | ding (hz=1175, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 61.83 | 1855 | ombre (duree_s=2.4, gain_db=-4) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -11.0 LU |
| 64.33 | 1930 | extinction (gain_db=-2) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -8.0 LU |
| 64.63 | 1939 | extinction (gain_db=-13) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -19.0 LU |
| 64.90 | 1947 | extinction (gain_db=-13) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -19.0 LU |
| 65.17 | 1955 | extinction (gain_db=-13) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -19.0 LU |
| 65.40 | 1962 | ombre (duree_s=1.6, gain_db=-2) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -9.0 LU |
| 65.44 | 1963 | extinction (gain_db=-13) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -19.0 LU |
| 65.79 | 1974 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-16.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 82.2 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 16.4 LU, 10e centile 6.7 LU, minimum -3.2 LU.
- Bruitages : -27.2 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -2.8 dBTP.
- Durées des mp3 : musique.mp3 66.242 s, bruitages.mp3 66.242 s (vidéo 66.242 s).
