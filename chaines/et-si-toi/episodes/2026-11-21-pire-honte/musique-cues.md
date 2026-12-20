# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **108 bpm**, graine 2111, 65.48 s, calcul 17 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-5.31 | 0.00-5.56 | mi mineur | 3 | i VI i | -18.4 (parole) | 8 notes, 0 hors accord (toutes résolues) |
| 2 | revelation | 5.31-8.84 | 5.56-8.84 | sol majeur | 2 | I I | -18.3 (parole) | 5 notes, 0 hors accord (toutes résolues) |
| 3 | comique | 8.84-17.07 | 8.89-17.22 | sol majeur | 4 | I I V7 I | -18.0 (parole) | 16 notes, 3 hors accord (toutes résolues) |
| 4 | enquete | 17.07-31.04 | 17.22-31.11 | mi mineur | 7 | i VI iv V7 i VI i | -17.5 (parole) | 26 notes, 6 hors accord (toutes résolues) |
| 5 | revers | 31.04-36.73 | 31.11-36.67 | mi mineur | 3 | i i V7 | -18.6 (parole) | 5 notes, 0 hors accord (toutes résolues) |
| 6 | comique | 36.73-45.47 | 36.67-45.56 | sol majeur | 4 | I I V7 I | -18.0 (parole) | 18 notes, 4 hors accord (toutes résolues) |
| 7 | tension | 45.47-58.10 | 45.56-58.10 | mi mineur | 6 | i i bII i i V7 | -17.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | final | 58.10-62.64 | 58.10-62.54 | sol majeur | 2 | I I | -18.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | mystere | 62.64-65.48 | 62.54-65.48 | mi mineur | 2 | i i | -18.8 (parole) | 4 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (mi mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 2.09 | 63 | stab : accord percuté i (mi mineur) |
| 5.56 | 167 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 8.89 | 267 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 12.10 | 363 | stab : accord percuté I (sol majeur) |
| 17.22 | 517 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 31.11 | 933 | revers (mi mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 36.16 | 1085 | stab : accord percuté V7 (mi mineur) |
| 36.67 | 1100 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 45.56 | 1367 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 58.10 | 1743 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 59.77 | 1793 | montee : montée de 1.4 s vers 59.77 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 61.76 | 1853 | stab : accord percuté I (sol majeur) |
| 62.54 | 1876 | mystère (mi mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.05 | 2 | foule (variante=murmure, gain_db=-10) | foule : « murmure », « oh », « rires », « acclamation » | -19.0 LU |
| 2.09 | 63 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 4.63 | 139 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 7.19 | 216 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 7.71 | 231 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 12.10 | 363 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 14.55 | 436 | foule (variante=rires, gain_db=-4) | foule : « murmure », « oh », « rires », « acclamation » | -13.0 LU |
| 15.59 | 468 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 16.55 | 496 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 17.12 | 514 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 17.27 | 518 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 17.97 | 539 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 18.44 | 553 | tampon | coup de tampon sur un document | -6.0 LU |
| 19.82 | 595 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 22.11 | 663 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 27.58 | 827 | grincement | porte ou trappe qui grince | -8.0 LU |
| 29.78 | 893 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 31.49 | 945 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 34.07 | 1022 | tampon | coup de tampon sur un document | -6.0 LU |
| 34.64 | 1039 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 34.94 | 1048 | pop (gain_db=-7) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -15.0 LU |
| 35.16 | 1055 | pop (gain_db=-7) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -15.0 LU |
| 35.38 | 1061 | pop (gain_db=-7) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -15.0 LU |
| 35.60 | 1068 | pop (gain_db=-7) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -15.0 LU |
| 35.82 | 1075 | pop (gain_db=-7) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -15.0 LU |
| 36.16 | 1085 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 36.78 | 1103 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 36.93 | 1108 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 38.36 | 1151 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 38.83 | 1165 | tampon | coup de tampon sur un document | -6.0 LU |
| 41.06 | 1232 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 42.31 | 1269 | boing | ressort de dessin animé | -8.0 LU |
| 43.92 | 1318 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 44.17 | 1325 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 44.42 | 1333 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 44.67 | 1340 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 44.70 | 1341 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 45.52 | 1366 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 45.67 | 1370 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 46.63 | 1399 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 47.10 | 1413 | tampon | coup de tampon sur un document | -6.0 LU |
| 47.52 | 1426 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 49.61 | 1488 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 51.75 | 1552 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 51.95 | 1558 | foule (variante=oh, gain_db=-5) | foule : « murmure », « oh », « rires », « acclamation » | -14.0 LU |
| 54.06 | 1622 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 54.84 | 1645 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 56.13 | 1684 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 59.17 | 1775 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 59.67 | 1790 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 60.06 | 1802 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 60.17 | 1805 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 60.67 | 1820 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 60.89 | 1827 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 61.76 | 1853 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 64.35 | 1930 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.9 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.0 LUFS intégré ; **-37.4 LUFS pendant la parole** (écart 19.5 LU), -34.8 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 16.7 LU, 10e centile 6.9 LU, minimum -2.7 LU.
- Bruitages : -28.0 LUFS intégré. Crêtes : musique -19.8 dBTP, bruitages -6.8 dBTP.
- Durées des mp3 : musique.mp3 65.481 s, bruitages.mp3 65.481 s (vidéo 65.481 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.8 LU (gain +2.7 dB, limiteur 2.4 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 3.8 LU, crête -1.2 dBFS.
