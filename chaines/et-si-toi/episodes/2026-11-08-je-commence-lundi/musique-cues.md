# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **104 bpm**, graine 41, 74.19 s, calcul 18 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-3.54 | 0.00-3.46 | la mineur | 2 | i i | -18.8 (parole) | 5 notes, 1 hors accord (toutes résolues) |
| 2 | revelation | 3.54-14.52 | 3.46-14.42 | do majeur | 5 | IV V iii vi I | -18.0 (parole) | 12 notes, 1 hors accord (toutes résolues) |
| 3 | comique | 14.52-27.09 | 14.42-27.09 | do majeur | 6 | I I V/V V7 I I | -18.0 (parole) | 35 notes, 12 hors accord (toutes résolues) |
| 4 | revers | 27.09-36.88 | 27.12-36.88 | la mineur | 5 | i i iv iv V7 | -17.9 (parole) | 9 notes, 0 hors accord (toutes résolues) |
| 5 | enquete | 36.88-49.24 | 36.92-49.04 | la mineur | 6 | i i VI VI iv V7 | -17.9 (parole) | 21 notes, 4 hors accord (toutes résolues) |
| 6 | tension | 49.24-52.33 | 49.04-52.50 | la mineur | 2 | i V7 | -18.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | revelation | 52.33-58.82 | 52.50-58.82 | do majeur | 3 | IV V I | -18.0 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 8 | comique | 58.82-64.54 | 58.85-64.62 | do majeur | 3 | I I I | -18.2 (parole) | 16 notes, 4 hors accord (toutes résolues) |
| 9 | tension | 64.54-69.72 | 64.62-69.72 | la mineur | 3 | i i V7 | -17.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 10 | final | 69.72-74.19 | 69.72-74.19 | do majeur | 2 | I I | -18.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (la mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 2.84 | 85 | stab : accord percuté i (la mineur) |
| 3.46 | 104 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 14.42 | 433 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 27.12 | 813 | revers (la mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 36.92 | 1108 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 49.04 | 1471 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 52.33 | 1570 | stab : accord percuté V7 (la mineur) |
| 52.50 | 1575 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 58.85 | 1765 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 61.42 | 1843 | stab : accord percuté I (do majeur) |
| 64.62 | 1938 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 68.65 | 2060 | montee : montée de 1.2 s vers 68.65 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 69.72 | 2092 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.35 | 10 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 2.84 | 85 | tampon | coup de tampon sur un document | -6.0 LU |
| 3.59 | 108 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 5.10 | 153 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 5.24 | 157 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 5.67 | 170 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 8.41 | 252 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 8.76 | 263 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 9.39 | 282 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 10.10 | 303 | tampon (gain_db=-4) | coup de tampon sur un document | -10.0 LU |
| 13.11 | 393 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 14.62 | 439 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 15.09 | 453 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 15.29 | 459 | tampon | coup de tampon sur un document | -6.0 LU |
| 18.20 | 546 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 18.97 | 569 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 21.27 | 638 | boing | ressort de dessin animé | -8.0 LU |
| 23.07 | 692 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 23.93 | 718 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 25.48 | 764 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 26.29 | 789 | foule (variante=rires, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 27.19 | 816 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 27.66 | 830 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 27.86 | 836 | tampon | coup de tampon sur un document | -6.0 LU |
| 29.13 | 874 | ding (hz=1760) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 30.20 | 906 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 32.09 | 963 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 32.74 | 982 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 33.20 | 996 | grincement | porte ou trappe qui grince | -8.0 LU |
| 36.20 | 1086 | tampon | coup de tampon sur un document | -6.0 LU |
| 36.98 | 1109 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 37.45 | 1124 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 37.68 | 1130 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 37.91 | 1137 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 38.11 | 1143 | tampon | coup de tampon sur un document | -6.0 LU |
| 39.24 | 1177 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 40.16 | 1205 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 41.16 | 1235 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 41.69 | 1251 | tampon | coup de tampon sur un document | -6.0 LU |
| 42.19 | 1266 | tampon | coup de tampon sur un document | -6.0 LU |
| 42.70 | 1281 | tampon | coup de tampon sur un document | -6.0 LU |
| 43.10 | 1293 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 47.99 | 1440 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 50.95 | 1528 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 51.20 | 1536 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 53.67 | 1610 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 54.47 | 1634 | tampon | coup de tampon sur un document | -6.0 LU |
| 55.19 | 1656 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 55.52 | 1666 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 55.75 | 1672 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 56.08 | 1682 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 56.30 | 1689 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 56.63 | 1699 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 56.94 | 1708 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 57.27 | 1718 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 57.60 | 1728 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 60.71 | 1821 | bip (duree_s=0.14, gain_db=-6) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -10.0 LU |
| 60.97 | 1829 | bip (duree_s=0.14, gain_db=-6) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -10.0 LU |
| 61.23 | 1837 | bip (duree_s=0.14, gain_db=-6) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -10.0 LU |
| 61.49 | 1845 | bip (duree_s=0.14, gain_db=-6) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -10.0 LU |
| 61.75 | 1852 | bip (duree_s=0.14, gain_db=-6) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -10.0 LU |
| 63.94 | 1918 | foule (variante=oh) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 65.11 | 1953 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 65.79 | 1974 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 68.64 | 2059 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 69.28 | 2078 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 69.92 | 2098 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 70.78 | 2123 | foule (variante=murmure, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.9 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.1 LUFS intégré ; **-37.4 LUFS pendant la parole** (écart 19.5 LU), -35.6 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.9 LU, 10e centile 6.1 LU, minimum -2.9 LU.
- Bruitages : -26.6 LUFS intégré. Crêtes : musique -19.0 dBTP, bruitages -4.3 dBTP.
- Durées des mp3 : musique.mp3 74.186 s, bruitages.mp3 74.186 s (vidéo 74.186 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.4 LU (gain +2.6 dB, limiteur 1.5 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 3.4 LU, crête -1.2 dBFS.
