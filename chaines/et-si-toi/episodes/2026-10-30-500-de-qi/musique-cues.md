# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **104 bpm**, graine 149, 66.23 s, calcul 16 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-2.54 | 0.00-2.31 | la mineur | 1 | i | -19.1 (parole) | 3 notes, 1 hors accord (toutes résolues) |
| 2 | revelation | 2.54-11.85 | 2.31-12.12 | do majeur | 5 | vi IV I V I | -18.2 (parole) | 12 notes, 0 hors accord (toutes résolues) |
| 3 | enquete | 11.85-21.59 | 12.12-21.35 | la mineur | 4 | i VI iv i | -18.1 (parole) | 18 notes, 6 hors accord (toutes résolues) |
| 4 | comique | 21.59-32.20 | 21.35-32.31 | do majeur | 5 | I vi ii V7 I | -17.9 (parole) | 24 notes, 3 hors accord (toutes résolues) |
| 5 | revers | 32.20-47.27 | 32.31-47.27 | la mineur | 7 | i i iv iv bII bII V7 | -18.2 (parole) | 17 notes, 0 hors accord (toutes résolues) |
| 6 | calme | 47.27-52.10 | 47.31-51.92 | do majeur | 2 | I I | -18.7 (parole) | 6 notes, 2 hors accord (toutes résolues) |
| 7 | tension | 52.10-58.17 | 51.92-58.27 | la mineur | 3 | i i V7 | -18.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | revelation | 58.17-63.94 | 58.27-63.94 | do majeur | 3 | vi IV I | -18.0 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 9 | final | 63.94-66.23 | 63.94-66.23 | do majeur | 1 | I | -19.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (la mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 2.31 | 69 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 4.41 | 132 | stab : accord percuté vi (do majeur) |
| 12.12 | 363 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 20.49 | 615 | stab : accord percuté i (la mineur) |
| 21.35 | 640 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 32.31 | 969 | revers (la mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 47.31 | 1419 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 51.92 | 1558 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 54.91 | 1647 | stab : accord percuté i (la mineur) |
| 58.27 | 1748 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 60.00 | 1800 | montee : montée de 1.2 s vers 60.00 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 63.94 | 1918 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.12 | 4 | gratte (duree_s=1.2) | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 1.09 | 33 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 1.46 | 44 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 3.52 | 106 | ding (hz=990) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 4.56 | 137 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 6.22 | 187 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 6.92 | 208 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 9.93 | 298 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 9.98 | 299 | ding (hz=1480) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 11.93 | 358 | whoosh (sens=bas) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 12.10 | 363 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 12.87 | 386 | gratte (duree_s=0.5) | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 13.31 | 399 | gratte (duree_s=0.6) | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 16.17 | 485 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 17.87 | 536 | gratte (duree_s=2.0) | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 20.56 | 617 | tampon | coup de tampon sur un document | -6.0 LU |
| 21.67 | 650 | whoosh (sens=bas) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 21.84 | 655 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 22.73 | 682 | gratte (duree_s=0.5) | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 23.14 | 694 | gratte (duree_s=0.6) | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 25.77 | 773 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 25.87 | 776 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 27.17 | 815 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 32.60 | 978 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 32.86 | 986 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 33.12 | 994 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 33.38 | 1001 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 33.64 | 1009 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 33.90 | 1017 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 35.00 | 1050 | whoosh (sens=bas) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 35.17 | 1055 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 36.12 | 1084 | gratte (duree_s=0.5) | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 36.66 | 1100 | gratte (duree_s=0.6) | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 39.20 | 1176 | tampon | coup de tampon sur un document | -6.0 LU |
| 41.23 | 1237 | ding (hz=1180) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 42.52 | 1276 | boing | ressort de dessin animé | -8.0 LU |
| 43.00 | 1290 | tampon (gain_db=-3) | coup de tampon sur un document | -9.0 LU |
| 43.75 | 1312 | tampon (gain_db=-3) | coup de tampon sur un document | -9.0 LU |
| 47.34 | 1420 | grincement | porte ou trappe qui grince | -8.0 LU |
| 52.20 | 1566 | tictac (duree_s=2.2) | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 54.91 | 1647 | boing | ressort de dessin animé | -8.0 LU |
| 54.96 | 1649 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 57.44 | 1723 | bip (duree_s=0.35) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 57.54 | 1726 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 60.23 | 1807 | foule (variante=rires, duree_s=2.2, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 61.24 | 1837 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 62.48 | 1874 | tampon | coup de tampon sur un document | -6.0 LU |
| 64.14 | 1924 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.0 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.1 LUFS intégré ; **-37.5 LUFS pendant la parole** (écart 19.5 LU), -35.4 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.6 LU, 10e centile 6.4 LU, minimum -1.9 LU.
- Bruitages : -27.6 LUFS intégré. Crêtes : musique -20.7 dBTP, bruitages -2.2 dBTP.
- Durées des mp3 : musique.mp3 66.231 s, bruitages.mp3 66.231 s (vidéo 66.231 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.1 LU (gain +2.8 dB, limiteur 1.6 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 3.1 LU, crête -1.2 dBFS.
