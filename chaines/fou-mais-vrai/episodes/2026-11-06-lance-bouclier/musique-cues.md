# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **100 bpm**, graine 41, 67.67 s, calcul 26 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-6.03 | 0.00-6.03 | la mineur | 3 | i i V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | comique | 6.03-18.13 | 6.03-18.13 | do majeur | 5 | I I V/V V7 I | -4.4 (parole) | 31 notes, 8 hors accord (toutes résolues) |
| 3 | enquete | 18.13-22.03 | 18.13-22.03 | la mineur | 2 | i V7 | -4.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | silence | 22.03-22.80 | 22.03-22.80 | | | | | |
| 5 | tension | 22.80-26.77 | 22.80-26.77 | la mineur | 2 | i V7 | -4.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | comique | 26.77-32.93 | 26.77-32.93 | do majeur | 3 | I I I | -4.5 (parole) | 16 notes, 4 hors accord (toutes résolues) |
| 7 | enquete | 32.93-43.27 | 32.93-43.27 | la mineur | 5 | i i VI VI V7 | -4.3 (parole) | 17 notes, 2 hors accord (toutes résolues) |
| 8 | comique | 43.27-48.80 | 43.27-48.80 | do majeur | 3 | I I I | -4.5 (parole) | 15 notes, 4 hors accord (toutes résolues) |
| 9 | revelation | 48.80-61.73 | 48.80-61.73 | do majeur | 6 | IV V iii vi IV I | -4.4 (parole) | 14 notes, 1 hors accord (toutes résolues) |
| 10 | calme | 61.73-66.33 | 61.73-66.33 | do majeur | 2 | I I | -4.7 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 11 | final | 66.33-67.67 | 66.33-67.67 | do majeur | 1 | I | -6.7 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 1.92 | 58 | stab : accord percuté i (la mineur) |
| 4.44 | 133 | stab : accord percuté i (la mineur) |
| 6.03 | 181 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 15.92 | 478 | stab : accord percuté I (do majeur) |
| 18.13 | 544 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 22.01 | 660 | stop : coupe nette, reprise à 22.80 s |
| 22.80 | 684 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 23.51 | 705 | stab : accord percuté i (la mineur) |
| 25.31 | 759 | stab : accord percuté V7 (la mineur) |
| 26.77 | 803 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 32.17 | 965 | montee : montée de 0.6 s vers 32.17 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 32.66 | 980 | stab : accord percuté I (do majeur) |
| 32.93 | 988 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 43.27 | 1298 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 48.80 | 1464 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 53.55 | 1606 | stab : accord percuté V (do majeur) |
| 61.73 | 1852 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 66.33 | 1990 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 67.17 | 2015 | stab : accord percuté I (do majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 1.92 | 58 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 4.44 | 133 | foule (variante=murmure, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 6.03 | 181 | whoosh (gain_db=-8, duree_s=1.0) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 10.08 | 302 | coulisse (variante=monte, gain_db=-6) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -15.0 LU |
| 11.48 | 344 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 12.27 | 368 | foule (variante=murmure, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 13.72 | 412 | coulisse (variante=monte, gain_db=-6) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -15.0 LU |
| 15.92 | 478 | impact (gain_db=0) | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 16.78 | 503 | foule (variante=oh, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 19.42 | 583 | pop (gain_db=-2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -10.0 LU |
| 22.80 | 684 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 23.51 | 705 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 24.46 | 734 | tampon (gain_db=-2) | coup de tampon sur un document | -8.0 LU |
| 25.31 | 759 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 26.38 | 791 | tampon (gain_db=-2) | coup de tampon sur un document | -8.0 LU |
| 27.17 | 815 | foule (variante=rires, gain_db=-10) | foule : « murmure », « oh », « rires », « acclamation » | -19.0 LU |
| 28.47 | 854 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 30.36 | 911 | ding (hz=1800, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 32.66 | 980 | boing (gain_db=-6) | ressort de dessin animé | -14.0 LU |
| 35.47 | 1064 | papier (variante=feuille, gain_db=-6) | papier : « feuille » (glissé + claquement) ou « froisse » | -14.0 LU |
| 38.37 | 1151 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 39.93 | 1198 | ding (hz=2200, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 42.79 | 1284 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 45.57 | 1367 | clic (gain_db=-2) | clic mécanique (bouton, appareil photo) | -12.0 LU |
| 46.77 | 1403 | foule (variante=rires, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 48.80 | 1464 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 49.29 | 1479 | pop (gain_db=-2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -10.0 LU |
| 50.99 | 1530 | pop (gain_db=-2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -10.0 LU |
| 53.55 | 1606 | impact (gain_db=0) | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 54.53 | 1636 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 55.15 | 1654 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 60.79 | 1824 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 67.19 | 2016 | ding (hz=1600, gain_db=-2) | clochette accordée sur la tonique (idée, bonne réponse) | -10.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.3 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.6 LUFS intégré ; **-23.7 LUFS pendant la parole** (écart 11.4 LU), -24.6 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 11.2 LU, 10e centile 5.4 LU, minimum -5.0 LU.
- Bruitages : -24.2 LUFS intégré. Crêtes : musique -6.1 dBTP, bruitages -3.2 dBTP.
- Durées des mp3 : musique.mp3 67.667 s, bruitages.mp3 67.667 s (vidéo 67.667 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 1.3 LU (gain -3.1 dB, limiteur 0.1 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 1.3 LU, crête -1.2 dBFS.
