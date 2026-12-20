# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **104 bpm**, graine 6405, 68.50 s, calcul 18 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-15.70 | 0.00-15.58 | ré mineur | 7 | i i bII i i i V7 | -15.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | comique | 15.70-32.80 | 15.58-32.88 | fa majeur | 8 | I IV I V7 I IV V7 I | -15.2 (parole) | 40 notes, 6 hors accord (toutes résolues) |
| 3 | tension | 32.80-68.50 | 32.88-68.50 | ré mineur | 16 | i i bII i i i bII V7 i i bII i i i bII V7 | -15.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 15.58 | 467 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 32.88 | 987 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 34.45 | 1034 | stab : accord percuté i (ré mineur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 2.40 | 72 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 8.30 | 249 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 15.80 | 474 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 17.15 | 514 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 21.00 | 630 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 27.90 | 837 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 30.00 | 900 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 34.45 | 1034 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 35.90 | 1077 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 37.70 | 1131 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 39.90 | 1197 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 44.90 | 1347 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 47.40 | 1422 | sirene | sirène de police au loin (« us » ou « fr ») | -10.0 LU |
| 50.20 | 1506 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 52.50 | 1575 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 55.50 | 1665 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 58.60 | 1758 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 61.20 | 1836 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 62.80 | 1884 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 65.00 | 1950 | coulisse | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.1 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -34.7 LUFS intégré ; **-34.9 LUFS pendant la parole** (écart 16.9 LU), -33.7 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 15.8 LU, 10e centile 7.9 LU, minimum -1.7 LU.
- Bruitages : -27.2 LUFS intégré. Crêtes : musique -17.7 dBTP, bruitages -8.3 dBTP.
- Durées des mp3 : musique.mp3 68.500 s, bruitages.mp3 68.500 s (vidéo 68.500 s).
