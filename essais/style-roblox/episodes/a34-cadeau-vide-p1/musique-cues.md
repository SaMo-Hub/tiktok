# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **96 bpm**, graine 34, 84.82 s, calcul 14 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-84.82 | 0.00-84.82 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | foule (variante=murmure, duree_s=2.6, gain_db=-15) | foule : « murmure », « oh », « rires », « acclamation » | -24.0 LU |
| 1.55 | 46 | clochettes (gain_db=-16) | grelots secoués (« duree_s », « n ») | -28.0 LU |
| 3.74 | 112 | pieces (n=1, gain_db=-22) | pièces posées sur une table (« n ») : tintements, petit roulement | -34.0 LU |
| 5.46 | 164 | foule (variante=murmure, duree_s=1.8, gain_db=-16) | foule : « murmure », « oh », « rires », « acclamation » | -25.0 LU |
| 6.86 | 206 | foule (variante=murmure, duree_s=2.0, voix=16, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 8.31 | 249 | papier (variante=feuille, gain_db=-10) | papier : « feuille » (glissé + claquement) ou « froisse » | -18.0 LU |
| 8.53 | 256 | ding (hz=1568, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 8.56 | 257 | pouf (gain_db=-10) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -17.0 LU |
| 10.27 | 308 | foule (variante=acclamation, duree_s=1.4, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 11.61 | 348 | papier (variante=feuille, gain_db=-10) | papier : « feuille » (glissé + claquement) ou « froisse » | -18.0 LU |
| 11.78 | 353 | ding (hz=1760, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 11.81 | 354 | verre (gain_db=-8) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -18.0 LU |
| 13.87 | 416 | papier (variante=feuille, gain_db=-9) | papier : « feuille » (glissé + claquement) ou « froisse » | -17.0 LU |
| 14.32 | 430 | ding (hz=1760, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 14.32 | 430 | clochettes (gain_db=-10) | grelots secoués (« duree_s », « n ») | -22.0 LU |
| 15.27 | 458 | papier (variante=feuille, gain_db=-10) | papier : « feuille » (glissé + claquement) ou « froisse » | -18.0 LU |
| 15.49 | 465 | ding (hz=2349, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 15.52 | 465 | clochettes (gain_db=-9) | grelots secoués (« duree_s », « n ») | -21.0 LU |
| 16.55 | 497 | foule (variante=acclamation, duree_s=1.8, gain_db=-12) | foule : « murmure », « oh », « rires », « acclamation » | -21.0 LU |
| 18.05 | 541 | foule (variante=murmure, duree_s=2.4, gain_db=-16) | foule : « murmure », « oh », « rires », « acclamation » | -25.0 LU |
| 20.36 | 611 | clochettes (gain_db=-16) | grelots secoués (« duree_s », « n ») | -28.0 LU |
| 21.27 | 638 | foule (variante=murmure, duree_s=1.2, gain_db=-17) | foule : « murmure », « oh », « rires », « acclamation » | -26.0 LU |
| 22.44 | 673 | papier (variante=feuille, gain_db=-11) | papier : « feuille » (glissé + claquement) ou « froisse » | -19.0 LU |
| 22.49 | 675 | ding (hz=2349, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 22.54 | 676 | clochettes (gain_db=-9) | grelots secoués (« duree_s », « n ») | -21.0 LU |
| 23.03 | 691 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 23.83 | 715 | pouf (gain_db=-7) | « pouf » à grelots : nuage + gerbe de clochettes (changement en lutin) | -14.0 LU |
| 23.88 | 716 | forge (gain_db=-9) | foyer de forge qui s'embrase (souffle, braises, enclume) | -17.0 LU |
| 23.88 | 716 | whoosh (gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 24.03 | 721 | foule (variante=oh, duree_s=1.0, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 25.57 | 767 | fichier (fichier=episodes/a34-cadeau-vide-p1/rires-gaspard.wav, duree_s=1.9, gain_db=-8) | son enregistré (« fichier ») : rires de la voix de Sacha… | -17.0 LU |
| 27.86 | 836 | verre (gain_db=-9) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -19.0 LU |
| 27.91 | 837 | ding (hz=1760, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 28.86 | 866 | foule (variante=murmure, duree_s=4.153000000000002, gain_db=-17) | foule : « murmure », « oh », « rires », « acclamation » | -26.0 LU |
| 30.24 | 907 | papier (variante=feuille, gain_db=-14) | papier : « feuille » (glissé + claquement) ou « froisse » | -22.0 LU |
| 31.05 | 931 | foule (variante=murmure, duree_s=1.6, voix=16, gain_db=-12) | foule : « murmure », « oh », « rires », « acclamation » | -21.0 LU |
| 33.05 | 991 | bois (gain_db=-9) | barrière de bois qui éclate | -16.0 LU |
| 33.07 | 992 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 36.28 | 1088 | ombre (duree_s=1.4, gain_db=-20) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -27.0 LU |
| 38.75 | 1163 | fichier (fichier=episodes/a34-cadeau-vide-p1/rires-foule.wav, duree_s=3.2, gain_db=-5) | son enregistré (« fichier ») : rires de la voix de Sacha… | -14.0 LU |
| 40.17 | 1205 | foule (variante=murmure, duree_s=1.5, gain_db=-18) | foule : « murmure », « oh », « rires », « acclamation » | -27.0 LU |
| 41.79 | 1254 | raclement (duree_s=1.0, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 42.84 | 1285 | raclement (duree_s=1.0, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 43.96 | 1319 | raclement (duree_s=1.0, gain_db=-16) | semelles traînées sur la pierre (« duree_s ») | -28.0 LU |
| 46.24 | 1387 | clochettes (gain_db=-22) | grelots secoués (« duree_s », « n ») | -34.0 LU |
| 47.84 | 1435 | ding (hz=1760, gain_db=-13) | clochette accordée sur la tonique (idée, bonne réponse) | -21.0 LU |
| 48.95 | 1468 | ding (hz=2349, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 48.99 | 1470 | clochettes (gain_db=-11) | grelots secoués (« duree_s », « n ») | -23.0 LU |
| 54.34 | 1630 | ding (hz=2637, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 55.06 | 1652 | verre (gain_db=-16) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -26.0 LU |
| 55.92 | 1678 | gong (gain_db=-8) | gong de bronze (coup + résonance) | -17.0 LU |
| 56.15 | 1685 | ombre (duree_s=3.2, gain_db=-11) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -18.0 LU |
| 56.57 | 1697 | gong (gain_db=-10) | gong de bronze (coup + résonance) | -19.0 LU |
| 57.60 | 1728 | forge (gain_db=-14) | foyer de forge qui s'embrase (souffle, braises, enclume) | -22.0 LU |
| 58.74 | 1762 | foule (variante=oh, duree_s=1.0, gain_db=-9) | foule : « murmure », « oh », « rires », « acclamation » | -18.0 LU |
| 59.43 | 1783 | raclement (duree_s=0.6, gain_db=-12) | semelles traînées sur la pierre (« duree_s ») | -24.0 LU |
| 59.83 | 1795 | chute (gain_db=-14) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -19.0 LU |
| 60.18 | 1806 | chute (gain_db=-14) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -19.0 LU |
| 60.25 | 1808 | foule (variante=oh, duree_s=1.0, gain_db=-10) | foule : « murmure », « oh », « rires », « acclamation » | -19.0 LU |
| 61.23 | 1837 | neige (n=4, pas_s=0.42, gain_db=-3) | pas dans la neige fraîche (« n », « pas_s ») | -15.0 LU |
| 63.26 | 1898 | ombre (duree_s=2.4, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 64.18 | 1925 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 64.23 | 1927 | ombre (duree_s=2.4, gain_db=-5) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -12.0 LU |
| 66.70 | 2001 | whoosh (gain_db=-12) | souffle filé de gauche à droite (panoramique, transition rapide) | -21.0 LU |
| 67.00 | 2010 | verre (gain_db=-8) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -18.0 LU |
| 67.06 | 2012 | coulisse (variante=monte, gain_db=-9) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -18.0 LU |
| 67.16 | 2015 | ombre (duree_s=1.8, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 69.94 | 2098 | ding (hz=1568, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 69.94 | 2098 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 70.34 | 2110 | ding (hz=1760, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 70.34 | 2110 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 70.86 | 2126 | ding (hz=1760, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 70.86 | 2126 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 71.42 | 2143 | ding (hz=2349, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 71.42 | 2143 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 71.92 | 2157 | coulisse (variante=monte, gain_db=-10) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -19.0 LU |
| 72.06 | 2162 | ombre (duree_s=2.2, gain_db=-9) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -16.0 LU |
| 73.57 | 2207 | ombre (duree_s=1.2, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 74.90 | 2247 | impact (gain_db=-16) | choc sourd + craquement (secousse de caméra) | -21.0 LU |
| 75.70 | 2271 | impact (gain_db=-14) | choc sourd + craquement (secousse de caméra) | -19.0 LU |
| 77.18 | 2315 | impact (gain_db=-11) | choc sourd + craquement (secousse de caméra) | -16.0 LU |
| 77.83 | 2335 | impact (gain_db=-11) | choc sourd + craquement (secousse de caméra) | -16.0 LU |
| 78.48 | 2354 | impact (gain_db=-11) | choc sourd + craquement (secousse de caméra) | -16.0 LU |
| 79.93 | 2398 | papier (variante=feuille, gain_db=-16) | papier : « feuille » (glissé + claquement) ou « froisse » | -24.0 LU |
| 82.49 | 2475 | ombre (duree_s=2.0, gain_db=-16) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -23.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-16.5 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 82.5 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 23.9 LU, 10e centile 15.8 LU, minimum 7.7 LU.
- Bruitages : -34.7 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -12.8 dBTP.
- Durées des mp3 : musique.mp3 84.818 s, bruitages.mp3 84.818 s (vidéo 84.818 s).
