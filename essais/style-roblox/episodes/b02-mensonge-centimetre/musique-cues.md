# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré majeur**, **104 bpm**, graine 1312, 74.60 s, calcul 13 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-17.90 | 0.00-17.88 | ré majeur | 8 | I vi ii V7 I vi ii/V7 I | -12.2 (parole) | 40 notes, 10 hors accord (toutes résolues) |
| 2 | calme | 17.90-27.70 | 17.88-27.69 | ré majeur | 5 | I iii IV I I | -12.2 (parole) | 13 notes, 2 hors accord (toutes résolues) |
| 3 | comique | 27.70-35.40 | 27.69-35.19 | ré majeur | 4 | I vi ii I | -12.0 (parole) | 18 notes, 5 hors accord (toutes résolues) |
| 4 | mystere | 35.40-49.50 | 35.19-49.62 | si mineur | 7 | i i VI VI iv iv V7 | -12.3 (parole) | 21 notes, 2 hors accord (toutes résolues) |
| 5 | tension | 49.50-54.50 | 49.62-54.23 | si mineur | 2 | i V7 | -12.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | revelation | 56.00-66.70 | 56.00-66.96 | ré majeur | 5 | vi IV I V I | -12.3 (parole) | 14 notes, 1 hors accord (toutes résolues) |
| 7 | calme | 66.70-72.90 | 66.96-72.90 | ré majeur | 3 | I iii I | -12.6 (parole) | 8 notes, 0 hors accord (toutes résolues) |
| 8 | final | 72.90-74.60 | 72.90-74.60 | ré majeur | 1 | I | -120.0 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (ré majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 13.05 | 392 | stab : accord percuté vi (ré majeur) |
| 17.88 | 537 | calme (ré majeur) : nappe chaude, basse pizz, vibraphone |
| 27.69 | 831 | comique (ré majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 35.19 | 1056 | mystère (si mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 49.62 | 1488 | tension (si mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 54.50 | 1635 | stop : coupe nette, reprise à 56.00 s |
| 56.00 | 1680 | révélation (ré majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 66.96 | 2009 | calme (ré majeur) : nappe chaude, basse pizz, vibraphone |
| 72.90 | 2187 | final (ré majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 72.90 | 2187 | stop : coupe nette, reprise à 73.30 s |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 2.60 | 78 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 4.80 | 144 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 8.30 | 249 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.10 | 393 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 14.20 | 426 | tampon | coup de tampon sur un document | -6.0 LU |
| 17.95 | 538 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 22.90 | 687 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 29.40 | 882 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 30.95 | 928 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 32.25 | 968 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 35.50 | 1065 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 37.50 | 1125 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 39.80 | 1194 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 41.65 | 1250 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 47.35 | 1420 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 53.35 | 1600 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 57.70 | 1731 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 64.70 | 1941 | tampon | coup de tampon sur un document | -6.0 LU |
| 68.30 | 2049 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 73.35 | 2200 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-15.2 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -31.3 LUFS intégré ; **-32.0 LUFS pendant la parole** (écart 16.8 LU), -29.7 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 15.6 LU, 10e centile 9.2 LU, minimum 0.1 LU.
- Bruitages : -24.9 LUFS intégré. Crêtes : musique -12.5 dBTP, bruitages -5.1 dBTP.
- Durées des mp3 : musique.mp3 74.600 s, bruitages.mp3 74.600 s (vidéo 74.600 s).
