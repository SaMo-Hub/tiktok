# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **96 bpm**, graine 36, 75.00 s, calcul 22 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-75.00 | 0.00-75.00 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | tictac (duree_s=2.4, gain_db=-13) | horloge (tic-tac, 2 par seconde) | -24.0 LU |
| 1.08 | 32 | bois (gain_db=-16) | barrière de bois qui éclate | -23.0 LU |
| 1.23 | 37 | clochettes (duree_s=1.0, gain_db=-20) | grelots secoués (« duree_s », « n ») | -32.0 LU |
| 1.89 | 57 | clochettes (duree_s=1.4, gain_db=-11) | grelots secoués (« duree_s », « n ») | -23.0 LU |
| 1.94 | 58 | ding (hz=2637, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 2.67 | 80 | ombre (duree_s=1.3, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |
| 3.76 | 113 | ombre (duree_s=1.4, gain_db=-9) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -16.0 LU |
| 3.88 | 116 | whoosh (gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 4.13 | 124 | ding (hz=1568, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 4.91 | 147 | verre (gain_db=-11) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -21.0 LU |
| 5.06 | 152 | ding (hz=2093, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 8.15 | 244 | extinction (gain_db=-12) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -18.0 LU |
| 8.85 | 266 | tictac (duree_s=1.6, gain_db=-9) | horloge (tic-tac, 2 par seconde) | -20.0 LU |
| 9.69 | 291 | tictac (duree_s=0.9, gain_db=-8) | horloge (tic-tac, 2 par seconde) | -19.0 LU |
| 10.12 | 303 | raclement (duree_s=1.2, gain_db=-14) | semelles traînées sur la pierre (« duree_s ») | -26.0 LU |
| 10.21 | 306 | grincement (duree_s=1.0, gain_db=-20) | porte ou trappe qui grince | -28.0 LU |
| 10.41 | 312 | ombre (duree_s=3.8, gain_db=-17) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -24.0 LU |
| 14.38 | 431 | clochettes (gain_db=-22) | grelots secoués (« duree_s », « n ») | -34.0 LU |
| 15.36 | 461 | clochettes (gain_db=-20) | grelots secoués (« duree_s », « n ») | -32.0 LU |
| 17.22 | 517 | clochettes (gain_db=-21) | grelots secoués (« duree_s », « n ») | -33.0 LU |
| 17.22 | 517 | foule (variante=murmure, duree_s=2.4, gain_db=-24) | foule : « murmure », « oh », « rires », « acclamation » | -33.0 LU |
| 18.70 | 561 | ding (hz=1568, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 19.98 | 599 | ding (hz=2093, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 20.99 | 630 | extinction (gain_db=-24) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -30.0 LU |
| 21.14 | 634 | ding (hz=1568, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 21.39 | 642 | clochettes (duree_s=1.2, gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 21.98 | 659 | verre (gain_db=-14) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -24.0 LU |
| 22.54 | 676 | grincement (duree_s=0.6, gain_db=-20) | porte ou trappe qui grince | -28.0 LU |
| 23.44 | 703 | ding (hz=2093, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 24.67 | 740 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 24.84 | 745 | ding (hz=2637, gain_db=-5) | clochette accordée sur la tonique (idée, bonne réponse) | -13.0 LU |
| 24.86 | 746 | clochettes (duree_s=1.5, gain_db=-8) | grelots secoués (« duree_s », « n ») | -20.0 LU |
| 26.87 | 806 | ombre (duree_s=0.5, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 27.12 | 814 | impact (gain_db=-1) | choc sourd + craquement (secousse de caméra) | -6.0 LU |
| 27.14 | 814 | bois (gain_db=-3) | barrière de bois qui éclate | -10.0 LU |
| 27.22 | 817 | whoosh (gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 27.42 | 823 | ombre (duree_s=2.2, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 27.51 | 825 | grincement (duree_s=0.8, gain_db=-14) | porte ou trappe qui grince | -22.0 LU |
| 27.66 | 830 | raclement (duree_s=0.9, gain_db=-11) | semelles traînées sur la pierre (« duree_s ») | -23.0 LU |
| 30.96 | 929 | papier (variante=froisse, gain_db=-16) | papier : « feuille » (glissé + claquement) ou « froisse » | -24.0 LU |
| 31.26 | 938 | papier (variante=froisse, gain_db=-16) | papier : « feuille » (glissé + claquement) ou « froisse » | -24.0 LU |
| 31.28 | 938 | whoosh (gain_db=-13) | souffle filé de gauche à droite (panoramique, transition rapide) | -22.0 LU |
| 31.58 | 947 | whoosh (gain_db=-13) | souffle filé de gauche à droite (panoramique, transition rapide) | -22.0 LU |
| 31.65 | 950 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 31.69 | 951 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 31.71 | 951 | papier (variante=froisse, gain_db=-16) | papier : « feuille » (glissé + claquement) ou « froisse » | -24.0 LU |
| 31.95 | 958 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 31.99 | 960 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 32.03 | 961 | whoosh (gain_db=-13) | souffle filé de gauche à droite (panoramique, transition rapide) | -22.0 LU |
| 32.40 | 972 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 32.44 | 973 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 32.87 | 986 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 33.54 | 1006 | forge (gain_db=-20) | foyer de forge qui s'embrase (souffle, braises, enclume) | -28.0 LU |
| 35.74 | 1072 | whoosh (gain_db=-11) | souffle filé de gauche à droite (panoramique, transition rapide) | -20.0 LU |
| 36.04 | 1081 | ding (hz=1319, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 36.26 | 1088 | whoosh (gain_db=-11) | souffle filé de gauche à droite (panoramique, transition rapide) | -20.0 LU |
| 36.56 | 1097 | ding (hz=1760, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 37.00 | 1110 | whoosh (gain_db=-11) | souffle filé de gauche à droite (panoramique, transition rapide) | -20.0 LU |
| 37.30 | 1119 | ding (hz=1760, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 37.65 | 1130 | whoosh (gain_db=-11) | souffle filé de gauche à droite (panoramique, transition rapide) | -20.0 LU |
| 37.95 | 1139 | ding (hz=2349, gain_db=-3) | clochette accordée sur la tonique (idée, bonne réponse) | -11.0 LU |
| 38.30 | 1149 | ding (hz=1319, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 38.40 | 1152 | ding (hz=1568, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 38.48 | 1155 | ding (hz=1760, gain_db=-19) | clochette accordée sur la tonique (idée, bonne réponse) | -27.0 LU |
| 38.58 | 1157 | ding (hz=2093, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 38.66 | 1160 | ding (hz=2349, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 38.76 | 1163 | ding (hz=1319, gain_db=-19) | clochette accordée sur la tonique (idée, bonne réponse) | -27.0 LU |
| 38.84 | 1165 | ding (hz=1568, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 38.94 | 1168 | ding (hz=1760, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 39.02 | 1171 | ding (hz=2093, gain_db=-19) | clochette accordée sur la tonique (idée, bonne réponse) | -27.0 LU |
| 39.16 | 1175 | clochettes (duree_s=1.2, gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 39.47 | 1184 | extinction (gain_db=-12) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -18.0 LU |
| 39.72 | 1192 | ombre (duree_s=1.4, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 40.52 | 1216 | raclement (duree_s=0.8, gain_db=-14) | semelles traînées sur la pierre (« duree_s ») | -26.0 LU |
| 40.52 | 1216 | papier (variante=froisse, gain_db=-17) | papier : « feuille » (glissé + claquement) ou « froisse » | -25.0 LU |
| 40.91 | 1227 | papier (variante=froisse, gain_db=-18) | papier : « feuille » (glissé + claquement) ou « froisse » | -26.0 LU |
| 41.69 | 1251 | raclement (duree_s=0.6, gain_db=-20) | semelles traînées sur la pierre (« duree_s ») | -32.0 LU |
| 42.51 | 1275 | tictac (duree_s=2.6, gain_db=-15) | horloge (tic-tac, 2 par seconde) | -26.0 LU |
| 45.60 | 1368 | clochettes (gain_db=-24) | grelots secoués (« duree_s », « n ») | -36.0 LU |
| 47.40 | 1422 | ombre (duree_s=2.0, gain_db=-22) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -29.0 LU |
| 55.23 | 1657 | gratte (gain_db=-8) | grattage (ticket à gratter, ongle, crayon) | -16.0 LU |
| 55.87 | 1676 | gratte (gain_db=-9) | grattage (ticket à gratter, ongle, crayon) | -17.0 LU |
| 56.17 | 1685 | papier (variante=feuille, gain_db=-14) | papier : « feuille » (glissé + claquement) ou « froisse » | -22.0 LU |
| 56.25 | 1688 | ding (hz=1568, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 56.32 | 1690 | clochettes (gain_db=-14) | grelots secoués (« duree_s », « n ») | -26.0 LU |
| 57.78 | 1733 | gong (gain_db=-1) | gong de bronze (coup + résonance) | -10.0 LU |
| 58.32 | 1750 | gong (gain_db=-7) | gong de bronze (coup + résonance) | -16.0 LU |
| 58.60 | 1758 | whoosh (gain_db=-5) | souffle filé de gauche à droite (panoramique, transition rapide) | -14.0 LU |
| 58.75 | 1763 | papier (variante=feuille, gain_db=-9) | papier : « feuille » (glissé + claquement) ou « froisse » | -17.0 LU |
| 58.75 | 1763 | clochettes (duree_s=2.0, gain_db=-11) | grelots secoués (« duree_s », « n ») | -23.0 LU |
| 58.77 | 1763 | gong (gain_db=-9) | gong de bronze (coup + résonance) | -18.0 LU |
| 58.90 | 1767 | papier (variante=feuille, gain_db=-10) | papier : « feuille » (glissé + claquement) ou « froisse » | -18.0 LU |
| 59.05 | 1772 | papier (variante=feuille, gain_db=-11) | papier : « feuille » (glissé + claquement) ou « froisse » | -19.0 LU |
| 59.84 | 1795 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 60.25 | 1808 | clochettes (duree_s=2.4, gain_db=-10) | grelots secoués (« duree_s », « n ») | -22.0 LU |
| 60.65 | 1820 | ding (hz=2093, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 60.90 | 1827 | ding (hz=1568, gain_db=-15) | clochette accordée sur la tonique (idée, bonne réponse) | -23.0 LU |
| 61.15 | 1835 | ding (hz=2349, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 61.54 | 1846 | rue (duree_s=9.0, gain_db=-14) | rue animée au loin (passants, oiseaux, marteau) ; « duree_s » | -32.0 LU |
| 63.08 | 1892 | ding (hz=1568, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 63.58 | 1907 | ding (hz=2349, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 63.98 | 1919 | neige (n=6, pas_s=0.16, gain_db=-12) | pas dans la neige fraîche (« n », « pas_s ») | -24.0 LU |
| 68.24 | 2047 | ding (hz=2093, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 69.16 | 2075 | papier (variante=feuille, gain_db=-15) | papier : « feuille » (glissé + claquement) ou « froisse » | -23.0 LU |
| 69.67 | 2090 | clochettes (gain_db=-14) | grelots secoués (« duree_s », « n ») | -26.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-15.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 83.2 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 25.9 LU, 10e centile 14.7 LU, minimum 2.1 LU.
- Bruitages : -32.3 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -5.9 dBTP.
- Durées des mp3 : musique.mp3 75.000 s, bruitages.mp3 75.000 s (vidéo 75.000 s).
