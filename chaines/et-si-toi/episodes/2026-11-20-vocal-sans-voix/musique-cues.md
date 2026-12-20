# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **108 bpm**, graine 2011, 69.95 s, calcul 17 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-5.76 | 0.00-5.56 | mi mineur | 3 | i VI i | -18.6 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 2 | revelation | 5.76-9.23 | 5.56-9.44 | sol majeur | 2 | I I | -18.0 (parole) | 6 notes, 1 hors accord (toutes résolues) |
| 3 | comique | 9.23-12.80 | 9.44-12.78 | sol majeur | 2 | I I | -18.5 (parole) | 8 notes, 2 hors accord (toutes résolues) |
| 4 | revers | 12.80-15.60 | 12.78-15.56 | mi mineur | 2 | i V7 | -18.2 (parole) | 4 notes, 0 hors accord (toutes résolues) |
| 5 | comique | 15.60-25.71 | 15.56-25.56 | sol majeur | 5 | I I V7 V7 I | -18.1 (parole) | 24 notes, 6 hors accord (toutes résolues) |
| 6 | enquete | 25.71-36.70 | 25.56-36.67 | mi mineur | 5 | i i iv i i | -17.7 (parole) | 20 notes, 6 hors accord (toutes résolues) |
| 7 | tension | 36.70-50.58 | 36.67-50.56 | mi mineur | 7 | i bII i bII VI VI V7 | -17.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | revers | 50.58-56.18 | 50.56-56.11 | mi mineur | 3 | i i V7 | -18.3 (parole) | 8 notes, 0 hors accord (toutes résolues) |
| 9 | calme | 56.18-61.45 | 56.11-61.45 | sol majeur | 3 | I IV I | -18.6 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 10 | final | 61.45-64.39 | 61.45-64.23 | sol majeur | 2 | I I | -19.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 11 | mystere | 64.39-69.95 | 64.23-69.95 | mi mineur | 3 | i VI i | -18.4 (parole) | 7 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (mi mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 0.85 | 26 | stab : accord percuté i (mi mineur) |
| 5.56 | 167 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 9.44 | 283 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 12.78 | 383 | revers (mi mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 15.56 | 467 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 25.56 | 767 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 36.67 | 1100 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 46.26 | 1388 | stab : accord percuté VI (mi mineur) |
| 50.56 | 1517 | revers (mi mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 56.11 | 1683 | calme (sol majeur) : nappe chaude, basse pizz, vibraphone |
| 61.45 | 1844 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 63.67 | 1910 | montee : montée de 1.2 s vers 63.67 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 64.23 | 1927 | mystère (mi mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.85 | 26 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 1.75 | 52 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 2.30 | 69 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 4.75 | 142 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 5.00 | 150 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 8.60 | 258 | tampon | coup de tampon sur un document | -6.0 LU |
| 10.53 | 316 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.15 | 394 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 15.80 | 474 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 17.10 | 513 | tampon | coup de tampon sur un document | -6.0 LU |
| 19.25 | 578 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 19.75 | 592 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 20.30 | 609 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 20.65 | 620 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 24.76 | 743 | boing | ressort de dessin animé | -8.0 LU |
| 25.90 | 777 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 27.35 | 820 | tampon | coup de tampon sur un document | -6.0 LU |
| 29.40 | 882 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 29.75 | 892 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 30.10 | 903 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 31.80 | 954 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 32.40 | 972 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 33.00 | 990 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 34.75 | 1042 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 36.90 | 1107 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 38.20 | 1146 | tampon | coup de tampon sur un document | -6.0 LU |
| 39.95 | 1198 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 43.45 | 1304 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 46.60 | 1398 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 49.70 | 1491 | tampon | coup de tampon sur un document | -6.0 LU |
| 50.65 | 1520 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 54.90 | 1647 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 63.60 | 1908 | tampon | coup de tampon sur un document | -6.0 LU |
| 63.70 | 1911 | foule (variante=acclamation, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 65.00 | 1950 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 66.85 | 2005 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.9 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.1 LUFS intégré ; **-37.5 LUFS pendant la parole** (écart 19.6 LU), -34.9 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 17.8 LU, 10e centile 7.2 LU, minimum -2.1 LU.
- Bruitages : -27.0 LUFS intégré. Crêtes : musique -20.9 dBTP, bruitages -6.4 dBTP.
- Durées des mp3 : musique.mp3 69.948 s, bruitages.mp3 69.948 s (vidéo 69.948 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.9 LU (gain +2.7 dB, limiteur 0.1 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.9 LU, crête -1.2 dBFS.
