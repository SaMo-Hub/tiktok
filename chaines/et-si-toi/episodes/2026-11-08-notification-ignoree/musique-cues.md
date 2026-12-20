# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **108 bpm**, graine 53, 67.61 s, calcul 18 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-3.96 | 0.00-3.89 | mi mineur | 2 | i i | -18.2 (parole) | 6 notes, 1 hors accord (toutes résolues) |
| 2 | revelation | 3.96-14.26 | 3.89-14.44 | sol majeur | 5 | IV V iii vi I | -17.8 (parole) | 15 notes, 2 hors accord (toutes résolues) |
| 3 | comique | 14.26-24.84 | 14.44-25.00 | sol majeur | 5 | I I V7 V7 I | -17.7 (parole) | 22 notes, 4 hors accord (toutes résolues) |
| 4 | revers | 24.84-31.00 | 25.00-31.11 | mi mineur | 3 | i i V7 | -18.3 (parole) | 8 notes, 0 hors accord (toutes résolues) |
| 5 | enquete | 31.00-43.74 | 31.11-43.89 | mi mineur | 6 | i iv V7 i VI i | -17.7 (parole) | 24 notes, 5 hors accord (toutes résolues) |
| 6 | tension | 43.74-57.70 | 43.89-57.78 | mi mineur | 7 | i i bII i i i V7 | -17.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | calme | 57.70-63.92 | 57.78-63.92 | sol majeur | 3 | I vi I | -18.1 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 8 | final | 63.92-67.61 | 63.92-67.61 | sol majeur | 2 | I I | -19.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (mi mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 3.89 | 117 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 14.44 | 433 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 24.84 | 745 | stab : accord percuté I (sol majeur) |
| 25.00 | 750 | revers (mi mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 31.11 | 933 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 43.89 | 1317 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 49.44 | 1483 | montee : montée de 1.4 s vers 49.44 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 57.78 | 1733 | calme (sol majeur) : nappe chaude, basse pizz, vibraphone |
| 63.92 | 1918 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 63.92 | 1918 | stab : accord percuté I (sol majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.05 | 2 | ding (hz=1760, gain_db=2) | clochette accordée sur la tonique (idée, bonne réponse) | -6.0 LU |
| 0.50 | 15 | ding (hz=1760, gain_db=2) | clochette accordée sur la tonique (idée, bonne réponse) | -6.0 LU |
| 1.00 | 30 | ding (hz=1760, gain_db=2) | clochette accordée sur la tonique (idée, bonne réponse) | -6.0 LU |
| 1.50 | 45 | ding (hz=1760, gain_db=2) | clochette accordée sur la tonique (idée, bonne réponse) | -6.0 LU |
| 3.13 | 94 | tampon | coup de tampon sur un document | -6.0 LU |
| 4.01 | 120 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 6.03 | 181 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 6.47 | 194 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 6.90 | 207 | pop (gain_db=-2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -10.0 LU |
| 7.33 | 220 | pop (gain_db=0) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 7.77 | 233 | pop (gain_db=2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -6.0 LU |
| 10.34 | 310 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 10.44 | 313 | ding (hz=1320, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 11.45 | 344 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 14.28 | 428 | whoosh (sens=bas) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 14.56 | 437 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 14.66 | 440 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 14.84 | 445 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 15.02 | 451 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 18.33 | 550 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 20.52 | 616 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 21.54 | 646 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 22.25 | 668 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 23.20 | 696 | ding (hz=1500, gain_db=-12.0) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 23.34 | 700 | ding (hz=1540, gain_db=-10.6) | clochette accordée sur la tonique (idée, bonne réponse) | -18.6 LU |
| 23.49 | 705 | ding (hz=1580, gain_db=-9.2) | clochette accordée sur la tonique (idée, bonne réponse) | -17.2 LU |
| 23.64 | 709 | ding (hz=1620, gain_db=-7.800000000000001) | clochette accordée sur la tonique (idée, bonne réponse) | -15.8 LU |
| 23.78 | 713 | ding (hz=1660, gain_db=-6.4) | clochette accordée sur la tonique (idée, bonne réponse) | -14.4 LU |
| 23.93 | 718 | ding (hz=1700, gain_db=-5.0) | clochette accordée sur la tonique (idée, bonne réponse) | -13.0 LU |
| 24.08 | 722 | ding (hz=1740, gain_db=-3.6000000000000014) | clochette accordée sur la tonique (idée, bonne réponse) | -11.6 LU |
| 24.22 | 727 | ding (hz=1780, gain_db=-2.200000000000001) | clochette accordée sur la tonique (idée, bonne réponse) | -10.2 LU |
| 24.37 | 731 | ding (hz=1820, gain_db=-0.8000000000000007) | clochette accordée sur la tonique (idée, bonne réponse) | -8.8 LU |
| 24.52 | 736 | ding (hz=1860, gain_db=0.5999999999999996) | clochette accordée sur la tonique (idée, bonne réponse) | -7.4 LU |
| 25.83 | 775 | ding (hz=1760, gain_db=4) | clochette accordée sur la tonique (idée, bonne réponse) | -4.0 LU |
| 26.13 | 784 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 28.92 | 868 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 29.07 | 872 | pop (gain_db=-2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -10.0 LU |
| 31.02 | 931 | whoosh (sens=bas) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 31.30 | 939 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 31.40 | 942 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 31.58 | 947 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 31.76 | 953 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 32.68 | 980 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 33.34 | 1000 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 33.92 | 1018 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 35.78 | 1073 | whoosh (sens=droite, gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 35.91 | 1077 | whoosh (sens=droite, gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 36.04 | 1081 | whoosh (sens=droite, gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 38.07 | 1142 | ding (hz=1760, gain_db=4) | clochette accordée sur la tonique (idée, bonne réponse) | -4.0 LU |
| 38.47 | 1154 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 40.70 | 1221 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 42.49 | 1275 | foule (variante=oh) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 43.76 | 1313 | whoosh (sens=bas) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 44.04 | 1321 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 44.14 | 1324 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 44.32 | 1330 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 44.50 | 1335 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 45.47 | 1364 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 46.84 | 1405 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 47.55 | 1426 | tictac (duree_s=1.6) | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 49.68 | 1490 | impact (gain_db=3) | choc sourd + craquement (secousse de caméra) | -2.0 LU |
| 49.73 | 1492 | whoosh (sens=haut) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 52.88 | 1586 | sirene (variante=us, duree_s=2.0) | sirène de police au loin (« us » ou « fr ») | -10.0 LU |
| 53.40 | 1602 | sirene (variante=fr, duree_s=1.6) | sirène de police au loin (« us » ou « fr ») | -10.0 LU |
| 55.20 | 1656 | ding (hz=988) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 55.47 | 1664 | ding (hz=784) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 56.30 | 1689 | foule (variante=murmure) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 56.90 | 1707 | tampon | coup de tampon sur un document | -6.0 LU |
| 58.92 | 1768 | pop (gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |
| 59.52 | 1786 | pop (gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |
| 60.12 | 1804 | pop (gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |
| 60.72 | 1822 | pop (gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |
| 61.32 | 1840 | pop (gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |
| 63.92 | 1918 | pop (gain_db=0) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.7 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.0 LUFS intégré ; **-37.3 LUFS pendant la parole** (écart 19.6 LU), -34.8 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.2 LU, 10e centile 5.5 LU, minimum -7.0 LU.
- Bruitages : -26.1 LUFS intégré. Crêtes : musique -19.8 dBTP, bruitages -2.4 dBTP.
- Durées des mp3 : musique.mp3 67.610 s, bruitages.mp3 67.610 s (vidéo 67.610 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.3 LU (gain +2.4 dB, limiteur 1.5 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 3.3 LU, crête -1.2 dBFS.
