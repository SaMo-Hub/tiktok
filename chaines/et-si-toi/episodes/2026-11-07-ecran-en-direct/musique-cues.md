# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol mineur**, **104 bpm**, graine 63, 64.10 s, calcul 16 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-4.46 | 0.00-4.62 | sol mineur | 2 | i i | -18.3 (parole) | 6 notes, 1 hors accord (toutes résolues) |
| 2 | revelation | 4.46-13.41 | 4.62-13.27 | sib majeur | 4 | IV V iii I | -17.9 (parole) | 10 notes, 0 hors accord (toutes résolues) |
| 3 | enquete | 13.41-21.29 | 13.27-21.35 | sol mineur | 4 | i i VI V7 | -18.0 (parole) | 17 notes, 5 hors accord (toutes résolues) |
| 4 | comique | 21.29-33.28 | 21.35-33.46 | sib majeur | 6 | I IV I V7 I I | -17.9 (parole) | 27 notes, 4 hors accord (toutes résolues) |
| 5 | revers | 33.28-43.23 | 33.46-43.23 | sol mineur | 5 | i iv i iv V7 | -17.6 (parole) | 13 notes, 1 hors accord (toutes résolues) |
| 6 | tension | 43.23-48.04 | 43.27-47.88 | sol mineur | 2 | i V7 | -17.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | revelation | 48.04-55.59 | 47.88-55.38 | sib majeur | 4 | IV V iii I | -18.1 (parole) | 9 notes, 0 hors accord (toutes résolues) |
| 8 | tension | 55.59-59.54 | 55.38-59.54 | sol mineur | 2 | i V7 | -18.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | final | 59.54-64.10 | 59.54-64.10 | sib majeur | 2 | I I | -18.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (sol mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 4.46 | 134 | stab : accord percuté i (sol mineur) |
| 4.62 | 138 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 13.27 | 398 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 20.18 | 605 | stab : accord percuté VI (sol mineur) |
| 21.35 | 640 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 33.46 | 1004 | revers (sol mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 43.27 | 1298 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 47.88 | 1437 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 48.79 | 1464 | stab : accord percuté IV (sib majeur) |
| 55.38 | 1662 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 58.27 | 1748 | montee : montée de 1.1 s vers 58.27 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 59.54 | 1786 | final (sib majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 3.11 | 93 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 3.85 | 116 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 6.25 | 188 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 8.25 | 248 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 8.93 | 268 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 9.57 | 287 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 10.20 | 306 | tampon | coup de tampon sur un document | -6.0 LU |
| 13.45 | 404 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 13.75 | 412 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 13.90 | 417 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 18.30 | 549 | grincement | porte ou trappe qui grince | -8.0 LU |
| 20.20 | 606 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 21.33 | 640 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 21.63 | 649 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 21.78 | 653 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 24.65 | 740 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 25.72 | 772 | tampon | coup de tampon sur un document | -6.0 LU |
| 26.90 | 807 | foule (variante=acclamation) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 28.10 | 843 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 29.30 | 879 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 32.40 | 972 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 32.53 | 976 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 32.66 | 980 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 33.32 | 1000 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 33.62 | 1009 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 33.77 | 1013 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 37.40 | 1122 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 38.45 | 1154 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 39.20 | 1176 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 41.00 | 1230 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 41.60 | 1248 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 42.47 | 1274 | tampon | coup de tampon sur un document | -6.0 LU |
| 43.90 | 1317 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 46.55 | 1396 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 47.40 | 1422 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 48.60 | 1458 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 53.65 | 1610 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 55.75 | 1672 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 57.56 | 1727 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 58.45 | 1754 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 60.20 | 1806 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.8 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -36.9 LUFS intégré ; **-37.2 LUFS pendant la parole** (écart 19.4 LU), -35.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 17.9 LU, 10e centile 6.0 LU, minimum -3.4 LU.
- Bruitages : -26.6 LUFS intégré. Crêtes : musique -20.6 dBTP, bruitages -4.9 dBTP.
- Durées des mp3 : musique.mp3 64.099 s, bruitages.mp3 64.099 s (vidéo 64.099 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.2 LU (gain +2.6 dB, limiteur 1.4 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.2 LU, crête -1.3 dBFS.
