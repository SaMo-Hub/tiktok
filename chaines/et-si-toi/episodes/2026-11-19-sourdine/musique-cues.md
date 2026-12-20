# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol mineur**, **104 bpm**, graine 319, 71.18 s, calcul 16 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-4.13 | 0.00-4.04 | sol mineur | 2 | i i | -19.3 (parole) | 6 notes, 1 hors accord (toutes résolues) |
| 2 | revelation | 4.13-11.71 | 4.04-11.54 | sib majeur | 4 | IV V iii I | -18.8 (parole) | 9 notes, 0 hors accord (toutes résolues) |
| 3 | revers | 11.71-15.63 | 11.54-15.58 | sol mineur | 2 | i V7 | -19.2 (parole) | 3 notes, 0 hors accord (toutes résolues) |
| 4 | comique | 15.63-32.32 | 15.58-32.31 | sib majeur | 8 | I IV I V7 I IV V7 I | -18.4 (parole) | 34 notes, 8 hors accord (toutes résolues) |
| 5 | enquete | 32.32-37.68 | 32.31-37.50 | sol mineur | 3 | i i i | -18.5 (parole) | 11 notes, 2 hors accord (toutes résolues) |
| 6 | calme | 37.68-45.66 | 37.50-45.58 | sib majeur | 4 | I iii IV I | -18.8 (parole) | 11 notes, 2 hors accord (toutes résolues) |
| 7 | revers | 45.66-52.51 | 45.58-52.50 | sol mineur | 3 | i VII V7 | -19.0 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 8 | tension | 52.51-61.73 | 52.50-61.73 | sol mineur | 4 | i bII i V7 | -18.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | calme | 61.73-69.20 | 61.73-69.20 | sib majeur | 4 | I iii IV I | -18.5 (parole) | 10 notes, 2 hors accord (toutes résolues) |
| 10 | mystere | 69.20-71.18 | 69.20-71.18 | sol mineur | 1 | i | -20.2 (section) | 3 notes, 1 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (sol mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 4.04 | 121 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 11.42 | 343 | stab : accord percuté I (sib majeur) |
| 11.54 | 346 | revers (sol mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 15.58 | 467 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 32.31 | 969 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 37.50 | 1125 | calme (sib majeur) : nappe chaude, basse pizz, vibraphone |
| 45.58 | 1367 | revers (sol mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 52.50 | 1575 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 52.85 | 1586 | stab : accord percuté i (sol mineur) |
| 61.15 | 1835 | montee : montée de 1.2 s vers 61.15 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 61.73 | 1852 | calme (sib majeur) : nappe chaude, basse pizz, vibraphone |
| 66.10 | 1983 | stab : accord percuté iii (sib majeur) |
| 69.20 | 2076 | mystère (sol mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.10 | 3 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 0.40 | 12 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 0.55 | 16 | pop (hauteur=0.6, gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 3.09 | 93 | tampon (gain_db=-3) | coup de tampon sur un document | -9.0 LU |
| 6.16 | 185 | coulisse (variante=monte, gain_db=-8) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -17.0 LU |
| 7.07 | 212 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 7.12 | 214 | pop (hauteur=0.7, gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 8.96 | 269 | tampon (gain_db=-4) | coup de tampon sur un document | -10.0 LU |
| 11.42 | 343 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 11.48 | 344 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 12.91 | 387 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 13.00 | 390 | ding (hz=1320, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 13.40 | 402 | ding (hz=1320, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 15.76 | 473 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 15.96 | 479 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 17.06 | 512 | coulisse (variante=descend, gain_db=-6) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -15.0 LU |
| 17.31 | 519 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 17.46 | 524 | tampon (gain_db=-4) | coup de tampon sur un document | -10.0 LU |
| 18.00 | 540 | tictac (duree_s=0.6, gain_db=-10) | horloge (tic-tac, 2 par seconde) | -21.0 LU |
| 19.98 | 599 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 20.05 | 602 | pop (hauteur=0.6, gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 22.30 | 669 | boing (gain_db=-8) | ressort de dessin animé | -16.0 LU |
| 23.27 | 698 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 23.47 | 704 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 24.54 | 736 | coulisse (variante=descend, gain_db=-6) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -15.0 LU |
| 24.79 | 744 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 24.94 | 748 | tampon (gain_db=-4) | coup de tampon sur un document | -10.0 LU |
| 27.00 | 810 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 29.15 | 874 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 29.22 | 877 | pop (hauteur=0.6, gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 31.55 | 946 | ding (hz=660, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 31.65 | 950 | ding (hz=880, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 31.75 | 952 | ding (hz=990, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 31.85 | 956 | ding (hz=1100, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 31.95 | 958 | ding (hz=1320, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 33.20 | 996 | whoosh (sens=gauche, gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 33.53 | 1006 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 33.61 | 1008 | pop (hauteur=0.7, gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 34.40 | 1032 | whoosh (sens=gauche, gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 34.73 | 1042 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 34.81 | 1044 | pop (hauteur=0.7, gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 35.28 | 1058 | whoosh (sens=gauche, gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 35.61 | 1068 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 35.69 | 1071 | pop (hauteur=0.7, gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 35.75 | 1072 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 35.85 | 1076 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 35.96 | 1079 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 36.06 | 1082 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 36.17 | 1085 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 36.27 | 1088 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 36.38 | 1091 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 36.48 | 1094 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 36.59 | 1098 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 36.70 | 1101 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 36.80 | 1104 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 36.91 | 1107 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 37.81 | 1134 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 38.01 | 1140 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 39.30 | 1179 | coulisse (variante=descend, gain_db=-6) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -15.0 LU |
| 39.55 | 1186 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 39.70 | 1191 | tampon (gain_db=-4) | coup de tampon sur un document | -10.0 LU |
| 39.95 | 1198 | ding (hz=1320, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 40.35 | 1210 | ding (hz=1320, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 40.75 | 1222 | ding (hz=1320, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 41.15 | 1234 | ding (hz=1320, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 44.30 | 1329 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 44.75 | 1342 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 45.75 | 1372 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 47.05 | 1412 | ding (hz=1320, gain_db=-11) | clochette accordée sur la tonique (idée, bonne réponse) | -19.0 LU |
| 47.40 | 1422 | ding (hz=1320, gain_db=-11) | clochette accordée sur la tonique (idée, bonne réponse) | -19.0 LU |
| 47.85 | 1436 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 49.40 | 1482 | ding (hz=1320, gain_db=-11) | clochette accordée sur la tonique (idée, bonne réponse) | -19.0 LU |
| 50.80 | 1524 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 50.88 | 1526 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 50.96 | 1529 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 51.04 | 1531 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 51.12 | 1534 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 51.20 | 1536 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 51.28 | 1538 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 51.36 | 1541 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 51.44 | 1543 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 51.60 | 1548 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 54.18 | 1625 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 55.40 | 1662 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 58.30 | 1749 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 59.45 | 1784 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 60.07 | 1802 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 61.27 | 1838 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 61.30 | 1839 | papier (variante=froisse, gain_db=-6) | papier : « feuille » (glissé + claquement) ou « froisse » | -14.0 LU |
| 63.86 | 1916 | tampon (gain_db=-4) | coup de tampon sur un document | -10.0 LU |
| 66.10 | 1983 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 66.18 | 1985 | ding (hz=880, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 69.53 | 2086 | whoosh (sens=gauche, gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.6 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.6 LUFS intégré ; **-38.1 LUFS pendant la parole** (écart 19.5 LU), -35.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 17.6 LU, 10e centile 8.2 LU, minimum -0.1 LU.
- Bruitages : -30.6 LUFS intégré. Crêtes : musique -19.3 dBTP, bruitages -5.4 dBTP.
- Durées des mp3 : musique.mp3 71.185 s, bruitages.mp3 71.185 s (vidéo 71.185 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.5 LU (gain +3.5 dB, limiteur 1.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 3.5 LU, crête -1.2 dBFS.
