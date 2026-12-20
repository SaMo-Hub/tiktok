# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol majeur**, **120 bpm**, graine 904, 62.90 s, calcul 88 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | revelation | 0.00-4.06 | 0.00-4.00 | sol majeur | 2 | I I | -14.2 (parole) | 6 notes, 2 hors accord (toutes résolues) |
| 2 | comique | 4.06-18.80 | 4.00-19.00 | sol majeur | 8 | I IV I V7 I IV V7 I | -13.7 (parole) | 35 notes, 4 hors accord (toutes résolues) |
| 3 | enquete | 18.80-24.90 | 19.00-24.90 | mi mineur | 3 | i VI i | -13.8 (parole) | 13 notes, 2 hors accord (toutes résolues) |
| 4 | silence | 24.90-26.45 | 24.90-26.45 | | | | | |
| 5 | calme | 26.45-39.40 | 26.45-39.40 | sol majeur | 7 | I vi IV V I vi I | -13.9 (parole) | 19 notes, 3 hors accord (toutes résolues) |
| 6 | silence | 39.40-40.22 | 39.40-40.22 | | | | | |
| 7 | comique | 40.22-50.20 | 40.22-50.20 | sol majeur | 5 | I IV I V7 I | -13.8 (parole) | 23 notes, 4 hors accord (toutes résolues) |
| 8 | revers | 50.20-56.40 | 50.22-56.40 | mi mineur | 3 | i i V7 | -13.8 (parole) | 9 notes, 0 hors accord (toutes résolues) |
| 9 | final | 56.40-62.90 | 56.40-62.90 | sol majeur | 4 | I I I I | -13.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 4.00 | 120 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 19.00 | 570 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 24.92 | 748 | stab : accord percuté I (sol majeur) |
| 26.45 | 794 | calme (sol majeur) : nappe chaude, basse pizz, vibraphone |
| 39.48 | 1184 | stab : accord percuté I (sol majeur) |
| 40.22 | 1207 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 50.22 | 1507 | revers (mi mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 54.22 | 1627 | montee : montée de 1.0 s vers 54.22 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 56.40 | 1692 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 1.00 | 30 | sirene (variante=fr, gain_db=-10) | sirène de police au loin (« us » ou « fr ») | -20.0 LU |
| 2.20 | 66 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 2.50 | 75 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 6.00 | 180 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 7.10 | 213 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 7.95 | 238 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 9.00 | 270 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 9.90 | 297 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 10.80 | 324 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 11.70 | 351 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 12.60 | 378 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 16.30 | 489 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 25.60 | 768 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 31.80 | 954 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 40.25 | 1208 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 46.00 | 1380 | foule (variante=rires) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 50.30 | 1509 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 54.35 | 1630 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 56.90 | 1707 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 57.25 | 1718 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 57.60 | 1728 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 57.95 | 1738 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 58.30 | 1749 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 58.65 | 1760 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.6 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 16 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -33.1 LUFS intégré ; **-33.3 LUFS pendant la parole** (écart 15.7 LU), -32.1 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.5 LU, 10e centile 7.2 LU, minimum -0.9 LU.
- Bruitages : -26.3 LUFS intégré. Crêtes : musique -16.2 dBTP, bruitages -6.0 dBTP.
- Durées des mp3 : musique.mp3 62.900 s, bruitages.mp3 62.900 s (vidéo 62.900 s).
