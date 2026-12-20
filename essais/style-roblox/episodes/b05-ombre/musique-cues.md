# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **104 bpm**, graine 505, 67.20 s, calcul 14 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-15.90 | 0.00-16.15 | fa majeur | 7 | I vi ii V7 I vi I | -12.6 (parole) | 38 notes, 12 hors accord (toutes résolues) |
| 2 | comique | 15.90-23.30 | 16.15-23.08 | fa majeur | 3 | I vi I | -12.7 (parole) | 17 notes, 7 hors accord (toutes résolues) |
| 3 | mystere | 23.30-32.00 | 23.08-31.73 | ré mineur | 4 | i VI i i | -12.8 (parole) | 10 notes, 1 hors accord (toutes résolues) |
| 4 | tension | 32.00-39.60 | 31.73-39.81 | ré mineur | 4 | i VI i V7 | -12.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | revers | 39.60-46.70 | 39.81-46.73 | ré mineur | 3 | i i V7 | -12.5 (parole) | 8 notes, 0 hors accord (toutes résolues) |
| 6 | revelation | 47.40-54.90 | 47.40-54.90 | fa majeur | 4 | IV V iii I | -12.7 (parole) | 9 notes, 0 hors accord (toutes résolues) |
| 7 | calme | 54.90-63.80 | 54.90-63.80 | fa majeur | 4 | I vi IV I | -12.9 (parole) | 11 notes, 1 hors accord (toutes résolues) |
| 8 | final | 63.80-67.20 | 63.80-67.20 | fa majeur | 2 | I I | -14.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 16.15 | 485 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 23.08 | 692 | mystère (ré mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 31.73 | 952 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 39.81 | 1194 | revers (ré mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 46.70 | 1401 | stop : coupe nette, reprise à 47.40 s |
| 47.40 | 1422 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 47.40 | 1422 | stab : accord percuté IV (fa majeur) |
| 54.90 | 1647 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 63.80 | 1914 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 4.60 | 138 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 8.20 | 246 | boing | ressort de dessin animé | -8.0 LU |
| 11.20 | 336 | tampon | coup de tampon sur un document | -6.0 LU |
| 13.60 | 408 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 19.60 | 588 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 21.00 | 630 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 25.80 | 774 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 34.00 | 1020 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 38.50 | 1155 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 39.80 | 1194 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 43.00 | 1290 | foule (variante=murmure) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 49.00 | 1470 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 66.20 | 1986 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-15.5 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -31.5 LUFS intégré ; **-32.3 LUFS pendant la parole** (écart 16.8 LU), -30.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 15.5 LU, 10e centile 9.3 LU, minimum 0.2 LU.
- Bruitages : -26.0 LUFS intégré. Crêtes : musique -14.8 dBTP, bruitages -5.6 dBTP.
- Durées des mp3 : musique.mp3 67.200 s, bruitages.mp3 67.200 s (vidéo 67.200 s).
