# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol mineur**, **98 bpm**, graine 73, 67.36 s, calcul 20 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-3.24 | 0.00-3.06 | sol mineur | 2 | i i | -18.5 (parole) | 4 notes, 0 hors accord (toutes résolues) |
| 2 | revelation | 3.24-13.51 | 3.06-13.47 | sib majeur | 5 | IV V iii vi I | -17.9 (parole) | 9 notes, 0 hors accord (toutes résolues) |
| 3 | revers | 13.51-26.50 | 13.47-26.33 | sol mineur | 6 | i i iv iv bII V7 | -17.8 (parole) | 15 notes, 0 hors accord (toutes résolues) |
| 4 | enquete | 26.50-35.99 | 26.33-36.12 | sol mineur | 4 | i iv V7 i | -17.8 (parole) | 14 notes, 3 hors accord (toutes résolues) |
| 5 | comique | 35.99-39.74 | 36.12-39.80 | sib majeur | 2 | I I | -18.2 (parole) | 8 notes, 1 hors accord (toutes résolues) |
| 6 | tension | 39.74-52.00 | 39.80-52.00 | sol mineur | 5 | i bII i bII V7 | -17.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | revelation | 52.00-61.32 | 52.04-61.22 | sib majeur | 4 | IV V iii I | -18.0 (parole) | 8 notes, 0 hors accord (toutes résolues) |
| 8 | calme | 61.32-66.38 | 61.22-66.38 | sib majeur | 2 | I I | -18.0 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 9 | final | 66.38-67.36 | 66.38-67.36 | sib majeur | 1 | I | -21.1 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (sol mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 3.06 | 92 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 3.24 | 97 | stab : accord percuté IV (sib majeur) |
| 13.47 | 404 | revers (sol mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 26.33 | 790 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 36.12 | 1084 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 39.80 | 1194 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 45.57 | 1367 | stab : accord percuté i (sol mineur) |
| 52.00 | 1560 | stab : accord percuté V7 (sol mineur) |
| 52.04 | 1561 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 61.22 | 1837 | calme (sib majeur) : nappe chaude, basse pizz, vibraphone |
| 66.38 | 1991 | final (sib majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 66.38 | 1991 | montee : montée de 1.2 s vers 66.38 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 5.62 | 169 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 6.78 | 203 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 13.56 | 407 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 13.86 | 416 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 14.06 | 422 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 14.93 | 448 | tampon | coup de tampon sur un document | -6.0 LU |
| 16.32 | 490 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 19.55 | 586 | boing | ressort de dessin animé | -8.0 LU |
| 22.23 | 667 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 22.56 | 677 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 23.02 | 691 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 23.36 | 701 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 24.91 | 747 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 25.65 | 770 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 26.55 | 796 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 26.85 | 806 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 27.05 | 812 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 28.09 | 843 | tampon | coup de tampon sur un document | -6.0 LU |
| 28.59 | 858 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 29.44 | 883 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 30.12 | 904 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 35.41 | 1062 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 38.57 | 1157 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 39.79 | 1194 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 40.09 | 1203 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 40.29 | 1209 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 44.31 | 1329 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 45.57 | 1367 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 47.31 | 1419 | tictac (duree_s=1.4) | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 51.07 | 1532 | tampon | coup de tampon sur un document | -6.0 LU |
| 52.84 | 1585 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 54.10 | 1623 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 55.10 | 1653 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 57.40 | 1722 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 59.31 | 1779 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 62.87 | 1886 | boing | ressort de dessin animé | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.0 LUFS intégré ; **-37.4 LUFS pendant la parole** (écart 19.6 LU), -34.6 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 17.3 LU, 10e centile 7.6 LU, minimum -2.8 LU.
- Bruitages : -27.1 LUFS intégré. Crêtes : musique -19.4 dBTP, bruitages -3.7 dBTP.
- Durées des mp3 : musique.mp3 67.362 s, bruitages.mp3 67.362 s (vidéo 67.362 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.6 LU (gain +2.7 dB, limiteur 1.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.6 LU, crête -1.2 dBFS.
