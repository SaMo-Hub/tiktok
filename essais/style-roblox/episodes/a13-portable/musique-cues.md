# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré majeur**, **126 bpm**, graine 1313, 66.90 s, calcul 14 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-18.20 | 0.00-18.10 | ré majeur | 10 | I vi ii V7 I vi ii/V7 I I vi | -14.9 (parole) | 55 notes, 16 hors accord (toutes résolues) |
| 2 | comique | 18.20-32.40 | 18.10-32.38 | ré majeur | 8 | I vi ii V7 I vi ii/V7 I | -15.1 (parole) | 44 notes, 12 hors accord (toutes résolues) |
| 3 | revers | 32.40-40.90 | 32.38-40.95 | si mineur | 5 | i iv i iv V7 | -15.1 (parole) | 11 notes, 0 hors accord (toutes résolues) |
| 4 | tension | 41.90-50.60 | 41.90-50.47 | si mineur | 5 | i VI i VI V7 | -14.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | revelation | 50.60-58.10 | 50.47-58.09 | ré majeur | 4 | vi IV I I | -15.1 (parole) | 10 notes, 1 hors accord (toutes résolues) |
| 6 | comique | 58.10-63.90 | 58.09-63.80 | ré majeur | 3 | I vi I | -14.7 (parole) | 19 notes, 6 hors accord (toutes résolues) |
| 7 | final | 64.24-66.90 | 64.24-66.90 | ré majeur | 2 | I I | -16.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (ré majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 18.10 | 543 | comique (ré majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 32.38 | 971 | revers (si mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 40.90 | 1227 | stop : coupe nette, reprise à 41.90 s |
| 41.90 | 1257 | tension (si mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 50.47 | 1514 | révélation (ré majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 58.09 | 1743 | comique (ré majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 63.90 | 1917 | stop : coupe nette, reprise à 64.24 s |
| 64.24 | 1927 | final (ré majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 64.24 | 1927 | stab : accord percuté I (ré majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 3.00 | 90 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 4.80 | 144 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 7.00 | 210 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 10.20 | 306 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 13.40 | 402 | papier (variante=froisse) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 16.90 | 507 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 18.30 | 549 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 20.20 | 606 | boing | ressort de dessin animé | -8.0 LU |
| 24.80 | 744 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 28.60 | 858 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 32.60 | 978 | foule (variante=rires) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 36.30 | 1089 | boing | ressort de dessin animé | -8.0 LU |
| 37.50 | 1125 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 38.10 | 1143 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 38.70 | 1161 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 41.00 | 1230 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 44.50 | 1335 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 47.40 | 1422 | foule (variante=murmure) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 49.40 | 1482 | tampon | coup de tampon sur un document | -6.0 LU |
| 51.80 | 1554 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 53.20 | 1596 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 56.50 | 1695 | foule (variante=murmure) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 59.00 | 1770 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 60.20 | 1806 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 62.60 | 1878 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 65.20 | 1956 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.9 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -34.1 LUFS intégré ; **-34.7 LUFS pendant la parole** (écart 16.8 LU), -32.5 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.5 LU, 10e centile 6.4 LU, minimum -5.1 LU.
- Bruitages : -27.7 LUFS intégré. Crêtes : musique -18.3 dBTP, bruitages -2.2 dBTP.
- Durées des mp3 : musique.mp3 66.900 s, bruitages.mp3 66.900 s (vidéo 66.900 s).
