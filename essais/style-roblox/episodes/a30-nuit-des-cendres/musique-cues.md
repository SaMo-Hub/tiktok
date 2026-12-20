# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **92 bpm**, graine 30, 82.46 s, calcul 6 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-82.46 | 0.00-82.46 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | ombre (duree_s=2.6, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 0.00 | 0 | impact (gain_db=-5) | choc sourd + craquement (secousse de caméra) | -10.0 LU |
| 0.00 | 0 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 0.02 | 1 | forge (gain_db=-8) | foyer de forge qui s'embrase (souffle, braises, enclume) | -16.0 LU |
| 0.10 | 3 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 0.89 | 27 | forge (gain_db=-11) | foyer de forge qui s'embrase (souffle, braises, enclume) | -19.0 LU |
| 1.34 | 40 | ombre (duree_s=1.6, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |
| 1.50 | 45 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 2.99 | 90 | ombre (duree_s=2.0, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 3.00 | 90 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 4.43 | 133 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 4.50 | 135 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 4.53 | 136 | impact (gain_db=-14) | choc sourd + craquement (secousse de caméra) | -19.0 LU |
| 6.00 | 180 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 6.82 | 205 | roche (gain_db=-16) | pierres qui jaillissent et s'empilent (grondement, chocs) | -23.0 LU |
| 7.50 | 225 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 7.66 | 230 | ding (hz=1976, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 8.73 | 262 | ombre (duree_s=1.6, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 8.73 | 262 | tremble (duree_s=1.4, gain_db=-16) | plafond qui craque et tremble (« duree_s ») | -25.0 LU |
| 9.00 | 270 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 10.11 | 303 | gong (gain_db=-6) | gong de bronze (coup + résonance) | -15.0 LU |
| 10.50 | 315 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 10.66 | 320 | gong (gain_db=-8) | gong de bronze (coup + résonance) | -17.0 LU |
| 11.21 | 336 | gong (gain_db=-9) | gong de bronze (coup + résonance) | -18.0 LU |
| 11.42 | 343 | ombre (duree_s=2.6, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 11.52 | 346 | forge (gain_db=-14) | foyer de forge qui s'embrase (souffle, braises, enclume) | -22.0 LU |
| 11.76 | 353 | gong (gain_db=-11) | gong de bronze (coup + résonance) | -20.0 LU |
| 12.00 | 360 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 14.29 | 429 | extinction (gain_db=-16) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -22.0 LU |
| 16.95 | 508 | ombre (duree_s=1.2, gain_db=-24) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -31.0 LU |
| 18.00 | 540 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 18.01 | 540 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 18.01 | 540 | forge (gain_db=-10) | foyer de forge qui s'embrase (souffle, braises, enclume) | -18.0 LU |
| 18.05 | 541 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 19.36 | 581 | ombre (duree_s=3.0, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 19.50 | 585 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 21.00 | 630 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 21.34 | 640 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 21.34 | 640 | tremble (duree_s=1.0, gain_db=-12) | plafond qui craque et tremble (« duree_s ») | -21.0 LU |
| 21.63 | 649 | forge (gain_db=-9) | foyer de forge qui s'embrase (souffle, braises, enclume) | -17.0 LU |
| 22.50 | 675 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 22.77 | 683 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 23.16 | 695 | bois (gain_db=-18) | barrière de bois qui éclate | -25.0 LU |
| 23.68 | 711 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 24.00 | 720 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 24.39 | 732 | ding (hz=1319, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 25.05 | 751 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 25.50 | 765 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 26.60 | 798 | bois (gain_db=-12) | barrière de bois qui éclate | -19.0 LU |
| 26.77 | 803 | eau (duree_s=1.2, gain_db=-20) | filet d'eau versé dans un seau (« duree_s ») | -30.0 LU |
| 27.05 | 812 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 29.63 | 889 | ding (hz=2093, gain_db=-22) | clochette accordée sur la tonique (idée, bonne réponse) | -30.0 LU |
| 31.12 | 934 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 31.65 | 949 | ombre (duree_s=2.0, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |
| 33.00 | 990 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 34.48 | 1034 | forge (gain_db=-7) | foyer de forge qui s'embrase (souffle, braises, enclume) | -15.0 LU |
| 34.50 | 1035 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 34.88 | 1046 | chute (gain_db=-10) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -15.0 LU |
| 35.26 | 1058 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 36.00 | 1080 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 36.18 | 1085 | ding (hz=1568, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 37.50 | 1125 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 37.71 | 1131 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 39.00 | 1170 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 39.01 | 1170 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 40.24 | 1207 | chute (gain_db=-9) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -14.0 LU |
| 40.50 | 1215 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 40.84 | 1225 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 41.94 | 1258 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 41.94 | 1258 | bois (gain_db=-10) | barrière de bois qui éclate | -17.0 LU |
| 42.00 | 1260 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 42.39 | 1272 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 43.27 | 1298 | prise (gain_db=-8) | deux mains qui empoignent des manches (étoffe + claque) | -16.0 LU |
| 43.50 | 1305 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 44.80 | 1344 | forge (gain_db=-11) | foyer de forge qui s'embrase (souffle, braises, enclume) | -19.0 LU |
| 44.80 | 1344 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 45.00 | 1350 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 45.79 | 1374 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 46.50 | 1395 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 47.42 | 1423 | ombre (duree_s=2.0, gain_db=-11) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -18.0 LU |
| 48.00 | 1440 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 48.34 | 1450 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 49.50 | 1485 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 49.74 | 1492 | ding (hz=2349, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 51.00 | 1530 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 51.09 | 1533 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 51.11 | 1533 | ding (hz=1760, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 51.21 | 1536 | extinction (gain_db=-6) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -12.0 LU |
| 52.26 | 1568 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 52.28 | 1568 | ombre (duree_s=3.4, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 53.80 | 1614 | tremble (duree_s=1.8, gain_db=-9) | plafond qui craque et tremble (« duree_s ») | -18.0 LU |
| 54.01 | 1620 | roche (gain_db=-12) | pierres qui jaillissent et s'empilent (grondement, chocs) | -19.0 LU |
| 57.62 | 1729 | ombre (duree_s=1.8, gain_db=-28) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -35.0 LU |
| 61.66 | 1850 | extinction (gain_db=-12) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -18.0 LU |
| 62.61 | 1878 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 63.66 | 1910 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 63.77 | 1913 | eau (duree_s=1.4, gain_db=-14) | filet d'eau versé dans un seau (« duree_s ») | -24.0 LU |
| 64.00 | 1920 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 64.36 | 1931 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 64.70 | 1941 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 64.94 | 1948 | eau (duree_s=1.0, gain_db=-12) | filet d'eau versé dans un seau (« duree_s ») | -22.0 LU |
| 66.67 | 2000 | boing (hz=170, gain_db=-16) | ressort de dessin animé | -24.0 LU |
| 67.49 | 2025 | ding (hz=1319, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 68.87 | 2066 | boing (hz=210, gain_db=-14) | ressort de dessin animé | -22.0 LU |
| 69.90 | 2097 | prise (gain_db=-12) | deux mains qui empoignent des manches (étoffe + claque) | -20.0 LU |
| 71.53 | 2146 | ding (hz=988, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 74.28 | 2228 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 76.89 | 2307 | ombre (duree_s=1.8, gain_db=-20) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -27.0 LU |
| 78.23 | 2347 | ombre (duree_s=2.4, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 78.83 | 2365 | ding (hz=880, gain_db=-20) | clochette accordée sur la tonique (idée, bonne réponse) | -28.0 LU |
| 79.78 | 2393 | ombre (duree_s=2.0, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |
| 81.05 | 2432 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 81.10 | 2433 | gong (gain_db=-10) | gong de bronze (coup + résonance) | -19.0 LU |
| 81.20 | 2436 | ombre (duree_s=1.6, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-16.3 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 82.7 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 27.0 LU, 10e centile 15.7 LU, minimum 1.5 LU.
- Bruitages : -33.7 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -10.5 dBTP.
- Durées des mp3 : musique.mp3 82.461 s, bruitages.mp3 82.461 s (vidéo 82.461 s).
