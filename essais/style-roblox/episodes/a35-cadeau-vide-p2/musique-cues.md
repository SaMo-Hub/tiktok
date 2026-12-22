# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **96 bpm**, graine 35, 79.17 s, calcul 28 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-79.17 | 0.00-79.17 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | ding (hz=1568, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 0.08 | 2 | clochettes (gain_db=-16) | grelots secoués (« duree_s », « n ») | -28.0 LU |
| 1.83 | 55 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 2.10 | 63 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 2.51 | 75 | ding (hz=2093, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 2.55 | 76 | clochettes (gain_db=-11) | grelots secoués (« duree_s », « n ») | -23.0 LU |
| 4.40 | 132 | ding (hz=1319, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 5.09 | 153 | foule (variante=murmure, duree_s=1.7, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 6.70 | 201 | ombre (duree_s=1.4, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 7.28 | 218 | ombre (duree_s=1.6, gain_db=-9) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -16.0 LU |
| 7.45 | 223 | whoosh (gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 7.76 | 233 | clochettes (gain_db=-17) | grelots secoués (« duree_s », « n ») | -29.0 LU |
| 8.96 | 269 | ombre (duree_s=3.6, gain_db=-20) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -27.0 LU |
| 10.83 | 325 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 11.36 | 341 | clochettes (gain_db=-21) | grelots secoués (« duree_s », « n ») | -33.0 LU |
| 12.74 | 382 | clochettes (gain_db=-23) | grelots secoués (« duree_s », « n ») | -35.0 LU |
| 13.61 | 408 | fichier (fichier=episodes/a35-cadeau-vide-p2/rires-souvenir.wav, duree_s=2.8, gain_db=-6) | son enregistré (« fichier ») : rires de la voix de Sacha… | -15.0 LU |
| 15.14 | 454 | neige (n=5, pas_s=0.6, gain_db=-8) | pas dans la neige fraîche (« n », « pas_s ») | -20.0 LU |
| 17.70 | 531 | grincement (duree_s=1.0, gain_db=-14) | porte ou trappe qui grince | -22.0 LU |
| 18.55 | 556 | tictac (duree_s=2.4, gain_db=-20) | horloge (tic-tac, 2 par seconde) | -31.0 LU |
| 19.55 | 587 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 22.00 | 660 | ombre (duree_s=1.2, gain_db=-18) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -25.0 LU |
| 22.25 | 667 | raclement (duree_s=0.6, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 22.81 | 684 | whoosh (gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 22.88 | 686 | ombre (duree_s=0.5, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 23.14 | 694 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 23.16 | 695 | forge (gain_db=-8) | foyer de forge qui s'embrase (souffle, braises, enclume) | -16.0 LU |
| 24.39 | 732 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 25.13 | 754 | clochettes (gain_db=-9) | grelots secoués (« duree_s », « n ») | -21.0 LU |
| 25.91 | 777 | clochettes (gain_db=-13) | grelots secoués (« duree_s », « n ») | -25.0 LU |
| 26.92 | 807 | ombre (duree_s=1.6, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 27.04 | 811 | clic (gain_db=-12.0) | clic mécanique (bouton, appareil photo) | -22.0 LU |
| 27.18 | 815 | clic (gain_db=-12.5) | clic mécanique (bouton, appareil photo) | -22.5 LU |
| 27.32 | 819 | clic (gain_db=-13.0) | clic mécanique (bouton, appareil photo) | -23.0 LU |
| 27.46 | 824 | clic (gain_db=-13.5) | clic mécanique (bouton, appareil photo) | -23.5 LU |
| 27.60 | 828 | clic (gain_db=-14.0) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 27.74 | 832 | clic (gain_db=-14.5) | clic mécanique (bouton, appareil photo) | -24.5 LU |
| 27.88 | 836 | clic (gain_db=-15.0) | clic mécanique (bouton, appareil photo) | -25.0 LU |
| 28.02 | 840 | clic (gain_db=-15.5) | clic mécanique (bouton, appareil photo) | -25.5 LU |
| 28.16 | 845 | clic (gain_db=-16.0) | clic mécanique (bouton, appareil photo) | -26.0 LU |
| 28.34 | 850 | ombre (duree_s=2.4, gain_db=-15) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -22.0 LU |
| 31.14 | 934 | grincement (duree_s=0.8, gain_db=-20) | porte ou trappe qui grince | -28.0 LU |
| 32.34 | 970 | foule (variante=murmure, duree_s=2.0, gain_db=-20) | foule : « murmure », « oh », « rires », « acclamation » | -29.0 LU |
| 33.94 | 1018 | ombre (duree_s=0.9, gain_db=-20) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -27.0 LU |
| 34.94 | 1048 | fichier (fichier=episodes/a35-cadeau-vide-p2/rires-echo.wav, duree_s=1.8, gain_db=-8) | son enregistré (« fichier ») : rires de la voix de Sacha… | -17.0 LU |
| 36.13 | 1084 | foule (variante=oh, duree_s=0.9, gain_db=-4) | foule : « murmure », « oh », « rires », « acclamation » | -13.0 LU |
| 36.16 | 1085 | ding (hz=2637, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 37.93 | 1138 | ombre (duree_s=1.4, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 38.66 | 1160 | verre (gain_db=-8) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -18.0 LU |
| 39.51 | 1185 | bois (gain_db=-16) | barrière de bois qui éclate | -23.0 LU |
| 39.76 | 1193 | clochettes (gain_db=-14) | grelots secoués (« duree_s », « n ») | -26.0 LU |
| 40.21 | 1206 | ombre (duree_s=3.8, gain_db=-9) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -16.0 LU |
| 40.31 | 1209 | forge (gain_db=-14) | foyer de forge qui s'embrase (souffle, braises, enclume) | -22.0 LU |
| 43.54 | 1306 | impact (gain_db=-12) | choc sourd + craquement (secousse de caméra) | -17.0 LU |
| 45.99 | 1380 | gong (gain_db=-6) | gong de bronze (coup + résonance) | -15.0 LU |
| 46.64 | 1399 | gong (gain_db=-9) | gong de bronze (coup + résonance) | -18.0 LU |
| 46.98 | 1409 | whoosh (gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 47.13 | 1414 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 47.17 | 1415 | verre (gain_db=-10) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -20.0 LU |
| 47.70 | 1431 | neige (n=7, pas_s=0.2, gain_db=-4) | pas dans la neige fraîche (« n », « pas_s ») | -16.0 LU |
| 48.23 | 1447 | neige (n=10, pas_s=0.2, gain_db=-5) | pas dans la neige fraîche (« n », « pas_s ») | -17.0 LU |
| 48.33 | 1450 | raclement (duree_s=1.8, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 48.33 | 1450 | ombre (duree_s=1.8, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 50.19 | 1506 | forge (gain_db=-12) | foyer de forge qui s'embrase (souffle, braises, enclume) | -20.0 LU |
| 50.88 | 1526 | neige (n=10, pas_s=0.2, gain_db=-5) | pas dans la neige fraîche (« n », « pas_s ») | -17.0 LU |
| 53.39 | 1602 | neige (n=4, pas_s=0.2, gain_db=-6) | pas dans la neige fraîche (« n », « pas_s ») | -18.0 LU |
| 54.73 | 1642 | neige (n=7, pas_s=0.2, gain_db=-5) | pas dans la neige fraîche (« n », « pas_s ») | -17.0 LU |
| 55.41 | 1662 | raclement (duree_s=0.6, gain_db=-8) | semelles traînées sur la pierre (« duree_s ») | -20.0 LU |
| 56.16 | 1685 | ombre (duree_s=2.8, gain_db=-18) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -25.0 LU |
| 58.44 | 1753 | tictac (duree_s=2.862000000000002, gain_db=-19) | horloge (tic-tac, 2 par seconde) | -30.0 LU |
| 59.74 | 1792 | clochettes (gain_db=-24) | grelots secoués (« duree_s », « n ») | -36.0 LU |
| 60.91 | 1827 | grincement (duree_s=1.4, gain_db=-6) | porte ou trappe qui grince | -14.0 LU |
| 61.06 | 1832 | clochettes (gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 61.31 | 1839 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 61.98 | 1859 | tictac (duree_s=3.2, gain_db=-17) | horloge (tic-tac, 2 par seconde) | -28.0 LU |
| 62.03 | 1861 | clochettes (gain_db=-20) | grelots secoués (« duree_s », « n ») | -32.0 LU |
| 63.65 | 1910 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 64.27 | 1928 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 65.60 | 1968 | tictac (duree_s=2.0, gain_db=-17) | horloge (tic-tac, 2 par seconde) | -28.0 LU |
| 68.18 | 2045 | papier (variante=froisse, gain_db=-9) | papier : « feuille » (glissé + claquement) ou « froisse » | -17.0 LU |
| 72.78 | 2184 | ding (hz=2349, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 73.21 | 2196 | clochettes (gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 74.13 | 2224 | tictac (duree_s=4.4, gain_db=-8) | horloge (tic-tac, 2 par seconde) | -19.0 LU |
| 74.28 | 2228 | gong (gain_db=-14) | gong de bronze (coup + résonance) | -23.0 LU |
| 75.31 | 2259 | ombre (duree_s=2.2, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 75.51 | 2265 | raclement (duree_s=1.8, gain_db=-16) | semelles traînées sur la pierre (« duree_s ») | -28.0 LU |
| 77.03 | 2311 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 77.19 | 2316 | ombre (duree_s=1.6, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 77.33 | 2320 | forge (gain_db=-12) | foyer de forge qui s'embrase (souffle, braises, enclume) | -20.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-16.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 82.2 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 24.0 LU, 10e centile 15.5 LU, minimum 2.4 LU.
- Bruitages : -34.8 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -9.7 dBTP.
- Durées des mp3 : musique.mp3 79.166 s, bruitages.mp3 79.166 s (vidéo 79.166 s).
