# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol majeur**, **118 bpm**, graine 707, 68.00 s, calcul 11 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-23.00 | 0.00-22.88 | sol majeur | 12 | I I V/V V7 I IV V7 I I I V/V V7 | -14.8 (parole) | 56 notes, 16 hors accord (toutes résolues) |
| 2 | mystere | 23.00-29.30 | 22.88-29.49 | mi mineur | 4 | i III VI V7 | -15.5 (parole) | 10 notes, 2 hors accord (toutes résolues) |
| 3 | tension | 29.30-42.95 | 29.49-42.71 | mi mineur | 7 | i bII i bII VI VI V7 | -15.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | revelation | 44.30-51.30 | 44.30-51.42 | sol majeur | 4 | I V vi I | -15.4 (parole) | 11 notes, 2 hors accord (toutes résolues) |
| 5 | comique | 51.30-66.50 | 51.42-66.50 | sol majeur | 8 | I I V/V V7 I IV V7 I | -14.9 (parole) | 38 notes, 10 hors accord (toutes résolues) |
| 6 | final | 66.50-68.00 | 66.50-68.00 | sol majeur | 1 | I | -16.6 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 3.20 | 96 | stab : accord percuté I (sol majeur) |
| 22.88 | 686 | mystère (mi mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 29.49 | 885 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 42.95 | 1288 | stop : coupe nette, reprise à 44.30 s |
| 44.30 | 1329 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 50.10 | 1503 | stab : accord percuté vi (sol majeur) |
| 51.42 | 1543 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 66.50 | 1995 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 3.20 | 96 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 3.30 | 99 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 4.40 | 132 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 9.45 | 284 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 9.55 | 286 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.10 | 393 | boing | ressort de dessin animé | -8.0 LU |
| 15.70 | 471 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 19.00 | 570 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 25.40 | 762 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 26.70 | 801 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 28.10 | 843 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 35.00 | 1050 | boing | ressort de dessin animé | -8.0 LU |
| 40.00 | 1200 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 41.60 | 1248 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 43.20 | 1296 | impact (gain_db=3) | choc sourd + craquement (secousse de caméra) | -2.0 LU |
| 46.40 | 1392 | papier (variante=froisse) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 50.10 | 1503 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 50.20 | 1506 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 51.40 | 1542 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 54.00 | 1620 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 60.30 | 1809 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 65.80 | 1974 | boing | ressort de dessin animé | -8.0 LU |
| 66.70 | 2001 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 66.80 | 2004 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.0 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -33.8 LUFS intégré ; **-34.7 LUFS pendant la parole** (écart 16.7 LU), -31.8 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 15.3 LU, 10e centile 7.8 LU, minimum -2.6 LU.
- Bruitages : -27.5 LUFS intégré. Crêtes : musique -17.0 dBTP, bruitages -2.7 dBTP.
- Durées des mp3 : musique.mp3 68.000 s, bruitages.mp3 68.000 s (vidéo 68.000 s).
