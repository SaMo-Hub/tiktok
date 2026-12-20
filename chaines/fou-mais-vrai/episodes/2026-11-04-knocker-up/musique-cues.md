# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **104 bpm**, graine 16, 65.56 s, calcul 15 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-2.46 | 0.00-2.46 | mi mineur | 1 | i | -5.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 2.46-5.03 | 2.46-5.03 | mi mineur | 1 | i | -4.7 (parole) | 5 notes, 1 hors accord (toutes résolues) |
| 3 | tension | 5.03-8.79 | 5.03-8.79 | mi mineur | 2 | i V7 | -5.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | comique | 8.79-24.35 | 8.79-24.35 | sol majeur | 7 | I I V/V V7 I IV I | -4.6 (parole) | 34 notes, 6 hors accord (toutes résolues) |
| 5 | enquete | 24.35-34.99 | 24.35-34.99 | mi mineur | 5 | i i iv i i | -4.7 (parole) | 17 notes, 7 hors accord (toutes résolues) |
| 6 | tension | 34.99-36.81 | 34.99-36.81 | mi mineur | 1 | i | -5.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | revelation | 36.81-44.35 | 36.81-44.35 | sol majeur | 4 | I V vi I | -4.8 (parole) | 10 notes, 2 hors accord (toutes résolues) |
| 8 | tension | 44.35-50.39 | 44.35-50.39 | mi mineur | 3 | i i V7 | -4.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | comique | 50.39-55.25 | 50.39-55.25 | sol majeur | 2 | I I | -4.7 (parole) | 10 notes, 2 hors accord (toutes résolues) |
| 10 | calme | 55.25-61.53 | 55.25-61.53 | sol majeur | 3 | I vi I | -5.1 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 11 | tension | 61.53-64.74 | 61.53-64.74 | mi mineur | 2 | i V7 | -4.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 12 | final | 64.74-65.56 | 64.74-65.56 | sol majeur | 1 | I | -7.5 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 2.46 | 74 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 5.03 | 151 | stab : accord percuté i (mi mineur) |
| 5.03 | 151 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 8.79 | 264 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 24.35 | 730 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 34.99 | 1050 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 36.81 | 1104 | montee : montée de 1.4 s vers 36.81 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 36.81 | 1104 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 44.35 | 1330 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 50.39 | 1512 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 55.25 | 1658 | calme (sol majeur) : nappe chaude, basse pizz, vibraphone |
| 61.53 | 1846 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 64.72 | 1942 | stop : coupe nette, reprise à 64.74 s |
| 64.74 | 1942 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 64.76 | 1943 | stab : accord percuté I (sol majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.38 | 11 | clic (gain_db=4) | clic mécanique (bouton, appareil photo) | -6.0 LU |
| 3.79 | 114 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 7.96 | 239 | grincement | porte ou trappe qui grince | -8.0 LU |
| 8.72 | 262 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 10.52 | 316 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 12.15 | 364 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 12.38 | 371 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 12.60 | 378 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 12.83 | 385 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 14.34 | 430 | ding (hz=2600, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 18.04 | 541 | clic (gain_db=3) | clic mécanique (bouton, appareil photo) | -7.0 LU |
| 18.40 | 552 | clic (gain_db=3) | clic mécanique (bouton, appareil photo) | -7.0 LU |
| 18.74 | 562 | clic (gain_db=3) | clic mécanique (bouton, appareil photo) | -7.0 LU |
| 27.80 | 834 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 28.27 | 848 | clic (gain_db=3) | clic mécanique (bouton, appareil photo) | -7.0 LU |
| 28.71 | 861 | clic (gain_db=3) | clic mécanique (bouton, appareil photo) | -7.0 LU |
| 33.67 | 1010 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 33.90 | 1017 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 34.18 | 1025 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 34.41 | 1032 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 35.59 | 1068 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 41.52 | 1246 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 44.28 | 1328 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 45.21 | 1356 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 46.91 | 1407 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 47.58 | 1427 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 49.68 | 1490 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 50.49 | 1515 | ding (hz=2400, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 50.60 | 1518 | ding (hz=2400, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 50.71 | 1521 | ding (hz=2400, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 50.82 | 1525 | ding (hz=2400, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 50.93 | 1528 | ding (hz=2400, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 51.04 | 1531 | ding (hz=2400, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 51.15 | 1534 | ding (hz=2400, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 51.26 | 1538 | ding (hz=2400, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 55.70 | 1671 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 61.58 | 1847 | tictac (duree_s=1.8, gain_db=-4) | horloge (tic-tac, 2 par seconde) | -15.0 LU |
| 64.82 | 1945 | ding (hz=2500, gain_db=0) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 64.91 | 1947 | ding (hz=2500, gain_db=0) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 65.00 | 1950 | ding (hz=2500, gain_db=0) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 65.09 | 1953 | ding (hz=2500, gain_db=0) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 65.18 | 1955 | ding (hz=2500, gain_db=0) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.6 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -24.2 LUFS intégré ; **-24.3 LUFS pendant la parole** (écart 11.7 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 11.3 LU, 10e centile 5.0 LU, minimum -3.5 LU.
- Bruitages : -21.7 LUFS intégré. Crêtes : musique -6.7 dBTP, bruitages 2.0 dBTP.
- Durées des mp3 : musique.mp3 65.560 s, bruitages.mp3 65.560 s (vidéo 65.560 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 1.1 LU (gain -2.8 dB, limiteur 2.2 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 1.1 LU, crête -1.1 dBFS.
