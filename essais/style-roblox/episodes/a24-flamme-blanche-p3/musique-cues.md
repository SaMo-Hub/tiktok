# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **96 bpm**, graine 24, 82.93 s, calcul 10 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-82.93 | 0.00-82.93 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.05 | 2 | foule (variante=murmure, duree_s=2.6, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 0.60 | 18 | ding (hz=1568, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 0.89 | 27 | whoosh (sens=gauche, gain_db=-9) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 1.18 | 35 | foule (variante=rires, duree_s=1.4, gain_db=-9) | foule : « murmure », « oh », « rires », « acclamation » | -18.0 LU |
| 1.25 | 38 | whoosh (gain_db=-10) | souffle filé de gauche à droite (panoramique, transition rapide) | -19.0 LU |
| 3.04 | 91 | ombre (duree_s=2.4, gain_db=-12) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -19.0 LU |
| 5.42 | 163 | ding (hz=2637, gain_db=-12) | clochette accordée sur la tonique (idée, bonne réponse) | -20.0 LU |
| 5.96 | 179 | ombre (duree_s=3.0, gain_db=-4) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -11.0 LU |
| 9.20 | 276 | ombre (duree_s=3.0, gain_db=-3) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -10.0 LU |
| 14.10 | 423 | grincement (gain_db=-8) | porte ou trappe qui grince | -16.0 LU |
| 14.27 | 428 | clic (gain_db=-8) | clic mécanique (bouton, appareil photo) | -18.0 LU |
| 14.42 | 433 | clic (gain_db=-10) | clic mécanique (bouton, appareil photo) | -20.0 LU |
| 17.58 | 527 | ding (hz=1760, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 18.98 | 569 | foule (variante=acclamation, duree_s=1.9, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 19.89 | 597 | gong (gain_db=-1) | gong de bronze (coup + résonance) | -10.0 LU |
| 20.54 | 616 | impact (gain_db=-14) | choc sourd + craquement (secousse de caméra) | -19.0 LU |
| 20.79 | 624 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 20.94 | 628 | clic (gain_db=-9) | clic mécanique (bouton, appareil photo) | -19.0 LU |
| 23.24 | 697 | foule (variante=rires, duree_s=1.2, gain_db=-12) | foule : « murmure », « oh », « rires », « acclamation » | -21.0 LU |
| 25.21 | 756 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 25.30 | 759 | roche (duree_s=1.4, gain_db=-2) | pierres qui jaillissent et s'empilent (grondement, chocs) | -9.0 LU |
| 25.35 | 760 | foule (variante=oh, duree_s=1.2, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 25.40 | 762 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 25.55 | 766 | whoosh (gain_db=-5) | souffle filé de gauche à droite (panoramique, transition rapide) | -14.0 LU |
| 26.37 | 791 | roche (duree_s=0.4, gain_db=-12) | pierres qui jaillissent et s'empilent (grondement, chocs) | -19.0 LU |
| 26.45 | 793 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 26.47 | 794 | raclement (duree_s=0.35, gain_db=-8) | semelles traînées sur la pierre (« duree_s ») | -20.0 LU |
| 26.72 | 802 | ding (hz=2093, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 26.72 | 802 | foudre (duree_s=0.25, gain_db=-10) | foudre qui file (crépitement, grésillement, claquement) | -19.0 LU |
| 26.97 | 809 | roc_vole (duree_s=0.5, gain_db=-8) | rocher lancé qui passe (« duree_s ») | -18.0 LU |
| 27.29 | 819 | roche (duree_s=0.4, gain_db=-12) | pierres qui jaillissent et s'empilent (grondement, chocs) | -19.0 LU |
| 27.35 | 820 | whoosh (gain_db=1) | souffle filé de gauche à droite (panoramique, transition rapide) | -8.0 LU |
| 27.47 | 824 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 27.49 | 825 | roche (duree_s=0.6, gain_db=-8) | pierres qui jaillissent et s'empilent (grondement, chocs) | -15.0 LU |
| 27.89 | 837 | roc_vole (duree_s=0.5, gain_db=-8) | rocher lancé qui passe (« duree_s ») | -18.0 LU |
| 28.27 | 848 | whoosh (sens=gauche, gain_db=1) | souffle filé de gauche à droite (panoramique, transition rapide) | -8.0 LU |
| 28.39 | 852 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 28.41 | 852 | roche (duree_s=0.6, gain_db=-8) | pierres qui jaillissent et s'empilent (grondement, chocs) | -15.0 LU |
| 28.66 | 860 | roc_vole (duree_s=0.45, gain_db=-10) | rocher lancé qui passe (« duree_s ») | -20.0 LU |
| 28.66 | 860 | foule (variante=acclamation, duree_s=1.6, gain_db=-14) | foule : « murmure », « oh », « rires », « acclamation » | -23.0 LU |
| 28.79 | 864 | roc_vole (duree_s=0.45, gain_db=-10) | rocher lancé qui passe (« duree_s ») | -20.0 LU |
| 28.92 | 868 | roc_vole (duree_s=0.45, gain_db=-10) | rocher lancé qui passe (« duree_s ») | -20.0 LU |
| 29.00 | 870 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 29.05 | 872 | roc_vole (duree_s=0.45, gain_db=-10) | rocher lancé qui passe (« duree_s ») | -20.0 LU |
| 29.12 | 874 | impact (gain_db=-11) | choc sourd + craquement (secousse de caméra) | -16.0 LU |
| 29.18 | 876 | roc_vole (duree_s=0.45, gain_db=-10) | rocher lancé qui passe (« duree_s ») | -20.0 LU |
| 29.25 | 878 | impact (gain_db=-11) | choc sourd + craquement (secousse de caméra) | -16.0 LU |
| 29.31 | 879 | roc_vole (duree_s=0.45, gain_db=-10) | rocher lancé qui passe (« duree_s ») | -20.0 LU |
| 29.38 | 882 | impact (gain_db=-11) | choc sourd + craquement (secousse de caméra) | -16.0 LU |
| 29.40 | 882 | roche (duree_s=0.5, gain_db=-8) | pierres qui jaillissent et s'empilent (grondement, chocs) | -15.0 LU |
| 29.44 | 883 | roc_vole (duree_s=0.45, gain_db=-10) | rocher lancé qui passe (« duree_s ») | -20.0 LU |
| 29.51 | 885 | impact (gain_db=-11) | choc sourd + craquement (secousse de caméra) | -16.0 LU |
| 29.55 | 886 | whoosh (sens=gauche, gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 29.64 | 889 | impact (gain_db=-11) | choc sourd + craquement (secousse de caméra) | -16.0 LU |
| 29.77 | 893 | impact (gain_db=-11) | choc sourd + craquement (secousse de caméra) | -16.0 LU |
| 29.85 | 895 | roc_vole (duree_s=0.5, gain_db=-4) | rocher lancé qui passe (« duree_s ») | -14.0 LU |
| 29.90 | 897 | impact (gain_db=-11) | choc sourd + craquement (secousse de caméra) | -16.0 LU |
| 30.00 | 900 | raclement (duree_s=0.5, gain_db=-5) | semelles traînées sur la pierre (« duree_s ») | -17.0 LU |
| 30.06 | 902 | whoosh (gain_db=-3) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 30.25 | 907 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 30.30 | 909 | roche (duree_s=1.0, gain_db=-2) | pierres qui jaillissent et s'empilent (grondement, chocs) | -9.0 LU |
| 31.09 | 933 | chute (gain_db=-4) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -9.0 LU |
| 33.17 | 995 | foudre (duree_s=1.5, gain_db=-9) | foudre qui file (crépitement, grésillement, claquement) | -18.0 LU |
| 34.53 | 1036 | ding (hz=3136, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 34.53 | 1036 | pop (gain_db=-8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -16.0 LU |
| 35.90 | 1077 | verre (duree_s=3.0, gain_db=-4) | sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements | -14.0 LU |
| 39.50 | 1185 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 39.53 | 1186 | ding (hz=3520, gain_db=-9) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 41.88 | 1256 | raclement (duree_s=0.6, gain_db=-5) | semelles traînées sur la pierre (« duree_s ») | -17.0 LU |
| 41.93 | 1258 | coulisse (sens=descend, gain_db=-9) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -18.0 LU |
| 42.45 | 1273 | whoosh (gain_db=0) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 42.47 | 1274 | foudre (duree_s=0.25, gain_db=-8) | foudre qui file (crépitement, grésillement, claquement) | -17.0 LU |
| 42.97 | 1289 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 42.99 | 1290 | foudre (duree_s=0.25, gain_db=-6) | foudre qui file (crépitement, grésillement, claquement) | -15.0 LU |
| 42.99 | 1290 | ding (hz=2349, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 43.55 | 1306 | bois (gain_db=0) | barrière de bois qui éclate | -7.0 LU |
| 44.10 | 1323 | chute (gain_db=-6) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -11.0 LU |
| 48.39 | 1452 | claps (n=4, pas_s=0.55, gain_db=-5) | mains qui applaudissent lentement (« n », « pas_s ») | -14.0 LU |
| 51.28 | 1538 | ombre (duree_s=1.8, gain_db=-9) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -16.0 LU |
| 53.28 | 1598 | ombre (duree_s=1.4, gain_db=-8) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -15.0 LU |
| 54.19 | 1626 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 54.81 | 1644 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 54.86 | 1646 | foule (variante=acclamation, duree_s=2.0, gain_db=-10) | foule : « murmure », « oh », « rires », « acclamation » | -19.0 LU |
| 56.12 | 1684 | forge (gain_db=-12) | foyer de forge qui s'embrase (souffle, braises, enclume) | -20.0 LU |
| 56.51 | 1695 | vague (duree_s=1.2, gain_db=-2) | vague lancée (« duree_s ») : monte, déferle, ruisselle | -11.0 LU |
| 56.98 | 1709 | extinction (gain_db=-6) | flammes qui s'éteignent d'un coup (souffle aspiré grave) | -12.0 LU |
| 57.86 | 1736 | vague (duree_s=1.8, gain_db=0) | vague lancée (« duree_s ») : monte, déferle, ruisselle | -9.0 LU |
| 58.26 | 1748 | foule (variante=oh, duree_s=1.4, gain_db=-12) | foule : « murmure », « oh », « rires », « acclamation » | -21.0 LU |
| 60.98 | 1829 | forge (gain_db=-6) | foyer de forge qui s'embrase (souffle, braises, enclume) | -14.0 LU |
| 62.03 | 1861 | ding (hz=2637, gain_db=-10) | clochette accordée sur la tonique (idée, bonne réponse) | -18.0 LU |
| 62.58 | 1877 | bouillir (duree_s=1.6540000000000021, gain_db=-1) | eau qui se met à bouillir (« duree_s ») : bulles qui grossissent, sifflement | -11.0 LU |
| 64.11 | 1923 | vapeur (duree_s=2.6, gain_db=2) | explosion de vapeur (« duree_s ») : boum sourd + souffle blanc qui siffle | -6.0 LU |
| 64.13 | 1924 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 64.53 | 1936 | foule (variante=oh, duree_s=1.6, gain_db=-9) | foule : « murmure », « oh », « rires », « acclamation » | -18.0 LU |
| 65.68 | 1970 | chute (gain_db=-10) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -15.0 LU |
| 68.07 | 2042 | ombre (duree_s=1.0, gain_db=-14) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -21.0 LU |
| 70.09 | 2103 | ding (hz=2349, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 70.41 | 2112 | ding (hz=1760, gain_db=-11) | clochette accordée sur la tonique (idée, bonne réponse) | -19.0 LU |
| 70.63 | 2119 | ombre (duree_s=2.0, gain_db=-10) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -17.0 LU |
| 72.66 | 2180 | ding (hz=1568, gain_db=-16) | clochette accordée sur la tonique (idée, bonne réponse) | -24.0 LU |
| 74.28 | 2228 | papier (variante=feuille, gain_db=-12) | papier : « feuille » (glissé + claquement) ou « froisse » | -20.0 LU |
| 76.88 | 2306 | foudre (duree_s=1.4, gain_db=-7) | foudre qui file (crépitement, grésillement, claquement) | -16.0 LU |
| 77.58 | 2327 | foudre (duree_s=1.0, gain_db=-8) | foudre qui file (crépitement, grésillement, claquement) | -17.0 LU |
| 79.97 | 2399 | foudre (duree_s=0.55, gain_db=-2) | foudre qui file (crépitement, grésillement, claquement) | -11.0 LU |
| 80.02 | 2401 | impact (gain_db=0) | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 80.19 | 2406 | chute (gain_db=-4) | corps qui tombe sur des pavés mouillés (choc + gerbe d'eau) | -9.0 LU |
| 81.24 | 2437 | ombre (duree_s=2.2, gain_db=-5) | l'ombre : grave, étouffé, qui enfle (« duree_s ») | -12.0 LU |
| 82.15 | 2465 | rire_ombre (n=7, gain_db=-1) | rire grave étouffé de l'ombre | -11.0 LU |
| 82.53 | 2476 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.2 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 81.8 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 20.8 LU, 10e centile 9.2 LU, minimum 1.2 LU.
- Bruitages : -28.9 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -7.3 dBTP.
- Durées des mp3 : musique.mp3 82.926 s, bruitages.mp3 82.926 s (vidéo 82.926 s).
