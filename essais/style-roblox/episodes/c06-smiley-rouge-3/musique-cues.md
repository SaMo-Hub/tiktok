# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **104 bpm**, graine 6406, 115.20 s, calcul 20 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-21.30 | 0.00-21.30 | ré mineur | 10 | i bII i bII VI VI V7 V7 i bII | -14.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | tension | 21.30-50.10 | 21.35-50.19 | ré mineur | 13 | i bII i bII VI VI V7 V7 i bII i bII VI | -14.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 3 | comique | 50.10-88.40 | 50.19-88.40 | fa majeur | 17 | I IV I V7 I IV V7 I I IV I V7 I IV V7 I I | -15.0 (parole) | 84 notes, 28 hors accord (toutes résolues) |
| 4 | final | 88.40-115.20 | 88.40-115.20 | fa majeur | 12 | I I I I I I I I I I I I | -15.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 21.35 | 640 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 39.39 | 1182 | stab : accord percuté V7 (ré mineur) |
| 50.19 | 1506 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 88.40 | 2652 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 4.90 | 147 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 8.30 | 249 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 10.00 | 300 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 16.30 | 489 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 21.30 | 639 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 26.90 | 807 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 27.60 | 828 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 29.40 | 882 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 32.30 | 969 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 39.39 | 1182 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 40.67 | 1220 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 43.25 | 1298 | sirene | sirène de police au loin (« us » ou « fr ») | -10.0 LU |
| 46.30 | 1389 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 48.80 | 1464 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 50.10 | 1503 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 63.10 | 1893 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 65.75 | 1972 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 66.30 | 1989 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 75.00 | 2250 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 77.20 | 2316 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 79.60 | 2388 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 82.30 | 2469 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 88.40 | 2652 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 96.00 | 2880 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 98.00 | 2940 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 103.20 | 3096 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 112.40 | 3372 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.0 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -34.4 LUFS intégré ; **-34.8 LUFS pendant la parole** (écart 16.8 LU), -32.9 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 16.3 LU, 10e centile 9.0 LU, minimum -3.6 LU.
- Bruitages : -27.0 LUFS intégré. Crêtes : musique -16.0 dBTP, bruitages -7.6 dBTP.
- Durées des mp3 : musique.mp3 115.200 s, bruitages.mp3 115.200 s (vidéo 115.200 s).
