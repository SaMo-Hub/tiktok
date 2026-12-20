# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **108 bpm**, graine 606, 66.40 s, calcul 12 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-19.40 | 0.00-19.40 | do majeur | 9 | I I V7 V7 V7 V7 I I I | -12.5 (parole) | 37 notes, 7 hors accord (toutes résolues) |
| 2 | comique | 19.40-23.30 | 19.44-23.33 | do majeur | 2 | I I | -12.4 (parole) | 9 notes, 2 hors accord (toutes résolues) |
| 3 | revers | 24.20-29.90 | 24.20-29.76 | la mineur | 3 | i i V7 | -12.7 (parole) | 8 notes, 0 hors accord (toutes résolues) |
| 4 | mystere | 29.90-39.10 | 29.76-39.20 | la mineur | 5 | i III VI VII V7 | -12.4 (parole) | 13 notes, 2 hors accord (toutes résolues) |
| 5 | tension | 39.10-47.30 | 39.20-47.53 | la mineur | 4 | i VI i V7 | -12.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | calme | 47.30-51.00 | 47.53-50.87 | do majeur | 2 | I I | -12.7 (parole) | 5 notes, 1 hors accord (toutes résolues) |
| 7 | revelation | 51.60-58.90 | 51.60-58.82 | do majeur | 4 | vi IV I I | -12.4 (parole) | 11 notes, 0 hors accord (toutes résolues) |
| 8 | calme | 58.90-61.30 | 58.82-61.30 | do majeur | 1 | I | -13.9 (parole) | 3 notes, 1 hors accord (toutes résolues) |
| 9 | final | 61.30-66.40 | 61.30-66.40 | do majeur | 3 | I I I | -13.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 19.44 | 583 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 23.30 | 699 | stop : coupe nette, reprise à 24.20 s |
| 24.20 | 726 | revers (la mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 29.76 | 893 | mystère (la mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 39.20 | 1176 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 47.53 | 1426 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 51.00 | 1530 | stop : coupe nette, reprise à 51.60 s |
| 51.60 | 1548 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 51.60 | 1548 | stab : accord percuté vi (do majeur) |
| 58.82 | 1765 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 61.30 | 1839 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 3.45 | 104 | ding (hz=1700) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 7.60 | 228 | boing | ressort de dessin animé | -8.0 LU |
| 10.70 | 321 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 14.60 | 438 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 17.20 | 516 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 19.50 | 585 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 28.30 | 849 | foule (variante=rires) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 34.20 | 1026 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 43.40 | 1302 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 51.60 | 1548 | ding (hz=1700) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 55.10 | 1653 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 62.80 | 1884 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 65.60 | 1968 | boing | ressort de dessin animé | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-15.4 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -31.3 LUFS intégré ; **-32.1 LUFS pendant la parole** (écart 16.7 LU), -29.9 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 16.4 LU, 10e centile 9.9 LU, minimum -1.5 LU.
- Bruitages : -26.2 LUFS intégré. Crêtes : musique -14.3 dBTP, bruitages -9.0 dBTP.
- Durées des mp3 : musique.mp3 66.400 s, bruitages.mp3 66.400 s (vidéo 66.400 s).
