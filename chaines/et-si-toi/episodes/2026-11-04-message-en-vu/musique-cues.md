# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol mineur**, **104 bpm**, graine 41, 64.73 s, calcul 15 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-2.52 | 0.00-2.31 | sol mineur | 1 | i | -19.9 (parole) | 3 notes, 1 hors accord (toutes résolues) |
| 2 | revelation | 2.52-6.04 | 2.31-5.77 | sib majeur | 2 | IV I | -19.2 (parole) | 3 notes, 0 hors accord (toutes résolues) |
| 3 | comique | 6.04-11.44 | 5.77-11.44 | sib majeur | 3 | I I I | -19.0 (parole) | 16 notes, 4 hors accord (toutes résolues) |
| 4 | revers | 11.44-27.59 | 11.44-27.59 | sol mineur | 7 | i i iv iv bII bII V7 | -18.7 (parole) | 15 notes, 0 hors accord (toutes résolues) |
| 5 | tension | 27.59-35.70 | 27.59-35.70 | sol mineur | 4 | i i bII V7 | -18.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | enquete | 35.70-54.48 | 35.70-54.48 | sol mineur | 9 | i i VI VI iv iv V7 V7 i | -18.7 (parole) | 31 notes, 4 hors accord (toutes résolues) |
| 7 | calme | 54.48-62.67 | 54.48-62.67 | sib majeur | 4 | I vi IV I | -19.2 (parole) | 10 notes, 1 hors accord (toutes résolues) |
| 8 | silence | 62.67-64.73 | 62.67-64.73 | | | | | |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (sol mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 2.31 | 69 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 5.77 | 173 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 11.44 | 343 | revers (sol mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 11.47 | 344 | stab : accord percuté i (sol mineur) |
| 25.81 | 774 | stab : accord percuté V7 (sol mineur) |
| 27.59 | 828 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 35.70 | 1071 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 35.70 | 1071 | montee : montée de 1.0 s vers 35.70 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 49.26 | 1478 | stab : accord percuté iv (sol mineur) |
| 54.48 | 1634 | calme (sib majeur) : nappe chaude, basse pizz, vibraphone |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.78 | 23 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 1.45 | 44 | coulisse (sens=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 4.86 | 146 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 5.31 | 159 | tampon | coup de tampon sur un document | -6.0 LU |
| 7.24 | 217 | tampon | coup de tampon sur un document | -6.0 LU |
| 8.25 | 248 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 9.34 | 280 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 9.90 | 297 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 10.82 | 325 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 12.41 | 372 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.75 | 412 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.95 | 418 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 14.15 | 424 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 14.35 | 430 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 14.55 | 436 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 15.80 | 474 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 17.35 | 520 | tampon | coup de tampon sur un document | -6.0 LU |
| 18.61 | 558 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 20.04 | 601 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 20.34 | 610 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 20.57 | 617 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 21.67 | 650 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 23.85 | 716 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 25.19 | 756 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 25.81 | 774 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 26.69 | 801 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 29.26 | 878 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 29.90 | 897 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 31.72 | 952 | tampon | coup de tampon sur un document | -6.0 LU |
| 33.85 | 1016 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 35.80 | 1074 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 40.21 | 1206 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 42.80 | 1284 | tampon | coup de tampon sur un document | -6.0 LU |
| 44.30 | 1329 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 48.67 | 1460 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 49.26 | 1478 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 49.40 | 1482 | foule (variante=oh) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 51.61 | 1548 | tampon | coup de tampon sur un document | -6.0 LU |
| 52.50 | 1575 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 58.00 | 1740 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 58.15 | 1744 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 58.30 | 1749 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 58.45 | 1754 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 60.37 | 1811 | tampon | coup de tampon sur un document | -6.0 LU |
| 63.30 | 1899 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -38.0 LUFS intégré ; **-38.4 LUFS pendant la parole** (écart 19.6 LU), -35.1 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 17.2 LU, 10e centile 6.2 LU, minimum -2.4 LU.
- Bruitages : -27.7 LUFS intégré. Crêtes : musique -19.7 dBTP, bruitages -6.5 dBTP.
- Durées des mp3 : musique.mp3 64.729 s, bruitages.mp3 64.729 s (vidéo 64.728 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 1.9 LU (gain +3.7 dB, limiteur 2.2 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 1.9 LU, crête -1.2 dBFS.
