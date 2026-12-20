# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **si mineur**, **100 bpm**, graine 163, 68.04 s, calcul 19 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-5.21 | 0.00-5.40 | si mineur | 3 | i III V7 | -18.2 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 2 | revelation | 5.21-10.48 | 5.40-10.20 | ré majeur | 2 | I I | -18.7 (parole) | 6 notes, 1 hors accord (toutes résolues) |
| 3 | comique | 10.48-17.07 | 10.20-16.80 | ré majeur | 3 | I vi I | -18.2 (parole) | 18 notes, 5 hors accord (toutes résolues) |
| 4 | enquete | 17.07-26.93 | 16.80-27.00 | si mineur | 5 | i VI iv V7 i | -18.0 (parole) | 16 notes, 3 hors accord (toutes résolues) |
| 5 | calme | 26.93-33.72 | 27.00-33.60 | ré majeur | 3 | I IV I | -18.7 (parole) | 9 notes, 2 hors accord (toutes résolues) |
| 6 | comique | 33.72-38.59 | 33.60-38.40 | ré majeur | 2 | I I | -18.4 (parole) | 14 notes, 4 hors accord (toutes résolues) |
| 7 | revers | 38.59-46.35 | 38.40-46.20 | si mineur | 4 | i iv i V7 | -18.1 (parole) | 11 notes, 0 hors accord (toutes résolues) |
| 8 | tension | 46.35-58.62 | 46.20-58.80 | si mineur | 6 | i bII i bII VI V7 | -18.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | revelation | 58.62-66.24 | 58.80-66.24 | ré majeur | 3 | I V I | -18.3 (parole) | 9 notes, 2 hors accord (toutes résolues) |
| 10 | final | 66.24-68.04 | 66.24-68.04 | ré majeur | 1 | I | -19.9 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (si mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 5.40 | 162 | révélation (ré majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 7.09 | 213 | stab : accord percuté I (ré majeur) |
| 10.20 | 306 | comique (ré majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 16.80 | 504 | enquête (si mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 27.00 | 810 | calme (ré majeur) : nappe chaude, basse pizz, vibraphone |
| 33.60 | 1008 | comique (ré majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 38.40 | 1152 | revers (si mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 46.20 | 1386 | tension (si mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 52.68 | 1580 | stab : accord percuté i (si mineur) |
| 58.80 | 1764 | révélation (ré majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 61.66 | 1850 | stab : accord percuté V (ré majeur) |
| 61.80 | 1854 | montee : montée de 1.2 s vers 61.80 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 66.24 | 1987 | final (ré majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.85 | 26 | pop (hauteur=1.4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 2.00 | 60 | pop (hauteur=1.5) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 2.74 | 82 | pop (hauteur=1.4, gain_db=-3) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 2.75 | 82 | gratte (duree_s=0.9, gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -14.0 LU |
| 2.86 | 86 | pop (hauteur=1.6, gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 2.98 | 89 | pop (hauteur=1.3, gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 3.10 | 93 | pop (hauteur=1.7, gain_db=-5) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -13.0 LU |
| 3.45 | 104 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 6.15 | 184 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 7.20 | 216 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 8.05 | 242 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 9.86 | 296 | tampon | coup de tampon sur un document | -6.0 LU |
| 11.12 | 334 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 13.60 | 408 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 14.55 | 436 | tictac (duree_s=1.4) | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 16.10 | 483 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 16.25 | 488 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 17.00 | 510 | whoosh (sens=bas) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 17.25 | 518 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 17.30 | 519 | gratte (duree_s=0.4) | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 18.02 | 541 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 21.34 | 640 | tictac (duree_s=1.4) | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 23.40 | 702 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 23.60 | 708 | foule (variante=oh, duree_s=1.2, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 24.90 | 747 | gratte (duree_s=1.0, gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -14.0 LU |
| 25.25 | 758 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 26.90 | 807 | whoosh (sens=bas) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 27.12 | 814 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 27.16 | 815 | gratte (duree_s=0.4) | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 27.94 | 838 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 30.70 | 921 | pop (hauteur=0.8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 32.00 | 960 | pop (hauteur=1.6, gain_db=-3) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 33.15 | 994 | ding (hz=990) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 33.95 | 1019 | gratte (duree_s=1.2, gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -14.0 LU |
| 35.00 | 1050 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 38.00 | 1140 | foule (variante=rires, duree_s=1.0, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 38.55 | 1156 | whoosh (sens=bas) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 38.78 | 1163 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 38.82 | 1165 | gratte (duree_s=0.4) | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 39.72 | 1192 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 43.22 | 1297 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 43.82 | 1315 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 44.56 | 1337 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 45.46 | 1364 | ding (hz=1760) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 46.40 | 1392 | gratte (duree_s=1.6, gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -14.0 LU |
| 49.35 | 1480 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 49.98 | 1499 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 50.00 | 1500 | gratte (duree_s=0.6, gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -14.0 LU |
| 50.95 | 1528 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 52.68 | 1580 | ding (hz=660) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 52.98 | 1589 | ding (hz=523) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 54.20 | 1626 | whoosh (sens=haut) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 55.95 | 1678 | tampon | coup de tampon sur un document | -6.0 LU |
| 59.95 | 1798 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 61.68 | 1850 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 61.75 | 1852 | pop (hauteur=1.4, gain_db=-3) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 61.85 | 1856 | pop (hauteur=1.6, gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 61.95 | 1858 | pop (hauteur=1.3, gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 62.05 | 1862 | pop (hauteur=1.7, gain_db=-5) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -13.0 LU |
| 62.10 | 1863 | foule (variante=oh, duree_s=1.2, gain_db=-9) | foule : « murmure », « oh », « rires », « acclamation » | -18.0 LU |
| 62.15 | 1864 | pop (hauteur=1.5, gain_db=-5) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -13.0 LU |
| 65.35 | 1960 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 65.40 | 1962 | ding (hz=1568) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 67.55 | 2026 | pop (hauteur=1.4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 67.60 | 2028 | gratte (duree_s=0.4, gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -14.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.2 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.2 LUFS intégré ; **-37.7 LUFS pendant la parole** (écart 19.5 LU), -34.9 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.9 LU, 10e centile 7.3 LU, minimum -1.0 LU.
- Bruitages : -27.8 LUFS intégré. Crêtes : musique -20.0 dBTP, bruitages -4.1 dBTP.
- Durées des mp3 : musique.mp3 68.044 s, bruitages.mp3 68.044 s (vidéo 68.044 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.6 LU (gain +3.0 dB, limiteur 0.7 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 3.6 LU, crête -1.2 dBFS.
