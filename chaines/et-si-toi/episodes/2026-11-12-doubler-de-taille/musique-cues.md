# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol mineur**, **104 bpm**, graine 121, 68.11 s, calcul 19 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-1.71 | 0.00-1.71 | sol mineur | 1 | i | -19.1 (parole) | 2 notes, 0 hors accord (toutes résolues) |
| 2 | revelation | 1.71-7.22 | 1.73-7.50 | sib majeur | 3 | vi IV I | -18.2 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 3 | comique | 7.22-19.35 | 7.50-19.62 | sib majeur | 6 | I vi ii V7 I I | -18.2 (parole) | 24 notes, 4 hors accord (toutes résolues) |
| 4 | enquete | 19.35-24.29 | 19.62-24.23 | sol mineur | 2 | i i | -18.2 (parole) | 10 notes, 2 hors accord (toutes résolues) |
| 5 | revers | 24.29-30.76 | 24.23-30.58 | sol mineur | 3 | i i V7 | -18.5 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 6 | comique | 30.76-36.11 | 30.58-36.35 | sib majeur | 3 | I vi I | -18.4 (parole) | 12 notes, 2 hors accord (toutes résolues) |
| 7 | enquete | 36.11-41.19 | 36.35-40.96 | sol mineur | 2 | i i | -18.4 (parole) | 10 notes, 2 hors accord (toutes résolues) |
| 8 | comique | 41.19-46.85 | 40.96-46.73 | sib majeur | 3 | I vi I | -18.3 (parole) | 12 notes, 2 hors accord (toutes résolues) |
| 9 | tension | 46.85-58.42 | 46.73-58.27 | sol mineur | 5 | i i bII i V7 | -18.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 10 | calme | 58.42-60.84 | 58.27-60.58 | sib majeur | 1 | I | -18.3 (parole) | 3 notes, 1 hors accord (toutes résolues) |
| 11 | tension | 60.84-65.77 | 60.58-65.77 | sol mineur | 3 | i i V7 | -17.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 12 | final | 65.77-68.11 | 65.77-68.11 | sib majeur | 1 | I | -20.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (sol mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 1.73 | 52 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 4.37 | 131 | stab : accord percuté IV (sib majeur) |
| 7.50 | 225 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 19.62 | 588 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 24.23 | 727 | revers (sol mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 24.29 | 729 | stab : accord percuté i (sol mineur) |
| 30.58 | 917 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 36.35 | 1090 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 40.96 | 1229 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 46.73 | 1402 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 58.27 | 1748 | calme (sib majeur) : nappe chaude, basse pizz, vibraphone |
| 58.42 | 1753 | stab : accord percuté I (sib majeur) |
| 60.58 | 1817 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 64.62 | 1938 | montee : montée de 1.2 s vers 64.62 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 65.77 | 1973 | final (sib majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 65.77 | 1973 | stab : accord percuté I (sib majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.15 | 4 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 3.18 | 95 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 4.37 | 131 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 5.46 | 164 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 6.11 | 183 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 6.57 | 197 | pop (gain_db=0) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 9.39 | 282 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 9.49 | 285 | boing (gain_db=-6) | ressort de dessin animé | -14.0 LU |
| 10.49 | 315 | grincement (gain_db=-6) | porte ou trappe qui grince | -14.0 LU |
| 16.08 | 482 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |
| 16.21 | 486 | ding (gain_db=-2) | clochette accordée sur la tonique (idée, bonne réponse) | -10.0 LU |
| 16.23 | 487 | foule (gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 17.39 | 522 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 17.93 | 538 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 18.46 | 554 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 19.35 | 580 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 19.65 | 590 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 20.06 | 602 | coulisse (gain_db=-4) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -13.0 LU |
| 20.37 | 611 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 20.66 | 620 | tampon | coup de tampon sur un document | -6.0 LU |
| 22.41 | 672 | coulisse (gain_db=-8) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -17.0 LU |
| 23.38 | 701 | ding (gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 25.42 | 763 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 26.07 | 782 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 26.27 | 788 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 26.63 | 799 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 26.87 | 806 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 27.32 | 820 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 27.37 | 821 | grincement (gain_db=-4) | porte ou trappe qui grince | -12.0 LU |
| 30.89 | 927 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 30.99 | 930 | sirene (gain_db=-6) | sirène de police au loin (« us » ou « fr ») | -16.0 LU |
| 32.19 | 966 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -7.0 LU |
| 32.29 | 969 | sirene (gain_db=-6) | sirène de police au loin (« us » ou « fr ») | -16.0 LU |
| 34.89 | 1047 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 35.36 | 1061 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 35.82 | 1075 | pop (gain_db=0) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 36.11 | 1083 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 36.41 | 1092 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 37.22 | 1117 | coulisse (gain_db=-4) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -13.0 LU |
| 37.27 | 1118 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 37.82 | 1135 | tampon | coup de tampon sur un document | -6.0 LU |
| 39.48 | 1184 | ding (gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 41.19 | 1236 | clic (gain_db=-2) | clic mécanique (bouton, appareil photo) | -12.0 LU |
| 42.06 | 1262 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 43.13 | 1294 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 44.79 | 1344 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 48.70 | 1461 | whoosh (gain_db=-2) | souffle filé de gauche à droite (panoramique, transition rapide) | -11.0 LU |
| 50.66 | 1520 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 50.96 | 1529 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 51.75 | 1552 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 51.82 | 1555 | coulisse (gain_db=-4) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -13.0 LU |
| 52.55 | 1576 | tampon | coup de tampon sur un document | -6.0 LU |
| 54.22 | 1627 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -15.0 LU |
| 56.89 | 1707 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -12.0 LU |
| 59.83 | 1795 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 63.91 | 1917 | clic (gain_db=-2) | clic mécanique (bouton, appareil photo) | -12.0 LU |
| 64.16 | 1925 | clic (gain_db=-2) | clic mécanique (bouton, appareil photo) | -12.0 LU |
| 65.08 | 1952 | ding (gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.2 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.1 LUFS intégré ; **-37.5 LUFS pendant la parole** (écart 19.4 LU), -34.8 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 16.3 LU, 10e centile 9.0 LU, minimum -3.6 LU.
- Bruitages : -29.8 LUFS intégré. Crêtes : musique -19.1 dBTP, bruitages -9.2 dBTP.
- Durées des mp3 : musique.mp3 68.110 s, bruitages.mp3 68.110 s (vidéo 68.110 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.2 LU (gain +3.0 dB, limiteur 0.7 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 3.2 LU, crête -1.2 dBFS.
