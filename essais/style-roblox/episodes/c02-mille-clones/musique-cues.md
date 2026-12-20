# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **112 bpm**, graine 4302, 124.40 s, calcul 24 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-13.50 | 0.00-13.39 | ré mineur | 7 | i i bII i i i V7 | -14.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | calme | 13.50-34.40 | 13.39-34.29 | fa majeur | 10 | I IV I V I IV V7 I I IV | -14.9 (parole) | 29 notes, 2 hors accord (toutes résolues) |
| 3 | comique | 34.40-53.80 | 34.29-53.57 | fa majeur | 9 | I I V/V V7 I IV V7 I I | -14.8 (parole) | 49 notes, 11 hors accord (toutes résolues) |
| 4 | tension | 53.80-98.90 | 53.57-98.90 | ré mineur | 22 | i i bII i i i bII V7 i i bII i i i bII V7 i i bII i i i | -14.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | final | 98.90-116.70 | 98.90-116.58 | fa majeur | 9 | I I I I I I I I I | -14.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | calme | 116.70-124.40 | 116.58-124.40 | fa majeur | 4 | I IV I I | -15.2 (parole) | 12 notes, 1 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 13.39 | 402 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 34.29 | 1029 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 53.57 | 1607 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 63.55 | 1906 | stab : accord percuté i (ré mineur) |
| 98.90 | 2967 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 98.90 | 2967 | montee : montée de 1.2 s vers 98.90 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 116.58 | 3497 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 3.40 | 102 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 9.60 | 288 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 11.44 | 343 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 21.60 | 648 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 37.70 | 1131 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 41.03 | 1231 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 48.85 | 1466 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 50.10 | 1503 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 50.60 | 1518 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 65.30 | 1959 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 67.22 | 2017 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 68.50 | 2055 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 71.90 | 2157 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 72.90 | 2187 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 76.25 | 2288 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 90.00 | 2700 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 99.00 | 2970 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 102.90 | 3087 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 110.30 | 3309 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 111.93 | 3358 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 112.05 | 3362 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -34.0 LUFS intégré ; **-34.5 LUFS pendant la parole** (écart 16.7 LU), -32.2 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 16.5 LU, 10e centile 9.9 LU, minimum -1.3 LU.
- Bruitages : -26.9 LUFS intégré. Crêtes : musique -11.8 dBTP, bruitages -9.8 dBTP.
- Durées des mp3 : musique.mp3 124.400 s, bruitages.mp3 124.400 s (vidéo 124.400 s).
