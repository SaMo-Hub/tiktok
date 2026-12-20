# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **fa majeur**, **120 bpm**, graine 909, 64.00 s, calcul 15 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-27.30 | 0.00-27.50 | fa majeur | 14 | I I V/V V7 I IV V7 I I I V/V V7 I IV | -15.0 (parole) | 66 notes, 13 hors accord (toutes résolues) |
| 2 | comique | 27.30-49.50 | 27.50-49.50 | fa majeur | 11 | I I V/V V7 I IV V7 I I I V/V | -14.9 (parole) | 52 notes, 10 hors accord (toutes résolues) |
| 3 | calme | 49.50-53.80 | 49.50-53.80 | fa majeur | 3 | I iii I | -14.5 (parole) | 7 notes, 2 hors accord (toutes résolues) |
| 4 | revelation | 53.80-61.90 | 53.80-61.90 | fa majeur | 4 | IV V iii I | -15.2 (parole) | 11 notes, 1 hors accord (toutes résolues) |
| 5 | final | 61.90-64.00 | 61.90-64.00 | fa majeur | 1 | I | -16.3 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 27.50 | 825 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 42.70 | 1281 | stab : accord percuté I (fa majeur) |
| 47.80 | 1434 | stab : accord percuté V/V (fa majeur) |
| 49.50 | 1485 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 53.60 | 1608 | stop : coupe nette, reprise à 53.90 s |
| 53.80 | 1614 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 61.90 | 1857 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 1.50 | 45 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 1.80 | 54 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 3.70 | 111 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 5.90 | 177 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 6.60 | 198 | grincement | porte ou trappe qui grince | -8.0 LU |
| 9.50 | 285 | tampon | coup de tampon sur un document | -6.0 LU |
| 12.40 | 372 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.00 | 390 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.60 | 408 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 15.80 | 474 | boing | ressort de dessin animé | -8.0 LU |
| 19.00 | 570 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 24.60 | 738 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 27.40 | 822 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 30.10 | 903 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 34.40 | 1032 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 36.30 | 1089 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 39.70 | 1191 | foule (variante=murmure) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 42.80 | 1284 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 47.90 | 1437 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 49.60 | 1488 | klaxon | klaxon de voiture (bouchons, queue de poisson) ; « duree_s » | -7.0 LU |
| 52.00 | 1560 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 55.30 | 1659 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 59.40 | 1782 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 62.20 | 1866 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.9 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -33.9 LUFS intégré ; **-34.8 LUFS pendant la parole** (écart 16.9 LU), -31.7 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.8 LU, 10e centile 8.0 LU, minimum -3.0 LU.
- Bruitages : -27.4 LUFS intégré. Crêtes : musique -15.1 dBTP, bruitages -2.7 dBTP.
- Durées des mp3 : musique.mp3 64.000 s, bruitages.mp3 64.000 s (vidéo 64.000 s).
