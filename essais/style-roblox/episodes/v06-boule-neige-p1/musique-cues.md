# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré majeur**, **84 bpm**, graine 1220, 99.22 s, calcul 9 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-99.22 | 0.00-99.22 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | neige (n=5, pas_s=0.4, gain_db=-24) | pas dans la neige fraîche (« n », « pas_s ») | -36.0 LU |
| 1.27 | 38 | whoosh (duree_s=0.9, gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 1.55 | 47 | ding (hz=1568, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 2.92 | 87 | ding (hz=392, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 3.38 | 101 | prise (gain_db=-10) | deux mains qui empoignent des manches (étoffe + claque) | -18.0 LU |
| 3.47 | 104 | ding (hz=330, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 3.77 | 113 | tremble (duree_s=2.4, gain_db=-8) | plafond qui craque et tremble (« duree_s ») | -17.0 LU |
| 3.83 | 115 | impact (gain_db=-9) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 3.98 | 119 | ding (hz=2349, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 4.02 | 120 | ding (hz=392, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 4.38 | 131 | ding (hz=3136, gain_db=-19) | clochette accordée sur la tonique (idée, bonne réponse) | -27.0 LU |
| 4.78 | 143 | clochettes (n=8, duree_s=1.0, gain_db=-17) | grelots secoués (« duree_s », « n ») | -29.0 LU |
| 5.28 | 158 | ding (hz=2093, gain_db=-20) | clochette accordée sur la tonique (idée, bonne réponse) | -28.0 LU |
| 5.29 | 159 | raclement (duree_s=0.5, gain_db=-13) | semelles traînées sur la pierre (« duree_s ») | -25.0 LU |
| 5.58 | 167 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 5.71 | 171 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 5.86 | 176 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 6.00 | 180 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 6.13 | 184 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 7.07 | 212 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 7.26 | 218 | ding (hz=1760, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 7.46 | 224 | ding (hz=1880, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 7.67 | 230 | ding (hz=2000, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 7.87 | 236 | ding (hz=1760, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 8.43 | 253 | pop (hauteur=0.7, gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |
| 8.68 | 260 | pop (hauteur=0.5, gain_db=-9) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -17.0 LU |
| 9.97 | 299 | clochettes (n=10, duree_s=1.0, gain_db=-17) | grelots secoués (« duree_s », « n ») | -29.0 LU |
| 13.20 | 396 | vapeur (duree_s=1.3, gain_db=-22) | explosion de vapeur (« duree_s ») : boum sourd + souffle blanc qui siffle | -30.0 LU |
| 13.89 | 417 | ding (hz=2093, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 17.04 | 511 | grincement (duree_s=0.6, gain_db=-14) | porte ou trappe qui grince | -22.0 LU |
| 17.39 | 522 | papier (variante=froisse, gain_db=-14) | papier : « feuille » (glissé + claquement) ou « froisse » | -22.0 LU |
| 18.86 | 566 | pop (hauteur=1.3, gain_db=-9) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -17.0 LU |
| 19.06 | 572 | boing (gain_db=-14) | ressort de dessin animé | -22.0 LU |
| 21.04 | 631 | clic (gain_db=-11) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 21.15 | 635 | clic (gain_db=-11) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 21.26 | 638 | clic (gain_db=-11) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 21.37 | 641 | clic (gain_db=-11) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 21.48 | 644 | clic (gain_db=-11) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 22.44 | 673 | coulisse (variante=descend, gain_db=-16) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -25.0 LU |
| 23.48 | 704 | tremble (duree_s=2.0, gain_db=-8) | plafond qui craque et tremble (« duree_s ») | -17.0 LU |
| 23.53 | 706 | impact (gain_db=-9) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 23.68 | 710 | ding (hz=2349, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 24.08 | 722 | ding (hz=3136, gain_db=-19) | clochette accordée sur la tonique (idée, bonne réponse) | -27.0 LU |
| 24.37 | 731 | whoosh (duree_s=1.1, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 24.48 | 734 | clochettes (n=8, duree_s=1.0, gain_db=-17) | grelots secoués (« duree_s », « n ») | -29.0 LU |
| 24.98 | 749 | ding (hz=2093, gain_db=-20) | clochette accordée sur la tonique (idée, bonne réponse) | -28.0 LU |
| 26.32 | 790 | impact (gain_db=-12) | choc sourd + craquement (secousse de caméra) | -17.0 LU |
| 27.18 | 815 | ding (hz=1760, gain_db=-20) | clochette accordée sur la tonique (idée, bonne réponse) | -28.0 LU |
| 29.84 | 895 | foule (variante=murmure, gain_db=-24) | foule : « murmure », « oh », « rires », « acclamation » | -33.0 LU |
| 30.71 | 921 | ding (hz=1047, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 33.82 | 1015 | ding (hz=1568, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 34.97 | 1049 | papier (variante=feuille, gain_db=-11) | papier : « feuille » (glissé + claquement) ou « froisse » | -19.0 LU |
| 37.55 | 1126 | tampon (gain_db=-8) | coup de tampon sur un document | -14.0 LU |
| 38.37 | 1151 | gratte (gain_db=-14) | grattage (ticket à gratter, ongle, crayon) | -22.0 LU |
| 38.57 | 1157 | gratte (gain_db=-14) | grattage (ticket à gratter, ongle, crayon) | -22.0 LU |
| 38.77 | 1163 | gratte (gain_db=-14) | grattage (ticket à gratter, ongle, crayon) | -22.0 LU |
| 40.72 | 1222 | tampon (gain_db=-9) | coup de tampon sur un document | -15.0 LU |
| 40.92 | 1228 | tampon (gain_db=-9) | coup de tampon sur un document | -15.0 LU |
| 41.12 | 1234 | tampon (gain_db=-9) | coup de tampon sur un document | -15.0 LU |
| 42.47 | 1274 | vapeur (duree_s=1.0, gain_db=-26) | explosion de vapeur (« duree_s ») : boum sourd + souffle blanc qui siffle | -34.0 LU |
| 42.62 | 1279 | ding (hz=2637, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 44.22 | 1327 | ding (hz=392, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 45.91 | 1377 | tictac (gain_db=-14) | horloge (tic-tac, 2 par seconde) | -25.0 LU |
| 46.39 | 1392 | papier (variante=froisse, duree_s=0.5, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 46.55 | 1397 | tremble (duree_s=2.2, gain_db=-8) | plafond qui craque et tremble (« duree_s ») | -17.0 LU |
| 46.60 | 1398 | impact (gain_db=-9) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 46.75 | 1403 | ding (hz=2349, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 46.95 | 1409 | whoosh (duree_s=1.1, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 47.15 | 1415 | ding (hz=3136, gain_db=-19) | clochette accordée sur la tonique (idée, bonne réponse) | -27.0 LU |
| 47.55 | 1427 | clochettes (n=8, duree_s=1.0, gain_db=-17) | grelots secoués (« duree_s », « n ») | -29.0 LU |
| 47.82 | 1435 | papier (variante=froisse, duree_s=0.5, gain_db=-11) | papier : « feuille » (glissé + claquement) ou « froisse » | -19.0 LU |
| 48.05 | 1442 | ding (hz=2093, gain_db=-20) | clochette accordée sur la tonique (idée, bonne réponse) | -28.0 LU |
| 49.45 | 1484 | pop (hauteur=1.4, gain_db=-9) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -17.0 LU |
| 50.41 | 1512 | pop (hauteur=0.6, gain_db=-13) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -21.0 LU |
| 50.65 | 1519 | ding (hz=392, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 51.11 | 1533 | tictac (gain_db=-10) | horloge (tic-tac, 2 par seconde) | -21.0 LU |
| 52.10 | 1563 | tictac (gain_db=-10) | horloge (tic-tac, 2 par seconde) | -21.0 LU |
| 54.54 | 1636 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 54.64 | 1639 | ding (hz=1175, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 55.11 | 1653 | clochettes (n=6, duree_s=1.4, gain_db=-18) | grelots secoués (« duree_s », « n ») | -30.0 LU |
| 57.16 | 1715 | foule (variante=oh, gain_db=-16) | foule : « murmure », « oh », « rires », « acclamation » | -25.0 LU |
| 57.26 | 1718 | impact (gain_db=-16) | choc sourd + craquement (secousse de caméra) | -21.0 LU |
| 58.40 | 1752 | pop (hauteur=1.1, gain_db=-10) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -18.0 LU |
| 59.59 | 1788 | ding (hz=1568, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 60.55 | 1817 | papier (variante=feuille, duree_s=0.4, gain_db=-16) | papier : « feuille » (glissé + claquement) ou « froisse » | -24.0 LU |
| 61.89 | 1857 | neige (n=3, pas_s=0.6, gain_db=-24) | pas dans la neige fraîche (« n », « pas_s ») | -36.0 LU |
| 63.02 | 1891 | clochettes (n=6, duree_s=1.6, gain_db=-22) | grelots secoués (« duree_s », « n ») | -34.0 LU |
| 64.31 | 1929 | gratte (gain_db=-13) | grattage (ticket à gratter, ongle, crayon) | -21.0 LU |
| 65.07 | 1952 | papier (variante=feuille, gain_db=-9) | papier : « feuille » (glissé + claquement) ou « froisse » | -17.0 LU |
| 65.27 | 1958 | impact (gain_db=-16) | choc sourd + craquement (secousse de caméra) | -21.0 LU |
| 67.16 | 2015 | neige (n=3, pas_s=0.7, gain_db=-26) | pas dans la neige fraîche (« n », « pas_s ») | -38.0 LU |
| 68.45 | 2053 | vapeur (duree_s=0.8, gain_db=-24) | explosion de vapeur (« duree_s ») : boum sourd + souffle blanc qui siffle | -32.0 LU |
| 68.62 | 2059 | impact (gain_db=-14) | choc sourd + craquement (secousse de caméra) | -19.0 LU |
| 68.97 | 2069 | impact (gain_db=-13) | choc sourd + craquement (secousse de caméra) | -18.0 LU |
| 72.99 | 2190 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 73.34 | 2200 | papier (variante=feuille, gain_db=-13) | papier : « feuille » (glissé + claquement) ou « froisse » | -21.0 LU |
| 73.47 | 2204 | coulisse (variante=descend, gain_db=-18) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -27.0 LU |
| 73.69 | 2211 | papier (variante=feuille, gain_db=-14) | papier : « feuille » (glissé + claquement) ou « froisse » | -22.0 LU |
| 74.31 | 2229 | ding (hz=2093, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 75.48 | 2264 | fichier (fichier=episodes/v06-boule-neige-p1/rires/ho-ho-ho.wav, gain_db=-8) | son enregistré (« fichier ») : rires de la voix de Sacha… | -17.0 LU |
| 76.90 | 2307 | clic (gain_db=-5) | clic mécanique (bouton, appareil photo) | -15.0 LU |
| 76.90 | 2307 | clochettes (n=16, duree_s=1.3, gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 77.34 | 2320 | coulisse (variante=descend, gain_db=-13) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -22.0 LU |
| 77.34 | 2320 | whoosh (duree_s=0.9, gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 78.11 | 2343 | clochettes (n=18, duree_s=1.4, gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 78.31 | 2349 | pop (hauteur=1.5, gain_db=-10) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -18.0 LU |
| 78.65 | 2359 | whoosh (duree_s=1.2, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 78.75 | 2362 | pop (hauteur=0.8, gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 78.75 | 2362 | clochettes (n=30, duree_s=2.4, gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 78.93 | 2368 | pop (hauteur=0.92, gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 79.11 | 2373 | pop (hauteur=1.04, gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 79.29 | 2379 | pop (hauteur=1.1600000000000001, gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 79.47 | 2384 | pop (hauteur=1.28, gain_db=-14) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -22.0 LU |
| 79.74 | 2392 | whoosh (duree_s=1.3, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 79.84 | 2395 | clochettes (n=34, duree_s=2.2, gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 79.99 | 2400 | foule (variante=acclamation, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 80.58 | 2417 | impact (gain_db=-14) | choc sourd + craquement (secousse de caméra) | -19.0 LU |
| 80.58 | 2417 | foule (variante=acclamation, gain_db=-11) | foule : « murmure », « oh », « rires », « acclamation » | -20.0 LU |
| 82.01 | 2460 | impact (gain_db=-9) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 82.09 | 2463 | pop (hauteur=0.4, gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |
| 82.44 | 2473 | fichier (fichier=episodes/v06-boule-neige-p1/rires/foule-charbon.wav, gain_db=-9) | son enregistré (« fichier ») : rires de la voix de Sacha… | -18.0 LU |
| 82.97 | 2489 | boing (gain_db=-12) | ressort de dessin animé | -20.0 LU |
| 84.23 | 2527 | impact (gain_db=-9) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 84.43 | 2533 | pop (hauteur=1.3, gain_db=-10) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -18.0 LU |
| 85.86 | 2576 | papier (variante=froisse, gain_db=-13) | papier : « feuille » (glissé + claquement) ou « froisse » | -21.0 LU |
| 87.26 | 2618 | ding (hz=1319, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 88.03 | 2641 | papier (variante=froisse, duree_s=0.6, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 88.53 | 2656 | clic (gain_db=-8) | clic mécanique (bouton, appareil photo) | -18.0 LU |
| 90.28 | 2708 | pop (hauteur=1.2, gain_db=-10) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -18.0 LU |
| 90.78 | 2723 | boing (gain_db=-14) | ressort de dessin animé | -22.0 LU |
| 92.45 | 2774 | clic (gain_db=-11) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 96.58 | 2897 | neige (n=4, pas_s=0.8, gain_db=-26) | pas dans la neige fraîche (« n », « pas_s ») | -38.0 LU |
| 97.26 | 2918 | ding (hz=1568, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 97.26 | 2918 | clochettes (n=8, duree_s=2.0, gain_db=-24) | grelots secoués (« duree_s », « n ») | -36.0 LU |
| 98.92 | 2967 | impact (gain_db=-5) | choc sourd + craquement (secousse de caméra) | -10.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-16.7 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 82.3 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 27.3 LU, 10e centile 15.7 LU, minimum 8.0 LU.
- Bruitages : -35.4 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -11.1 dBTP.
- Durées des mp3 : musique.mp3 99.216 s, bruitages.mp3 99.216 s (vidéo 99.216 s).
