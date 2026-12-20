# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **114 bpm**, graine 41, 68.50 s, calcul 18 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-5.54 | 0.00-5.54 | ré mineur | 3 | i i V7 | -4.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 5.54-9.86 | 5.54-9.86 | ré mineur | 2 | i V7 | -4.3 (parole) | 8 notes, 1 hors accord (toutes résolues) |
| 3 | enquete | 9.86-17.33 | 9.86-17.33 | ré mineur | 4 | i i VI V7 | -4.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | comique | 17.33-28.71 | 17.33-28.71 | fa majeur | 6 | I I V/V V7 I I | -4.5 (parole) | 35 notes, 8 hors accord (toutes résolues) |
| 5 | revelation | 28.71-34.83 | 28.71-34.83 | fa majeur | 3 | IV V I | -4.7 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 6 | tension | 34.83-40.09 | 34.83-40.09 | ré mineur | 3 | i i V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | calme | 40.09-46.45 | 40.09-46.45 | fa majeur | 3 | I vi I | -4.6 (parole) | 9 notes, 1 hors accord (toutes résolues) |
| 8 | comique | 46.45-49.55 | 46.45-49.55 | fa majeur | 2 | I I | -4.7 (parole) | 11 notes, 3 hors accord (toutes résolues) |
| 9 | enquete | 49.55-57.28 | 49.55-57.28 | ré mineur | 4 | i i VI V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 10 | tension | 57.28-64.68 | 57.28-64.68 | ré mineur | 4 | i i bII V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 11 | final | 64.68-68.50 | 64.68-68.50 | fa majeur | 2 | I I | -5.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 1.08 | 32 | stab : accord percuté i (ré mineur) |
| 5.54 | 166 | enquête (ré mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 9.40 | 282 | stop : coupe nette, reprise à 9.86 s |
| 9.44 | 283 | stab : accord percuté V7 (ré mineur) |
| 9.86 | 296 | enquête (ré mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 17.33 | 520 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 28.71 | 861 | montee : montée de 1.4 s vers 28.71 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 28.71 | 861 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 34.83 | 1045 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 39.60 | 1188 | stop : coupe nette, reprise à 40.09 s |
| 39.67 | 1190 | stab : accord percuté V7 (ré mineur) |
| 40.09 | 1203 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 46.45 | 1394 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 49.55 | 1486 | enquête (ré mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 49.55 | 1486 | stop : coupe nette, reprise à 49.90 s |
| 57.28 | 1718 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 61.68 | 1850 | stab : accord percuté bII (ré mineur) |
| 64.68 | 1940 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 68.00 | 2040 | stab : accord percuté I (fa majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 1.08 | 32 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 5.14 | 154 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 8.90 | 267 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 9.44 | 283 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 11.70 | 351 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 14.40 | 432 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 19.20 | 576 | whoosh (sens=gauche, gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 21.05 | 632 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 21.60 | 648 | tampon | coup de tampon sur un document | -6.0 LU |
| 24.50 | 735 | ding (hz=1568) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 25.50 | 765 | gratte (gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -14.0 LU |
| 26.00 | 780 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 26.60 | 798 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 27.10 | 813 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 27.53 | 826 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 28.19 | 846 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 28.30 | 849 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 28.40 | 852 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 28.50 | 855 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 31.00 | 930 | foule (variante=murmure, gain_db=-10) | foule : « murmure », « oh », « rires », « acclamation » | -19.0 LU |
| 32.23 | 967 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 33.73 | 1012 | ding (hz=2093) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 35.90 | 1077 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 39.67 | 1190 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 40.09 | 1203 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 41.50 | 1245 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 43.40 | 1302 | ding (hz=1760, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 44.20 | 1326 | ding (hz=1568, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 45.60 | 1368 | boing (gain_db=-4) | ressort de dessin animé | -12.0 LU |
| 46.90 | 1407 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 47.40 | 1422 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 47.90 | 1437 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 51.82 | 1555 | grincement (gain_db=-6) | porte ou trappe qui grince | -14.0 LU |
| 56.70 | 1701 | ding (hz=1760) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 57.40 | 1722 | coulisse (variante=descend, gain_db=-4) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -13.0 LU |
| 61.72 | 1852 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 66.90 | 2007 | whoosh (sens=gauche, gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.4 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.9 LUFS intégré ; **-23.8 LUFS pendant la parole** (écart 11.5 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 10.7 LU, 10e centile 5.2 LU, minimum -5.4 LU.
- Bruitages : -23.4 LUFS intégré. Crêtes : musique -7.2 dBTP, bruitages 0.8 dBTP.
- Durées des mp3 : musique.mp3 68.500 s, bruitages.mp3 68.500 s (vidéo 68.500 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.8 LU (gain -3.0 dB, limiteur 3.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.8 LU, crête -1.4 dBFS.
