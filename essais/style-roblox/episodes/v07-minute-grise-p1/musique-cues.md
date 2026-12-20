# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré majeur**, **84 bpm**, graine 1219, 104.79 s, calcul 7 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-104.79 | 0.00-104.79 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.05 | 2 | rue (duree_s=4.4, gain_db=-17) | rue animée au loin (passants, oiseaux, marteau) ; « duree_s » | -35.0 LU |
| 0.60 | 18 | ombre (duree_s=3.4, gain_db=-24) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -31.0 LU |
| 5.49 | 165 | whoosh (gain_db=-16) | souffle filé de gauche à droite (panoramique, transition rapide) | -25.0 LU |
| 5.94 | 178 | coulisse (variante=descend, gain_db=-14) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -23.0 LU |
| 6.39 | 192 | impact (gain_db=-18) | choc sourd + craquement (secousse de caméra) | -23.0 LU |
| 6.84 | 205 | ombre (duree_s=0.9, gain_db=-18) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -25.0 LU |
| 6.87 | 206 | coulisse (variante=descend, gain_db=-12) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -21.0 LU |
| 7.20 | 216 | chute (gain_db=-8) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -13.0 LU |
| 7.67 | 230 | rue (duree_s=2.1, gain_db=-18) | rue animée au loin (passants, oiseaux, marteau) ; « duree_s » | -36.0 LU |
| 7.75 | 233 | ombre (duree_s=1.0, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |
| 10.36 | 311 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 10.40 | 312 | tremble (duree_s=0.8, gain_db=-8) | plafond qui craque et tremble (« duree_s ») | -17.0 LU |
| 10.90 | 327 | ombre (duree_s=1.2, gain_db=-18) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -25.0 LU |
| 11.16 | 335 | ombre (duree_s=2.4, gain_db=-22) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -29.0 LU |
| 12.20 | 366 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 12.55 | 376 | coulisse (variante=descend, gain_db=-18) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -27.0 LU |
| 13.91 | 417 | papier (gain_db=-18) | papier : « feuille » (glissé + claquement) ou « froisse » | -26.0 LU |
| 14.78 | 443 | ombre (duree_s=0.95, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 15.93 | 478 | ombre (duree_s=0.95, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 17.08 | 512 | ombre (duree_s=0.95, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 18.08 | 542 | papier (gain_db=-11) | papier : « feuille » (glissé + claquement) ou « froisse » | -19.0 LU |
| 20.00 | 600 | gong (gain_db=-3) | gong de bronze (coup + résonance) | -12.0 LU |
| 20.00 | 600 | ding (hz=392, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 20.43 | 613 | ombre (duree_s=3.3, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |
| 20.53 | 616 | clochettes (duree_s=1.6, n=6, gain_db=-24) | grelots secoués (« duree_s », « n ») | -36.0 LU |
| 22.40 | 672 | grincement (gain_db=-18) | porte ou trappe qui grince | -26.0 LU |
| 22.63 | 679 | foule (variante=murmure, duree_s=1.8, gain_db=-18) | foule : « murmure », « oh », « rires », « acclamation » | -27.0 LU |
| 22.66 | 680 | grincement (gain_db=-18) | porte ou trappe qui grince | -26.0 LU |
| 22.77 | 683 | coulisse (variante=monte, gain_db=-18) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -27.0 LU |
| 22.92 | 688 | grincement (gain_db=-18) | porte ou trappe qui grince | -26.0 LU |
| 23.18 | 695 | grincement (gain_db=-18) | porte ou trappe qui grince | -26.0 LU |
| 24.21 | 726 | rue (duree_s=4.0, gain_db=-21) | rue animée au loin (passants, oiseaux, marteau) ; « duree_s » | -39.0 LU |
| 31.68 | 950 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 31.75 | 952 | clic (gain_db=-11) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 31.79 | 954 | ding (hz=1568, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 31.82 | 955 | clic (gain_db=-12) | clic mécanique (bouton, appareil photo) | -22.0 LU |
| 31.89 | 957 | clic (gain_db=-13) | clic mécanique (bouton, appareil photo) | -23.0 LU |
| 35.42 | 1063 | tictac (duree_s=1.7820000000000036, gain_db=-16) | horloge (tic-tac, 2 par seconde) | -27.0 LU |
| 39.50 | 1185 | whoosh (gain_db=-7) | souffle filé de gauche à droite (panoramique, transition rapide) | -16.0 LU |
| 40.37 | 1211 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 40.39 | 1212 | ding (hz=1047, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 44.90 | 1347 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 45.45 | 1364 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 45.47 | 1364 | clochettes (duree_s=0.8, n=5, gain_db=-14) | grelots secoués (« duree_s », « n ») | -26.0 LU |
| 45.86 | 1376 | clochettes (duree_s=1.2, n=8, gain_db=-21) | grelots secoués (« duree_s », « n ») | -33.0 LU |
| 46.27 | 1388 | clochettes (duree_s=1.0, n=8, gain_db=-22) | grelots secoués (« duree_s », « n ») | -34.0 LU |
| 49.34 | 1480 | clic (gain_db=-13) | clic mécanique (bouton, appareil photo) | -23.0 LU |
| 49.91 | 1497 | clic (gain_db=-13) | clic mécanique (bouton, appareil photo) | -23.0 LU |
| 50.48 | 1515 | clic (gain_db=-13) | clic mécanique (bouton, appareil photo) | -23.0 LU |
| 51.40 | 1542 | ombre (duree_s=0.9, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |
| 53.26 | 1598 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 53.28 | 1598 | eau (duree_s=0.9, gain_db=-7) | filet d'eau versé dans un seau (« duree_s ») | -17.0 LU |
| 53.86 | 1616 | ombre (duree_s=1.0, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |
| 53.88 | 1616 | ombre (duree_s=0.9, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |
| 54.74 | 1642 | ombre (duree_s=0.8, gain_db=-18) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -25.0 LU |
| 55.11 | 1653 | clic (gain_db=-7) | clic mécanique (bouton, appareil photo) | -17.0 LU |
| 55.34 | 1660 | clic (gain_db=-11) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 56.32 | 1690 | pop (gain_db=-7) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -15.0 LU |
| 57.40 | 1722 | pop (gain_db=-7) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -15.0 LU |
| 59.65 | 1789 | clic (gain_db=-12) | clic mécanique (bouton, appareil photo) | -22.0 LU |
| 61.12 | 1834 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 62.43 | 1873 | tictac (duree_s=7.131, gain_db=-20) | horloge (tic-tac, 2 par seconde) | -31.0 LU |
| 65.86 | 1976 | ding (hz=1568, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 66.69 | 2001 | ding (hz=1047, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 69.44 | 2083 | ombre (duree_s=2.6, gain_db=-22) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -29.0 LU |
| 73.10 | 2193 | rue (duree_s=1.0, gain_db=-22) | rue animée au loin (passants, oiseaux, marteau) ; « duree_s » | -40.0 LU |
| 74.04 | 2221 | ombre (duree_s=2.2, gain_db=-24) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -31.0 LU |
| 76.77 | 2303 | rue (duree_s=2.4, gain_db=-21) | rue animée au loin (passants, oiseaux, marteau) ; « duree_s » | -39.0 LU |
| 79.24 | 2377 | tictac (duree_s=0.826000000000002, gain_db=-16) | horloge (tic-tac, 2 par seconde) | -27.0 LU |
| 88.68 | 2660 | porte_grince (duree_s=1.6, gain_db=-3) | porte lourde qui grince en s'entrouvrant (« duree_s ») | -12.0 LU |
| 89.74 | 2692 | clic (gain_db=-16.0) | clic mécanique (bouton, appareil photo) | -26.0 LU |
| 89.91 | 2697 | clic (gain_db=-16.5) | clic mécanique (bouton, appareil photo) | -26.5 LU |
| 90.08 | 2703 | clic (gain_db=-16.0) | clic mécanique (bouton, appareil photo) | -26.0 LU |
| 90.25 | 2708 | clic (gain_db=-16.5) | clic mécanique (bouton, appareil photo) | -26.5 LU |
| 90.42 | 2713 | clic (gain_db=-16.0) | clic mécanique (bouton, appareil photo) | -26.0 LU |
| 92.35 | 2771 | pop (gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |
| 93.14 | 2794 | tictac (duree_s=1.9309999999999974, gain_db=-22) | horloge (tic-tac, 2 par seconde) | -33.0 LU |
| 93.96 | 2819 | ombre (duree_s=1.1, gain_db=-17) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -24.0 LU |
| 95.60 | 2868 | ding (hz=1760, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 97.80 | 2934 | grincement (gain_db=-16) | porte ou trappe qui grince | -24.0 LU |
| 98.05 | 2942 | clic (gain_db=-19) | clic mécanique (bouton, appareil photo) | -29.0 LU |
| 98.39 | 2952 | clic (gain_db=-19) | clic mécanique (bouton, appareil photo) | -29.0 LU |
| 98.73 | 2962 | clic (gain_db=-19) | clic mécanique (bouton, appareil photo) | -29.0 LU |
| 99.07 | 2972 | clic (gain_db=-19) | clic mécanique (bouton, appareil photo) | -29.0 LU |
| 103.84 | 3115 | ombre (duree_s=1.0, gain_db=-10) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -17.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.2 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 81.8 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 34.9 LU, 10e centile 18.8 LU, minimum 6.1 LU.
- Bruitages : -36.6 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -12.4 dBTP.
- Durées des mp3 : musique.mp3 104.790 s, bruitages.mp3 104.790 s (vidéo 104.790 s).
