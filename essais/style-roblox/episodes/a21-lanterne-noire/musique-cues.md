# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **100 bpm**, graine 21, 69.70 s, calcul 14 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-13.50 | 0.00-13.20 | ré mineur | 6 | i VI i VI iv V7 | -15.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | calme | 13.50-21.90 | 13.20-21.60 | fa majeur | 4 | I vi IV I | -16.2 (parole) | 11 notes, 2 hors accord (toutes résolues) |
| 3 | mystere | 21.90-26.30 | 21.60-26.30 | ré mineur | 2 | i V7 | -16.4 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 4 | revelation | 26.30-30.70 | 26.30-30.50 | fa majeur | 2 | I I | -16.4 (parole) | 5 notes, 0 hors accord (toutes résolues) |
| 5 | enquete | 30.70-34.40 | 30.50-34.10 | ré mineur | 2 | i V7 | -16.2 (parole) | 7 notes, 1 hors accord (toutes résolues) |
| 6 | tension | 34.40-44.80 | 34.10-44.90 | ré mineur | 5 | i VI i VI V7 | -13.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | silence | 44.80-45.25 | 44.90-45.25 | | | | | |
| 8 | mystere | 45.25-58.90 | 45.25-59.05 | ré mineur | 6 | i i VI VI iv V7 | -14.7 (parole) | 19 notes, 1 hors accord (toutes résolues) |
| 9 | tension | 58.90-65.50 | 59.05-65.50 | ré mineur | 3 | i VI V7 | -15.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 10 | final | 65.50-69.70 | 65.50-69.70 | fa majeur | 2 | I I | -19.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 13.20 | 396 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 21.60 | 648 | mystère (ré mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 26.30 | 789 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 26.40 | 792 | montee : montée de 1.4 s vers 26.40 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 30.50 | 915 | enquête (ré mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 34.10 | 1023 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 34.50 | 1035 | stab : accord percuté i (ré mineur) |
| 36.85 | 1106 | stop : coupe nette, reprise à 39.80 s |
| 44.80 | 1344 | stop : coupe nette, reprise à 45.25 s |
| 45.25 | 1358 | mystère (ré mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 59.05 | 1772 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 65.50 | 1965 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 66.70 | 2001 | stab : accord percuté I (fa majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.05 | 2 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 0.90 | 27 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 1.60 | 48 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 7.90 | 237 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 9.30 | 279 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 26.40 | 792 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 26.60 | 798 | foule (variante=acclamation, duree_s=2.0) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 29.90 | 897 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 36.90 | 1107 | foule (variante=oh, duree_s=1.2) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 39.90 | 1197 | foule (variante=rires, duree_s=2.4) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 45.25 | 1358 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 61.60 | 1848 | foule (variante=rires, duree_s=1.4) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 66.70 | 2001 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-16.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 19 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -34.3 LUFS intégré ; **-34.9 LUFS pendant la parole** (écart 18.1 LU), -32.6 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 17.7 LU, 10e centile 9.6 LU, minimum -0.6 LU.
- Bruitages : -27.1 LUFS intégré. Crêtes : musique -16.8 dBTP, bruitages -9.9 dBTP.
- Durées des mp3 : musique.mp3 69.700 s, bruitages.mp3 69.700 s (vidéo 69.700 s).
