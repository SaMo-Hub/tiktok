# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **112 bpm**, graine 4207, 129.80 s, calcul 25 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-14.35 | 0.00-14.46 | fa majeur | 7 | I I V7 V7 V7 V7 I | -14.5 (parole) | 31 notes, 4 hors accord (toutes résolues) |
| 2 | mystere | 14.35-22.20 | 14.46-21.96 | ré mineur | 4 | i III VI V7 | -15.0 (parole) | 10 notes, 0 hors accord (toutes résolues) |
| 3 | calme | 22.20-28.80 | 21.96-28.93 | fa majeur | 4 | I IV I I | -14.7 (parole) | 10 notes, 3 hors accord (toutes résolues) |
| 4 | tension | 28.80-33.33 | 28.93-33.21 | ré mineur | 2 | i V7 | -14.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | calme | 33.33-38.03 | 33.21-38.03 | fa majeur | 3 | I IV I | -13.9 (parole) | 7 notes, 2 hors accord (toutes résolues) |
| 6 | comique | 38.03-53.28 | 38.04-53.04 | fa majeur | 7 | I I V7 V7 V7 V7 I | -14.6 (parole) | 32 notes, 4 hors accord (toutes résolues) |
| 7 | calme | 53.28-57.08 | 53.04-57.32 | fa majeur | 2 | I I | -15.5 (parole) | 6 notes, 2 hors accord (toutes résolues) |
| 8 | tension | 57.08-96.33 | 57.32-96.33 | ré mineur | 19 | i bII i bII VI VI V7 V7 i bII i bII VI VI V7 V7 i bII i | -14.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | revelation | 96.33-108.53 | 96.33-108.53 | fa majeur | 6 | I V vi IV I I | -14.5 (parole) | 17 notes, 0 hors accord (toutes résolues) |
| 10 | final | 108.53-117.42 | 108.53-117.63 | fa majeur | 5 | I I I I I | -14.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 11 | calme | 117.42-129.80 | 117.63-129.80 | fa majeur | 6 | I IV I V I I | -14.7 (parole) | 16 notes, 6 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 14.35 | 430 | stab : accord percuté I (fa majeur) |
| 14.46 | 434 | mystère (ré mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 21.96 | 659 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 28.93 | 868 | montee : montée de 1.2 s vers 28.93 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 28.93 | 868 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 33.21 | 996 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 38.04 | 1141 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 53.04 | 1591 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 57.08 | 1712 | stab : accord percuté I (fa majeur) |
| 57.32 | 1720 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 69.89 | 2097 | stab : accord percuté VI (ré mineur) |
| 96.33 | 2890 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 108.53 | 3256 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 108.53 | 3256 | montee : montée de 1.6 s vers 108.53 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 117.63 | 3529 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 5.60 | 168 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 9.40 | 282 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 12.00 | 360 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 17.50 | 525 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 28.40 | 852 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 43.40 | 1302 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 45.60 | 1368 | boing | ressort de dessin animé | -8.0 LU |
| 49.00 | 1470 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 50.20 | 1506 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 73.40 | 2202 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 80.20 | 2406 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 88.20 | 2646 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 94.40 | 2832 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 103.00 | 3090 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 108.60 | 3258 | boing | ressort de dessin animé | -8.0 LU |
| 108.75 | 3262 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 109.50 | 3285 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.5 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -33.6 LUFS intégré ; **-34.0 LUFS pendant la parole** (écart 16.6 LU), -32.2 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 16.6 LU, 10e centile 10.5 LU, minimum -4.3 LU.
- Bruitages : -26.8 LUFS intégré. Crêtes : musique -15.6 dBTP, bruitages -8.2 dBTP.
- Durées des mp3 : musique.mp3 129.800 s, bruitages.mp3 129.800 s (vidéo 129.800 s).
