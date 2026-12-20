# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **96 bpm**, graine 36, 69.90 s, calcul 8 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-69.90 | 0.00-69.90 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | tictac (duree_s=1.2, gain_db=-13) | horloge (tic-tac, 2 par seconde) | -24.0 LU |
| 0.99 | 30 | clochettes (duree_s=1.4, gain_db=-16) | grelots secoués (« duree_s », « n ») | -28.0 LU |
| 1.09 | 33 | ombre (duree_s=1.6, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |
| 2.58 | 77 | extinction (gain_db=-14) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -20.0 LU |
| 3.75 | 112 | tictac (duree_s=1.4, gain_db=-13) | horloge (tic-tac, 2 par seconde) | -24.0 LU |
| 5.01 | 150 | raclement (duree_s=1.2, gain_db=-14) | semelles traînées sur la pierre (« duree_s ») | -26.0 LU |
| 5.11 | 153 | grincement (duree_s=1.0, gain_db=-20) | porte ou trappe qui grince | -28.0 LU |
| 5.31 | 159 | ombre (duree_s=3.8, gain_db=-17) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -24.0 LU |
| 9.28 | 278 | clochettes (gain_db=-22) | grelots secoués (« duree_s », « n ») | -34.0 LU |
| 10.26 | 308 | clochettes (gain_db=-20) | grelots secoués (« duree_s », « n ») | -32.0 LU |
| 12.12 | 364 | clochettes (gain_db=-21) | grelots secoués (« duree_s », « n ») | -33.0 LU |
| 12.12 | 364 | foule (variante=murmure, duree_s=2.4, gain_db=-24) | foule : « murmure », « oh », « rires », « acclamation » | -33.0 LU |
| 13.60 | 408 | ding (hz=1568, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 14.88 | 446 | ding (hz=2093, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 15.89 | 477 | extinction (gain_db=-24) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -30.0 LU |
| 16.04 | 481 | ding (hz=1568, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 16.29 | 489 | clochettes (duree_s=1.2, gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 16.88 | 506 | verre (gain_db=-14) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -24.0 LU |
| 17.43 | 523 | grincement (duree_s=0.6, gain_db=-20) | porte ou trappe qui grince | -28.0 LU |
| 18.34 | 550 | ding (hz=2093, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 19.56 | 587 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 19.73 | 592 | ding (hz=2637, gain_db=-5) | clochette accordée sur la tonique (idée, bonne réponse) | -13.0 LU |
| 19.75 | 593 | clochettes (duree_s=1.5, gain_db=-8) | grelots secoués (« duree_s », « n ») | -20.0 LU |
| 21.77 | 653 | ombre (duree_s=0.5, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 22.02 | 660 | impact (gain_db=-1) | choc sourd + craquement (secousse de caméra) | -6.0 LU |
| 22.04 | 661 | bois (gain_db=-3) | barrière de bois qui éclate | -10.0 LU |
| 22.12 | 663 | whoosh (gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 22.32 | 669 | ombre (duree_s=2.2, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 22.41 | 672 | grincement (duree_s=0.8, gain_db=-14) | porte ou trappe qui grince | -22.0 LU |
| 22.56 | 677 | raclement (duree_s=0.9, gain_db=-11) | semelles traînées sur la pierre (« duree_s ») | -23.0 LU |
| 25.86 | 776 | papier (variante=froisse, gain_db=-16) | papier : « feuille » (glissé + claquement) ou « froisse » | -24.0 LU |
| 26.15 | 785 | papier (variante=froisse, gain_db=-16) | papier : « feuille » (glissé + claquement) ou « froisse » | -24.0 LU |
| 26.18 | 785 | whoosh (gain_db=-13) | souffle filé de gauche à droite (panoramique, transition rapide) | -22.0 LU |
| 26.47 | 794 | whoosh (gain_db=-13) | souffle filé de gauche à droite (panoramique, transition rapide) | -22.0 LU |
| 26.55 | 796 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 26.59 | 798 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 26.60 | 798 | papier (variante=froisse, gain_db=-16) | papier : « feuille » (glissé + claquement) ou « froisse » | -24.0 LU |
| 26.84 | 805 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 26.88 | 806 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 26.92 | 808 | whoosh (gain_db=-13) | souffle filé de gauche à droite (panoramique, transition rapide) | -22.0 LU |
| 27.29 | 819 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 27.33 | 820 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 27.76 | 833 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 28.44 | 853 | forge (gain_db=-20) | foyer de forge qui s'embrase (souffle, braises, enclume) | -28.0 LU |
| 30.64 | 919 | whoosh (gain_db=-11) | souffle filé de gauche à droite (panoramique, transition rapide) | -20.0 LU |
| 30.94 | 928 | ding (hz=1319, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 31.15 | 935 | whoosh (gain_db=-11) | souffle filé de gauche à droite (panoramique, transition rapide) | -20.0 LU |
| 31.45 | 944 | ding (hz=1760, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 31.90 | 957 | whoosh (gain_db=-11) | souffle filé de gauche à droite (panoramique, transition rapide) | -20.0 LU |
| 32.20 | 966 | ding (hz=1760, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 32.55 | 976 | whoosh (gain_db=-11) | souffle filé de gauche à droite (panoramique, transition rapide) | -20.0 LU |
| 32.85 | 985 | ding (hz=2349, gain_db=-3) | clochette accordée sur la tonique (idée, bonne réponse) | -11.0 LU |
| 33.20 | 996 | ding (hz=1319, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 33.29 | 999 | ding (hz=1568, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 33.38 | 1001 | ding (hz=1760, gain_db=-19) | clochette accordée sur la tonique (idée, bonne réponse) | -27.0 LU |
| 33.47 | 1004 | ding (hz=2093, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 33.56 | 1007 | ding (hz=2349, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 33.65 | 1010 | ding (hz=1319, gain_db=-19) | clochette accordée sur la tonique (idée, bonne réponse) | -27.0 LU |
| 33.74 | 1012 | ding (hz=1568, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 33.83 | 1015 | ding (hz=1760, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 33.92 | 1018 | ding (hz=2093, gain_db=-19) | clochette accordée sur la tonique (idée, bonne réponse) | -27.0 LU |
| 34.06 | 1022 | clochettes (duree_s=1.2, gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 34.37 | 1031 | extinction (gain_db=-12) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -18.0 LU |
| 34.61 | 1038 | ombre (duree_s=1.4, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 35.41 | 1062 | raclement (duree_s=0.8, gain_db=-14) | semelles traînées sur la pierre (« duree_s ») | -26.0 LU |
| 35.42 | 1063 | papier (variante=froisse, gain_db=-17) | papier : « feuille » (glissé + claquement) ou « froisse » | -25.0 LU |
| 35.80 | 1074 | papier (variante=froisse, gain_db=-18) | papier : « feuille » (glissé + claquement) ou « froisse » | -26.0 LU |
| 36.59 | 1098 | raclement (duree_s=0.6, gain_db=-20) | semelles traînées sur la pierre (« duree_s ») | -32.0 LU |
| 37.40 | 1122 | tictac (duree_s=2.6, gain_db=-15) | horloge (tic-tac, 2 par seconde) | -26.0 LU |
| 40.50 | 1215 | clochettes (gain_db=-24) | grelots secoués (« duree_s », « n ») | -36.0 LU |
| 42.30 | 1269 | ombre (duree_s=2.0, gain_db=-22) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -29.0 LU |
| 50.13 | 1504 | gratte (gain_db=-8) | grattage (ticket à gratter, ongle, crayon) | -16.0 LU |
| 50.76 | 1523 | gratte (gain_db=-9) | grattage (ticket à gratter, ongle, crayon) | -17.0 LU |
| 51.06 | 1532 | papier (variante=feuille, gain_db=-14) | papier : « feuille » (glissé + claquement) ou « froisse » | -22.0 LU |
| 51.15 | 1534 | ding (hz=1568, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 51.22 | 1537 | clochettes (gain_db=-14) | grelots secoués (« duree_s », « n ») | -26.0 LU |
| 52.68 | 1580 | gong (gain_db=-1) | gong de bronze (coup + résonance) | -10.0 LU |
| 53.22 | 1597 | gong (gain_db=-7) | gong de bronze (coup + résonance) | -16.0 LU |
| 53.50 | 1605 | whoosh (gain_db=-5) | souffle filé de gauche à droite (panoramique, transition rapide) | -14.0 LU |
| 53.65 | 1610 | papier (variante=feuille, gain_db=-9) | papier : « feuille » (glissé + claquement) ou « froisse » | -17.0 LU |
| 53.65 | 1610 | clochettes (duree_s=2.0, gain_db=-11) | grelots secoués (« duree_s », « n ») | -23.0 LU |
| 53.67 | 1610 | gong (gain_db=-9) | gong de bronze (coup + résonance) | -18.0 LU |
| 53.80 | 1614 | papier (variante=feuille, gain_db=-10) | papier : « feuille » (glissé + claquement) ou « froisse » | -18.0 LU |
| 53.95 | 1618 | papier (variante=feuille, gain_db=-11) | papier : « feuille » (glissé + claquement) ou « froisse » | -19.0 LU |
| 54.73 | 1642 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 55.15 | 1654 | clochettes (duree_s=2.4, gain_db=-10) | grelots secoués (« duree_s », « n ») | -22.0 LU |
| 55.55 | 1666 | ding (hz=2093, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 55.80 | 1674 | ding (hz=1568, gain_db=-15) | clochette accordée sur la tonique (idée, bonne réponse) | -23.0 LU |
| 56.05 | 1681 | ding (hz=2349, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 56.44 | 1693 | rue (duree_s=9.0, gain_db=-14) | rue animée au loin (passants, oiseaux, marteau) ; « duree_s » | -32.0 LU |
| 57.97 | 1739 | ding (hz=1568, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 58.47 | 1754 | ding (hz=2349, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 58.87 | 1766 | neige (n=6, pas_s=0.16, gain_db=-12) | pas dans la neige fraîche (« n », « pas_s ») | -24.0 LU |
| 63.13 | 1894 | ding (hz=2093, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 64.06 | 1922 | papier (variante=feuille, gain_db=-15) | papier : « feuille » (glissé + claquement) ou « froisse » | -23.0 LU |
| 64.57 | 1937 | clochettes (gain_db=-14) | grelots secoués (« duree_s », « n ») | -26.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-15.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 83.2 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 27.3 LU, 10e centile 14.7 LU, minimum 2.1 LU.
- Bruitages : -32.4 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -5.3 dBTP.
- Durées des mp3 : musique.mp3 69.897 s, bruitages.mp3 69.897 s (vidéo 69.897 s).
