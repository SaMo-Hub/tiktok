# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **92 bpm**, graine 30, 80.60 s, calcul 6 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-80.60 | 0.00-80.60 | | | | | |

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
| 1.34 | 40 | ombre (duree_s=1.4, gain_db=-17) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -24.0 LU |
| 1.50 | 45 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 2.01 | 60 | whoosh (gain_db=-16) | souffle filé de gauche à droite (panoramique, transition rapide) | -25.0 LU |
| 2.77 | 83 | ding (hz=1319, gain_db=-20) | clochette accordée sur la tonique (idée, bonne réponse) | -28.0 LU |
| 3.00 | 90 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 3.69 | 111 | ombre (duree_s=1.6, gain_db=-22) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -29.0 LU |
| 4.50 | 135 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 5.39 | 162 | whoosh (gain_db=-16) | souffle filé de gauche à droite (panoramique, transition rapide) | -25.0 LU |
| 5.44 | 163 | forge (gain_db=-13) | foyer de forge qui s'embrase (souffle, braises, enclume) | -21.0 LU |
| 6.00 | 180 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 6.35 | 190 | forge (gain_db=-11) | foyer de forge qui s'embrase (souffle, braises, enclume) | -19.0 LU |
| 6.63 | 199 | ding (hz=988, gain_db=-22) | clochette accordée sur la tonique (idée, bonne réponse) | -30.0 LU |
| 8.14 | 244 | ombre (duree_s=2.0, gain_db=-13) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -20.0 LU |
| 9.00 | 270 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 10.04 | 301 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 10.14 | 304 | impact (gain_db=-14) | choc sourd + craquement (secousse de caméra) | -19.0 LU |
| 10.50 | 315 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 11.08 | 332 | gong (gain_db=-9) | gong de bronze (coup + résonance) | -18.0 LU |
| 11.64 | 349 | gong (gain_db=-5) | gong de bronze (coup + résonance) | -14.0 LU |
| 11.98 | 359 | gong (gain_db=-6) | gong de bronze (coup + résonance) | -15.0 LU |
| 12.00 | 360 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 12.40 | 372 | ombre (duree_s=2.6, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 12.50 | 375 | forge (gain_db=-14) | foyer de forge qui s'embrase (souffle, braises, enclume) | -22.0 LU |
| 12.53 | 376 | gong (gain_db=-10) | gong de bronze (coup + résonance) | -19.0 LU |
| 13.50 | 405 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 13.83 | 415 | extinction (gain_db=-20) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -26.0 LU |
| 16.15 | 484 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 16.15 | 484 | forge (gain_db=-10) | foyer de forge qui s'embrase (souffle, braises, enclume) | -18.0 LU |
| 16.19 | 486 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 16.50 | 495 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 17.51 | 525 | ombre (duree_s=3.0, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 18.00 | 540 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 19.48 | 584 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 19.48 | 584 | tremble (duree_s=1.0, gain_db=-12) | plafond qui craque et tremble (« duree_s ») | -21.0 LU |
| 19.50 | 585 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 19.77 | 593 | forge (gain_db=-9) | foyer de forge qui s'embrase (souffle, braises, enclume) | -17.0 LU |
| 20.91 | 627 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 21.00 | 630 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 21.31 | 639 | bois (gain_db=-18) | barrière de bois qui éclate | -25.0 LU |
| 21.83 | 655 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 22.50 | 675 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 22.53 | 676 | ding (hz=1319, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 23.19 | 696 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 24.00 | 720 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 24.75 | 742 | bois (gain_db=-12) | barrière de bois qui éclate | -19.0 LU |
| 24.91 | 747 | eau (duree_s=1.2, gain_db=-20) | filet d'eau versé dans un seau (« duree_s ») | -30.0 LU |
| 25.20 | 756 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 27.77 | 833 | ding (hz=2093, gain_db=-22) | clochette accordée sur la tonique (idée, bonne réponse) | -30.0 LU |
| 29.27 | 878 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 29.79 | 894 | ombre (duree_s=2.0, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |
| 30.00 | 900 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 31.50 | 945 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 32.62 | 979 | forge (gain_db=-7) | foyer de forge qui s'embrase (souffle, braises, enclume) | -15.0 LU |
| 33.00 | 990 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 33.02 | 991 | chute (gain_db=-10) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -15.0 LU |
| 33.40 | 1002 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 34.32 | 1030 | ding (hz=1568, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 34.50 | 1035 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 35.85 | 1075 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 36.00 | 1080 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 37.15 | 1115 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 37.50 | 1125 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 38.38 | 1151 | chute (gain_db=-9) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -14.0 LU |
| 38.99 | 1170 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 39.00 | 1170 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 40.08 | 1203 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 40.08 | 1203 | bois (gain_db=-10) | barrière de bois qui éclate | -17.0 LU |
| 40.50 | 1215 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 40.53 | 1216 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 41.41 | 1242 | prise (gain_db=-8) | deux mains qui empoignent des manches (étoffe + claque) | -16.0 LU |
| 42.00 | 1260 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 42.94 | 1288 | forge (gain_db=-11) | foyer de forge qui s'embrase (souffle, braises, enclume) | -19.0 LU |
| 42.94 | 1288 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 43.50 | 1305 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 43.93 | 1318 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 45.00 | 1350 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 45.56 | 1367 | ombre (duree_s=2.0, gain_db=-11) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -18.0 LU |
| 46.48 | 1394 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 46.50 | 1395 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 47.88 | 1436 | ding (hz=2349, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 48.00 | 1440 | forge (gain_db=-27) | foyer de forge qui s'embrase (souffle, braises, enclume) | -35.0 LU |
| 49.23 | 1477 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 49.25 | 1478 | ding (hz=1760, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 49.35 | 1481 | extinction (gain_db=-6) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -12.0 LU |
| 50.40 | 1512 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 50.42 | 1513 | ombre (duree_s=3.4, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 51.95 | 1558 | tremble (duree_s=1.8, gain_db=-9) | plafond qui craque et tremble (« duree_s ») | -18.0 LU |
| 52.15 | 1564 | roche (gain_db=-12) | pierres qui jaillissent et s'empilent (grondement, chocs) | -19.0 LU |
| 55.77 | 1673 | ombre (duree_s=1.8, gain_db=-28) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -35.0 LU |
| 59.80 | 1794 | extinction (gain_db=-12) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -18.0 LU |
| 60.75 | 1823 | whoosh (gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 61.80 | 1854 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 61.91 | 1857 | eau (duree_s=1.4, gain_db=-14) | filet d'eau versé dans un seau (« duree_s ») | -24.0 LU |
| 62.15 | 1864 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 62.50 | 1875 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 62.85 | 1885 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 63.09 | 1893 | eau (duree_s=1.0, gain_db=-12) | filet d'eau versé dans un seau (« duree_s ») | -22.0 LU |
| 64.81 | 1944 | boing (hz=170, gain_db=-16) | ressort de dessin animé | -24.0 LU |
| 65.64 | 1969 | ding (hz=1319, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 67.01 | 2010 | boing (hz=210, gain_db=-14) | ressort de dessin animé | -22.0 LU |
| 68.04 | 2041 | prise (gain_db=-12) | deux mains qui empoignent des manches (étoffe + claque) | -20.0 LU |
| 69.67 | 2090 | ding (hz=988, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 72.42 | 2173 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 75.03 | 2251 | ombre (duree_s=1.8, gain_db=-20) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -27.0 LU |
| 76.37 | 2291 | ombre (duree_s=2.4, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 76.97 | 2309 | ding (hz=880, gain_db=-20) | clochette accordée sur la tonique (idée, bonne réponse) | -28.0 LU |
| 77.92 | 2338 | ombre (duree_s=2.0, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |
| 79.19 | 2376 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 79.24 | 2377 | gong (gain_db=-10) | gong de bronze (coup + résonance) | -19.0 LU |
| 79.34 | 2380 | ombre (duree_s=1.6, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-16.2 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 82.8 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 26.7 LU, 10e centile 15.3 LU, minimum 1.6 LU.
- Bruitages : -33.4 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -11.3 dBTP.
- Durées des mp3 : musique.mp3 80.602 s, bruitages.mp3 80.602 s (vidéo 80.602 s).
