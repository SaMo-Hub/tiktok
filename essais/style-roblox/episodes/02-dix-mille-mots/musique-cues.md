# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **96 bpm**, graine 702, 63.10 s, calcul 310 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-7.30 | 0.00-7.50 | la mineur | 3 | i VI i | -13.7 (parole) | 9 notes, 1 hors accord (toutes résolues) |
| 2 | comique | 7.30-15.47 | 7.50-15.62 | do majeur | 4 | I I V/V I | -13.7 (parole) | 20 notes, 7 hors accord (toutes résolues) |
| 3 | calme | 15.47-25.75 | 15.62-25.62 | do majeur | 4 | I vi IV I | -13.8 (parole) | 14 notes, 3 hors accord (toutes résolues) |
| 4 | revelation | 25.75-35.15 | 25.62-35.00 | do majeur | 4 | IV V iii I | -13.8 (parole) | 8 notes, 0 hors accord (toutes résolues) |
| 5 | revers | 35.15-45.60 | 35.00-45.60 | la mineur | 5 | i i iv iv V7 | -13.7 (parole) | 13 notes, 1 hors accord (toutes résolues) |
| 6 | calme | 45.60-52.33 | 45.62-52.33 | do majeur | 3 | I vi I | -14.3 (parole) | 7 notes, 2 hors accord (toutes résolues) |
| 7 | tension | 52.33-59.40 | 52.33-59.40 | la mineur | 3 | i i V7 | -13.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | silence | 59.40-60.85 | 59.40-60.85 | | | | | |
| 9 | final | 60.85-63.10 | 60.85-63.10 | do majeur | 1 | I | -15.1 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (la mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 7.50 | 225 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 15.62 | 469 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 25.62 | 769 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 35.00 | 1050 | revers (la mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 45.62 | 1369 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 52.33 | 1570 | stab : accord percuté i (la mineur) |
| 52.33 | 1570 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 56.08 | 1682 | montee : montée de 1.4 s vers 56.08 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 60.85 | 1826 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 3.90 | 117 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 5.40 | 162 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 8.60 | 258 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 9.70 | 291 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 11.50 | 345 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 13.20 | 396 | papier (variante=froisse) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 18.90 | 567 | boing | ressort de dessin animé | -8.0 LU |
| 21.00 | 630 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 23.80 | 714 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 30.00 | 900 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 35.50 | 1065 | foule (variante=rires) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 39.60 | 1188 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 45.70 | 1371 | foule (variante=acclamation) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 52.40 | 1572 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 59.60 | 1788 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 59.95 | 1798 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 60.30 | 1809 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.5 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 16 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -32.8 LUFS intégré ; **-33.2 LUFS pendant la parole** (écart 15.7 LU), -31.8 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.9 LU, 10e centile 7.8 LU, minimum -1.3 LU.
- Bruitages : -27.2 LUFS intégré. Crêtes : musique -17.7 dBTP, bruitages -10.2 dBTP.
- Durées des mp3 : musique.mp3 63.100 s, bruitages.mp3 63.100 s (vidéo 63.100 s).
