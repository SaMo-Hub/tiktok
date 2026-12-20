# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **100 bpm**, graine 707, 73.40 s, calcul 13 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-18.30 | 0.00-18.60 | sol majeur | 8 | I I V/V V7 I IV V7 I | -12.2 (parole) | 38 notes, 10 hors accord (toutes résolues) |
| 2 | mystere | 18.30-24.80 | 18.60-24.60 | mi mineur | 3 | i III V7 | -12.3 (parole) | 7 notes, 2 hors accord (toutes résolues) |
| 3 | tension | 24.80-31.60 | 24.60-31.80 | mi mineur | 3 | i bII V7 | -12.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | revers | 31.60-42.60 | 31.80-42.60 | mi mineur | 5 | i i iv iv V7 | -12.3 (parole) | 14 notes, 1 hors accord (toutes résolues) |
| 5 | calme | 42.60-56.40 | 42.60-56.40 | sol majeur | 6 | I iii IV I IV I | -12.6 (parole) | 17 notes, 2 hors accord (toutes résolues) |
| 6 | revelation | 57.20-65.40 | 57.20-65.60 | sol majeur | 4 | I V vi I | -12.4 (parole) | 11 notes, 2 hors accord (toutes résolues) |
| 7 | calme | 65.40-69.90 | 65.60-69.90 | sol majeur | 2 | I I | -12.6 (parole) | 5 notes, 0 hors accord (toutes résolues) |
| 8 | final | 69.90-73.40 | 69.90-73.40 | sol majeur | 2 | I I | -14.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 18.60 | 558 | mystère (mi mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 24.60 | 738 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 31.80 | 954 | revers (mi mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 42.60 | 1278 | calme (sol majeur) : nappe chaude, basse pizz, vibraphone |
| 56.40 | 1692 | stop : coupe nette, reprise à 57.20 s |
| 57.20 | 1716 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 57.20 | 1716 | stab : accord percuté I (sol majeur) |
| 65.60 | 1968 | calme (sol majeur) : nappe chaude, basse pizz, vibraphone |
| 69.90 | 2097 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 3.00 | 90 | ding (hz=1500) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 7.60 | 228 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 12.40 | 372 | foule (variante=rires) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 15.60 | 468 | tampon | coup de tampon sur un document | -6.0 LU |
| 18.50 | 555 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 22.60 | 678 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 29.60 | 888 | grincement | porte ou trappe qui grince | -8.0 LU |
| 31.80 | 954 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 34.80 | 1044 | ding (hz=1500) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 40.00 | 1200 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 43.60 | 1308 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 57.30 | 1719 | ding (hz=1500) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 59.40 | 1782 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 67.60 | 2028 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 71.60 | 2148 | boing | ressort de dessin animé | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-15.3 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -31.1 LUFS intégré ; **-32.0 LUFS pendant la parole** (écart 16.7 LU), -29.5 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 16.2 LU, 10e centile 8.9 LU, minimum -3.3 LU.
- Bruitages : -25.8 LUFS intégré. Crêtes : musique -14.6 dBTP, bruitages -5.9 dBTP.
- Durées des mp3 : musique.mp3 73.400 s, bruitages.mp3 73.400 s (vidéo 73.400 s).
