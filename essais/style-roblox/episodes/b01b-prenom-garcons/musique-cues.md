# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **fa majeur**, **108 bpm**, graine 2211, 87.50 s, calcul 16 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-20.11 | 0.00-20.00 | fa majeur | 9 | I vi ii V7 I vi ii/V7 I I | -14.8 (parole) | 44 notes, 10 hors accord (toutes résolues) |
| 2 | calme | 20.11-34.68 | 20.00-34.44 | fa majeur | 7 | I iii IV I IV I I | -15.1 (parole) | 18 notes, 1 hors accord (toutes résolues) |
| 3 | mystere | 34.68-44.70 | 34.44-44.44 | ré mineur | 5 | i VI i VI i | -15.2 (parole) | 14 notes, 1 hors accord (toutes résolues) |
| 4 | comique | 44.70-60.63 | 44.44-60.56 | fa majeur | 8 | I vi ii V7 I vi ii/V7 I | -14.7 (parole) | 38 notes, 8 hors accord (toutes résolues) |
| 5 | tension | 60.63-69.42 | 60.56-69.44 | ré mineur | 4 | i VI i V7 | -14.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | revelation | 70.92-79.44 | 70.92-79.26 | fa majeur | 4 | IV V iii I | -14.9 (parole) | 9 notes, 0 hors accord (toutes résolues) |
| 7 | calme | 79.44-85.39 | 79.26-85.39 | fa majeur | 3 | I iii I | -15.5 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 8 | final | 85.39-87.41 | 85.39-87.50 | fa majeur | 1 | I | -16.1 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 20.00 | 600 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 34.44 | 1033 | mystère (ré mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 39.86 | 1196 | stab : accord percuté i (ré mineur) |
| 44.44 | 1333 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 60.56 | 1817 | montee : montée de 1.4 s vers 60.56 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 60.56 | 1817 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 69.42 | 2083 | stop : coupe nette, reprise à 70.92 s |
| 70.92 | 2128 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 79.26 | 2378 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 85.39 | 2562 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 4.18 | 125 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 5.68 | 171 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 7.20 | 216 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 10.14 | 304 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 12.45 | 373 | tampon | coup de tampon sur un document | -6.0 LU |
| 13.92 | 418 | boing | ressort de dessin animé | -8.0 LU |
| 15.99 | 480 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 18.84 | 565 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 20.20 | 606 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 22.33 | 670 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 28.42 | 852 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 34.68 | 1040 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 38.01 | 1140 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 39.91 | 1197 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 41.39 | 1242 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 42.87 | 1286 | impact (gain_db=3) | choc sourd + craquement (secousse de caméra) | -2.0 LU |
| 46.15 | 1385 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 48.73 | 1462 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 51.41 | 1542 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 54.93 | 1648 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 58.49 | 1755 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 62.46 | 1874 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 66.87 | 2006 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 75.50 | 2265 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 82.74 | 2482 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 85.53 | 2566 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.9 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -34.0 LUFS intégré ; **-34.7 LUFS pendant la parole** (écart 16.8 LU), -31.7 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 15.5 LU, 10e centile 7.7 LU, minimum -3.4 LU.
- Bruitages : -27.3 LUFS intégré. Crêtes : musique -17.0 dBTP, bruitages -8.2 dBTP.
- Durées des mp3 : musique.mp3 87.500 s, bruitages.mp3 87.500 s (vidéo 87.500 s).
