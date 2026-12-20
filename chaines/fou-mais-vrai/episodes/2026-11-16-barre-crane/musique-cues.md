# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **104 bpm**, graine 83, 63.90 s, calcul 16 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-6.20 | 0.00-6.20 | la mineur | 3 | i bII V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 6.20-13.70 | 6.20-13.70 | la mineur | 4 | i VI iv i | -4.6 (parole) | 14 notes, 3 hors accord (toutes résolues) |
| 3 | tension | 13.70-18.13 | 13.70-18.13 | la mineur | 2 | i V7 | -5.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | tension | 18.13-22.47 | 18.13-22.47 | la mineur | 2 | i V7 | -4.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | comique | 22.47-29.80 | 22.47-29.80 | do majeur | 4 | I I V/V I | -4.6 (parole) | 16 notes, 4 hors accord (toutes résolues) |
| 6 | comique | 29.80-31.20 | 29.80-31.20 | do majeur | 1 | I | -5.4 (section) | 3 notes, 0 hors accord (toutes résolues) |
| 7 | enquete | 31.20-36.47 | 31.20-36.47 | la mineur | 3 | i VI i | -4.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | tension | 36.47-40.47 | 36.47-40.47 | la mineur | 2 | i V7 | -4.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | revelation | 40.47-46.23 | 40.47-46.23 | do majeur | 3 | vi IV I | -4.7 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 10 | final | 46.23-58.33 | 46.23-58.33 | do majeur | 6 | I I I I I I | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 11 | calme | 58.33-63.90 | 58.33-63.90 | do majeur | 3 | I iii I | -4.9 (parole) | 7 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 6.20 | 186 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 13.70 | 411 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 17.40 | 522 | stab : accord percuté V7 (la mineur) |
| 17.40 | 522 | stop : coupe nette, reprise à 17.75 s |
| 18.13 | 544 | montee : montée de 1.0 s vers 18.13 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 18.13 | 544 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 22.47 | 674 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 29.80 | 894 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 31.20 | 936 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 36.47 | 1094 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 40.47 | 1214 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 40.47 | 1214 | stop : coupe nette, reprise à 40.77 s |
| 40.77 | 1223 | stab : accord percuté vi (do majeur) |
| 46.23 | 1387 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 46.23 | 1387 | montee : montée de 1.4 s vers 46.23 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 58.33 | 1750 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 63.25 | 1898 | stab : accord percuté I (do majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.35 | 10 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 3.70 | 111 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 4.64 | 139 | tampon | coup de tampon sur un document | -6.0 LU |
| 6.20 | 186 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 9.37 | 281 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 12.45 | 374 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 16.58 | 497 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 17.40 | 522 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 18.13 | 544 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 20.83 | 625 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 21.69 | 651 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 22.57 | 677 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 25.40 | 762 | boing | ressort de dessin animé | -8.0 LU |
| 29.00 | 870 | ding (hz=880) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 29.83 | 895 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 31.23 | 937 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 32.37 | 971 | foule (variante=murmure, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 34.11 | 1023 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 35.72 | 1072 | tampon | coup de tampon sur un document | -6.0 LU |
| 36.47 | 1094 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 36.77 | 1103 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 37.95 | 1138 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 38.67 | 1160 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 39.33 | 1180 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 39.89 | 1197 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 40.47 | 1214 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 41.31 | 1239 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 42.37 | 1271 | ding (hz=1046) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 44.07 | 1322 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 45.55 | 1366 | impact (gain_db=-5) | choc sourd + craquement (secousse de caméra) | -10.0 LU |
| 46.23 | 1387 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 49.88 | 1496 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 51.39 | 1542 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 52.05 | 1562 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 57.85 | 1736 | ding (hz=988) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 58.33 | 1750 | whoosh (gain_db=-5) | souffle filé de gauche à droite (panoramique, transition rapide) | -14.0 LU |
| 59.69 | 1791 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 60.70 | 1821 | whoosh (gain_db=-5) | souffle filé de gauche à droite (panoramique, transition rapide) | -14.0 LU |
| 63.25 | 1898 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.5 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.8 LUFS intégré ; **-23.9 LUFS pendant la parole** (écart 11.4 LU), -23.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 10.2 LU, 10e centile 4.6 LU, minimum -4.9 LU.
- Bruitages : -22.7 LUFS intégré. Crêtes : musique -5.5 dBTP, bruitages -1.6 dBTP.
- Durées des mp3 : musique.mp3 63.900 s, bruitages.mp3 63.900 s (vidéo 63.900 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.1 LU (gain -2.9 dB, limiteur 1.2 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 3.2 LU, crête -1.2 dBFS.
