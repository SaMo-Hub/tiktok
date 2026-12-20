# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **96 bpm**, graine 37, 103.04 s, calcul 12 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-103.04 | 0.00-103.04 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | foule (variante=murmure, duree_s=2.6, gain_db=-15) | foule : « murmure », « oh », « rires », « acclamation » | -24.0 LU |
| 2.20 | 66 | ding (hz=2349, gain_db=-11) | clochette accordée sur la tonique (idée, bonne réponse) | -19.0 LU |
| 3.02 | 91 | ding (hz=1760, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 3.77 | 113 | ding (hz=1976, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 4.48 | 134 | fichier (fichier=episodes/a37-systeme-p1/sfx/pigeon.wav, gain_db=-13) | son enregistré (« fichier ») : rires de la voix de Sacha… | -22.0 LU |
| 4.58 | 137 | ding (hz=2349, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 5.31 | 159 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 6.34 | 190 | fichier (fichier=episodes/a37-systeme-p1/sfx/bzzt.wav, gain_db=-6) | son enregistré (« fichier ») : rires de la voix de Sacha… | -15.0 LU |
| 6.38 | 192 | impact (gain_db=-14) | choc sourd + craquement (secousse de caméra) | -19.0 LU |
| 7.23 | 217 | foule (variante=murmure, duree_s=2.4, gain_db=-17) | foule : « murmure », « oh », « rires », « acclamation » | -26.0 LU |
| 9.07 | 272 | pop (gain_db=-16) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -24.0 LU |
| 10.35 | 310 | foule (variante=murmure, duree_s=2.4, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 11.25 | 338 | bois (gain_db=-16) | barrière de bois qui éclate | -23.0 LU |
| 11.95 | 358 | bois (gain_db=-16) | barrière de bois qui éclate | -23.0 LU |
| 12.99 | 390 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 13.91 | 417 | fichier (fichier=episodes/a37-systeme-p1/rires-foule.wav, duree_s=2.2, gain_db=-5) | son enregistré (« fichier ») : rires de la voix de Sacha… | -14.0 LU |
| 14.84 | 445 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 16.52 | 496 | ding (hz=2349, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 16.52 | 496 | impact (gain_db=-12) | choc sourd + craquement (secousse de caméra) | -17.0 LU |
| 17.77 | 533 | foule (variante=oh, duree_s=1.0, gain_db=-12) | foule : « murmure », « oh », « rires », « acclamation » | -21.0 LU |
| 19.75 | 593 | impact (gain_db=-7) | choc sourd + craquement (secousse de caméra) | -12.0 LU |
| 19.79 | 594 | bois (gain_db=-6) | barrière de bois qui éclate | -13.0 LU |
| 19.85 | 596 | foule (variante=oh, duree_s=0.9, gain_db=-13) | foule : « murmure », « oh », « rires », « acclamation » | -22.0 LU |
| 20.38 | 611 | bip (gain_db=-14) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -18.0 LU |
| 20.78 | 623 | foule (variante=oh, duree_s=1.0, gain_db=-12) | foule : « murmure », « oh », « rires », « acclamation » | -21.0 LU |
| 21.80 | 654 | pop (gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 22.26 | 668 | tictac (gain_db=-16) | horloge (tic-tac, 2 par seconde) | -27.0 LU |
| 23.37 | 701 | ombre (duree_s=1.6, gain_db=-20) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -27.0 LU |
| 24.69 | 741 | foule (variante=murmure, duree_s=2.4, gain_db=-16) | foule : « murmure », « oh », « rires », « acclamation » | -25.0 LU |
| 26.25 | 787 | coulisse (variante=monte, gain_db=-11) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -20.0 LU |
| 26.39 | 792 | clochettes (gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 28.35 | 850 | pop (hz=420, gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 28.80 | 864 | pop (hz=380, gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 29.25 | 877 | pop (hz=340, gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 30.81 | 924 | foule (variante=murmure, duree_s=1.4, gain_db=-17) | foule : « murmure », « oh », « rires », « acclamation » | -26.0 LU |
| 31.86 | 956 | ding (hz=1760, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 31.86 | 956 | coulisse (variante=monte, gain_db=-12) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -21.0 LU |
| 35.13 | 1054 | ding (hz=2349, gain_db=-11) | clochette accordée sur la tonique (idée, bonne réponse) | -19.0 LU |
| 39.52 | 1185 | pop (hz=420, gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 39.97 | 1199 | pop (hz=400, gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 40.30 | 1209 | raclement (duree_s=0.6, gain_db=-16) | semelles traînées sur la pierre (« duree_s ») | -28.0 LU |
| 40.55 | 1217 | pop (hz=450, gain_db=-12) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -20.0 LU |
| 41.69 | 1251 | fichier (fichier=episodes/a37-systeme-p1/sfx/buzzer.wav, gain_db=-6) | son enregistré (« fichier ») : rires de la voix de Sacha… | -15.0 LU |
| 42.92 | 1288 | pop (hz=380, gain_db=-16) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -24.0 LU |
| 44.28 | 1329 | raclement (duree_s=0.8, gain_db=-14) | semelles traînées sur la pierre (« duree_s ») | -26.0 LU |
| 46.43 | 1393 | ding (hz=1760, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 47.15 | 1415 | coulisse (variante=monte, gain_db=-9) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -18.0 LU |
| 47.20 | 1416 | clochettes (gain_db=-8) | grelots secoués (« duree_s », « n ») | -20.0 LU |
| 48.47 | 1454 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 48.82 | 1465 | ding (hz=1568, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 49.07 | 1472 | ding (hz=2093, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 50.40 | 1512 | whoosh (gain_db=-11) | souffle filé de gauche à droite (panoramique, transition rapide) | -20.0 LU |
| 50.50 | 1515 | raclement (duree_s=0.8, gain_db=-13) | semelles traînées sur la pierre (« duree_s ») | -25.0 LU |
| 51.30 | 1539 | ding (hz=1760, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 51.35 | 1540 | pop (hz=500, gain_db=-17) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -25.0 LU |
| 51.62 | 1549 | pop (hz=515, gain_db=-17) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -25.0 LU |
| 51.75 | 1552 | fichier (fichier=episodes/a37-systeme-p1/sfx/pigeon.wav, gain_db=-15) | son enregistré (« fichier ») : rires de la voix de Sacha… | -24.0 LU |
| 51.89 | 1557 | pop (hz=530, gain_db=-17) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -25.0 LU |
| 52.16 | 1565 | pop (hz=545, gain_db=-17) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -25.0 LU |
| 52.43 | 1573 | pop (hz=560, gain_db=-17) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -25.0 LU |
| 52.70 | 1581 | pop (hz=575, gain_db=-17) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -25.0 LU |
| 52.85 | 1586 | fichier (fichier=episodes/a37-systeme-p1/sfx/pigeon.wav, gain_db=-16) | son enregistré (« fichier ») : rires de la voix de Sacha… | -25.0 LU |
| 52.97 | 1589 | pop (hz=590, gain_db=-17) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -25.0 LU |
| 53.24 | 1597 | pop (hz=605, gain_db=-17) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -25.0 LU |
| 53.51 | 1605 | pop (hz=620, gain_db=-17) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -25.0 LU |
| 53.78 | 1613 | pop (hz=635, gain_db=-17) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -25.0 LU |
| 54.67 | 1640 | fichier (fichier=episodes/a37-systeme-p1/sfx/pigeon.wav, gain_db=-11) | son enregistré (« fichier ») : rires de la voix de Sacha… | -20.0 LU |
| 54.84 | 1645 | fichier (fichier=episodes/a37-systeme-p1/sfx/tac.wav, gain_db=-9) | son enregistré (« fichier ») : rires de la voix de Sacha… | -18.0 LU |
| 54.87 | 1646 | impact (gain_db=-15) | choc sourd + craquement (secousse de caméra) | -20.0 LU |
| 55.27 | 1658 | ding (hz=2349, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 55.54 | 1666 | ding (hz=1568, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 55.79 | 1674 | tictac (gain_db=-15) | horloge (tic-tac, 2 par seconde) | -26.0 LU |
| 57.59 | 1728 | bip (gain_db=-13) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -17.0 LU |
| 58.29 | 1749 | coulisse (variante=monte, gain_db=-11) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -20.0 LU |
| 58.34 | 1750 | clochettes (gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 59.70 | 1791 | grincement (gain_db=-9) | porte ou trappe qui grince | -17.0 LU |
| 60.35 | 1810 | grincement (gain_db=-11) | porte ou trappe qui grince | -19.0 LU |
| 60.70 | 1821 | impact (gain_db=-13) | choc sourd + craquement (secousse de caméra) | -18.0 LU |
| 61.67 | 1850 | foule (variante=oh, duree_s=1.1, gain_db=-11) | foule : « murmure », « oh », « rires », « acclamation » | -20.0 LU |
| 62.02 | 1861 | bois (gain_db=-12) | barrière de bois qui éclate | -19.0 LU |
| 62.24 | 1867 | bois (gain_db=-12) | barrière de bois qui éclate | -19.0 LU |
| 62.46 | 1874 | bois (gain_db=-13) | barrière de bois qui éclate | -20.0 LU |
| 63.57 | 1907 | fichier (fichier=episodes/a37-systeme-p1/sfx/mouche.wav, gain_db=-9) | son enregistré (« fichier ») : rires de la voix de Sacha… | -18.0 LU |
| 64.53 | 1936 | fichier (fichier=episodes/a37-systeme-p1/sfx/tac.wav, gain_db=-8) | son enregistré (« fichier ») : rires de la voix de Sacha… | -17.0 LU |
| 64.57 | 1937 | foule (variante=oh, duree_s=0.9, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 65.40 | 1962 | foule (variante=murmure, duree_s=1.8, gain_db=-17) | foule : « murmure », « oh », « rires », « acclamation » | -26.0 LU |
| 65.55 | 1967 | fichier (fichier=episodes/a37-systeme-p1/sfx/bzzt.wav, gain_db=-15) | son enregistré (« fichier ») : rires de la voix de Sacha… | -24.0 LU |
| 68.75 | 2063 | whoosh (gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 68.90 | 2067 | impact (gain_db=-9) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 69.10 | 2073 | foule (variante=oh, duree_s=1.0, gain_db=-11) | foule : « murmure », « oh », « rires », « acclamation » | -20.0 LU |
| 69.35 | 2081 | chute (gain_db=-12) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -17.0 LU |
| 69.70 | 2091 | verre (gain_db=-12) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -22.0 LU |
| 70.00 | 2100 | chute (gain_db=-13) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -18.0 LU |
| 72.91 | 2187 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 74.45 | 2234 | foule (variante=murmure, duree_s=1.0, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 75.52 | 2266 | ding (hz=1568, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 75.67 | 2270 | bip (gain_db=-12) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -16.0 LU |
| 76.02 | 2281 | bip (gain_db=-12) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -16.0 LU |
| 76.37 | 2291 | bip (gain_db=-12) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -16.0 LU |
| 76.47 | 2294 | whoosh (gain_db=-11) | souffle filé de gauche à droite (panoramique, transition rapide) | -20.0 LU |
| 76.87 | 2306 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 77.42 | 2323 | pop (hz=200, gain_db=-12) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -20.0 LU |
| 79.82 | 2395 | fichier (fichier=episodes/a37-systeme-p1/sfx/clang.wav, gain_db=-3) | son enregistré (« fichier ») : rires de la voix de Sacha… | -12.0 LU |
| 79.84 | 2395 | fichier (fichier=episodes/a37-systeme-p1/sfx/onde_grave.wav, gain_db=-5) | son enregistré (« fichier ») : rires de la voix de Sacha… | -14.0 LU |
| 79.84 | 2395 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 79.92 | 2398 | chute (gain_db=-10) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -15.0 LU |
| 79.96 | 2399 | foule (variante=oh, duree_s=1.2, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 82.39 | 2472 | tremble (gain_db=-17) | plafond qui craque et tremble (« duree_s ») | -26.0 LU |
| 85.81 | 2574 | pop (hz=400, gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 86.52 | 2595 | foule (variante=oh, duree_s=1.4, gain_db=-13) | foule : « murmure », « oh », « rires », « acclamation » | -22.0 LU |
| 88.55 | 2657 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 88.62 | 2659 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 88.68 | 2660 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 88.75 | 2662 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 88.81 | 2664 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 88.88 | 2666 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 88.94 | 2668 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 89.01 | 2670 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 89.07 | 2672 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 89.42 | 2683 | fichier (fichier=episodes/a37-systeme-p1/sfx/bzzt.wav, gain_db=-6) | son enregistré (« fichier ») : rires de la voix de Sacha… | -15.0 LU |
| 89.54 | 2686 | fichier (fichier=episodes/a37-systeme-p1/sfx/bzzt.wav, gain_db=-10) | son enregistré (« fichier ») : rires de la voix de Sacha… | -19.0 LU |
| 90.09 | 2703 | bip (gain_db=-10) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -14.0 LU |
| 93.39 | 2802 | bip (gain_db=-8) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -12.0 LU |
| 95.45 | 2864 | fichier (fichier=episodes/a37-systeme-p1/sfx/clang.wav, gain_db=-5) | son enregistré (« fichier ») : rires de la voix de Sacha… | -14.0 LU |
| 95.45 | 2864 | fichier (fichier=episodes/a37-systeme-p1/sfx/onde_grave.wav, gain_db=-12) | son enregistré (« fichier ») : rires de la voix de Sacha… | -21.0 LU |
| 95.67 | 2870 | fichier (fichier=episodes/a37-systeme-p1/sfx/clang_rebond.wav, gain_db=-10) | son enregistré (« fichier ») : rires de la voix de Sacha… | -19.0 LU |
| 95.87 | 2876 | fichier (fichier=episodes/a37-systeme-p1/sfx/clang_rebond.wav, gain_db=-17) | son enregistré (« fichier ») : rires de la voix de Sacha… | -26.0 LU |
| 97.78 | 2933 | raclement (duree_s=0.6, gain_db=-16) | semelles traînées sur la pierre (« duree_s ») | -28.0 LU |
| 101.67 | 3050 | fichier (fichier=episodes/a37-systeme-p1/sfx/bzzt.wav, gain_db=-4) | son enregistré (« fichier ») : rires de la voix de Sacha… | -13.0 LU |
| 102.62 | 3079 | ding (hz=1760, gain_db=-11) | clochette accordée sur la tonique (idée, bonne réponse) | -19.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.5 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 81.5 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 25.4 LU, 10e centile 16.1 LU, minimum 5.6 LU.
- Bruitages : -36.1 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -12.6 dBTP.
- Durées des mp3 : musique.mp3 103.043 s, bruitages.mp3 103.043 s (vidéo 103.043 s).
