# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **108 bpm**, graine 91, 65.70 s, calcul 13 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-4.39 | 0.00-4.44 | sol majeur | 2 | I I | -18.0 (parole) | 10 notes, 1 hors accord (toutes résolues) |
| 2 | revelation | 4.39-13.40 | 4.44-13.33 | sol majeur | 4 | I V vi I | -17.9 (parole) | 11 notes, 2 hors accord (toutes résolues) |
| 3 | comique | 13.40-25.74 | 13.33-25.56 | sol majeur | 6 | I I V7 V7 V7 I | -17.6 (parole) | 27 notes, 4 hors accord (toutes résolues) |
| 4 | enquete | 25.74-46.33 | 25.56-46.11 | mi mineur | 10 | i VI iv V7 i VI iv/V7 i i VI | -17.6 (parole) | 43 notes, 11 hors accord (toutes résolues) |
| 5 | revers | 46.33-54.02 | 46.11-53.89 | mi mineur | 4 | i i iv V7 | -17.7 (parole) | 11 notes, 0 hors accord (toutes résolues) |
| 6 | calme | 54.02-60.63 | 53.89-60.56 | sol majeur | 3 | I vi I | -17.6 (parole) | 9 notes, 2 hors accord (toutes résolues) |
| 7 | tension | 60.63-63.82 | 60.56-63.82 | mi mineur | 2 | i V7 | -18.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | final | 63.82-65.70 | 63.82-65.70 | sol majeur | 1 | I | -19.3 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 3.12 | 94 | stab : accord percuté I (sol majeur) |
| 4.44 | 133 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 13.33 | 400 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 25.56 | 767 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 46.11 | 1383 | revers (mi mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 47.98 | 1439 | stab : accord percuté i (mi mineur) |
| 53.89 | 1617 | calme (sol majeur) : nappe chaude, basse pizz, vibraphone |
| 60.56 | 1817 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 63.82 | 1914 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 63.82 | 1914 | montee : montée de 1.2 s vers 63.82 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 1.92 | 57 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 3.12 | 94 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 3.17 | 95 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 4.46 | 134 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 6.66 | 200 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 8.29 | 249 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 8.71 | 261 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 9.15 | 274 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 9.93 | 298 | tampon | coup de tampon sur un document | -6.0 LU |
| 11.34 | 340 | foule (variante=murmure, duree_s=1.6, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 12.27 | 368 | ding (gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 13.42 | 403 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 13.70 | 411 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 14.05 | 421 | ding (gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 14.25 | 427 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 15.93 | 478 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 17.72 | 532 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 19.80 | 594 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 20.21 | 606 | tictac (duree_s=1.3, gain_db=-4) | horloge (tic-tac, 2 par seconde) | -15.0 LU |
| 24.29 | 729 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 24.69 | 741 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 25.76 | 773 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 26.04 | 781 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 26.39 | 792 | ding (gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 26.59 | 798 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 29.19 | 876 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 29.72 | 892 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 31.19 | 936 | boing (gain_db=-8) | ressort de dessin animé | -16.0 LU |
| 33.23 | 997 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 34.01 | 1020 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 35.67 | 1070 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 35.84 | 1075 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 36.01 | 1080 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 36.66 | 1100 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 37.87 | 1136 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 38.15 | 1144 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 38.50 | 1155 | ding (gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 38.70 | 1161 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 40.10 | 1203 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 41.22 | 1237 | bip (duree_s=0.25, gain_db=-8) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -12.0 LU |
| 41.27 | 1238 | tampon | coup de tampon sur un document | -6.0 LU |
| 43.28 | 1298 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 43.38 | 1301 | boing (gain_db=-6) | ressort de dessin animé | -14.0 LU |
| 45.33 | 1360 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 46.38 | 1391 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 47.98 | 1439 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 49.23 | 1477 | papier (variante=feuille, gain_db=-4) | papier : « feuille » (glissé + claquement) ou « froisse » | -12.0 LU |
| 49.54 | 1486 | papier (variante=feuille, gain_db=-4) | papier : « feuille » (glissé + claquement) ou « froisse » | -12.0 LU |
| 49.85 | 1496 | papier (variante=feuille, gain_db=-4) | papier : « feuille » (glissé + claquement) ou « froisse » | -12.0 LU |
| 50.16 | 1505 | papier (variante=feuille, gain_db=-4) | papier : « feuille » (glissé + claquement) ou « froisse » | -12.0 LU |
| 51.02 | 1531 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 52.48 | 1575 | boing (gain_db=-4) | ressort de dessin animé | -12.0 LU |
| 54.98 | 1649 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 57.34 | 1720 | tampon (gain_db=-6) | coup de tampon sur un document | -12.0 LU |
| 59.08 | 1772 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 59.52 | 1786 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 60.70 | 1821 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 62.99 | 1890 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 63.85 | 1915 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 64.07 | 1922 | papier (variante=froisse, gain_db=-6) | papier : « feuille » (glissé + claquement) ou « froisse » | -14.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.6 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -36.8 LUFS intégré ; **-37.3 LUFS pendant la parole** (écart 19.7 LU), -34.7 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 16.5 LU, 10e centile 9.2 LU, minimum 2.1 LU.
- Bruitages : -30.2 LUFS intégré. Crêtes : musique -18.9 dBTP, bruitages -3.9 dBTP.
- Durées des mp3 : musique.mp3 65.703 s, bruitages.mp3 65.703 s (vidéo 65.703 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.1 LU (gain +2.5 dB, limiteur 0.6 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 3.1 LU, crête -1.2 dBFS.
