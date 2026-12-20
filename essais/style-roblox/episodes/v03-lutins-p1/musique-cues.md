# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré majeur**, **84 bpm**, graine 1224, 81.85 s, calcul 16 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-81.85 | 0.00-81.85 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 1.10 | 33 | pouf (gain_db=-3) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -10.0 LU |
| 1.35 | 40 | clochettes (n=10, duree_s=0.9, gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 6.22 | 187 | pouf (gain_db=-3) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -10.0 LU |
| 7.11 | 213 | pop (hauteur=1.3, gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |
| 8.78 | 263 | clic (gain_db=-11) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 9.58 | 287 | clic (gain_db=-11) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 10.23 | 307 | clic (gain_db=-11) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 10.83 | 325 | boing (gain_db=-14) | ressort de dessin animé | -22.0 LU |
| 12.96 | 389 | boing (gain_db=-12) | ressort de dessin animé | -20.0 LU |
| 13.82 | 415 | pop (hauteur=0.6, gain_db=-12) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -20.0 LU |
| 16.49 | 495 | ding (hz=1318, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 19.15 | 574 | grincement (duree_s=0.5, gain_db=-13) | porte ou trappe qui grince | -21.0 LU |
| 20.76 | 623 | pouf (gain_db=-3) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -10.0 LU |
| 21.01 | 630 | clochettes (n=12, duree_s=1.0, gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 21.14 | 634 | clochettes (n=22, duree_s=2.8, gain_db=-12) | grelots secoués (« duree_s », « n ») | -24.0 LU |
| 22.12 | 664 | whoosh (duree_s=0.9, gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 22.78 | 683 | whoosh (duree_s=1.4, sens=droite, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 22.78 | 683 | clochettes (n=18, duree_s=1.6, gain_db=-14) | grelots secoués (« duree_s », « n ») | -26.0 LU |
| 28.08 | 842 | ding (hz=659, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 30.45 | 913 | papier (variante=feuille, gain_db=-11) | papier : « feuille » (glissé + claquement) ou « froisse » | -19.0 LU |
| 31.63 | 949 | ding (hz=2093, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 32.25 | 967 | papier (variante=froisse, duree_s=0.5, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 35.26 | 1058 | tampon (gain_db=-8) | coup de tampon sur un document | -14.0 LU |
| 35.91 | 1077 | tampon (gain_db=-8) | coup de tampon sur un document | -14.0 LU |
| 36.15 | 1084 | foule (variante=acclamation, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 37.88 | 1136 | ding (hz=1046, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 40.24 | 1207 | clic (gain_db=-11) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 41.29 | 1239 | boing (gain_db=-13) | ressort de dessin animé | -21.0 LU |
| 43.30 | 1299 | coulisse (variante=descend, gain_db=-14) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -23.0 LU |
| 44.89 | 1347 | clochettes (n=6, duree_s=1.4, gain_db=-16) | grelots secoués (« duree_s », « n ») | -28.0 LU |
| 47.38 | 1421 | ding (hz=1568, gain_db=-15) | clochette accordée sur la tonique (idée, bonne réponse) | -23.0 LU |
| 49.39 | 1482 | whoosh (duree_s=0.35, gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 49.74 | 1492 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 49.79 | 1494 | boing (gain_db=-14) | ressort de dessin animé | -22.0 LU |
| 51.22 | 1537 | pouf (gain_db=-1) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -8.0 LU |
| 51.47 | 1544 | clochettes (n=16, duree_s=1.2, gain_db=-10) | grelots secoués (« duree_s », « n ») | -22.0 LU |
| 51.86 | 1556 | atelier (duree_s=8.8, gain_db=-12) | atelier des lutins (« duree_s ») : marteaux, machines, clics, grelots | -27.0 LU |
| 52.06 | 1562 | whoosh (duree_s=0.8, gain_db=-14) | souffle filé de gauche à droite (panoramique, transition rapide) | -23.0 LU |
| 58.30 | 1749 | pop (hauteur=1.2, gain_db=-9) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -17.0 LU |
| 61.15 | 1835 | papier (variante=froisse, duree_s=0.4, gain_db=-14) | papier : « feuille » (glissé + claquement) ou « froisse » | -22.0 LU |
| 61.82 | 1855 | ding (hz=880, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 65.47 | 1964 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 65.75 | 1972 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 66.03 | 1981 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 66.31 | 1989 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 66.59 | 1998 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 66.87 | 2006 | clic (gain_db=-14) | clic mécanique (bouton, appareil photo) | -24.0 LU |
| 66.94 | 2008 | ding (hz=523, gain_db=-17) | clochette accordée sur la tonique (idée, bonne réponse) | -25.0 LU |
| 67.54 | 2026 | porte_grince (duree_s=1.6, gain_db=-5) | porte lourde qui grince en s'entrouvrant (« duree_s ») | -14.0 LU |
| 69.27 | 2078 | clochettes (n=3, duree_s=0.6, gain_db=-20) | grelots secoués (« duree_s », « n ») | -32.0 LU |
| 70.54 | 2116 | papier (variante=froisse, duree_s=0.5, gain_db=-14) | papier : « feuille » (glissé + claquement) ou « froisse » | -22.0 LU |
| 71.36 | 2141 | ding (hz=1568, gain_db=-15) | clochette accordée sur la tonique (idée, bonne réponse) | -23.0 LU |
| 71.91 | 2157 | ombre (duree_s=2.0, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 76.34 | 2290 | ding (hz=1175, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 77.46 | 2324 | fauteuil_pivote (duree_s=1.25, gain_db=-4) | fauteuil de bureau qui pivote lentement (« duree_s ») | -13.0 LU |
| 77.78 | 2333 | ombre (duree_s=1.0, gain_db=-10) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -17.0 LU |
| 78.70 | 2361 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 79.25 | 2378 | ding (hz=1318, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 79.25 | 2378 | ding (hz=1975, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-16.5 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 82.5 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 30.0 LU, 10e centile 19.3 LU, minimum 6.0 LU.
- Bruitages : -35.0 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -12.3 dBTP.
- Durées des mp3 : musique.mp3 81.853 s, bruitages.mp3 81.853 s (vidéo 81.853 s).
