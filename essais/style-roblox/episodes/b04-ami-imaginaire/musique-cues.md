# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi majeur**, **96 bpm**, graine 1414, 66.50 s, calcul 13 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-14.10 | 0.00-14.38 | mi majeur | 6 | I vi ii V7 I I | -12.4 (parole) | 31 notes, 6 hors accord (toutes résolues) |
| 2 | calme | 14.10-29.80 | 14.38-30.00 | mi majeur | 7 | I vi IV V I vi I | -12.4 (parole) | 20 notes, 6 hors accord (toutes résolues) |
| 3 | calme | 29.80-36.30 | 30.00-36.25 | mi majeur | 3 | I vi I | -13.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | mystere | 36.30-49.10 | 36.25-49.38 | do# mineur | 6 | i III VI VII i V7 | -12.5 (parole) | 16 notes, 2 hors accord (toutes résolues) |
| 5 | tension | 49.10-54.70 | 49.38-55.00 | do# mineur | 3 | i bII V7 | -12.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | revelation | 56.60-64.30 | 56.60-64.30 | mi majeur | 3 | I V I | -12.5 (parole) | 9 notes, 0 hors accord (toutes résolues) |
| 7 | final | 64.30-66.50 | 64.30-66.50 | mi majeur | 1 | I | -13.7 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (mi majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 14.38 | 431 | calme (mi majeur) : nappe chaude, basse pizz, vibraphone |
| 30.00 | 900 | calme (mi majeur) : nappe chaude, basse pizz, vibraphone |
| 36.25 | 1088 | mystère (do# mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 49.38 | 1481 | tension (do# mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 54.70 | 1641 | stop : coupe nette, reprise à 56.60 s |
| 56.60 | 1698 | révélation (mi majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 62.00 | 1860 | stab : accord percuté I (mi majeur) |
| 64.30 | 1929 | final (mi majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 2.30 | 69 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 3.90 | 117 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 7.10 | 213 | tampon | coup de tampon sur un document | -6.0 LU |
| 10.80 | 324 | boing | ressort de dessin animé | -8.0 LU |
| 14.20 | 426 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 22.30 | 669 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 26.00 | 780 | foule (variante=rires, gain_db=-4) | foule : « murmure », « oh », « rires », « acclamation » | -13.0 LU |
| 31.40 | 942 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 36.40 | 1092 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 40.60 | 1218 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 42.70 | 1281 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 46.30 | 1389 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 49.20 | 1476 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 50.80 | 1524 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 57.10 | 1713 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 62.10 | 1863 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 64.40 | 1932 | boing | ressort de dessin animé | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-15.4 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -31.3 LUFS intégré ; **-32.1 LUFS pendant la parole** (écart 16.7 LU), -29.8 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 15.7 LU, 10e centile 9.3 LU, minimum 0.9 LU.
- Bruitages : -26.6 LUFS intégré. Crêtes : musique -13.7 dBTP, bruitages -8.2 dBTP.
- Durées des mp3 : musique.mp3 66.500 s, bruitages.mp3 66.500 s (vidéo 66.500 s).
