# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **108 bpm**, graine 112, 64.22 s, calcul 17 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-3.40 | 0.00-3.33 | la mineur | 2 | i V7 | -18.8 (parole) | 4 notes, 0 hors accord (toutes résolues) |
| 2 | revelation | 3.40-13.29 | 3.33-13.29 | do majeur | 5 | vi IV I V I | -17.9 (parole) | 12 notes, 1 hors accord (toutes résolues) |
| 3 | comique | 13.29-25.28 | 13.33-25.56 | do majeur | 6 | I I V7 V7 V7 I | -18.2 (parole) | 35 notes, 10 hors accord (toutes résolues) |
| 4 | enquete | 25.28-38.54 | 25.56-38.33 | la mineur | 6 | i i iv i VI i | -17.8 (parole) | 25 notes, 5 hors accord (toutes résolues) |
| 5 | calme | 38.54-45.78 | 38.33-45.56 | do majeur | 4 | I IV I I | -18.3 (parole) | 11 notes, 1 hors accord (toutes résolues) |
| 6 | revers | 45.78-48.97 | 45.56-48.89 | la mineur | 2 | i V7 | -18.7 (parole) | 4 notes, 0 hors accord (toutes résolues) |
| 7 | tension | 48.97-57.10 | 48.89-57.10 | la mineur | 4 | i VI i V7 | -18.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | revelation | 57.10-60.76 | 57.10-60.99 | do majeur | 2 | vi I | -18.4 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 9 | comique | 60.76-63.24 | 60.99-63.24 | do majeur | 1 | I | -18.6 (parole) | 7 notes, 2 hors accord (toutes résolues) |
| 10 | final | 63.24-64.22 | 63.24-64.22 | do majeur | 1 | I | -21.3 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (la mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 3.33 | 100 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 3.40 | 102 | stab : accord percuté vi (do majeur) |
| 13.33 | 400 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 22.00 | 660 | stab : accord percuté V7 (do majeur) |
| 25.56 | 767 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 38.33 | 1150 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 45.56 | 1367 | revers (la mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 45.78 | 1373 | stab : accord percuté i (la mineur) |
| 48.89 | 1467 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 57.10 | 1713 | montee : montée de 1.2 s vers 57.10 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 57.10 | 1713 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 60.99 | 1830 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 63.24 | 1897 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 63.24 | 1897 | stab : accord percuté I (do majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 3.40 | 102 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 5.31 | 159 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 5.97 | 179 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 7.22 | 217 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 7.52 | 226 | boing (gain_db=-6) | ressort de dessin animé | -14.0 LU |
| 9.11 | 273 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 10.50 | 315 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 13.29 | 399 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 13.59 | 408 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 14.49 | 435 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 14.62 | 439 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 14.92 | 448 | tampon | coup de tampon sur un document | -6.0 LU |
| 16.36 | 491 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 16.61 | 498 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 16.86 | 506 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 22.00 | 660 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 24.46 | 734 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 25.28 | 758 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 25.58 | 767 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 26.35 | 790 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 26.48 | 794 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 26.78 | 803 | tampon | coup de tampon sur un document | -6.0 LU |
| 28.21 | 846 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 30.89 | 927 | boing | ressort de dessin animé | -8.0 LU |
| 36.97 | 1109 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 38.54 | 1156 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 38.84 | 1165 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 39.57 | 1187 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 40.00 | 1200 | tampon | coup de tampon sur un document | -6.0 LU |
| 45.78 | 1373 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 48.08 | 1442 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 50.70 | 1521 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 51.58 | 1547 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 52.41 | 1572 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 57.08 | 1712 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 57.23 | 1717 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 59.98 | 1799 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 62.77 | 1883 | boing (gain_db=-4) | ressort de dessin animé | -12.0 LU |
| 63.34 | 1900 | tampon (gain_db=-3) | coup de tampon sur un document | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.0 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.2 LUFS intégré ; **-37.4 LUFS pendant la parole** (écart 19.5 LU), -35.6 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 17.7 LU, 10e centile 10.6 LU, minimum -2.7 LU.
- Bruitages : -28.3 LUFS intégré. Crêtes : musique -20.1 dBTP, bruitages -7.9 dBTP.
- Durées des mp3 : musique.mp3 64.218 s, bruitages.mp3 64.218 s (vidéo 64.218 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.2 LU (gain +2.9 dB, limiteur 0.7 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 3.2 LU, crête -1.2 dBFS.
