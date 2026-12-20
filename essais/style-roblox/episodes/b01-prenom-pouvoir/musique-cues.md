# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **fa majeur**, **108 bpm**, graine 2211, 90.20 s, calcul 17 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-20.70 | 0.00-20.56 | fa majeur | 10 | I vi ii V7 I vi ii/V7 I I vi | -12.0 (parole) | 45 notes, 10 hors accord (toutes résolues) |
| 2 | calme | 20.70-35.90 | 20.56-36.11 | fa majeur | 7 | I iii IV I IV I I | -11.9 (parole) | 20 notes, 1 hors accord (toutes résolues) |
| 3 | mystere | 35.90-46.40 | 36.11-46.67 | ré mineur | 5 | i VI i VI i | -12.2 (parole) | 15 notes, 1 hors accord (toutes résolues) |
| 4 | comique | 46.40-62.90 | 46.67-62.78 | fa majeur | 8 | I vi ii V7 I vi ii/V7 I | -11.9 (parole) | 38 notes, 8 hors accord (toutes résolues) |
| 5 | tension | 62.90-71.90 | 62.78-71.67 | ré mineur | 4 | i VI i V7 | -11.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | revelation | 73.40-82.00 | 73.40-81.73 | fa majeur | 4 | IV V iii I | -12.1 (parole) | 9 notes, 0 hors accord (toutes résolues) |
| 7 | calme | 82.00-88.10 | 81.73-88.10 | fa majeur | 3 | I iii I | -12.5 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 8 | final | 88.10-90.20 | 88.10-90.20 | fa majeur | 1 | I | -13.1 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 20.56 | 617 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 36.11 | 1083 | mystère (ré mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 41.20 | 1236 | stab : accord percuté i (ré mineur) |
| 46.67 | 1400 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 62.78 | 1883 | montee : montée de 1.4 s vers 62.78 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 62.78 | 1883 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 71.90 | 2157 | stop : coupe nette, reprise à 73.40 s |
| 73.40 | 2202 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 81.73 | 2452 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 88.10 | 2643 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 4.30 | 129 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 5.95 | 178 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 7.60 | 228 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 10.65 | 320 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.00 | 390 | tampon | coup de tampon sur un document | -6.0 LU |
| 14.50 | 435 | boing | ressort de dessin animé | -8.0 LU |
| 16.60 | 498 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 19.40 | 582 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 20.80 | 624 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 23.30 | 699 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 29.50 | 885 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 35.90 | 1077 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 39.35 | 1180 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 41.25 | 1238 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 42.85 | 1286 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 44.45 | 1334 | impact (gain_db=3) | choc sourd + craquement (secousse de caméra) | -2.0 LU |
| 47.90 | 1437 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 50.50 | 1515 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 53.30 | 1599 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 56.85 | 1706 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 60.60 | 1818 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 64.85 | 1945 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 69.30 | 2079 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 78.00 | 2340 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 85.35 | 2560 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 88.25 | 2648 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-14.9 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -31.0 LUFS intégré ; **-31.7 LUFS pendant la parole** (écart 16.8 LU), -29.5 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 15.8 LU, 10e centile 8.6 LU, minimum 0.0 LU.
- Bruitages : -24.2 LUFS intégré. Crêtes : musique -12.5 dBTP, bruitages -5.1 dBTP.
- Durées des mp3 : musique.mp3 90.200 s, bruitages.mp3 90.200 s (vidéo 90.200 s).
