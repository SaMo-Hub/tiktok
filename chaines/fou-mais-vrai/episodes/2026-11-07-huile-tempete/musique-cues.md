# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **do mineur**, **96 bpm**, graine 83, 73.10 s, calcul 15 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-7.37 | 0.00-7.37 | do mineur | 3 | i bII V7 | -4.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 7.37-18.03 | 7.37-18.03 | do mineur | 5 | i VI iv V7 i | -4.0 (parole) | 15 notes, 3 hors accord (toutes résolues) |
| 3 | silence | 18.03-19.17 | 18.03-19.17 | | | | | |
| 4 | calme | 19.17-27.57 | 19.17-27.57 | mib majeur | 4 | I iii IV I | -4.3 (parole) | 10 notes, 1 hors accord (toutes résolues) |
| 5 | revelation | 27.57-30.77 | 27.57-30.77 | mib majeur | 2 | vi I | -4.6 (parole) | 4 notes, 0 hors accord (toutes résolues) |
| 6 | comique | 30.77-33.23 | 30.77-33.23 | mib majeur | 1 | I | -4.4 (parole) | 5 notes, 1 hors accord (toutes résolues) |
| 7 | tension | 33.23-40.40 | 33.23-40.40 | do mineur | 3 | i bII V7 | -4.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | silence | 40.40-42.03 | 40.40-42.03 | | | | | |
| 9 | enquete | 42.03-52.77 | 42.03-52.77 | do mineur | 5 | i VI iv V7 i | -4.0 (parole) | 15 notes, 3 hors accord (toutes résolues) |
| 10 | comique | 52.77-55.40 | 52.77-55.40 | mib majeur | 1 | I | -4.3 (parole) | 5 notes, 1 hors accord (toutes résolues) |
| 11 | revelation | 55.40-60.00 | 55.40-60.00 | mib majeur | 2 | vi I | -4.3 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 12 | tension | 60.00-63.20 | 60.00-63.20 | do mineur | 2 | i V7 | -4.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 13 | calme | 63.20-68.53 | 63.20-68.53 | mib majeur | 3 | I iii I | -4.6 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 14 | final | 68.53-73.10 | 68.53-73.10 | mib majeur | 2 | I I | -4.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (do mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 2.57 | 77 | stab : accord percuté bII (do mineur) |
| 7.37 | 221 | enquête (do mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 18.03 | 541 | stab : accord percuté i (do mineur) |
| 19.17 | 575 | calme (mib majeur) : nappe chaude, basse pizz, vibraphone |
| 27.57 | 827 | montee : montée de 1.4 s vers 27.57 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 27.57 | 827 | révélation (mib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 30.77 | 923 | comique (mib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 33.23 | 997 | tension (do mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 40.40 | 1212 | stab : accord percuté i (do mineur) |
| 42.03 | 1261 | enquête (do mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 42.03 | 1261 | stab : accord percuté i (do mineur) |
| 52.77 | 1583 | comique (mib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 54.91 | 1647 | stab : accord percuté I (mib majeur) |
| 55.40 | 1662 | révélation (mib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 60.00 | 1800 | stop : coupe nette, reprise à 60.40 s |
| 60.00 | 1800 | tension (do mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 63.20 | 1896 | calme (mib majeur) : nappe chaude, basse pizz, vibraphone |
| 67.10 | 2013 | stab : accord percuté iii (mib majeur) |
| 68.53 | 2056 | final (mib majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 70.10 | 2103 | stab : accord percuté I (mib majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.35 | 10 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 1.48 | 44 | whoosh (sens=gauche, gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 3.66 | 110 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 7.40 | 222 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.64 | 409 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 14.10 | 423 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 16.90 | 507 | whoosh (sens=droite, gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 18.15 | 544 | boing (gain_db=-4) | ressort de dessin animé | -12.0 LU |
| 19.20 | 576 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 21.69 | 651 | ding (hz=1760, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 25.60 | 768 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 26.75 | 802 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 27.57 | 827 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 30.25 | 908 | ding (hz=1568) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 30.80 | 924 | foule (variante=rires, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 33.30 | 999 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 34.94 | 1048 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 35.20 | 1056 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 36.37 | 1091 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 37.50 | 1125 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 40.45 | 1214 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 42.05 | 1262 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 44.75 | 1342 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 49.17 | 1475 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 52.21 | 1566 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 52.77 | 1583 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 55.01 | 1650 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 55.40 | 1662 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 56.47 | 1694 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 57.25 | 1718 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 60.05 | 1802 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 63.25 | 1898 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 67.10 | 2013 | tampon | coup de tampon sur un document | -6.0 LU |
| 70.05 | 2102 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 71.88 | 2156 | whoosh (sens=droite, gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.0 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.5 LUFS intégré ; **-23.5 LUFS pendant la parole** (écart 11.5 LU), -27.6 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 11.1 LU, 10e centile 5.2 LU, minimum -4.9 LU.
- Bruitages : -22.3 LUFS intégré. Crêtes : musique -6.9 dBTP, bruitages -0.5 dBTP.
- Durées des mp3 : musique.mp3 73.100 s, bruitages.mp3 73.100 s (vidéo 73.100 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.8 dBTP**, LRA 2.3 LU (gain -3.4 dB, limiteur -0.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.3 LU, crête -1.8 dBFS.
