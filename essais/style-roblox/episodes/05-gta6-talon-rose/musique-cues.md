# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **120 bpm**, graine 1105, 70.66 s, calcul 13 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | silence | 0.00-70.66 | 0.00-70.66 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 15.41 | 462 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 16.34 | 490 | klaxon | klaxon de voiture (bouchons, queue de poisson) ; « duree_s » | -7.0 LU |
| 17.27 | 518 | clic (gain_db=4) | clic mécanique (bouton, appareil photo) | -6.0 LU |
| 21.23 | 637 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 22.46 | 674 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 24.74 | 742 | boing | ressort de dessin animé | -8.0 LU |
| 26.58 | 797 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 27.67 | 830 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 29.95 | 899 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 30.57 | 917 | impact (gain_db=4) | choc sourd + craquement (secousse de caméra) | -1.0 LU |
| 36.59 | 1098 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 39.73 | 1192 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 40.17 | 1205 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 40.63 | 1219 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 41.37 | 1241 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 42.46 | 1274 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 45.08 | 1352 | foule (variante=rires) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 46.83 | 1405 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 47.94 | 1438 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 50.83 | 1525 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 52.13 | 1564 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 52.75 | 1582 | sirene (variante=fr, gain_db=-6) | sirène de police au loin (« us » ou « fr ») | -16.0 LU |
| 56.43 | 1693 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 58.13 | 1744 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 58.89 | 1767 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 59.11 | 1773 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 59.73 | 1792 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 60.37 | 1811 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 64.49 | 1935 | grincement | porte ou trappe qui grince | -8.0 LU |
| 66.93 | 2008 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 69.43 | 2083 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.3 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 30 LU sous la voix pendant la parole, +0 dB dans les blancs (baisse calée sur words.json).
- Musique : -99.0 LUFS intégré ; **-99.0 LUFS pendant la parole** (écart 81.7 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 278.8 LU, 10e centile 8.7 LU, minimum -5.3 LU.
- Bruitages : -27.0 LUFS intégré. Crêtes : musique -600.0 dBTP, bruitages -2.5 dBTP.
- Durées des mp3 : musique.mp3 70.660 s, bruitages.mp3 70.660 s (vidéo 70.660 s).
