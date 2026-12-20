# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol mineur**, **116 bpm**, graine 15, 68.16 s, calcul 16 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-4.70 | 0.00-4.70 | sol mineur | 3 | i VI V7 | -4.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | comique | 4.70-13.62 | 4.70-13.62 | sib majeur | 5 | I vi ii V7 I | -4.4 (parole) | 20 notes, 1 hors accord (toutes résolues) |
| 3 | enquete | 13.62-22.74 | 13.62-22.74 | sol mineur | 5 | i i iv i i | -4.3 (parole) | 20 notes, 6 hors accord (toutes résolues) |
| 4 | tension | 22.74-25.18 | 22.74-25.18 | sol mineur | 2 | i V7 | -4.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | enquete | 25.18-35.66 | 25.18-35.66 | sol mineur | 5 | i i iv i i | -4.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | revelation | 35.66-45.70 | 35.66-45.70 | sib majeur | 5 | I V vi IV I | -4.4 (parole) | 11 notes, 0 hors accord (toutes résolues) |
| 7 | comique | 45.70-57.30 | 45.70-57.30 | sib majeur | 6 | I vi ii V7 I I | -4.2 (parole) | 26 notes, 3 hors accord (toutes résolues) |
| 8 | calme | 57.30-63.12 | 57.30-63.12 | sib majeur | 3 | I iii I | -4.6 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 9 | final | 63.12-68.16 | 63.12-68.16 | sib majeur | 3 | I I I | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 4.70 | 141 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 4.70 | 141 | stab : accord percuté I (sib majeur) |
| 10.30 | 309 | stop : coupe nette, reprise à 11.40 s |
| 11.40 | 342 | stab : accord percuté V7 (sib majeur) |
| 13.62 | 409 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 22.74 | 682 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 24.76 | 743 | stab : accord percuté i (sol mineur) |
| 25.18 | 755 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 35.66 | 1070 | montee : montée de 1.4 s vers 35.66 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 35.66 | 1070 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 45.70 | 1371 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 50.10 | 1503 | stab : accord percuté ii (sib majeur) |
| 53.18 | 1595 | stop : coupe nette, reprise à 54.30 s |
| 56.06 | 1682 | stab : accord percuté I (sib majeur) |
| 57.30 | 1719 | calme (sib majeur) : nappe chaude, basse pizz, vibraphone |
| 63.12 | 1894 | final (sib majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 3.78 | 113 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 4.26 | 128 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 4.80 | 144 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 6.44 | 193 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 10.08 | 302 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 11.16 | 335 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 11.58 | 347 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 12.96 | 389 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 13.24 | 397 | foule (variante=acclamation, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 16.74 | 502 | boing (gain_db=-4) | ressort de dessin animé | -12.0 LU |
| 17.20 | 516 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 18.26 | 548 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 22.48 | 674 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 24.76 | 743 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 25.18 | 755 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 30.16 | 905 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 31.82 | 955 | clic (gain_db=-4) | clic mécanique (bouton, appareil photo) | -14.0 LU |
| 32.28 | 968 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 34.98 | 1049 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 39.54 | 1186 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 41.94 | 1258 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 46.82 | 1405 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 48.46 | 1454 | papier (variante=froisse) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 50.10 | 1503 | foule (variante=oh, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 51.06 | 1532 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 53.18 | 1595 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 56.06 | 1682 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 56.72 | 1702 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 57.30 | 1719 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 60.06 | 1802 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 65.68 | 1970 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.2 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.7 LUFS intégré ; **-23.7 LUFS pendant la parole** (écart 11.5 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 11.2 LU, 10e centile 5.5 LU, minimum -4.9 LU.
- Bruitages : -23.1 LUFS intégré. Crêtes : musique -5.9 dBTP, bruitages -5.5 dBTP.
- Durées des mp3 : musique.mp3 68.160 s, bruitages.mp3 68.160 s (vidéo 68.160 s).
- Mélange `mix-ecoute.mp3` : **-15.0 LUFS**, true peak **-1.7 dBTP**, LRA 1.3 LU (gain -3.1 dB, limiteur -0.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 1.3 LU, crête -1.7 dBFS.
