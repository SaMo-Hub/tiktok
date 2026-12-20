# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol mineur**, **118 bpm**, graine 27, 73.50 s, calcul 19 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-5.37 | 0.00-5.37 | sol mineur | 3 | i i V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 5.37-13.23 | 5.37-13.23 | sol mineur | 4 | i iv V7 i | -4.4 (parole) | 15 notes, 4 hors accord (toutes résolues) |
| 3 | tension | 13.23-17.63 | 13.23-17.63 | sol mineur | 3 | i i V7 | -5.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | comique | 17.63-30.73 | 17.63-30.73 | sib majeur | 7 | I I V/V V7 I IV I | -4.6 (parole) | 31 notes, 7 hors accord (toutes résolues) |
| 5 | comique | 30.73-34.03 | 30.73-34.03 | sib majeur | 2 | I I | -4.6 (parole) | 7 notes, 1 hors accord (toutes résolues) |
| 6 | tension | 34.03-41.83 | 34.03-41.83 | sol mineur | 4 | i i bII V7 | -4.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | calme | 41.83-45.97 | 41.83-45.97 | sib majeur | 2 | I I | -5.1 (parole) | 6 notes, 2 hors accord (toutes résolues) |
| 8 | revelation | 45.97-54.30 | 45.97-54.30 | sib majeur | 4 | vi IV I I | -4.6 (parole) | 10 notes, 0 hors accord (toutes résolues) |
| 9 | enquete | 54.30-60.10 | 54.30-60.10 | sol mineur | 3 | i iv i | -4.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 10 | comique | 60.10-63.00 | 60.10-63.00 | sib majeur | 2 | I I | -4.5 (parole) | 7 notes, 1 hors accord (toutes résolues) |
| 11 | tension | 63.00-70.37 | 63.00-70.37 | sol mineur | 4 | i i bII V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 12 | final | 70.37-73.50 | 70.37-73.50 | sib majeur | 2 | I I | -5.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 1.06 | 32 | stab : accord percuté i (sol mineur) |
| 5.37 | 161 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 13.23 | 397 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 16.50 | 495 | stop : coupe nette, reprise à 17.63 s |
| 16.54 | 496 | stab : accord percuté i (sol mineur) |
| 17.63 | 529 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 30.73 | 922 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 34.03 | 1021 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 41.83 | 1255 | calme (sib majeur) : nappe chaude, basse pizz, vibraphone |
| 45.97 | 1379 | montee : montée de 1.4 s vers 45.97 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 45.97 | 1379 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 54.30 | 1629 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 59.50 | 1785 | stop : coupe nette, reprise à 60.10 s |
| 60.10 | 1803 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 62.95 | 1888 | stop : coupe nette, reprise à 63.05 s |
| 63.00 | 1890 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 63.05 | 1892 | stab : accord percuté V7 (sol mineur) |
| 70.37 | 2111 | final (sib majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 72.88 | 2186 | stab : accord percuté I (sib majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | foule (variante=acclamation, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 1.06 | 32 | ding (hz=1760) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 4.78 | 143 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 8.60 | 258 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 10.40 | 312 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 10.60 | 318 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 10.80 | 324 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 11.50 | 345 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 12.00 | 360 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 12.90 | 387 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 14.00 | 420 | foule (variante=murmure, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 16.54 | 496 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 18.50 | 555 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 20.60 | 618 | whoosh (sens=droite, gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 22.90 | 687 | boing (gain_db=-4) | ressort de dessin animé | -12.0 LU |
| 24.47 | 734 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 25.60 | 768 | whoosh (sens=droite, gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 27.77 | 833 | ding (hz=1568) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 29.40 | 882 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 29.60 | 888 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 32.55 | 976 | ding (hz=2093) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 33.00 | 990 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 33.67 | 1010 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 34.03 | 1021 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 35.11 | 1053 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 37.63 | 1129 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 38.00 | 1140 | tampon | coup de tampon sur un document | -6.0 LU |
| 38.80 | 1164 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 39.40 | 1182 | coulisse (variante=monte, gain_db=-4) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -13.0 LU |
| 41.20 | 1236 | foule (variante=rires, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 45.51 | 1365 | ding (hz=1760) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 46.69 | 1401 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 47.70 | 1431 | foule (variante=acclamation, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 48.60 | 1458 | ding (hz=2093) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 49.60 | 1488 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 49.80 | 1494 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 50.00 | 1500 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 51.23 | 1537 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 52.73 | 1582 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 52.90 | 1587 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 53.03 | 1591 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 53.40 | 1602 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 55.90 | 1677 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 57.20 | 1716 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 59.55 | 1786 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 61.59 | 1848 | ding (hz=1568) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 66.67 | 2000 | papier (variante=froisse) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 67.70 | 2031 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 71.05 | 2132 | foule (variante=rires, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 72.88 | 2186 | ding (hz=2093) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.4 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -24.0 LUFS intégré ; **-24.0 LUFS pendant la parole** (écart 11.6 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 10.2 LU, 10e centile 4.6 LU, minimum -4.4 LU.
- Bruitages : -23.5 LUFS intégré. Crêtes : musique -8.1 dBTP, bruitages 3.0 dBTP.
- Durées des mp3 : musique.mp3 73.500 s, bruitages.mp3 73.500 s (vidéo 73.500 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.3 LU (gain -3.0 dB, limiteur 1.1 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.3 LU, crête -1.0 dBFS.
