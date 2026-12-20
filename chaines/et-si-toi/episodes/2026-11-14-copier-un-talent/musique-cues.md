# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **98 bpm**, graine 131, 64.87 s, calcul 17 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-3.71 | 0.00-3.67 | mi mineur | 2 | i V7 | -18.6 (parole) | 5 notes, 1 hors accord (toutes résolues) |
| 2 | revelation | 3.71-7.17 | 3.67-7.35 | sol majeur | 2 | IV I | -18.4 (parole) | 5 notes, 0 hors accord (toutes résolues) |
| 3 | enquete | 7.17-13.59 | 7.35-13.47 | mi mineur | 3 | i VI i | -18.2 (parole) | 10 notes, 2 hors accord (toutes résolues) |
| 4 | revers | 13.59-19.29 | 13.47-19.59 | mi mineur | 3 | i i V7 | -18.2 (parole) | 8 notes, 0 hors accord (toutes résolues) |
| 5 | enquete | 19.29-26.26 | 19.59-26.33 | mi mineur | 3 | i VI i | -17.9 (parole) | 12 notes, 3 hors accord (toutes résolues) |
| 6 | comique | 26.26-29.89 | 26.33-30.00 | sol majeur | 2 | I I | -18.0 (parole) | 8 notes, 2 hors accord (toutes résolues) |
| 7 | enquete | 29.89-31.76 | 30.00-31.84 | mi mineur | 1 | i | -17.9 (section) | 3 notes, 1 hors accord (toutes résolues) |
| 8 | comique | 31.76-36.96 | 31.84-36.73 | sol majeur | 2 | I I | -18.1 (parole) | 10 notes, 2 hors accord (toutes résolues) |
| 9 | revers | 36.96-41.51 | 36.73-41.63 | mi mineur | 2 | i V7 | -18.2 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 10 | tension | 41.51-46.75 | 41.63-46.53 | mi mineur | 2 | i V7 | -17.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 11 | revers | 46.75-52.59 | 46.53-52.65 | mi mineur | 3 | i i V7 | -18.6 (parole) | 8 notes, 0 hors accord (toutes résolues) |
| 12 | calme | 52.59-57.97 | 52.65-58.16 | sol majeur | 3 | I IV I | -18.2 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 13 | revelation | 57.97-61.76 | 58.16-61.76 | sol majeur | 2 | IV I | -18.4 (parole) | 5 notes, 0 hors accord (toutes résolues) |
| 14 | final | 61.76-64.87 | 61.76-64.87 | sol majeur | 2 | I I | -19.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (mi mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 3.67 | 110 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 3.71 | 111 | stab : accord percuté IV (sol majeur) |
| 7.35 | 220 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 13.47 | 404 | revers (mi mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 19.59 | 588 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 26.33 | 790 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 30.00 | 900 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 31.84 | 955 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 36.73 | 1102 | revers (mi mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 36.96 | 1109 | stab : accord percuté i (mi mineur) |
| 41.63 | 1249 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 46.53 | 1396 | revers (mi mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 51.33 | 1540 | stab : accord percuté i (mi mineur) |
| 52.65 | 1580 | calme (sol majeur) : nappe chaude, basse pizz, vibraphone |
| 58.16 | 1745 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 61.22 | 1837 | montee : montée de 1.2 s vers 61.22 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 61.76 | 1853 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 6.13 | 184 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 7.42 | 223 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 8.95 | 268 | tampon | coup de tampon sur un document | -6.0 LU |
| 12.22 | 367 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 14.88 | 446 | foule (variante=acclamation, duree_s=2.5) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 18.74 | 562 | tampon | coup de tampon sur un document | -6.0 LU |
| 19.54 | 586 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 21.26 | 638 | tampon | coup de tampon sur un document | -6.0 LU |
| 22.00 | 660 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 30.14 | 904 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 31.49 | 945 | tampon | coup de tampon sur un document | -6.0 LU |
| 35.21 | 1056 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 35.87 | 1076 | foule (variante=acclamation, duree_s=2.0) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 36.96 | 1109 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 41.10 | 1233 | tampon | coup de tampon sur un document | -6.0 LU |
| 42.76 | 1283 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 43.32 | 1300 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 43.87 | 1316 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 50.11 | 1503 | bip (duree_s=0.5) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 53.32 | 1600 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 56.23 | 1687 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 59.07 | 1772 | tampon | coup de tampon sur un document | -6.0 LU |
| 61.08 | 1832 | tampon | coup de tampon sur un document | -6.0 LU |
| 61.13 | 1834 | foule (variante=acclamation, duree_s=1.5) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 61.96 | 1859 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.0 LUFS intégré ; **-37.3 LUFS pendant la parole** (écart 19.5 LU), -35.5 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 18.4 LU, 10e centile 8.3 LU, minimum -0.4 LU.
- Bruitages : -27.0 LUFS intégré. Crêtes : musique -20.5 dBTP, bruitages -7.2 dBTP.
- Durées des mp3 : musique.mp3 64.870 s, bruitages.mp3 64.870 s (vidéo 64.870 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.7 LU (gain +2.7 dB, limiteur 0.8 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.7 LU, crête -1.2 dBFS.
