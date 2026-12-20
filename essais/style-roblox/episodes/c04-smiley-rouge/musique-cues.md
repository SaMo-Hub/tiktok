# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **104 bpm**, graine 6404, 110.40 s, calcul 22 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-12.20 | 0.00-12.12 | ré mineur | 6 | i i bII i i V7 | -15.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | comique | 12.20-32.10 | 12.12-32.31 | fa majeur | 9 | I IV I V7 I IV V7 I I | -15.4 (parole) | 49 notes, 11 hors accord (toutes résolues) |
| 3 | calme | 32.10-46.60 | 32.31-46.73 | fa majeur | 7 | I iii IV I IV I I | -15.6 (parole) | 19 notes, 1 hors accord (toutes résolues) |
| 4 | tension | 46.60-88.60 | 46.73-88.60 | ré mineur | 19 | i i bII i i i bII V7 i i bII i i i bII V7 i i bII | -15.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | final | 88.60-110.40 | 88.60-110.40 | fa majeur | 10 | I I I I I I I I I I | -15.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 12.12 | 363 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 28.40 | 852 | stab : accord percuté I (fa majeur) |
| 32.31 | 969 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 46.73 | 1402 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 88.60 | 2658 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 102.45 | 3073 | montee : montée de 1.2 s vers 102.45 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 4.40 | 132 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 10.00 | 300 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 22.90 | 687 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 25.40 | 762 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 28.40 | 852 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 30.10 | 903 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 32.20 | 966 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 46.60 | 1398 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 51.00 | 1530 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 53.20 | 1596 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 61.10 | 1833 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 72.60 | 2178 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 76.10 | 2283 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 80.20 | 2406 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 84.20 | 2526 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 88.60 | 2658 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 93.40 | 2802 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 95.80 | 2874 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 102.40 | 3072 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 105.30 | 3159 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 108.50 | 3255 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.5 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -34.9 LUFS intégré ; **-35.2 LUFS pendant la parole** (écart 16.7 LU), -33.2 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 16.4 LU, 10e centile 10.4 LU, minimum -2.0 LU.
- Bruitages : -27.7 LUFS intégré. Crêtes : musique -15.5 dBTP, bruitages -11.1 dBTP.
- Durées des mp3 : musique.mp3 110.400 s, bruitages.mp3 110.400 s (vidéo 110.400 s).
