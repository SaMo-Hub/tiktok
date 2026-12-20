# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **108 bpm**, graine 5303, 109.50 s, calcul 28 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-22.50 | 0.00-22.22 | ré mineur | 10 | i bII i bII VI VI V7 V7 i bII | -14.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | comique | 22.50-41.60 | 22.22-41.67 | fa majeur | 9 | I I V/V V7 I IV V7 I I | -14.3 (parole) | 37 notes, 6 hors accord (toutes résolues) |
| 3 | tension | 41.60-65.80 | 41.67-65.56 | ré mineur | 11 | i bII i bII VI VI V7 V7 i bII i | -14.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | calme | 65.80-92.50 | 65.56-92.50 | fa majeur | 12 | I iii IV I IV I V I I iii IV I | -14.5 (parole) | 34 notes, 4 hors accord (toutes résolues) |
| 5 | final | 92.50-109.50 | 92.50-109.50 | fa majeur | 8 | I I I I I I I I | -14.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 22.22 | 667 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 41.67 | 1250 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 61.72 | 1852 | stab : accord percuté bII (ré mineur) |
| 65.56 | 1967 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 92.50 | 2775 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 94.72 | 2842 | montee : montée de 1.2 s vers 94.72 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 1.40 | 42 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 2.60 | 78 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 2.90 | 87 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 3.20 | 96 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 7.70 | 231 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 17.85 | 536 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 24.90 | 747 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 25.65 | 770 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 26.02 | 781 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 26.42 | 793 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 27.00 | 810 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 31.85 | 956 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 33.10 | 993 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 37.00 | 1110 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 55.10 | 1653 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 61.45 | 1844 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 61.72 | 1852 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 63.15 | 1894 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 92.60 | 2778 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 95.25 | 2858 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 96.25 | 2888 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 103.50 | 3105 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 107.45 | 3224 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.4 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -34.0 LUFS intégré ; **-34.2 LUFS pendant la parole** (écart 16.8 LU), -33.1 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 16.5 LU, 10e centile 9.1 LU, minimum -1.3 LU.
- Bruitages : -26.7 LUFS intégré. Crêtes : musique -15.1 dBTP, bruitages -9.9 dBTP.
- Durées des mp3 : musique.mp3 109.500 s, bruitages.mp3 109.500 s (vidéo 109.500 s).
