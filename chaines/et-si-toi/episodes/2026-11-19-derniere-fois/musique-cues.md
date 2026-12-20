# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **100 bpm**, graine 1119, 65.64 s, calcul 17 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-7.84 | 0.00-7.80 | la mineur | 4 | i VI i i | -18.0 (parole) | 10 notes, 0 hors accord (toutes résolues) |
| 2 | revelation | 7.84-12.17 | 7.80-12.00 | do majeur | 2 | vi I | -18.3 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 3 | calme | 12.17-15.15 | 12.00-15.00 | do majeur | 2 | I I | -18.1 (parole) | 4 notes, 2 hors accord (toutes résolues) |
| 4 | comique | 15.15-25.62 | 15.00-25.80 | do majeur | 5 | I I V/V V7 I | -17.9 (parole) | 21 notes, 5 hors accord (toutes résolues) |
| 5 | enquete | 25.62-41.01 | 25.80-40.80 | la mineur | 7 | i i iv i VI iio i | -17.7 (parole) | 26 notes, 4 hors accord (toutes résolues) |
| 6 | revers | 41.01-50.82 | 40.80-51.00 | la mineur | 5 | i i iv iv V7 | -17.6 (parole) | 13 notes, 1 hors accord (toutes résolues) |
| 7 | tension | 50.82-57.91 | 51.00-58.20 | la mineur | 3 | i bII V7 | -17.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | calme | 57.91-63.47 | 58.20-63.47 | do majeur | 3 | I IV I | -18.0 (parole) | 7 notes, 3 hors accord (toutes résolues) |
| 9 | mystere | 63.47-65.64 | 63.47-65.64 | la mineur | 1 | i | -18.8 (parole) | 3 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (la mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 1.38 | 41 | stab : accord percuté i (la mineur) |
| 7.80 | 234 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 12.00 | 360 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 15.00 | 450 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 25.80 | 774 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 40.80 | 1224 | revers (la mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 50.42 | 1513 | stab : accord percuté V7 (la mineur) |
| 51.00 | 1530 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 53.90 | 1617 | stab : accord percuté bII (la mineur) |
| 58.20 | 1746 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 59.40 | 1782 | montee : montée de 1.2 s vers 59.40 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 63.47 | 1904 | mystère (la mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 1.38 | 41 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 2.18 | 65 | pop (hauteur=0.6, gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 4.17 | 125 | pop (hauteur=0.8, gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 4.69 | 141 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 5.32 | 160 | impact (gain_db=-7) | choc sourd + craquement (secousse de caméra) | -12.0 LU |
| 6.88 | 206 | impact (gain_db=-7) | choc sourd + craquement (secousse de caméra) | -12.0 LU |
| 7.94 | 238 | pop (hauteur=0.6, gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 11.46 | 344 | tampon (gain_db=-3) | coup de tampon sur un document | -9.0 LU |
| 13.78 | 413 | pop (hauteur=0.9, gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 14.81 | 444 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 15.15 | 454 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 15.35 | 460 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 19.71 | 591 | pop (hauteur=0.6, gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 20.70 | 621 | tampon (gain_db=-3) | coup de tampon sur un document | -9.0 LU |
| 21.25 | 638 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 22.51 | 675 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 23.71 | 711 | foule (duree_s=2.0, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 25.62 | 769 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 25.82 | 775 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 28.63 | 859 | pop (hauteur=0.7, gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 30.20 | 906 | tampon (gain_db=-3) | coup de tampon sur un document | -9.0 LU |
| 30.41 | 912 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 31.85 | 956 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 31.90 | 957 | sirene (duree_s=1.2, gain_db=-14) | sirène de police au loin (« us » ou « fr ») | -24.0 LU |
| 32.90 | 987 | ding (hz=1320, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 33.17 | 995 | ding (hz=1100, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 35.67 | 1070 | pop (hauteur=0.5, gain_db=-7) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -15.0 LU |
| 36.08 | 1082 | pop (hauteur=0.65, gain_db=-7) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -15.0 LU |
| 36.49 | 1095 | pop (hauteur=0.8, gain_db=-7) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -15.0 LU |
| 37.00 | 1110 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 39.46 | 1184 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 40.30 | 1209 | tampon (gain_db=-3) | coup de tampon sur un document | -9.0 LU |
| 40.35 | 1210 | ding (hz=1320, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 41.01 | 1230 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 41.21 | 1236 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 45.51 | 1365 | pop (hauteur=0.5, gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 48.63 | 1459 | pop (hauteur=0.6, gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 50.42 | 1513 | tampon (gain_db=-2) | coup de tampon sur un document | -8.0 LU |
| 50.95 | 1528 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 51.02 | 1531 | grincement (gain_db=-8) | porte ou trappe qui grince | -16.0 LU |
| 53.90 | 1617 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 54.03 | 1621 | tampon (gain_db=-4) | coup de tampon sur un document | -10.0 LU |
| 55.67 | 1670 | tampon (gain_db=-6) | coup de tampon sur un document | -12.0 LU |
| 56.81 | 1704 | ding (hz=1320, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 59.12 | 1774 | tampon (gain_db=-3) | coup de tampon sur un document | -9.0 LU |
| 60.08 | 1802 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 61.17 | 1835 | pop (hauteur=0.9, gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -36.7 LUFS intégré ; **-37.3 LUFS pendant la parole** (écart 19.5 LU), -33.7 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 18.4 LU, 10e centile 10.3 LU, minimum 2.2 LU.
- Bruitages : -30.9 LUFS intégré. Crêtes : musique -19.3 dBTP, bruitages -10.7 dBTP.
- Durées des mp3 : musique.mp3 65.637 s, bruitages.mp3 65.637 s (vidéo 65.637 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.4 LU (gain +2.7 dB, limiteur 0.3 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 3.4 LU, crête -1.2 dBFS.
