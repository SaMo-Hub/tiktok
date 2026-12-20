# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **80 bpm**, graine 2121, 77.44 s, calcul 7 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-77.44 | 0.00-77.44 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | whoosh (duree_s=3.4, gain_db=-20) | souffle filé de gauche à droite (panoramique, transition rapide) | -29.0 LU |
| 0.30 | 9 | vague (duree_s=2.6, gain_db=-21) | vague lancée (« duree_s ») : monte, déferle, ruisselle | -30.0 LU |
| 1.40 | 42 | whoosh (duree_s=2.8, gain_db=-23, sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -32.0 LU |
| 3.31 | 99 | whoosh (duree_s=0.5, gain_db=-17) | souffle filé de gauche à droite (panoramique, transition rapide) | -26.0 LU |
| 4.78 | 143 | ding (hz=784, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 5.42 | 163 | whoosh (duree_s=2.6, gain_db=-25) | souffle filé de gauche à droite (panoramique, transition rapide) | -34.0 LU |
| 7.40 | 222 | ding (hz=659, gain_db=-19) | clochette accordée sur la tonique (idée, bonne réponse) | -27.0 LU |
| 7.96 | 239 | whoosh (duree_s=0.7, gain_db=-17) | souffle filé de gauche à droite (panoramique, transition rapide) | -26.0 LU |
| 8.61 | 258 | eau (duree_s=5.0, gain_db=-24) | filet d'eau versé dans un seau (« duree_s ») | -34.0 LU |
| 10.87 | 326 | whoosh (duree_s=0.35, gain_db=-18) | souffle filé de gauche à droite (panoramique, transition rapide) | -27.0 LU |
| 11.20 | 336 | whoosh (duree_s=0.5, gain_db=-13, sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -22.0 LU |
| 11.72 | 352 | pop (gain_db=-11) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -19.0 LU |
| 11.76 | 353 | ding (hz=1319, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 13.39 | 402 | whoosh (duree_s=0.8, gain_db=-18) | souffle filé de gauche à droite (panoramique, transition rapide) | -27.0 LU |
| 13.64 | 409 | ding (hz=1568, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 14.16 | 425 | whoosh (duree_s=0.7, gain_db=-17) | souffle filé de gauche à droite (panoramique, transition rapide) | -26.0 LU |
| 14.71 | 441 | gratte (gain_db=-22) | grattage (ticket à gratter, ongle, crayon) | -30.0 LU |
| 15.03 | 451 | gratte (gain_db=-23) | grattage (ticket à gratter, ongle, crayon) | -31.0 LU |
| 15.35 | 460 | gratte (gain_db=-22) | grattage (ticket à gratter, ongle, crayon) | -30.0 LU |
| 15.66 | 470 | gratte (gain_db=-23) | grattage (ticket à gratter, ongle, crayon) | -31.0 LU |
| 15.98 | 480 | gratte (gain_db=-22) | grattage (ticket à gratter, ongle, crayon) | -30.0 LU |
| 16.29 | 489 | whoosh (duree_s=0.8, gain_db=-23) | souffle filé de gauche à droite (panoramique, transition rapide) | -32.0 LU |
| 17.88 | 536 | papier (variante=froisse, gain_db=-9) | papier : « feuille » (glissé + claquement) ou « froisse » | -17.0 LU |
| 17.89 | 537 | impact (gain_db=-19) | choc sourd + craquement (secousse de caméra) | -24.0 LU |
| 17.96 | 539 | whoosh (duree_s=0.4, gain_db=-20, sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -29.0 LU |
| 19.12 | 574 | gratte (gain_db=-24) | grattage (ticket à gratter, ongle, crayon) | -32.0 LU |
| 19.26 | 578 | gratte (gain_db=-24) | grattage (ticket à gratter, ongle, crayon) | -32.0 LU |
| 19.32 | 580 | ding (hz=494, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 19.40 | 582 | gratte (gain_db=-24) | grattage (ticket à gratter, ongle, crayon) | -32.0 LU |
| 19.54 | 586 | gratte (gain_db=-24) | grattage (ticket à gratter, ongle, crayon) | -32.0 LU |
| 19.68 | 590 | gratte (gain_db=-24) | grattage (ticket à gratter, ongle, crayon) | -32.0 LU |
| 20.55 | 616 | papier (variante=froisse, gain_db=-17) | papier : « feuille » (glissé + claquement) ou « froisse » | -25.0 LU |
| 21.35 | 640 | ding (hz=659, gain_db=-20) | clochette accordée sur la tonique (idée, bonne réponse) | -28.0 LU |
| 23.43 | 703 | rue (duree_s=2.2, gain_db=-14) | rue animée au loin (passants, oiseaux, marteau) ; « duree_s » | -32.0 LU |
| 23.73 | 712 | ding (hz=2093, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 24.82 | 744 | ombre (duree_s=3.6, gain_db=-23) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -30.0 LU |
| 27.77 | 833 | ding (hz=523, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 28.90 | 867 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 28.97 | 869 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 29.04 | 871 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 29.80 | 894 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 29.87 | 896 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 29.89 | 897 | grincement (gain_db=-20) | porte ou trappe qui grince | -28.0 LU |
| 29.94 | 898 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 30.70 | 921 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 30.77 | 923 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 30.84 | 925 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 31.11 | 933 | whoosh (duree_s=3.0, gain_db=-24) | souffle filé de gauche à droite (panoramique, transition rapide) | -33.0 LU |
| 31.60 | 948 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 31.67 | 950 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 31.74 | 952 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 32.50 | 975 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 32.57 | 977 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 32.64 | 979 | ding (hz=4400, gain_db=-31) | clochette accordée sur la tonique (idée, bonne réponse) | -39.0 LU |
| 34.73 | 1042 | impact (gain_db=-12) | choc sourd + craquement (secousse de caméra) | -17.0 LU |
| 34.76 | 1043 | coulisse (variante=monte, gain_db=-18) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -27.0 LU |
| 36.21 | 1086 | ding (hz=1568, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 37.18 | 1115 | whoosh (duree_s=1.6, gain_db=-24) | souffle filé de gauche à droite (panoramique, transition rapide) | -33.0 LU |
| 39.10 | 1173 | impact (gain_db=-17) | choc sourd + craquement (secousse de caméra) | -22.0 LU |
| 39.12 | 1174 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 39.60 | 1188 | impact (gain_db=-18) | choc sourd + craquement (secousse de caméra) | -23.0 LU |
| 39.62 | 1189 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 39.68 | 1190 | papier (variante=froisse, gain_db=-16) | papier : « feuille » (glissé + claquement) ou « froisse » | -24.0 LU |
| 40.10 | 1203 | impact (gain_db=-17) | choc sourd + craquement (secousse de caméra) | -22.0 LU |
| 40.12 | 1204 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 40.24 | 1207 | grincement (gain_db=-19) | porte ou trappe qui grince | -27.0 LU |
| 40.60 | 1218 | impact (gain_db=-18) | choc sourd + craquement (secousse de caméra) | -23.0 LU |
| 40.62 | 1219 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 41.10 | 1233 | impact (gain_db=-17) | choc sourd + craquement (secousse de caméra) | -22.0 LU |
| 41.12 | 1234 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 41.13 | 1234 | whoosh (duree_s=1.0, gain_db=-22) | souffle filé de gauche à droite (panoramique, transition rapide) | -31.0 LU |
| 42.77 | 1283 | pop (gain_db=-12) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -20.0 LU |
| 42.87 | 1286 | ding (hz=1319, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 44.76 | 1343 | boing (gain_db=-18) | ressort de dessin animé | -26.0 LU |
| 45.39 | 1362 | whoosh (duree_s=0.5, gain_db=-17) | souffle filé de gauche à droite (panoramique, transition rapide) | -26.0 LU |
| 45.41 | 1362 | impact (gain_db=-27) | choc sourd + craquement (secousse de caméra) | -32.0 LU |
| 45.61 | 1368 | impact (gain_db=-27) | choc sourd + craquement (secousse de caméra) | -32.0 LU |
| 45.81 | 1374 | impact (gain_db=-27) | choc sourd + craquement (secousse de caméra) | -32.0 LU |
| 46.05 | 1381 | pop (gain_db=-13) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -21.0 LU |
| 46.09 | 1383 | ding (hz=2093, gain_db=-15) | clochette accordée sur la tonique (idée, bonne réponse) | -23.0 LU |
| 46.28 | 1389 | whoosh (duree_s=0.5, gain_db=-17, sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -26.0 LU |
| 46.88 | 1406 | ding (hz=1568, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 46.99 | 1410 | ding (hz=1976, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 47.80 | 1434 | rue (duree_s=6.115999999999998, gain_db=-10) | rue animée au loin (passants, oiseaux, marteau) ; « duree_s » | -28.0 LU |
| 51.22 | 1536 | pop (gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 51.56 | 1547 | gratte (gain_db=-21) | grattage (ticket à gratter, ongle, crayon) | -29.0 LU |
| 52.56 | 1577 | pieces (n=2, gain_db=-13) | pièces posées sur une table (« n ») : tintements, petit roulement | -25.0 LU |
| 52.71 | 1581 | ding (hz=2349, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 54.41 | 1632 | papier (variante=froisse, gain_db=-15) | papier : « feuille » (glissé + claquement) ou « froisse » | -23.0 LU |
| 54.94 | 1648 | whoosh (duree_s=3.0, gain_db=-24) | souffle filé de gauche à droite (panoramique, transition rapide) | -33.0 LU |
| 56.47 | 1694 | whoosh (duree_s=4.2, gain_db=-22) | souffle filé de gauche à droite (panoramique, transition rapide) | -31.0 LU |
| 56.85 | 1706 | gratte (gain_db=-23) | grattage (ticket à gratter, ongle, crayon) | -31.0 LU |
| 57.27 | 1718 | gratte (gain_db=-23) | grattage (ticket à gratter, ongle, crayon) | -31.0 LU |
| 57.45 | 1724 | papier (variante=froisse, gain_db=-18) | papier : « feuille » (glissé + claquement) ou « froisse » | -26.0 LU |
| 57.70 | 1731 | gratte (gain_db=-23) | grattage (ticket à gratter, ongle, crayon) | -31.0 LU |
| 58.12 | 1743 | gratte (gain_db=-23) | grattage (ticket à gratter, ongle, crayon) | -31.0 LU |
| 58.42 | 1753 | ding (hz=659, gain_db=-19) | clochette accordée sur la tonique (idée, bonne réponse) | -27.0 LU |
| 58.53 | 1756 | gratte (gain_db=-23) | grattage (ticket à gratter, ongle, crayon) | -31.0 LU |
| 58.95 | 1769 | gratte (gain_db=-23) | grattage (ticket à gratter, ongle, crayon) | -31.0 LU |
| 59.38 | 1781 | gratte (gain_db=-23) | grattage (ticket à gratter, ongle, crayon) | -31.0 LU |
| 60.02 | 1801 | whoosh (duree_s=1.2, gain_db=-17) | souffle filé de gauche à droite (panoramique, transition rapide) | -26.0 LU |
| 61.09 | 1833 | papier (variante=froisse, gain_db=-14) | papier : « feuille » (glissé + claquement) ou « froisse » | -22.0 LU |
| 61.12 | 1834 | pop (gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 63.25 | 1898 | ding (hz=988, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 64.10 | 1923 | ding (hz=1568, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 65.31 | 1959 | whoosh (duree_s=2.2, gain_db=-23) | souffle filé de gauche à droite (panoramique, transition rapide) | -32.0 LU |
| 66.58 | 1997 | ding (hz=1319, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 67.87 | 2036 | whoosh (duree_s=1.8, gain_db=-20) | souffle filé de gauche à droite (panoramique, transition rapide) | -29.0 LU |
| 68.17 | 2045 | pop (gain_db=-19) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -27.0 LU |
| 68.29 | 2049 | pop (gain_db=-20) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -28.0 LU |
| 68.41 | 2052 | pop (gain_db=-21) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -29.0 LU |
| 68.53 | 2056 | pop (gain_db=-22) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -30.0 LU |
| 69.07 | 2072 | whoosh (duree_s=2.0, gain_db=-18) | souffle filé de gauche à droite (panoramique, transition rapide) | -27.0 LU |
| 69.53 | 2086 | ding (hz=2349, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 70.18 | 2105 | whoosh (duree_s=2.4, gain_db=-24) | souffle filé de gauche à droite (panoramique, transition rapide) | -33.0 LU |
| 70.63 | 2119 | papier (variante=froisse, gain_db=-21) | papier : « feuille » (glissé + claquement) ou « froisse » | -29.0 LU |
| 73.59 | 2208 | ding (hz=659, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 75.43 | 2263 | ding (hz=1568, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 75.57 | 2267 | ding (hz=1976, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 76.69 | 2301 | ombre (duree_s=1.8, gain_db=-6) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -13.0 LU |
| 76.69 | 2301 | impact (gain_db=-13) | choc sourd + craquement (secousse de caméra) | -18.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-16.4 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 82.6 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 30.0 LU, 10e centile 21.3 LU, minimum 14.6 LU.
- Bruitages : -41.2 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -15.4 dBTP.
- Durées des mp3 : musique.mp3 77.442 s, bruitages.mp3 77.442 s (vidéo 77.442 s).
