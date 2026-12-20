# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **104 bpm**, graine 61, 64.04 s, calcul 17 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-3.38 | 0.00-3.38 | la mineur | 2 | i V7 | -19.6 (parole) | 5 notes, 1 hors accord (toutes résolues) |
| 2 | revelation | 3.38-9.53 | 3.38-9.53 | do majeur | 3 | I V I | -18.7 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 3 | comique | 9.53-19.14 | 9.53-19.14 | do majeur | 5 | I I V7 V7 I | -18.5 (parole) | 22 notes, 5 hors accord (toutes résolues) |
| 4 | revers | 19.14-23.31 | 19.14-23.31 | la mineur | 2 | i V7 | -18.7 (parole) | 5 notes, 0 hors accord (toutes résolues) |
| 5 | enquete | 23.31-41.84 | 23.31-41.84 | la mineur | 8 | i VI iv V7 i VI iv/V7 i | -18.6 (parole) | 34 notes, 10 hors accord (toutes résolues) |
| 6 | tension | 41.84-52.12 | 41.84-52.12 | la mineur | 5 | i bII i bII V7 | -18.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | comique | 52.12-61.60 | 52.12-61.60 | do majeur | 4 | I I V7 I | -18.6 (parole) | 21 notes, 4 hors accord (toutes résolues) |
| 8 | final | 61.60-64.04 | 61.60-64.04 | do majeur | 1 | I | -20.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (la mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 2.51 | 75 | stab : accord percuté V7 (la mineur) |
| 3.38 | 101 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 3.41 | 102 | stab : accord percuté I (do majeur) |
| 9.53 | 286 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 19.14 | 574 | revers (la mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 23.31 | 699 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 29.11 | 873 | stab : accord percuté iv (la mineur) |
| 38.05 | 1142 | stab : accord percuté iv (la mineur) |
| 41.84 | 1255 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 50.98 | 1529 | stab : accord percuté bII (la mineur) |
| 52.12 | 1564 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 61.60 | 1848 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 61.60 | 1848 | montee : montée de 1.2 s vers 61.60 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 0.10 | 3 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 0.11 | 3 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 0.60 | 18 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 0.61 | 18 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 1.07 | 32 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 1.08 | 32 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 1.95 | 58 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 2.55 | 76 | foule (variante=oh, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 2.60 | 78 | tampon | coup de tampon sur un document | -6.0 LU |
| 4.56 | 137 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 5.85 | 176 | tampon | coup de tampon sur un document | -6.0 LU |
| 6.40 | 192 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 7.80 | 234 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 7.90 | 237 | tictac (duree_s=1.2) | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 12.79 | 384 | ding (hz=1800) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 13.47 | 404 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 14.45 | 434 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 14.60 | 438 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 18.40 | 552 | ding (hz=2600) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 18.55 | 556 | tampon | coup de tampon sur un document | -6.0 LU |
| 19.30 | 579 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 19.70 | 591 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 20.10 | 603 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 20.50 | 615 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 20.90 | 627 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 21.30 | 639 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 21.70 | 651 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 21.80 | 654 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 22.08 | 662 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 22.09 | 663 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 23.36 | 701 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 23.71 | 711 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 23.76 | 713 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 24.11 | 723 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 24.46 | 734 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 24.81 | 744 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 25.16 | 755 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 27.05 | 812 | tampon | coup de tampon sur un document | -6.0 LU |
| 29.11 | 873 | boing | ressort de dessin animé | -8.0 LU |
| 30.30 | 909 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 30.95 | 928 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 31.75 | 952 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 31.90 | 957 | foule (variante=rires, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 32.64 | 979 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 32.99 | 990 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 33.04 | 991 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 33.39 | 1002 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 33.74 | 1012 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 34.09 | 1023 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 34.44 | 1033 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 36.17 | 1085 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 37.05 | 1112 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 38.10 | 1143 | tampon | coup de tampon sur un document | -6.0 LU |
| 38.88 | 1166 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 40.60 | 1218 | whoosh (gain_db=-3) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 41.89 | 1257 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 42.24 | 1267 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 42.29 | 1269 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 42.64 | 1279 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 42.99 | 1290 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 43.34 | 1300 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 43.69 | 1311 | ding (hz=2400, duree_s=0.1, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 46.00 | 1380 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 46.13 | 1384 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 46.26 | 1388 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 46.39 | 1392 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 47.14 | 1414 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 47.15 | 1414 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 47.38 | 1421 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 47.39 | 1422 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 47.59 | 1428 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 47.60 | 1428 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 48.20 | 1446 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 48.38 | 1451 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 48.56 | 1457 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 48.74 | 1462 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 48.92 | 1468 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 49.10 | 1473 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 49.28 | 1478 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 49.46 | 1484 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 49.64 | 1489 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 49.82 | 1495 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 50.00 | 1500 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 50.18 | 1505 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 50.36 | 1511 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 50.54 | 1516 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 50.72 | 1522 | clic (gain_db=-3) | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 50.98 | 1529 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 51.00 | 1530 | foule (variante=oh, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 52.18 | 1565 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 52.30 | 1569 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 55.28 | 1658 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 57.30 | 1719 | boing | ressort de dessin animé | -8.0 LU |
| 59.18 | 1775 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 60.12 | 1804 | ding (hz=1400) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 61.63 | 1849 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 61.64 | 1849 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 62.51 | 1875 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 62.52 | 1876 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 63.06 | 1892 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 63.07 | 1892 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.5 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.8 LUFS intégré ; **-38.0 LUFS pendant la parole** (écart 19.5 LU), -35.6 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 12.2 LU, 10e centile 6.0 LU, minimum -3.2 LU.
- Bruitages : -27.8 LUFS intégré. Crêtes : musique -20.9 dBTP, bruitages -4.5 dBTP.
- Durées des mp3 : musique.mp3 64.042 s, bruitages.mp3 64.042 s (vidéo 64.042 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 1.8 LU (gain +3.4 dB, limiteur 3.5 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 1.8 LU, crête -1.2 dBFS.
