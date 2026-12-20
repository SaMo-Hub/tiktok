# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **96 bpm**, graine 35, 75.90 s, calcul 7 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-75.90 | 0.00-75.90 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | ombre (duree_s=2.2, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |
| 1.68 | 50 | ding (hz=1568, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 1.73 | 52 | foule (variante=murmure, duree_s=1.0, gain_db=-18) | foule : « murmure », « oh », « rires », « acclamation » | -27.0 LU |
| 5.69 | 171 | ombre (duree_s=3.6, gain_db=-20) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -27.0 LU |
| 7.56 | 227 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 8.09 | 243 | clochettes (gain_db=-21) | grelots secoués (« duree_s », « n ») | -33.0 LU |
| 9.47 | 284 | clochettes (gain_db=-23) | grelots secoués (« duree_s », « n ») | -35.0 LU |
| 10.33 | 310 | fichier (fichier=episodes/a35-cadeau-vide-p2/rires-souvenir.wav, duree_s=2.8, gain_db=-9) | son enregistré (« fichier ») : rires de la voix de Sacha… | -18.0 LU |
| 11.87 | 356 | neige (n=5, pas_s=0.6, gain_db=-8) | pas dans la neige fraîche (« n », « pas_s ») | -20.0 LU |
| 14.43 | 433 | grincement (duree_s=1.0, gain_db=-14) | porte ou trappe qui grince | -22.0 LU |
| 15.28 | 458 | tictac (duree_s=2.4, gain_db=-20) | horloge (tic-tac, 2 par seconde) | -31.0 LU |
| 16.29 | 489 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 18.73 | 562 | ombre (duree_s=1.2, gain_db=-18) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -25.0 LU |
| 18.98 | 569 | raclement (duree_s=0.6, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 19.54 | 586 | whoosh (gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 19.61 | 588 | ombre (duree_s=0.5, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 19.87 | 596 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 19.89 | 597 | forge (gain_db=-8) | foyer de forge qui s'embrase (souffle, braises, enclume) | -16.0 LU |
| 21.12 | 634 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 21.86 | 656 | clochettes (gain_db=-9) | grelots secoués (« duree_s », « n ») | -21.0 LU |
| 22.64 | 679 | clochettes (gain_db=-13) | grelots secoués (« duree_s », « n ») | -25.0 LU |
| 23.65 | 709 | ombre (duree_s=1.6, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 23.77 | 713 | clic (gain_db=-12.0) | clic mécanique (bouton, appareil photo) | -22.0 LU |
| 23.91 | 717 | clic (gain_db=-12.5) | clic mécanique (bouton, appareil photo) | -22.5 LU |
| 24.05 | 721 | clic (gain_db=-13.0) | clic mécanique (bouton, appareil photo) | -23.0 LU |
| 24.19 | 726 | clic (gain_db=-13.5) | clic mécanique (bouton, appareil photo) | -23.5 LU |
| 24.33 | 730 | clic (gain_db=-14.0) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 24.47 | 734 | clic (gain_db=-14.5) | clic mécanique (bouton, appareil photo) | -24.5 LU |
| 24.61 | 738 | clic (gain_db=-15.0) | clic mécanique (bouton, appareil photo) | -25.0 LU |
| 24.75 | 742 | clic (gain_db=-15.5) | clic mécanique (bouton, appareil photo) | -25.5 LU |
| 24.89 | 747 | clic (gain_db=-16.0) | clic mécanique (bouton, appareil photo) | -26.0 LU |
| 25.07 | 752 | ombre (duree_s=2.4, gain_db=-15) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -22.0 LU |
| 27.88 | 836 | grincement (duree_s=0.8, gain_db=-20) | porte ou trappe qui grince | -28.0 LU |
| 29.07 | 872 | foule (variante=murmure, duree_s=2.0, gain_db=-20) | foule : « murmure », « oh », « rires », « acclamation » | -29.0 LU |
| 30.67 | 920 | ombre (duree_s=0.9, gain_db=-20) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -27.0 LU |
| 31.67 | 950 | fichier (fichier=episodes/a35-cadeau-vide-p2/rires-echo.wav, duree_s=1.8, gain_db=-8) | son enregistré (« fichier ») : rires de la voix de Sacha… | -17.0 LU |
| 32.86 | 986 | foule (variante=oh, duree_s=0.9, gain_db=-4) | foule : « murmure », « oh », « rires », « acclamation » | -13.0 LU |
| 32.89 | 987 | ding (hz=2637, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 34.66 | 1040 | ombre (duree_s=1.4, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 35.39 | 1062 | verre (gain_db=-8) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -18.0 LU |
| 36.24 | 1087 | bois (gain_db=-16) | barrière de bois qui éclate | -23.0 LU |
| 36.49 | 1095 | clochettes (gain_db=-14) | grelots secoués (« duree_s », « n ») | -26.0 LU |
| 36.94 | 1108 | ombre (duree_s=3.8, gain_db=-9) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -16.0 LU |
| 37.04 | 1111 | forge (gain_db=-14) | foyer de forge qui s'embrase (souffle, braises, enclume) | -22.0 LU |
| 40.27 | 1208 | impact (gain_db=-12) | choc sourd + craquement (secousse de caméra) | -17.0 LU |
| 42.72 | 1282 | gong (gain_db=-6) | gong de bronze (coup + résonance) | -15.0 LU |
| 43.37 | 1301 | gong (gain_db=-9) | gong de bronze (coup + résonance) | -18.0 LU |
| 43.71 | 1311 | whoosh (gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 43.86 | 1316 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 43.90 | 1317 | verre (gain_db=-10) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -20.0 LU |
| 44.43 | 1333 | neige (n=7, pas_s=0.2, gain_db=-4) | pas dans la neige fraîche (« n », « pas_s ») | -16.0 LU |
| 44.96 | 1349 | neige (n=10, pas_s=0.2, gain_db=-5) | pas dans la neige fraîche (« n », « pas_s ») | -17.0 LU |
| 45.06 | 1352 | raclement (duree_s=1.8, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 45.06 | 1352 | ombre (duree_s=1.8, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 46.92 | 1408 | forge (gain_db=-12) | foyer de forge qui s'embrase (souffle, braises, enclume) | -20.0 LU |
| 47.61 | 1428 | neige (n=10, pas_s=0.2, gain_db=-5) | pas dans la neige fraîche (« n », « pas_s ») | -17.0 LU |
| 50.12 | 1504 | neige (n=4, pas_s=0.2, gain_db=-6) | pas dans la neige fraîche (« n », « pas_s ») | -18.0 LU |
| 51.46 | 1544 | neige (n=7, pas_s=0.2, gain_db=-5) | pas dans la neige fraîche (« n », « pas_s ») | -17.0 LU |
| 52.14 | 1564 | raclement (duree_s=0.6, gain_db=-8) | semelles traînées sur la pierre (« duree_s ») | -20.0 LU |
| 52.89 | 1587 | ombre (duree_s=2.8, gain_db=-18) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -25.0 LU |
| 55.17 | 1655 | tictac (duree_s=2.8629999999999995, gain_db=-19) | horloge (tic-tac, 2 par seconde) | -30.0 LU |
| 56.47 | 1694 | clochettes (gain_db=-24) | grelots secoués (« duree_s », « n ») | -36.0 LU |
| 57.64 | 1729 | grincement (duree_s=1.4, gain_db=-6) | porte ou trappe qui grince | -14.0 LU |
| 57.79 | 1734 | clochettes (gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 58.04 | 1741 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 58.71 | 1761 | tictac (duree_s=3.2, gain_db=-17) | horloge (tic-tac, 2 par seconde) | -28.0 LU |
| 58.76 | 1763 | clochettes (gain_db=-20) | grelots secoués (« duree_s », « n ») | -32.0 LU |
| 60.38 | 1811 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 61.00 | 1830 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 62.33 | 1870 | tictac (duree_s=2.0, gain_db=-17) | horloge (tic-tac, 2 par seconde) | -28.0 LU |
| 64.91 | 1947 | papier (variante=froisse, gain_db=-9) | papier : « feuille » (glissé + claquement) ou « froisse » | -17.0 LU |
| 69.52 | 2085 | ding (hz=2349, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 69.94 | 2098 | clochettes (gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 70.86 | 2126 | tictac (duree_s=4.4, gain_db=-8) | horloge (tic-tac, 2 par seconde) | -19.0 LU |
| 71.01 | 2130 | gong (gain_db=-14) | gong de bronze (coup + résonance) | -23.0 LU |
| 72.04 | 2161 | ombre (duree_s=2.2, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 72.24 | 2167 | raclement (duree_s=1.8, gain_db=-16) | semelles traînées sur la pierre (« duree_s ») | -28.0 LU |
| 73.77 | 2213 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 73.92 | 2217 | ombre (duree_s=1.6, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 74.07 | 2222 | forge (gain_db=-12) | foyer de forge qui s'embrase (souffle, braises, enclume) | -20.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-16.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 82.2 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 24.7 LU, 10e centile 15.9 LU, minimum 2.5 LU.
- Bruitages : -34.8 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -8.0 dBTP.
- Durées des mp3 : musique.mp3 75.896 s, bruitages.mp3 75.896 s (vidéo 75.896 s).
