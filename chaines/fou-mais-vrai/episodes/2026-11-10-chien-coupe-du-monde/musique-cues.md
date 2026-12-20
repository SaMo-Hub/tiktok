# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **116 bpm**, graine 83, 68.53 s, calcul 22 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-5.78 | 0.00-5.78 | mi mineur | 3 | i bII V7 | -4.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 5.78-16.44 | 5.78-16.44 | mi mineur | 6 | i VI iv V7 i i | -4.1 (parole) | 19 notes, 5 hors accord (toutes résolues) |
| 3 | tension | 16.44-25.98 | 16.44-25.98 | mi mineur | 5 | i bII i bII V7 | -4.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | comique | 25.98-33.71 | 25.98-33.71 | sol majeur | 4 | I I V/V I | -4.2 (parole) | 17 notes, 1 hors accord (toutes résolues) |
| 5 | revelation | 33.71-37.65 | 33.71-37.65 | sol majeur | 2 | vi I | -4.4 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 6 | tension | 37.65-50.11 | 37.65-50.11 | mi mineur | 6 | i bII i bII VI V7 | -4.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | calme | 50.11-52.07 | 50.11-52.07 | sol majeur | 1 | I | -5.0 (parole) | 3 notes, 0 hors accord (toutes résolues) |
| 8 | enquete | 52.07-54.81 | 52.07-54.81 | mi mineur | 2 | i i | -4.1 (parole) | 5 notes, 1 hors accord (toutes résolues) |
| 9 | final | 54.81-61.51 | 54.81-61.51 | sol majeur | 4 | I I I I | -4.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 10 | tension | 61.51-68.53 | 61.51-68.53 | mi mineur | 4 | i bII i V7 | -4.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 2.02 | 61 | stab : accord percuté i (mi mineur) |
| 5.78 | 173 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 11.86 | 356 | stab : accord percuté iv (mi mineur) |
| 16.44 | 493 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 25.98 | 779 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 32.70 | 981 | montee : montée de 1.0 s vers 32.70 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 33.71 | 1011 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 37.60 | 1128 | stop : coupe nette, reprise à 38.05 s |
| 37.65 | 1130 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 40.81 | 1224 | stab : accord percuté bII (mi mineur) |
| 50.11 | 1503 | calme (sol majeur) : nappe chaude, basse pizz, vibraphone |
| 52.07 | 1562 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 53.39 | 1602 | stab : accord percuté i (mi mineur) |
| 54.81 | 1644 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 61.51 | 1845 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 64.79 | 1944 | stab : accord percuté bII (mi mineur) |
| 67.49 | 2025 | stop : coupe nette, reprise à 68.53 s |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.15 | 4 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 5.18 | 155 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 5.68 | 170 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 6.08 | 182 | foule (variante=murmure, gain_db=-12) | foule : « murmure », « oh », « rires », « acclamation » | -21.0 LU |
| 11.86 | 356 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 14.42 | 433 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 15.06 | 452 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 16.54 | 496 | ding (hz=880) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 20.16 | 605 | papier (variante=froisse) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 21.83 | 655 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 25.29 | 759 | boing (gain_db=-8) | ressort de dessin animé | -16.0 LU |
| 28.55 | 856 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 30.87 | 926 | gratte (gain_db=-10) | grattage (ticket à gratter, ongle, crayon) | -18.0 LU |
| 32.71 | 981 | papier (variante=froisse) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 35.61 | 1068 | foule (variante=acclamation, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 36.21 | 1086 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 37.55 | 1126 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 40.81 | 1224 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 41.71 | 1251 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 44.71 | 1341 | boing (gain_db=-8) | ressort de dessin animé | -16.0 LU |
| 45.19 | 1356 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 46.61 | 1398 | tictac (gain_db=-4) | horloge (tic-tac, 2 par seconde) | -15.0 LU |
| 49.47 | 1484 | grincement (gain_db=-10) | porte ou trappe qui grince | -18.0 LU |
| 50.21 | 1506 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 51.97 | 1559 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 53.39 | 1602 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 56.09 | 1683 | ding (hz=1760) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 57.23 | 1717 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 57.89 | 1737 | foule (variante=acclamation, gain_db=-10) | foule : « murmure », « oh », « rires », « acclamation » | -19.0 LU |
| 60.35 | 1810 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 60.83 | 1825 | foule (variante=rires, gain_db=-10) | foule : « murmure », « oh », « rires », « acclamation » | -19.0 LU |
| 64.27 | 1928 | grincement (gain_db=-8) | porte ou trappe qui grince | -16.0 LU |
| 64.79 | 1944 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 67.59 | 2028 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.1 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.5 LUFS intégré ; **-23.5 LUFS pendant la parole** (écart 11.4 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 10.9 LU, 10e centile 5.8 LU, minimum -2.4 LU.
- Bruitages : -25.0 LUFS intégré. Crêtes : musique -7.4 dBTP, bruitages -1.4 dBTP.
- Durées des mp3 : musique.mp3 68.530 s, bruitages.mp3 68.530 s (vidéo 68.530 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.0 LU (gain -3.3 dB, limiteur 1.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.0 LU, crête -1.2 dBFS.
