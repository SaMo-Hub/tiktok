# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **104 bpm**, graine 77, 66.87 s, calcul 70 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-2.40 | 0.00-2.40 | la mineur | 1 | i | -4.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | comique | 2.40-6.00 | 2.40-6.00 | do majeur | 2 | I I | -4.5 (parole) | 7 notes, 2 hors accord (toutes résolues) |
| 3 | enquete | 6.00-14.20 | 6.00-14.20 | la mineur | 4 | i VI iv i | -4.3 (parole) | 15 notes, 3 hors accord (toutes résolues) |
| 4 | tension | 14.20-21.80 | 14.20-21.80 | la mineur | 4 | i bII i V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | tension | 21.80-27.40 | 21.80-27.40 | la mineur | 3 | i bII V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | comique | 27.40-34.70 | 27.40-34.70 | do majeur | 4 | I I V7 I | -4.5 (parole) | 17 notes, 4 hors accord (toutes résolues) |
| 7 | enquete | 34.70-39.10 | 34.70-39.10 | la mineur | 2 | i i | -4.4 (parole) | 8 notes, 1 hors accord (toutes résolues) |
| 8 | revelation | 39.10-47.80 | 39.10-47.80 | do majeur | 4 | IV V iii I | -4.5 (parole) | 11 notes, 0 hors accord (toutes résolues) |
| 9 | comique | 47.80-54.30 | 47.80-54.30 | do majeur | 3 | I I I | -4.3 (parole) | 14 notes, 4 hors accord (toutes résolues) |
| 10 | calme | 54.30-62.80 | 54.30-62.80 | do majeur | 4 | I iii IV I | -4.6 (parole) | 12 notes, 2 hors accord (toutes résolues) |
| 11 | final | 62.80-66.87 | 62.80-66.87 | do majeur | 2 | I I | -5.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 2.06 | 62 | stab : accord percuté i (la mineur) |
| 2.40 | 72 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 5.16 | 155 | stab : accord percuté I (do majeur) |
| 6.00 | 180 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 9.86 | 296 | stab : accord percuté VI (la mineur) |
| 14.20 | 426 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 15.84 | 475 | stab : accord percuté i (la mineur) |
| 21.80 | 654 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 25.14 | 754 | stab : accord percuté bII (la mineur) |
| 26.78 | 803 | stab : accord percuté V7 (la mineur) |
| 27.40 | 822 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 34.70 | 1041 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 39.10 | 1173 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 39.18 | 1175 | stop : coupe nette, reprise à 39.48 s |
| 40.92 | 1228 | stab : accord percuté IV (do majeur) |
| 47.80 | 1434 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 54.30 | 1629 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 56.69 | 1701 | stop : coupe nette, reprise à 57.04 s |
| 62.80 | 1884 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 66.26 | 1988 | montee : montée de 1.0 s vers 66.26 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 2.06 | 62 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 2.11 | 63 | foule (variante=acclamation, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 4.00 | 120 | boing | ressort de dessin animé | -8.0 LU |
| 5.16 | 155 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 6.20 | 186 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 9.86 | 296 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 10.90 | 327 | grincement | porte ou trappe qui grince | -8.0 LU |
| 13.64 | 409 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 18.00 | 540 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 18.46 | 554 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 19.10 | 573 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 21.06 | 632 | ding (hz=1400) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 25.14 | 754 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 26.78 | 803 | foule (variante=oh) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 30.01 | 900 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 32.44 | 973 | foule (variante=acclamation, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 33.30 | 999 | boing | ressort de dessin animé | -8.0 LU |
| 35.58 | 1067 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 36.60 | 1098 | grincement | porte ou trappe qui grince | -8.0 LU |
| 37.22 | 1117 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 38.16 | 1145 | foule (variante=acclamation, gain_db=-5) | foule : « murmure », « oh », « rires », « acclamation » | -14.0 LU |
| 39.10 | 1173 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 40.92 | 1228 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 41.19 | 1236 | tampon | coup de tampon sur un document | -6.0 LU |
| 42.65 | 1280 | impact (gain_db=-5) | choc sourd + craquement (secousse de caméra) | -10.0 LU |
| 45.59 | 1368 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 47.35 | 1420 | foule (variante=rires, gain_db=-5) | foule : « murmure », « oh », « rires », « acclamation » | -14.0 LU |
| 48.67 | 1460 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 51.19 | 1536 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 53.23 | 1597 | ding (hz=1200) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 55.55 | 1666 | ding (hz=1600) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 56.69 | 1701 | boing | ressort de dessin animé | -8.0 LU |
| 58.11 | 1743 | tampon | coup de tampon sur un document | -6.0 LU |
| 61.09 | 1833 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 63.53 | 1906 | grincement (gain_db=-4) | porte ou trappe qui grince | -12.0 LU |
| 66.45 | 1994 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.3 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.6 LUFS intégré ; **-23.6 LUFS pendant la parole** (écart 11.4 LU), -26.5 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 10.4 LU, 10e centile 4.8 LU, minimum -2.5 LU.
- Bruitages : -22.8 LUFS intégré. Crêtes : musique -7.7 dBTP, bruitages -3.4 dBTP.
- Durées des mp3 : musique.mp3 66.870 s, bruitages.mp3 66.870 s (vidéo 66.870 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.8 dBTP**, LRA 1.7 LU (gain -3.2 dB, limiteur -0.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 1.8 LU, crête -1.8 dBFS.
