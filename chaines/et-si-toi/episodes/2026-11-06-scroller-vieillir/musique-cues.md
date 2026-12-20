# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **104 bpm**, graine 73, 63.42 s, calcul 30 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-2.77 | 0.00-2.88 | la mineur | 2 | i i | -18.8 (parole) | 4 notes, 0 hors accord (toutes résolues) |
| 2 | revelation | 2.77-10.87 | 2.88-10.96 | do majeur | 4 | IV V iii I | -18.8 (parole) | 8 notes, 0 hors accord (toutes résolues) |
| 3 | enquete | 10.87-28.48 | 10.96-28.27 | la mineur | 8 | i iv V7 i VI iv V7 i | -18.8 (parole) | 29 notes, 4 hors accord (toutes résolues) |
| 4 | revers | 28.48-35.04 | 28.27-35.19 | la mineur | 3 | i i V7 | -18.8 (parole) | 9 notes, 0 hors accord (toutes résolues) |
| 5 | comique | 35.04-47.49 | 35.19-47.31 | do majeur | 6 | I I V/V V7 I I | -18.9 (parole) | 25 notes, 5 hors accord (toutes résolues) |
| 6 | calme | 47.49-50.53 | 47.31-50.77 | do majeur | 2 | I I | -19.6 (parole) | 4 notes, 0 hors accord (toutes résolues) |
| 7 | tension | 50.53-60.98 | 50.77-60.98 | la mineur | 5 | i bII i bII V7 | -18.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | final | 60.98-63.42 | 60.98-63.42 | do majeur | 1 | I | -20.1 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (la mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 2.88 | 87 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 10.96 | 329 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 28.27 | 848 | revers (la mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 29.73 | 892 | stab : accord percuté i (la mineur) |
| 35.19 | 1056 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 47.31 | 1419 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 50.53 | 1516 | stab : accord percuté I (do majeur) |
| 50.77 | 1523 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 60.98 | 1829 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 60.98 | 1829 | montee : montée de 1.2 s vers 60.98 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 1.77 | 53 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 2.30 | 69 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 3.63 | 109 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 3.83 | 115 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 5.10 | 153 | tampon | coup de tampon sur un document | -6.0 LU |
| 6.07 | 182 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 7.20 | 216 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 8.37 | 251 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 9.50 | 285 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 9.60 | 288 | boing (gain_db=-6) | ressort de dessin animé | -14.0 LU |
| 10.87 | 326 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 11.17 | 335 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 11.87 | 356 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 13.47 | 404 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 15.80 | 474 | tictac (duree_s=1.59, gain_db=-2) | horloge (tic-tac, 2 par seconde) | -13.0 LU |
| 17.23 | 517 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 18.27 | 548 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 19.43 | 583 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 19.73 | 592 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 20.43 | 613 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 21.30 | 639 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 22.40 | 672 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 24.67 | 740 | coulisse (variante=monte, gain_db=-6) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -15.0 LU |
| 25.40 | 762 | ding (gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 25.90 | 777 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 27.13 | 814 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 27.23 | 817 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 28.50 | 855 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 29.73 | 892 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 32.10 | 963 | grincement (gain_db=-8) | porte ou trappe qui grince | -16.0 LU |
| 33.13 | 994 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 34.20 | 1026 | tampon | coup de tampon sur un document | -6.0 LU |
| 35.04 | 1051 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 35.34 | 1060 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 36.04 | 1081 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 38.07 | 1142 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 39.77 | 1193 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 40.93 | 1228 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 42.67 | 1280 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 43.17 | 1295 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 44.57 | 1337 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 44.97 | 1349 | foule (variante=rires, duree_s=1.8, gain_db=-12) | foule : « murmure », « oh », « rires », « acclamation » | -21.0 LU |
| 46.17 | 1385 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 48.50 | 1455 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 48.90 | 1467 | ding (gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 49.10 | 1473 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 49.63 | 1489 | tampon | coup de tampon sur un document | -6.0 LU |
| 50.53 | 1516 | tictac (duree_s=0.1, gain_db=-5) | horloge (tic-tac, 2 par seconde) | -16.0 LU |
| 51.26 | 1538 | tictac (duree_s=0.1, gain_db=-5) | horloge (tic-tac, 2 par seconde) | -16.0 LU |
| 52.00 | 1560 | tictac (duree_s=0.1, gain_db=-5) | horloge (tic-tac, 2 par seconde) | -16.0 LU |
| 52.73 | 1582 | tictac (duree_s=0.1, gain_db=-5) | horloge (tic-tac, 2 par seconde) | -16.0 LU |
| 53.46 | 1604 | tictac (duree_s=0.1, gain_db=-5) | horloge (tic-tac, 2 par seconde) | -16.0 LU |
| 54.20 | 1626 | tictac (duree_s=0.1, gain_db=-5) | horloge (tic-tac, 2 par seconde) | -16.0 LU |
| 54.93 | 1648 | tictac (duree_s=0.1, gain_db=-1) | horloge (tic-tac, 2 par seconde) | -12.0 LU |
| 55.66 | 1670 | tictac (duree_s=0.1, gain_db=-1) | horloge (tic-tac, 2 par seconde) | -12.0 LU |
| 56.10 | 1683 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 56.40 | 1692 | tictac (duree_s=0.1, gain_db=-1) | horloge (tic-tac, 2 par seconde) | -12.0 LU |
| 57.13 | 1714 | tictac (duree_s=0.1, gain_db=-1) | horloge (tic-tac, 2 par seconde) | -12.0 LU |
| 57.17 | 1715 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 57.73 | 1732 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 58.55 | 1757 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 59.83 | 1795 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 60.93 | 1828 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 61.97 | 1859 | ding (gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 62.69 | 1881 | whoosh (gain_db=-2) | souffle filé de gauche à droite (panoramique, transition rapide) | -11.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.7 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.9 LUFS intégré ; **-38.3 LUFS pendant la parole** (écart 19.6 LU), -36.3 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 15.5 LU, 10e centile 7.8 LU, minimum -3.9 LU.
- Bruitages : -29.8 LUFS intégré. Crêtes : musique -21.1 dBTP, bruitages -6.7 dBTP.
- Durées des mp3 : musique.mp3 63.424 s, bruitages.mp3 63.424 s (vidéo 63.424 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.0 LU (gain +3.8 dB, limiteur 1.7 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.0 LU, crête -1.2 dBFS.
