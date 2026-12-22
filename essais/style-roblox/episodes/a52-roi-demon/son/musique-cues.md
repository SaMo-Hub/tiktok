# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **92 bpm**, graine 52, 97.18 s, calcul 12 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-97.18 | 0.00-97.18 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.20 | 6 | ombre (duree_s=2.0, gain_db=-22) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -29.0 LU |
| 2.10 | 63 | ombre (duree_s=1.6, gain_db=-18) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -25.0 LU |
| 3.60 | 108 | ding (hz=1568, gain_db=-20) | clochette accordée sur la tonique (idée, bonne réponse) | -28.0 LU |
| 3.75 | 112 | ding (hz=2349, gain_db=-22) | clochette accordée sur la tonique (idée, bonne réponse) | -30.0 LU |
| 5.40 | 162 | forge (gain_db=-14) | foyer de forge qui s'embrase (souffle, braises, enclume) | -22.0 LU |
| 6.90 | 207 | forge (gain_db=-16) | foyer de forge qui s'embrase (souffle, braises, enclume) | -24.0 LU |
| 8.10 | 243 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 8.10 | 243 | ombre (duree_s=1.2, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 8.20 | 246 | forge (gain_db=-9) | foyer de forge qui s'embrase (souffle, braises, enclume) | -17.0 LU |
| 10.47 | 314 | ombre (duree_s=0.9, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 17.00 | 510 | ding (hz=2637, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 17.70 | 531 | extinction (gain_db=-20) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -26.0 LU |
| 19.00 | 570 | bois (gain_db=-12) | barrière de bois qui éclate | -19.0 LU |
| 19.12 | 574 | impact (gain_db=-16) | choc sourd + craquement (secousse de caméra) | -21.0 LU |
| 21.70 | 651 | fichier (fichier=episodes/a52-roi-demon/sons/atchoum.wav, gain_db=3) | son enregistré (« fichier ») : rires de la voix de Sacha… | -6.0 LU |
| 21.90 | 657 | pouf (gain_db=-8) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -15.0 LU |
| 21.95 | 658 | whoosh (gain_db=-5) | souffle filé de gauche à droite (panoramique, transition rapide) | -14.0 LU |
| 22.05 | 662 | verre (gain_db=-5) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -15.0 LU |
| 22.95 | 688 | roche (duree_s=2.0, gain_db=-8) | pierres qui jaillissent et s'empilent (grondement, chocs) | -15.0 LU |
| 24.50 | 735 | roche (duree_s=1.5, gain_db=-7) | pierres qui jaillissent et s'empilent (grondement, chocs) | -14.0 LU |
| 24.95 | 748 | impact (gain_db=-5) | choc sourd + craquement (secousse de caméra) | -10.0 LU |
| 25.00 | 750 | pouf (gain_db=-9) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -16.0 LU |
| 25.60 | 768 | clic (gain_db=-26) | clic mécanique (bouton, appareil photo) | -36.0 LU |
| 25.90 | 777 | clic (gain_db=-26) | clic mécanique (bouton, appareil photo) | -36.0 LU |
| 26.20 | 786 | clic (gain_db=-26) | clic mécanique (bouton, appareil photo) | -36.0 LU |
| 26.50 | 795 | clic (gain_db=-26) | clic mécanique (bouton, appareil photo) | -36.0 LU |
| 26.80 | 804 | clic (gain_db=-26) | clic mécanique (bouton, appareil photo) | -36.0 LU |
| 26.90 | 807 | pouf (gain_db=-22) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -29.0 LU |
| 27.10 | 813 | clic (gain_db=-26) | clic mécanique (bouton, appareil photo) | -36.0 LU |
| 27.10 | 813 | pouf (gain_db=-22) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -29.0 LU |
| 27.30 | 819 | pouf (gain_db=-22) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -29.0 LU |
| 27.40 | 822 | clic (gain_db=-26) | clic mécanique (bouton, appareil photo) | -36.0 LU |
| 27.50 | 825 | pouf (gain_db=-22) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -29.0 LU |
| 27.70 | 831 | clic (gain_db=-26) | clic mécanique (bouton, appareil photo) | -36.0 LU |
| 27.70 | 831 | pouf (gain_db=-22) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -29.0 LU |
| 28.45 | 854 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 28.85 | 866 | bois (gain_db=-14) | barrière de bois qui éclate | -21.0 LU |
| 29.30 | 879 | whoosh (gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 29.55 | 886 | chute (gain_db=-8) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -13.0 LU |
| 30.15 | 904 | bois (gain_db=-10) | barrière de bois qui éclate | -17.0 LU |
| 30.62 | 919 | impact (gain_db=-12) | choc sourd + craquement (secousse de caméra) | -17.0 LU |
| 31.02 | 931 | bois (gain_db=-9) | barrière de bois qui éclate | -16.0 LU |
| 33.20 | 996 | gratte (gain_db=-16) | grattage (ticket à gratter, ongle, crayon) | -24.0 LU |
| 34.00 | 1020 | gratte (gain_db=-16) | grattage (ticket à gratter, ongle, crayon) | -24.0 LU |
| 36.90 | 1107 | papier (variante=feuille, gain_db=-14) | papier : « feuille » (glissé + claquement) ou « froisse » | -22.0 LU |
| 38.90 | 1167 | pouf (gain_db=-18) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -25.0 LU |
| 40.50 | 1215 | pouf (gain_db=-20) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -27.0 LU |
| 46.00 | 1380 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 46.35 | 1390 | impact (gain_db=-14) | choc sourd + craquement (secousse de caméra) | -19.0 LU |
| 49.00 | 1470 | ombre (duree_s=1.4, gain_db=-20) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -27.0 LU |
| 50.90 | 1527 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 51.48 | 1544 | clic (gain_db=-7) | clic mécanique (bouton, appareil photo) | -17.0 LU |
| 51.50 | 1545 | ding (hz=3136, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 54.90 | 1647 | ombre (duree_s=2.4, gain_db=-20) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -27.0 LU |
| 57.30 | 1719 | porte_grince (gain_db=-14) | porte lourde qui grince en s'entrouvrant (« duree_s ») | -23.0 LU |
| 57.40 | 1722 | foule (variante=murmure, duree_s=1.8, gain_db=-18) | foule : « murmure », « oh », « rires », « acclamation » | -27.0 LU |
| 59.62 | 1789 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 60.07 | 1802 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 60.07 | 1802 | gong (gain_db=-11) | gong de bronze (coup + résonance) | -20.0 LU |
| 60.10 | 1803 | ding (hz=2093, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 62.75 | 1882 | claps (duree_s=1.4, gain_db=-14) | mains qui applaudissent lentement (« n », « pas_s ») | -23.0 LU |
| 64.40 | 1932 | ombre (duree_s=1.8, gain_db=-24) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -31.0 LU |
| 68.60 | 2058 | gong (gain_db=-12) | gong de bronze (coup + résonance) | -21.0 LU |
| 68.65 | 2060 | extinction (gain_db=-20) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -26.0 LU |
| 70.90 | 2127 | ding (hz=2637, gain_db=-18) | clochette accordée sur la tonique (idée, bonne réponse) | -26.0 LU |
| 72.30 | 2169 | ombre (duree_s=1.6, gain_db=-20) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -27.0 LU |
| 73.70 | 2211 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 78.20 | 2346 | clic (gain_db=-16) | clic mécanique (bouton, appareil photo) | -26.0 LU |
| 78.80 | 2364 | clic (gain_db=-16) | clic mécanique (bouton, appareil photo) | -26.0 LU |
| 79.30 | 2379 | clic (gain_db=-16) | clic mécanique (bouton, appareil photo) | -26.0 LU |
| 79.35 | 2380 | pouf (gain_db=-16) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -23.0 LU |
| 81.50 | 2445 | ding (hz=1760, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 82.95 | 2488 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 83.20 | 2496 | ding (hz=1568, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 83.40 | 2502 | ding (hz=2093, gain_db=-11) | clochette accordée sur la tonique (idée, bonne réponse) | -19.0 LU |
| 83.40 | 2502 | verre (gain_db=-14) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -24.0 LU |
| 83.60 | 2508 | ding (hz=2637, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 86.30 | 2589 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 86.90 | 2607 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 87.50 | 2625 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 88.80 | 2664 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 89.51 | 2685 | gong (gain_db=-10) | gong de bronze (coup + résonance) | -19.0 LU |
| 89.70 | 2691 | impact (gain_db=-16) | choc sourd + craquement (secousse de caméra) | -21.0 LU |
| 90.40 | 2712 | impact (gain_db=-16) | choc sourd + craquement (secousse de caméra) | -21.0 LU |
| 91.05 | 2732 | impact (gain_db=-15) | choc sourd + craquement (secousse de caméra) | -20.0 LU |
| 91.55 | 2746 | impact (gain_db=-14) | choc sourd + craquement (secousse de caméra) | -19.0 LU |
| 92.10 | 2763 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 92.12 | 2764 | ombre (duree_s=2.2, gain_db=-9) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -16.0 LU |
| 92.30 | 2769 | roche (duree_s=1.2, gain_db=-8) | pierres qui jaillissent et s'empilent (grondement, chocs) | -15.0 LU |
| 93.53 | 2806 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 94.80 | 2844 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 94.90 | 2847 | ding (hz=2349, gain_db=-14) | clochette accordée sur la tonique (idée, bonne réponse) | -22.0 LU |
| 96.50 | 2895 | ombre (duree_s=1.5, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-15.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 83.2 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 29.5 LU, 10e centile 17.2 LU, minimum 1.6 LU.
- Bruitages : -33.7 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -10.0 dBTP.
- Durées des mp3 : musique.mp3 97.176 s, bruitages.mp3 97.176 s (vidéo 97.176 s).
