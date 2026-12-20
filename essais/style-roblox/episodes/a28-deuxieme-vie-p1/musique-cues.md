# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **96 bpm**, graine 28, 109.22 s, calcul 35 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-109.22 | 0.00-109.22 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | foule (variante=murmure, duree_s=2.4, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 0.05 | 2 | ombre (duree_s=2.2, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 1.01 | 30 | ding (hz=1568, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 1.40 | 42 | ding (hz=2093, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 2.67 | 80 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 2.77 | 83 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 2.79 | 84 | ding (hz=2637, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 3.27 | 98 | impact (gain_db=-9) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 3.71 | 111 | chute (gain_db=-6) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -11.0 LU |
| 3.81 | 114 | foule (variante=oh, duree_s=1.2, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 3.87 | 116 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 4.02 | 121 | ombre (duree_s=1.2, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 5.78 | 173 | pieces (n=2, gain_db=-8) | pièces posées sur une table (« n ») : tintements, petit roulement | -20.0 LU |
| 7.23 | 217 | ding (hz=1760, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 7.28 | 218 | papier (variante=froisse, gain_db=-9) | papier : « feuille » (glissé + claquement) ou « froisse » | -17.0 LU |
| 9.10 | 273 | ding (hz=1568, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 11.50 | 345 | foule (variante=murmure, duree_s=2.4, gain_db=-13) | foule : « murmure », « oh », « rires », « acclamation » | -22.0 LU |
| 12.74 | 382 | ding (hz=2637, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 13.77 | 413 | ding (hz=1175, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 13.81 | 414 | ombre (duree_s=1.0, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 15.47 | 464 | roche (duree_s=0.5, gain_db=-10) | pierres qui jaillissent et s'empilent (grondement, chocs) | -17.0 LU |
| 15.72 | 471 | impact (gain_db=-12) | choc sourd + craquement (secousse de caméra) | -17.0 LU |
| 15.88 | 476 | ding (hz=1760, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 16.02 | 480 | impact (gain_db=-12) | choc sourd + craquement (secousse de caméra) | -17.0 LU |
| 16.32 | 489 | impact (gain_db=-12) | choc sourd + craquement (secousse de caméra) | -17.0 LU |
| 16.86 | 506 | pieces (n=4, gain_db=-4) | pièces posées sur une table (« n ») : tintements, petit roulement | -16.0 LU |
| 17.66 | 530 | ding (hz=2349, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 17.72 | 532 | foule (variante=acclamation, duree_s=1.4, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 18.87 | 566 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 18.89 | 567 | gong (gain_db=-14) | gong de bronze (coup + résonance) | -23.0 LU |
| 19.92 | 598 | fichier (fichier=episodes/a22-flamme-blanche/rires-village-v10.wav, duree_s=1.6, gain_db=-12) | son enregistré (« fichier ») : rires de la voix de Sacha… | -21.0 LU |
| 22.72 | 682 | roche (duree_s=0.5, gain_db=-8) | pierres qui jaillissent et s'empilent (grondement, chocs) | -15.0 LU |
| 23.02 | 691 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 23.47 | 704 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 23.77 | 713 | forge (gain_db=-10) | foyer de forge qui s'embrase (souffle, braises, enclume) | -18.0 LU |
| 24.18 | 725 | foudre (duree_s=1.4, gain_db=-12) | foudre qui file (crépitement, grésillement, claquement) | -21.0 LU |
| 25.58 | 767 | ombre (duree_s=1.6, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 30.22 | 907 | boing (gain_db=-8) | ressort de dessin animé | -16.0 LU |
| 30.37 | 911 | chute (gain_db=-8) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -13.0 LU |
| 33.51 | 1005 | ding (hz=2093, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 35.28 | 1058 | pieces (n=1, gain_db=-14) | pièces posées sur une table (« n ») : tintements, petit roulement | -26.0 LU |
| 36.19 | 1086 | ombre (duree_s=1.4, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 39.55 | 1186 | ding (hz=1175, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 40.33 | 1210 | foule (variante=murmure, duree_s=3.0, gain_db=-12) | foule : « murmure », « oh », « rires », « acclamation » | -21.0 LU |
| 42.05 | 1262 | foule (variante=acclamation, duree_s=1.2, gain_db=-16) | foule : « murmure », « oh », « rires », « acclamation » | -25.0 LU |
| 44.91 | 1347 | ding (hz=2349, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 45.32 | 1360 | foule (variante=acclamation, duree_s=2.2, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 46.07 | 1382 | foule (variante=oh, duree_s=1.0, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 48.00 | 1440 | forge (gain_db=-12) | foyer de forge qui s'embrase (souffle, braises, enclume) | -20.0 LU |
| 48.10 | 1443 | ding (hz=2093, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 51.19 | 1536 | ding (hz=880, gain_db=-7) | clochette accordée sur la tonique (idée, bonne réponse) | -15.0 LU |
| 51.27 | 1538 | extinction (gain_db=-8) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -14.0 LU |
| 53.94 | 1618 | fichier (fichier=episodes/a22-flamme-blanche/rires-foule-v10-a.wav, duree_s=1.8, gain_db=-6) | son enregistré (« fichier ») : rires de la voix de Sacha… | -15.0 LU |
| 54.96 | 1649 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 55.44 | 1663 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 55.46 | 1664 | fichier (fichier=episodes/a22-flamme-blanche/rires-foule-v10-b.wav, duree_s=1.6, gain_db=-5) | son enregistré (« fichier ») : rires de la voix de Sacha… | -14.0 LU |
| 59.90 | 1797 | papier (variante=feuille, gain_db=-9) | papier : « feuille » (glissé + claquement) ou « froisse » | -17.0 LU |
| 61.72 | 1852 | foule (variante=oh, duree_s=1.4, gain_db=-11) | foule : « murmure », « oh », « rires », « acclamation » | -20.0 LU |
| 63.15 | 1895 | foule (variante=murmure, duree_s=1.2, gain_db=-16) | foule : « murmure », « oh », « rires », « acclamation » | -25.0 LU |
| 64.54 | 1936 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 64.74 | 1942 | foule (variante=oh, duree_s=1.2, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 65.98 | 1979 | fichier (fichier=episodes/a22-flamme-blanche/rires-foule-v10-c.wav, duree_s=1.6, gain_db=-8) | son enregistré (« fichier ») : rires de la voix de Sacha… | -17.0 LU |
| 66.43 | 1993 | fichier (fichier=episodes/a22-flamme-blanche/rire-come-v10.wav, gain_db=-4) | son enregistré (« fichier ») : rires de la voix de Sacha… | -13.0 LU |
| 67.44 | 2023 | claps (n=2, pas_s=0.3, gain_db=-16) | mains qui applaudissent lentement (« n », « pas_s ») | -25.0 LU |
| 74.00 | 2220 | ding (hz=2637, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 74.05 | 2221 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 74.61 | 2238 | forge (gain_db=-12) | foyer de forge qui s'embrase (souffle, braises, enclume) | -20.0 LU |
| 74.98 | 2249 | whoosh (gain_db=-3) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 75.67 | 2270 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 75.69 | 2271 | roche (duree_s=0.8, gain_db=-6) | pierres qui jaillissent et s'empilent (grondement, chocs) | -13.0 LU |
| 78.38 | 2351 | whoosh (sens=gauche, gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 78.70 | 2361 | forge (gain_db=-14) | foyer de forge qui s'embrase (souffle, braises, enclume) | -22.0 LU |
| 78.78 | 2363 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 79.07 | 2372 | whoosh (gain_db=-3) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 79.60 | 2388 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 79.62 | 2389 | roche (duree_s=0.8, gain_db=-6) | pierres qui jaillissent et s'empilent (grondement, chocs) | -13.0 LU |
| 80.28 | 2409 | ombre (duree_s=0.9, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 81.50 | 2445 | raclement (duree_s=0.25, gain_db=-8) | semelles traînées sur la pierre (« duree_s ») | -20.0 LU |
| 81.55 | 2446 | foule (variante=oh, duree_s=0.8, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 82.92 | 2488 | whoosh (gain_db=-2) | souffle filé de gauche à droite (panoramique, transition rapide) | -11.0 LU |
| 83.10 | 2493 | impact (gain_db=0) | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 83.12 | 2494 | bois (gain_db=-6) | barrière de bois qui éclate | -13.0 LU |
| 83.42 | 2503 | eau (duree_s=1.6, gain_db=-2) | filet d'eau versé dans un seau (« duree_s ») | -12.0 LU |
| 83.47 | 2504 | chute (gain_db=-8) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -13.0 LU |
| 84.32 | 2530 | toux (n=3, gain_db=-8) | quinte de toux (« n » quintes) : souffle rauque bref et voisé | -18.0 LU |
| 85.61 | 2568 | fichier (fichier=episodes/a22-flamme-blanche/rires-foule-v10-a.wav, duree_s=1.4, gain_db=-8) | son enregistré (« fichier ») : rires de la voix de Sacha… | -17.0 LU |
| 87.43 | 2623 | ding (hz=2349, gain_db=-5) | clochette accordée sur la tonique (idée, bonne réponse) | -13.0 LU |
| 87.49 | 2625 | foule (variante=acclamation, duree_s=1.5, gain_db=-12) | foule : « murmure », « oh », « rires », « acclamation » | -21.0 LU |
| 88.37 | 2651 | ding (hz=880, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 88.46 | 2654 | extinction (gain_db=-10) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -16.0 LU |
| 90.75 | 2723 | foule (variante=acclamation, duree_s=3.0, gain_db=-4) | foule : « murmure », « oh », « rires », « acclamation » | -13.0 LU |
| 93.35 | 2801 | foule (variante=acclamation, duree_s=2.4, gain_db=-15) | foule : « murmure », « oh », « rires », « acclamation » | -24.0 LU |
| 93.80 | 2814 | ombre (duree_s=2.0, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 94.82 | 2845 | papier (variante=froisse, gain_db=-14) | papier : « feuille » (glissé + claquement) ou « froisse » | -22.0 LU |
| 96.65 | 2899 | ombre (duree_s=1.6, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 98.15 | 2945 | foule (variante=murmure, duree_s=2.2, gain_db=-16) | foule : « murmure », « oh », « rires », « acclamation » | -25.0 LU |
| 99.10 | 2973 | ding (hz=1568, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 103.20 | 3096 | ombre (duree_s=2.4, gain_db=-9) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -16.0 LU |
| 108.49 | 3255 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-16.7 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 82.3 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 24.8 LU, 10e centile 13.2 LU, minimum 2.9 LU.
- Bruitages : -32.2 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -8.5 dBTP.
- Durées des mp3 : musique.mp3 109.216 s, bruitages.mp3 109.216 s (vidéo 109.216 s).
