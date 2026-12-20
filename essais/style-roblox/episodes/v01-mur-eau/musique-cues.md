# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré majeur**, **84 bpm**, graine 1526, 108.50 s, calcul 17 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | calme | 0.00-10.21 | 0.00-10.21 | ré majeur | 4 | I vi IV I | -17.9 (parole) | 11 notes, 1 hors accord (toutes résolues) |
| 2 | comique | 10.21-21.86 | 10.21-21.86 | ré majeur | 4 | I I V7 I | -22.1 (parole) | 19 notes, 7 hors accord (toutes résolues) |
| 3 | calme | 21.86-39.45 | 21.86-39.45 | ré majeur | 7 | I vi IV V I vi I | -19.0 (parole) | 20 notes, 2 hors accord (toutes résolues) |
| 4 | calme | 39.45-57.09 | 39.45-57.09 | ré majeur | 7 | I vi IV V I vi I | -20.3 (parole) | 20 notes, 2 hors accord (toutes résolues) |
| 5 | revelation | 57.09-64.46 | 57.09-64.46 | ré majeur | 3 | IV V I | -21.9 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 6 | tension | 64.46-76.90 | 64.46-76.90 | si mineur | 5 | i i bII i V7 | -21.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | mystere | 76.90-78.97 | 76.90-78.97 | si mineur | 1 | i | -22.6 (section) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | mystere | 78.97-87.75 | 78.97-87.75 | si mineur | 3 | i III V7 | -26.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | tension | 87.75-100.68 | 87.75-100.68 | si mineur | 5 | i i bII i V7 | -20.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 10 | tension | 100.68-104.82 | 100.68-104.96 | si mineur | 2 | i V7 | -16.0 (section) | 0 notes, 0 hors accord (toutes résolues) |
| 11 | silence | 104.82-105.80 | 104.96-105.80 | | | | | |
| 12 | silence | 105.80-108.50 | 105.80-108.50 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | calme (ré majeur) : nappe chaude, basse pizz, vibraphone |
| 8.30 | 249 | stab : accord percuté IV (ré majeur) |
| 10.21 | 306 | comique (ré majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 21.86 | 656 | calme (ré majeur) : nappe chaude, basse pizz, vibraphone |
| 39.45 | 1184 | calme (ré majeur) : nappe chaude, basse pizz, vibraphone |
| 57.09 | 1713 | révélation (ré majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 64.46 | 1934 | stab : accord percuté i (si mineur) |
| 64.46 | 1934 | tension (si mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 66.36 | 1991 | stab : accord percuté i (si mineur) |
| 76.90 | 2307 | mystère (si mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 78.03 | 2341 | stab : accord percuté i (si mineur) |
| 78.97 | 2369 | mystère (si mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 87.75 | 2633 | montee : montée de 2.0 s vers 87.75 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 87.75 | 2633 | tension (si mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 100.68 | 3020 | tension (si mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 104.82 | 3145 | stop : coupe nette, reprise à 104.96 s |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 8.26 | 248 | eau (duree_s=1.6, gain_db=-3) | filet d'eau versé dans un seau (« duree_s ») | -13.0 LU |
| 9.30 | 279 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 10.16 | 305 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 14.40 | 432 | eau (duree_s=7.465, gain_db=-15) | filet d'eau versé dans un seau (« duree_s ») | -25.0 LU |
| 16.86 | 506 | pop (gain_db=-12) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -20.0 LU |
| 21.05 | 632 | boing (gain_db=-14) | ressort de dessin animé | -22.0 LU |
| 26.01 | 780 | eau (duree_s=9.46, gain_db=-16) | filet d'eau versé dans un seau (« duree_s ») | -26.0 LU |
| 32.56 | 977 | gratte (gain_db=-8) | grattage (ticket à gratter, ongle, crayon) | -16.0 LU |
| 32.91 | 987 | gratte (gain_db=-8) | grattage (ticket à gratter, ongle, crayon) | -16.0 LU |
| 33.02 | 991 | gratte (gain_db=-9) | grattage (ticket à gratter, ongle, crayon) | -17.0 LU |
| 34.30 | 1029 | pop (gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |
| 34.42 | 1033 | pop (gain_db=-10) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -18.0 LU |
| 34.49 | 1035 | pop (gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |
| 35.42 | 1063 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 37.40 | 1122 | whoosh (sens=droite, gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 42.06 | 1262 | pop (gain_db=-13) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -21.0 LU |
| 42.15 | 1265 | pop (gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 42.24 | 1267 | pop (gain_db=-15) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -23.0 LU |
| 43.01 | 1290 | pop (gain_db=-9.0) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -17.0 LU |
| 43.14 | 1294 | pop (gain_db=-9.6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -17.6 LU |
| 43.27 | 1298 | pop (gain_db=-10.2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -18.2 LU |
| 43.40 | 1302 | pop (gain_db=-10.8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -18.8 LU |
| 43.53 | 1306 | pop (gain_db=-11.4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -19.4 LU |
| 43.66 | 1310 | pop (gain_db=-12.0) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -20.0 LU |
| 43.79 | 1314 | pop (gain_db=-12.6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -20.6 LU |
| 44.51 | 1335 | tictac (duree_s=1.4, gain_db=-14) | horloge (tic-tac, 2 par seconde) | -25.0 LU |
| 46.81 | 1404 | pop (gain_db=-13) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -21.0 LU |
| 46.90 | 1407 | pop (gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 46.99 | 1410 | pop (gain_db=-15) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -23.0 LU |
| 50.69 | 1521 | pop (gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |
| 50.79 | 1524 | pop (gain_db=-9) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -17.0 LU |
| 50.81 | 1524 | pop (gain_db=-9) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -17.0 LU |
| 51.02 | 1531 | pop (gain_db=-10) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -18.0 LU |
| 51.90 | 1557 | pop (gain_db=-13) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -21.0 LU |
| 51.99 | 1560 | pop (gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 52.08 | 1562 | pop (gain_db=-15) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -23.0 LU |
| 58.56 | 1757 | ding (hz=1568, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 61.23 | 1837 | ding (hz=1318, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 66.42 | 1992 | papier (variante=feuille, gain_db=-10) | papier : « feuille » (glissé + claquement) ou « froisse » | -18.0 LU |
| 70.89 | 2127 | tampon (gain_db=-10) | coup de tampon sur un document | -16.0 LU |
| 71.59 | 2148 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 73.72 | 2211 | impact (gain_db=-14) | choc sourd + craquement (secousse de caméra) | -19.0 LU |
| 76.93 | 2308 | pop (gain_db=-13) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -21.0 LU |
| 77.02 | 2311 | pop (gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 77.11 | 2313 | pop (gain_db=-15) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -23.0 LU |
| 79.07 | 2372 | whoosh (sens=gauche, gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 80.32 | 2410 | raclement (duree_s=0.9, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 82.02 | 2461 | pop (gain_db=-13) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -21.0 LU |
| 82.11 | 2463 | pop (gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 82.20 | 2466 | pop (gain_db=-15) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -23.0 LU |
| 84.27 | 2528 | pop (gain_db=-13) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -21.0 LU |
| 84.36 | 2531 | pop (gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 84.45 | 2534 | pop (gain_db=-15) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -23.0 LU |
| 90.73 | 2722 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 92.12 | 2764 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 93.43 | 2803 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 97.51 | 2925 | pop (gain_db=-13) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -21.0 LU |
| 97.60 | 2928 | pop (gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 97.69 | 2931 | pop (gain_db=-15) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -23.0 LU |
| 100.71 | 3021 | pop (gain_db=-13) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -21.0 LU |
| 100.80 | 3024 | pop (gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 100.84 | 3025 | impact (gain_db=-16.0) | choc sourd + craquement (secousse de caméra) | -21.0 LU |
| 100.89 | 3027 | pop (gain_db=-15) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -23.0 LU |
| 101.59 | 3048 | impact (gain_db=-15.4) | choc sourd + craquement (secousse de caméra) | -20.4 LU |
| 102.25 | 3068 | impact (gain_db=-14.8) | choc sourd + craquement (secousse de caméra) | -19.8 LU |
| 102.31 | 3069 | ombre (duree_s=2.6169999999999902, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 102.41 | 3072 | impact (gain_db=-14.2) | choc sourd + craquement (secousse de caméra) | -19.2 LU |
| 102.96 | 3089 | impact (gain_db=-13.6) | choc sourd + craquement (secousse de caméra) | -18.6 LU |
| 103.32 | 3099 | impact (gain_db=-13.0) | choc sourd + craquement (secousse de caméra) | -18.0 LU |
| 104.02 | 3120 | impact (gain_db=-12.4) | choc sourd + craquement (secousse de caméra) | -17.4 LU |
| 104.47 | 3134 | impact (gain_db=-11.8) | choc sourd + craquement (secousse de caméra) | -16.8 LU |
| 104.74 | 3142 | ombre (duree_s=0.3, gain_db=-4) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -11.0 LU |
| 105.90 | 3177 | ding (hz=1318, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 105.90 | 3177 | ding (hz=1975, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.3 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -38.6 LUFS intégré ; **-39.7 LUFS pendant la parole** (écart 22.4 LU), -37.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 22.4 LU, 10e centile 16.7 LU, minimum 3.2 LU.
- Bruitages : -36.2 LUFS intégré. Crêtes : musique -21.1 dBTP, bruitages -10.7 dBTP.
- Durées des mp3 : musique.mp3 108.503 s, bruitages.mp3 108.503 s (vidéo 108.503 s).
