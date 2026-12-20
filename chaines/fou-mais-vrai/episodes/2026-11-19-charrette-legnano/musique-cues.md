# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol mineur**, **104 bpm**, graine 35, 70.63 s, calcul 20 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-6.24 | 0.00-6.24 | sol mineur | 3 | i i V7 | -4.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 6.24-11.12 | 6.24-11.12 | sol mineur | 2 | i V7 | -4.3 (parole) | 8 notes, 1 hors accord (toutes résolues) |
| 3 | revelation | 11.12-18.70 | 11.12-18.70 | sib majeur | 4 | IV V iii I | -4.5 (parole) | 11 notes, 0 hors accord (toutes résolues) |
| 4 | tension | 18.70-22.14 | 18.70-22.14 | sol mineur | 2 | i V7 | -4.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | tension | 22.14-33.80 | 22.14-33.80 | sol mineur | 5 | i i bII i V7 | -2.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | enquete | 33.80-37.15 | 33.80-37.15 | sol mineur | 2 | i V7 | -4.6 (parole) | 7 notes, 2 hors accord (toutes résolues) |
| 7 | revelation | 37.15-40.47 | 37.15-40.47 | sib majeur | 2 | IV I | -4.9 (parole) | 4 notes, 0 hors accord (toutes résolues) |
| 8 | comique | 40.47-44.11 | 40.47-44.11 | sib majeur | 2 | I I | -4.6 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 9 | tension | 44.11-54.09 | 44.11-54.09 | sol mineur | 5 | i i bII i V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 10 | comique | 54.09-58.73 | 54.09-58.73 | sib majeur | 2 | I I | -4.5 (parole) | 10 notes, 1 hors accord (toutes résolues) |
| 11 | enquete | 58.73-63.83 | 58.73-63.83 | sol mineur | 3 | i i V7 | -4.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 12 | final | 63.83-70.63 | 63.83-70.63 | sib majeur | 3 | I I I | -4.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 6.24 | 187 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 6.24 | 187 | stab : accord percuté i (sol mineur) |
| 11.12 | 334 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 18.70 | 561 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 20.78 | 623 | stab : accord percuté i (sol mineur) |
| 22.14 | 664 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 32.45 | 974 | stop : coupe nette, reprise à 33.16 s |
| 33.16 | 995 | stab : accord percuté V7 (sol mineur) |
| 33.80 | 1014 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 37.15 | 1114 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 40.47 | 1214 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 44.11 | 1323 | montee : montée de 1.4 s vers 44.11 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 44.11 | 1323 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 50.55 | 1516 | stab : accord percuté bII (sol mineur) |
| 54.09 | 1623 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 56.71 | 1701 | stop : coupe nette, reprise à 57.06 s |
| 58.73 | 1762 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 61.81 | 1854 | stab : accord percuté i (sol mineur) |
| 63.83 | 1915 | final (sib majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 70.17 | 2105 | stab : accord percuté I (sib majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | foule (variante=oh) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 2.18 | 65 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 4.50 | 135 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 5.70 | 171 | foule (variante=acclamation) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 6.24 | 187 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 9.62 | 289 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 13.48 | 404 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 17.04 | 511 | ding (hz=520) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 18.60 | 558 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 18.90 | 567 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 20.78 | 623 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 27.96 | 839 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 29.52 | 886 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 29.98 | 899 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 31.19 | 936 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 31.39 | 942 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 33.16 | 995 | tampon | coup de tampon sur un document | -6.0 LU |
| 35.93 | 1078 | boing | ressort de dessin animé | -8.0 LU |
| 37.05 | 1112 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 39.79 | 1194 | ding (hz=660) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 40.47 | 1214 | foule (variante=murmure) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 43.49 | 1305 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 44.11 | 1323 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 46.65 | 1400 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 48.93 | 1468 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 50.55 | 1516 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 51.39 | 1542 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 53.47 | 1604 | foule (variante=acclamation) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 55.19 | 1656 | foule (variante=oh) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 57.89 | 1737 | tampon | coup de tampon sur un document | -6.0 LU |
| 62.63 | 1879 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 67.07 | 2012 | ding (hz=880) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 70.17 | 2105 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.3 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.3 LUFS intégré ; **-23.3 LUFS pendant la parole** (écart 11.0 LU), -24.8 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 10.2 LU, 10e centile 4.6 LU, minimum -5.3 LU.
- Bruitages : -21.7 LUFS intégré. Crêtes : musique -4.7 dBTP, bruitages -3.3 dBTP.
- Durées des mp3 : musique.mp3 70.630 s, bruitages.mp3 70.630 s (vidéo 70.630 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.9 dBTP**, LRA 2.2 LU (gain -3.2 dB, limiteur -0.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.2 LU, crête -1.9 dBFS.
