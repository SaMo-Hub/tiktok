# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **108 bpm**, graine 211, 68.46 s, calcul 19 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-3.98 | 0.00-3.89 | mi mineur | 2 | i V7 | -18.0 (parole) | 6 notes, 2 hors accord (toutes résolues) |
| 2 | revelation | 3.98-9.13 | 3.89-8.89 | sol majeur | 3 | vi IV I | -17.7 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 3 | revers | 9.13-14.70 | 8.89-14.44 | mi mineur | 3 | i iv V7 | -17.6 (parole) | 5 notes, 0 hors accord (toutes résolues) |
| 4 | comique | 14.70-36.26 | 14.44-36.11 | sol majeur | 10 | I vi ii V7 I vi ii/V7 I I vi | -17.4 (parole) | 56 notes, 12 hors accord (toutes résolues) |
| 5 | enquete | 36.26-45.73 | 36.11-45.56 | mi mineur | 5 | i i VI VI V7 | -17.2 (parole) | 17 notes, 3 hors accord (toutes résolues) |
| 6 | tension | 45.73-52.45 | 45.56-52.22 | mi mineur | 3 | i bII V7 | -17.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | revelation | 52.45-55.77 | 52.22-55.56 | sol majeur | 2 | vi I | -17.7 (parole) | 5 notes, 0 hors accord (toutes résolues) |
| 8 | tension | 55.77-64.75 | 55.56-64.75 | mi mineur | 5 | i bII i bII V7 | -17.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | mystere | 64.75-68.46 | 64.75-68.46 | mi mineur | 2 | i V7 | -18.1 (parole) | 6 notes, 2 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (mi mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 3.89 | 117 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 6.58 | 197 | stab : accord percuté IV (sol majeur) |
| 8.89 | 267 | revers (mi mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 14.44 | 433 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 36.11 | 1083 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 45.56 | 1367 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 50.79 | 1524 | stab : accord percuté V7 (mi mineur) |
| 52.22 | 1567 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 54.88 | 1646 | stab : accord percuté I (sol majeur) |
| 55.56 | 1667 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 63.74 | 1912 | stab : accord percuté bII (mi mineur) |
| 63.89 | 1917 | montee : montée de 1.2 s vers 63.89 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 64.75 | 1942 | mystère (mi mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.18 | 5 | grincement (duree_s=0.35, gain_db=-8) | porte ou trappe qui grince | -16.0 LU |
| 2.18 | 65 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 2.95 | 88 | boing (gain_db=-4) | ressort de dessin animé | -12.0 LU |
| 3.00 | 90 | pop (hauteur=0.7) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 5.55 | 166 | grincement (duree_s=0.35, gain_db=-8) | porte ou trappe qui grince | -16.0 LU |
| 6.18 | 185 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 6.60 | 198 | boing (gain_db=-5) | ressort de dessin animé | -13.0 LU |
| 7.40 | 222 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 8.45 | 253 | pop (hauteur=0.8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 9.76 | 293 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 13.45 | 404 | tampon (gain_db=-4) | coup de tampon sur un document | -10.0 LU |
| 14.75 | 442 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 15.00 | 450 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 15.30 | 459 | papier (variante=feuille, gain_db=-6) | papier : « feuille » (glissé + claquement) ou « froisse » | -14.0 LU |
| 16.75 | 502 | ding (hz=880, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 18.45 | 554 | grincement (duree_s=0.35, gain_db=-8) | porte ou trappe qui grince | -16.0 LU |
| 19.20 | 576 | pop (hauteur=1.2, gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 20.28 | 608 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 21.15 | 634 | grincement (duree_s=0.35, gain_db=-8) | porte ou trappe qui grince | -16.0 LU |
| 21.85 | 656 | pop (hauteur=1.5, gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 23.44 | 703 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 23.70 | 711 | clic (gain_db=-5) | clic mécanique (bouton, appareil photo) | -15.0 LU |
| 24.10 | 723 | clic (gain_db=-5) | clic mécanique (bouton, appareil photo) | -15.0 LU |
| 24.50 | 735 | clic (gain_db=-5) | clic mécanique (bouton, appareil photo) | -15.0 LU |
| 24.95 | 748 | boing (gain_db=-2) | ressort de dessin animé | -10.0 LU |
| 26.10 | 783 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 26.35 | 790 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 26.60 | 798 | papier (variante=feuille, gain_db=-6) | papier : « feuille » (glissé + claquement) ou « froisse » | -14.0 LU |
| 29.60 | 888 | pop (hauteur=0.9, gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 30.75 | 922 | grincement (duree_s=0.35, gain_db=-8) | porte ou trappe qui grince | -16.0 LU |
| 31.48 | 944 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 31.85 | 956 | clic (gain_db=-5) | clic mécanique (bouton, appareil photo) | -15.0 LU |
| 32.03 | 961 | clic (gain_db=-5) | clic mécanique (bouton, appareil photo) | -15.0 LU |
| 32.21 | 966 | clic (gain_db=-5) | clic mécanique (bouton, appareil photo) | -15.0 LU |
| 32.39 | 972 | clic (gain_db=-5) | clic mécanique (bouton, appareil photo) | -15.0 LU |
| 32.56 | 977 | clic (gain_db=-5) | clic mécanique (bouton, appareil photo) | -15.0 LU |
| 32.74 | 982 | clic (gain_db=-5) | clic mécanique (bouton, appareil photo) | -15.0 LU |
| 32.92 | 988 | clic (gain_db=-5) | clic mécanique (bouton, appareil photo) | -15.0 LU |
| 33.25 | 998 | boing (gain_db=-3) | ressort de dessin animé | -11.0 LU |
| 34.10 | 1023 | ding (hz=660, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 35.50 | 1065 | pop (hauteur=1.3, gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 36.30 | 1089 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 36.55 | 1096 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 36.80 | 1104 | papier (variante=feuille, gain_db=-6) | papier : « feuille » (glissé + claquement) ou « froisse » | -14.0 LU |
| 39.00 | 1170 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 40.40 | 1212 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 40.80 | 1224 | gratte (duree_s=0.2, gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -14.0 LU |
| 41.04 | 1231 | gratte (duree_s=0.2, gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -14.0 LU |
| 41.26 | 1238 | gratte (duree_s=0.2, gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -14.0 LU |
| 42.90 | 1287 | coulisse (variante=monte, gain_db=-6) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -15.0 LU |
| 43.86 | 1316 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 44.20 | 1326 | tampon | coup de tampon sur un document | -6.0 LU |
| 46.00 | 1380 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 47.60 | 1428 | ding (hz=1320, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 48.40 | 1452 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 48.55 | 1456 | grincement (duree_s=0.35, gain_db=-8) | porte ou trappe qui grince | -16.0 LU |
| 50.08 | 1502 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 50.82 | 1525 | boing (gain_db=-2) | ressort de dessin animé | -10.0 LU |
| 50.85 | 1526 | pop (hauteur=1.6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 52.50 | 1575 | papier (variante=feuille, gain_db=-5) | papier : « feuille » (glissé + claquement) ou « froisse » | -13.0 LU |
| 53.75 | 1612 | pop (hauteur=1.1) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 54.90 | 1647 | gratte (duree_s=0.5, gain_db=-5) | grattage (ticket à gratter, ongle, crayon) | -13.0 LU |
| 55.25 | 1658 | tampon | coup de tampon sur un document | -6.0 LU |
| 55.80 | 1674 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 57.60 | 1728 | foule (duree_s=1.2, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 58.20 | 1746 | foule (duree_s=2.0, gain_db=-12) | foule : « murmure », « oh », « rires », « acclamation » | -21.0 LU |
| 60.05 | 1802 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 60.21 | 1806 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 60.36 | 1811 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 60.52 | 1816 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 60.67 | 1820 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 60.83 | 1825 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 60.99 | 1830 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 61.14 | 1834 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 61.30 | 1839 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 61.46 | 1844 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 61.61 | 1848 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 61.77 | 1853 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 61.92 | 1858 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 62.08 | 1862 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 62.24 | 1867 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 62.39 | 1872 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 62.62 | 1879 | boing (gain_db=-2) | ressort de dessin animé | -10.0 LU |
| 63.78 | 1913 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 63.80 | 1914 | papier (variante=froisse) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 64.80 | 1944 | tictac (duree_s=1.6, gain_db=-8) | horloge (tic-tac, 2 par seconde) | -19.0 LU |
| 67.30 | 2019 | grincement (duree_s=0.5, gain_db=-8) | porte ou trappe qui grince | -16.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.4 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -36.4 LUFS intégré ; **-36.9 LUFS pendant la parole** (écart 19.5 LU), -33.8 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 15.8 LU, 10e centile 9.2 LU, minimum 3.4 LU.
- Bruitages : -30.0 LUFS intégré. Crêtes : musique -19.4 dBTP, bruitages -6.3 dBTP.
- Durées des mp3 : musique.mp3 68.461 s, bruitages.mp3 68.461 s (vidéo 68.461 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.8 LU (gain +2.2 dB, limiteur 0.9 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.8 LU, crête -1.2 dBFS.
