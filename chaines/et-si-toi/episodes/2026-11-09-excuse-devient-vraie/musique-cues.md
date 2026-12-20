# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **fa mineur**, **100 bpm**, graine 61, 68.47 s, calcul 16 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-3.04 | 0.00-3.00 | fa mineur | 2 | i V7 | -18.5 (parole) | 4 notes, 1 hors accord (toutes résolues) |
| 2 | revelation | 3.04-10.71 | 3.00-10.80 | lab majeur | 4 | I V vi I | -18.0 (parole) | 10 notes, 0 hors accord (toutes résolues) |
| 3 | enquete | 10.71-16.31 | 10.80-16.20 | fa mineur | 3 | i VI i | -18.1 (parole) | 11 notes, 3 hors accord (toutes résolues) |
| 4 | revers | 16.31-22.14 | 16.20-22.20 | fa mineur | 3 | i VII V7 | -18.2 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 5 | comique | 22.14-35.00 | 22.20-34.80 | lab majeur | 6 | I I V7 V7 V7 I | -18.0 (parole) | 27 notes, 4 hors accord (toutes résolues) |
| 6 | enquete | 35.00-46.71 | 34.80-46.80 | fa mineur | 5 | i VI iv V7 i | -18.1 (parole) | 22 notes, 7 hors accord (toutes résolues) |
| 7 | revelation | 46.71-57.04 | 46.80-57.00 | lab majeur | 5 | I V vi IV I | -18.1 (parole) | 14 notes, 1 hors accord (toutes résolues) |
| 8 | tension | 57.04-67.20 | 57.00-67.20 | fa mineur | 5 | i bII i bII V7 | -18.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | final | 67.20-68.47 | 67.20-68.47 | lab majeur | 1 | I | -20.6 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (fa mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 3.00 | 90 | révélation (lab majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 3.04 | 91 | stab : accord percuté I (lab majeur) |
| 10.80 | 324 | enquête (fa mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 16.20 | 486 | revers (fa mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 17.95 | 538 | stab : accord percuté i (fa mineur) |
| 22.20 | 666 | comique (lab majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 34.80 | 1044 | enquête (fa mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 46.71 | 1401 | stab : accord percuté i (fa mineur) |
| 46.80 | 1404 | révélation (lab majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 57.00 | 1710 | tension (fa mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 61.72 | 1852 | stab : accord percuté bII (fa mineur) |
| 66.00 | 1980 | montee : montée de 1.2 s vers 66.00 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 67.20 | 2016 | final (lab majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 2.40 | 72 | tampon | coup de tampon sur un document | -6.0 LU |
| 5.00 | 150 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 10.85 | 326 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 11.10 | 333 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 12.15 | 364 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 15.65 | 470 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 18.00 | 540 | boing | ressort de dessin animé | -8.0 LU |
| 19.00 | 570 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 21.15 | 634 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 22.25 | 668 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 22.50 | 675 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 23.55 | 706 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 33.45 | 1004 | tampon | coup de tampon sur un document | -6.0 LU |
| 35.10 | 1053 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 35.35 | 1060 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 36.45 | 1094 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 43.15 | 1294 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 44.20 | 1326 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 45.50 | 1365 | grincement | porte ou trappe qui grince | -8.0 LU |
| 48.85 | 1466 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 54.40 | 1632 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 54.94 | 1648 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 56.30 | 1689 | tampon | coup de tampon sur un document | -6.0 LU |
| 61.75 | 1852 | foule | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 66.30 | 1989 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.0 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.3 LUFS intégré ; **-37.5 LUFS pendant la parole** (écart 19.5 LU), -36.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 18.3 LU, 10e centile 8.7 LU, minimum -1.9 LU.
- Bruitages : -28.1 LUFS intégré. Crêtes : musique -21.2 dBTP, bruitages -9.1 dBTP.
- Durées des mp3 : musique.mp3 68.470 s, bruitages.mp3 68.470 s (vidéo 68.470 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.0 LU (gain +2.8 dB, limiteur 1.9 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.0 LU, crête -1.2 dBFS.
