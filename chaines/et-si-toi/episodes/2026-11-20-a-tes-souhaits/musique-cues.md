# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **104 bpm**, graine 2012, 66.39 s, calcul 16 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-5.34 | 0.00-5.19 | la mineur | 3 | i III V7 | -18.3 (parole) | 7 notes, 2 hors accord (toutes résolues) |
| 2 | revelation | 5.34-14.45 | 5.19-14.42 | do majeur | 4 | I V vi I | -18.3 (parole) | 13 notes, 1 hors accord (toutes résolues) |
| 3 | comique | 14.45-20.95 | 14.42-20.77 | do majeur | 3 | I I I | -18.1 (parole) | 14 notes, 2 hors accord (toutes résolues) |
| 4 | enquete | 20.95-35.38 | 20.77-35.19 | la mineur | 7 | i i iv i VI iio i | -18.3 (parole) | 29 notes, 9 hors accord (toutes résolues) |
| 5 | comique | 35.38-39.39 | 35.19-39.23 | do majeur | 2 | I I | -18.1 (parole) | 9 notes, 1 hors accord (toutes résolues) |
| 6 | revers | 39.39-47.40 | 39.23-47.31 | la mineur | 4 | i iv i V7 | -18.3 (parole) | 10 notes, 0 hors accord (toutes résolues) |
| 7 | calme | 47.40-55.60 | 47.31-55.38 | do majeur | 4 | I IV I I | -18.5 (parole) | 11 notes, 2 hors accord (toutes résolues) |
| 8 | tension | 55.60-62.46 | 55.38-62.46 | la mineur | 3 | i bII V7 | -18.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | final | 62.46-66.39 | 62.46-66.39 | do majeur | 2 | I I | -19.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (la mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 0.28 | 8 | stab : accord percuté i (la mineur) |
| 5.19 | 156 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 14.42 | 433 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 20.77 | 623 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 35.19 | 1056 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 39.23 | 1177 | revers (la mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 46.43 | 1393 | stab : accord percuté V7 (la mineur) |
| 47.31 | 1419 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 55.38 | 1662 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 60.00 | 1800 | montee : montée de 1.0 s vers 60.00 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 62.46 | 1874 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.28 | 8 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 1.06 | 32 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 1.99 | 60 | boing | ressort de dessin animé | -8.0 LU |
| 4.18 | 125 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 5.99 | 180 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 6.98 | 209 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 10.24 | 307 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 10.54 | 316 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 10.84 | 325 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 11.14 | 334 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.01 | 390 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 14.60 | 438 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 14.85 | 446 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 15.81 | 474 | tampon | coup de tampon sur un document | -6.0 LU |
| 16.34 | 490 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 18.44 | 553 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 19.57 | 587 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 20.24 | 607 | foule (variante=acclamation, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 22.99 | 690 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 25.78 | 773 | tampon | coup de tampon sur un document | -6.0 LU |
| 26.72 | 802 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 26.97 | 809 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 27.92 | 838 | tampon | coup de tampon sur un document | -6.0 LU |
| 28.45 | 854 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 29.65 | 890 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 30.18 | 905 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 30.93 | 928 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 31.60 | 948 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 32.39 | 972 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 34.60 | 1038 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 35.79 | 1074 | tampon | coup de tampon sur un document | -6.0 LU |
| 37.80 | 1134 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 38.64 | 1159 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 40.13 | 1204 | grincement | porte ou trappe qui grince | -8.0 LU |
| 41.65 | 1250 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 42.14 | 1264 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 44.15 | 1324 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 46.43 | 1393 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 46.73 | 1402 | tampon | coup de tampon sur un document | -6.0 LU |
| 48.48 | 1454 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 51.97 | 1559 | tampon | coup de tampon sur un document | -6.0 LU |
| 55.75 | 1672 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 56.00 | 1680 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 57.18 | 1715 | tampon | coup de tampon sur un document | -6.0 LU |
| 60.86 | 1826 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 61.34 | 1840 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 62.73 | 1882 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 65.44 | 1963 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.1 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.3 LUFS intégré ; **-37.7 LUFS pendant la parole** (écart 19.5 LU), -35.4 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 15.8 LU, 10e centile 5.7 LU, minimum -3.8 LU.
- Bruitages : -26.7 LUFS intégré. Crêtes : musique -20.1 dBTP, bruitages -8.5 dBTP.
- Durées des mp3 : musique.mp3 66.395 s, bruitages.mp3 66.395 s (vidéo 66.395 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.2 LU (gain +2.9 dB, limiteur 0.8 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 3.3 LU, crête -1.2 dBFS.
