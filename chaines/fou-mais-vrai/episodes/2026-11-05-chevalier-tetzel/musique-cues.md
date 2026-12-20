# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **104 bpm**, graine 23, 65.55 s, calcul 17 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-2.60 | 0.00-2.60 | la mineur | 2 | i V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | comique | 2.60-4.75 | 2.60-4.75 | do majeur | 1 | I | -4.9 (parole) | 5 notes, 1 hors accord (toutes résolues) |
| 3 | comique | 4.75-10.55 | 4.75-10.55 | do majeur | 3 | I I I | -4.4 (parole) | 12 notes, 2 hors accord (toutes résolues) |
| 4 | revelation | 10.55-14.45 | 10.55-14.45 | do majeur | 2 | vi I | -4.8 (parole) | 5 notes, 0 hors accord (toutes résolues) |
| 5 | enquete | 14.45-22.40 | 14.45-22.40 | la mineur | 4 | i i iv i | -4.3 (parole) | 15 notes, 3 hors accord (toutes résolues) |
| 6 | tension | 22.40-29.15 | 22.40-29.15 | la mineur | 3 | i VI V7 | -4.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | comique | 29.15-34.30 | 29.15-34.34 | do majeur | 3 | I I I | -4.4 (parole) | 11 notes, 2 hors accord (toutes résolues) |
| 8 | enquete | 34.50-44.85 | 34.50-44.85 | la mineur | 5 | i i iv i i | -4.4 (parole) | 17 notes, 3 hors accord (toutes résolues) |
| 9 | comique | 44.85-48.25 | 44.85-48.25 | do majeur | 2 | I I | -4.7 (parole) | 8 notes, 2 hors accord (toutes résolues) |
| 10 | enquete | 48.25-51.80 | 48.25-51.80 | la mineur | 2 | i i | -4.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 11 | comique | 51.80-54.85 | 51.80-54.85 | do majeur | 2 | I I | -4.6 (parole) | 7 notes, 1 hors accord (toutes résolues) |
| 12 | tension | 54.85-60.45 | 54.85-60.45 | la mineur | 3 | i VI V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 13 | calme | 60.45-64.90 | 60.45-64.90 | do majeur | 2 | I I | -4.4 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 14 | final | 64.95-65.55 | 64.95-65.55 | do majeur | 1 | I | -7.9 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 2.60 | 78 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 4.75 | 142 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 4.80 | 144 | stab : accord percuté I (do majeur) |
| 10.55 | 316 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 14.45 | 434 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 22.40 | 672 | montee : montée de 1.0 s vers 22.40 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 22.40 | 672 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 28.05 | 842 | stab : accord percuté V7 (la mineur) |
| 29.15 | 874 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 34.30 | 1029 | stop : coupe nette, reprise à 34.50 s |
| 34.50 | 1035 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 34.50 | 1035 | stab : accord percuté i (la mineur) |
| 44.85 | 1346 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 48.25 | 1448 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 51.80 | 1554 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 54.85 | 1646 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 59.97 | 1799 | stab : accord percuté V7 (la mineur) |
| 60.45 | 1814 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 64.90 | 1947 | stop : coupe nette, reprise à 64.95 s |
| 64.95 | 1948 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 65.03 | 1951 | stab : accord percuté I (do majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.95 | 28 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 1.70 | 51 | whoosh (sens=droite, gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 2.04 | 61 | tampon (gain_db=2) | coup de tampon sur un document | -4.0 LU |
| 3.90 | 117 | boing (gain_db=-6) | ressort de dessin animé | -14.0 LU |
| 4.90 | 147 | foule (variante=murmure, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 7.10 | 213 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 8.45 | 253 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 10.50 | 315 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 12.15 | 364 | ding (hz=2200, gain_db=-2) | clochette accordée sur la tonique (idée, bonne réponse) | -10.0 LU |
| 13.15 | 394 | coulisse (variante=monte, gain_db=-4) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -13.0 LU |
| 14.45 | 434 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 14.65 | 440 | pop (gain_db=-3) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 14.85 | 446 | pop (gain_db=-3) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 15.05 | 452 | pop (gain_db=-3) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 15.25 | 458 | pop (gain_db=-3) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 16.00 | 480 | foule (variante=oh, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 18.50 | 555 | boing (gain_db=-6) | ressort de dessin animé | -14.0 LU |
| 21.00 | 630 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 21.93 | 658 | tampon (gain_db=2) | coup de tampon sur un document | -4.0 LU |
| 22.50 | 675 | whoosh (gain_db=-8, duree_s=1.2) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 27.30 | 819 | grincement (gain_db=-6) | porte ou trappe qui grince | -14.0 LU |
| 28.05 | 842 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 30.08 | 902 | impact (gain_db=0) | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 31.35 | 940 | papier (variante=froisse) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 32.30 | 969 | foule (variante=rires, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 34.35 | 1030 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 36.50 | 1095 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 36.60 | 1098 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 36.70 | 1101 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 37.30 | 1119 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 39.15 | 1174 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 42.25 | 1268 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 42.50 | 1275 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 42.75 | 1282 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 42.95 | 1288 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 43.15 | 1294 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 43.35 | 1300 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 45.60 | 1368 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 46.00 | 1380 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 47.45 | 1424 | boing (gain_db=-4) | ressort de dessin animé | -12.0 LU |
| 48.40 | 1452 | papier (variante=feuille, gain_db=-4) | papier : « feuille » (glissé + claquement) ou « froisse » | -12.0 LU |
| 49.30 | 1479 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 50.55 | 1516 | gratte (duree_s=0.4) | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 50.70 | 1521 | gratte (duree_s=0.4) | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 52.00 | 1560 | foule (variante=rires, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 55.00 | 1650 | coulisse (variante=descend, gain_db=-4) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -13.0 LU |
| 57.35 | 1720 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 58.24 | 1747 | impact (gain_db=1) | choc sourd + craquement (secousse de caméra) | -4.0 LU |
| 58.47 | 1754 | impact (gain_db=1) | choc sourd + craquement (secousse de caméra) | -4.0 LU |
| 58.70 | 1761 | impact (gain_db=1) | choc sourd + craquement (secousse de caméra) | -4.0 LU |
| 59.30 | 1779 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 59.97 | 1799 | impact (gain_db=3) | choc sourd + craquement (secousse de caméra) | -2.0 LU |
| 60.10 | 1803 | grincement (gain_db=-4) | porte ou trappe qui grince | -12.0 LU |
| 62.40 | 1872 | clic (gain_db=-6) | clic mécanique (bouton, appareil photo) | -16.0 LU |
| 65.03 | 1951 | ding (hz=1900, gain_db=0) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.3 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.7 LUFS intégré ; **-23.8 LUFS pendant la parole** (écart 11.5 LU), -22.4 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 10.6 LU, 10e centile 4.7 LU, minimum -5.3 LU.
- Bruitages : -21.8 LUFS intégré. Crêtes : musique -7.0 dBTP, bruitages 0.0 dBTP.
- Durées des mp3 : musique.mp3 65.550 s, bruitages.mp3 65.550 s (vidéo 65.550 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 1.2 LU (gain -3.2 dB, limiteur 1.3 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 1.2 LU, crête -1.2 dBFS.
