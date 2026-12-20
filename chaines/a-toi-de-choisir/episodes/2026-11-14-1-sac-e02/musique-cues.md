# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **104 bpm**, graine 23, 68.77 s, calcul 14 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-8.52 | 0.00-8.65 | mi mineur | 4 | i VI i V7 | -11.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 8.52-19.84 | 8.65-19.62 | mi mineur | 5 | i i iv i i | -12.1 (parole) | 19 notes, 4 hors accord (toutes résolues) |
| 3 | enquete | 19.84-32.34 | 19.62-32.31 | mi mineur | 6 | i i iv i VI i | -13.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | tension | 32.34-46.04 | 32.31-46.15 | mi mineur | 6 | i VI i VI iv V7 | -12.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | tension | 46.04-56.59 | 46.15-56.54 | mi mineur | 5 | i VI i VI V7 | -10.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | revelation | 56.59-68.77 | 56.54-68.77 | sol majeur | 6 | vi IV I V vi I | -11.4 (parole) | 17 notes, 3 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 8.65 | 260 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 19.05 | 571 | stab : accord percuté i (mi mineur) |
| 19.62 | 588 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 32.31 | 969 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 45.26 | 1358 | stab : accord percuté V7 (mi mineur) |
| 45.26 | 1358 | stop : coupe nette, reprise à 46.04 s |
| 46.15 | 1385 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 49.04 | 1471 | montee : montée de 1.0 s vers 49.04 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 56.54 | 1696 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-9 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.10 | 3 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 1.45 | 44 | grincement | porte ou trappe qui grince | -11.0 LU |
| 2.23 | 67 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 5.89 | 177 | kaching | caisse enregistreuse : l'amende tombe | -12.0 LU |
| 6.79 | 204 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 8.57 | 257 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 11.19 | 336 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -16.0 LU |
| 13.44 | 403 | gratte | grattage (ticket à gratter, ongle, crayon) | -11.0 LU |
| 15.03 | 451 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 17.94 | 538 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 22.16 | 665 | pop (hauteur=0.8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 22.70 | 681 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -11.0 LU |
| 26.75 | 803 | tampon | coup de tampon sur un document | -9.0 LU |
| 30.77 | 923 | kaching | caisse enregistreuse : l'amende tombe | -12.0 LU |
| 33.70 | 1011 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 38.51 | 1155 | bip (n=2, hz=900) | bip électronique (n impulsions, hz) | -13.0 LU |
| 40.40 | 1212 | pop (hauteur=1.2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 41.92 | 1258 | pop (hauteur=1.3) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 45.26 | 1358 | impact | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 47.13 | 1414 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -11.0 LU |
| 48.37 | 1451 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 50.32 | 1510 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 53.53 | 1606 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 56.59 | 1698 | pop (hauteur=1.4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 58.77 | 1763 | pop (hauteur=1.1) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.6 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 13 LU sous la voix pendant la parole, +3 dB dans les blancs (baisse calée sur words.json).
- Musique : -31.1 LUFS intégré ; **-31.5 LUFS pendant la parole** (écart 12.8 LU), -30.1 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 12.9 LU, 10e centile 7.9 LU, minimum -2.1 LU.
- Bruitages : -31.6 LUFS intégré. Crêtes : musique -15.0 dBTP, bruitages -10.9 dBTP.
- Durées des mp3 : musique.mp3 68.770 s, bruitages.mp3 68.770 s (vidéo 68.770 s).
