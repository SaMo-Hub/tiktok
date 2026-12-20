# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **100 bpm**, graine 53, 70.27 s, calcul 17 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-12.92 | 0.00-13.20 | la mineur | 6 | i i bII i i V7 | -11.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 12.92-20.14 | 13.20-20.40 | la mineur | 3 | i iv i | -11.6 (parole) | 13 notes, 2 hors accord (toutes résolues) |
| 3 | tension | 20.14-24.40 | 20.40-24.60 | la mineur | 2 | i V7 | -10.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | enquete | 24.40-38.14 | 24.60-38.40 | la mineur | 6 | i iv V7 i VI i | -13.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | tension | 38.14-47.31 | 38.40-47.40 | la mineur | 4 | i i bII V7 | -11.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | tension | 47.31-53.54 | 47.40-53.40 | la mineur | 3 | i i V7 | -9.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | revelation | 53.54-70.27 | 53.40-70.27 | do majeur | 7 | IV V iii vi IV V I | -11.1 (parole) | 21 notes, 3 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 13.20 | 396 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 15.99 | 480 | stab : accord percuté iv (la mineur) |
| 19.39 | 582 | stop : coupe nette, reprise à 19.64 s |
| 19.64 | 589 | stab : accord percuté V7 (la mineur) |
| 20.40 | 612 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 21.79 | 654 | stab : accord percuté i (la mineur) |
| 24.60 | 738 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 38.40 | 1152 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 44.22 | 1327 | stab : accord percuté V7 (la mineur) |
| 47.40 | 1422 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 53.40 | 1602 | montee : montée de 1.0 s vers 53.40 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 53.40 | 1602 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-9 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.47 | 14 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -11.0 LU |
| 1.33 | 40 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 13.02 | 391 | bip (n=2, hz=1300) | bip électronique (n impulsions, hz) | -13.0 LU |
| 15.99 | 480 | ding (hz=1500) | clochette accordée sur la tonique (idée, bonne réponse) | -11.0 LU |
| 19.64 | 589 | impact | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 20.24 | 607 | gratte (duree_s=0.8) | grattage (ticket à gratter, ongle, crayon) | -11.0 LU |
| 24.40 | 732 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 35.42 | 1062 | tictac (duree_s=1.2) | horloge (tic-tac, 2 par seconde) | -14.0 LU |
| 38.14 | 1144 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 42.79 | 1284 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -11.0 LU |
| 46.83 | 1405 | impact | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 47.69 | 1431 | pop (hauteur=0) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 48.57 | 1457 | pop (hauteur=1) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 50.69 | 1521 | pop (hauteur=2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 51.89 | 1557 | toc | coup frappé à une porte en bois (un coup ; en placer trois pour « toc toc toc ») | -10.0 LU |
| 52.24 | 1567 | toc | coup frappé à une porte en bois (un coup ; en placer trois pour « toc toc toc ») | -10.0 LU |
| 53.54 | 1606 | tictac (duree_s=1.0) | horloge (tic-tac, 2 par seconde) | -14.0 LU |
| 54.50 | 1635 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.3 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 13 LU sous la voix pendant la parole, +3 dB dans les blancs (baisse calée sur words.json).
- Musique : -30.5 LUFS intégré ; **-31.0 LUFS pendant la parole** (écart 12.6 LU), -29.2 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 12.8 LU, 10e centile 8.4 LU, minimum -0.2 LU.
- Bruitages : -31.1 LUFS intégré. Crêtes : musique -14.3 dBTP, bruitages -2.9 dBTP.
- Durées des mp3 : musique.mp3 70.267 s, bruitages.mp3 70.267 s (vidéo 70.267 s).
