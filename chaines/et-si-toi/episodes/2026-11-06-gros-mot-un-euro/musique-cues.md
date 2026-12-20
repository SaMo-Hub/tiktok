# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol mineur**, **108 bpm**, graine 61, 66.68 s, calcul 16 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-3.27 | 0.00-3.33 | sib majeur | 2 | I I | -18.6 (parole) | 7 notes, 2 hors accord (toutes résolues) |
| 2 | revelation | 3.27-9.53 | 3.33-9.44 | sib majeur | 3 | I V I | -18.6 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 3 | enquete | 9.53-20.81 | 9.44-20.56 | sol mineur | 5 | i VI iv V7 i | -18.5 (parole) | 22 notes, 8 hors accord (toutes résolues) |
| 4 | comique | 20.81-35.79 | 20.56-35.56 | sib majeur | 7 | I I V7 V7 V7 V7 I | -18.5 (parole) | 36 notes, 8 hors accord (toutes résolues) |
| 5 | revers | 35.79-43.98 | 35.56-43.89 | sol mineur | 4 | i VII VI V7 | -18.2 (parole) | 9 notes, 0 hors accord (toutes résolues) |
| 6 | mystere | 43.98-48.89 | 43.89-48.89 | sol mineur | 3 | i i V7 | -18.6 (parole) | 7 notes, 2 hors accord (toutes résolues) |
| 7 | calme | 48.89-58.39 | 48.89-58.33 | sib majeur | 5 | I iii IV I I | -18.7 (parole) | 12 notes, 1 hors accord (toutes résolues) |
| 8 | tension | 58.39-64.03 | 58.33-64.03 | sol mineur | 3 | i bII V7 | -18.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | final | 64.03-66.68 | 64.03-66.68 | sib majeur | 2 | I I | -19.5 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 3.33 | 100 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 9.44 | 283 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 20.56 | 617 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 35.56 | 1067 | revers (sol mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 43.89 | 1317 | mystère (sol mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 47.93 | 1438 | stab : accord percuté i (sol mineur) |
| 48.89 | 1467 | stab : accord percuté V7 (sol mineur) |
| 48.89 | 1467 | calme (sib majeur) : nappe chaude, basse pizz, vibraphone |
| 58.33 | 1750 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 64.03 | 1921 | final (sib majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 64.03 | 1921 | montee : montée de 1.2 s vers 64.03 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.00 | 0 | klaxon (duree_s=0.55, gain_db=-3) | klaxon de voiture (bouchons, queue de poisson) ; « duree_s » | -10.0 LU |
| 0.03 | 1 | bip (duree_s=0.3) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 2.30 | 69 | klaxon (duree_s=0.35, gain_db=-8, pan=0.6) | klaxon de voiture (bouchons, queue de poisson) ; « duree_s » | -15.0 LU |
| 3.27 | 98 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 4.30 | 129 | tampon | coup de tampon sur un document | -6.0 LU |
| 5.50 | 165 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 8.40 | 252 | coulisse (variante=monte, gain_db=-4) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -13.0 LU |
| 9.53 | 286 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 10.13 | 304 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 10.33 | 310 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 10.67 | 320 | ding (gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 11.63 | 349 | whoosh (pan=0.5) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 12.53 | 376 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 13.07 | 392 | bip (duree_s=0.32) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 14.83 | 445 | klaxon (duree_s=0.6, gain_db=-2) | klaxon de voiture (bouchons, queue de poisson) ; « duree_s » | -9.0 LU |
| 16.07 | 482 | bip (duree_s=0.24) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 16.37 | 491 | bip (duree_s=0.24) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 16.67 | 500 | bip (duree_s=0.24) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 18.37 | 551 | coulisse (variante=descend, gain_db=-4) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -13.0 LU |
| 20.80 | 624 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 21.40 | 642 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 21.60 | 648 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 21.93 | 658 | ding (gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 25.50 | 765 | bip (duree_s=0.3) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 26.53 | 796 | bip (duree_s=0.3) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 27.00 | 810 | ding (gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 29.67 | 890 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 31.63 | 949 | coulisse (variante=descend, gain_db=-4) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -13.0 LU |
| 32.80 | 984 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 34.03 | 1021 | bip (duree_s=0.32) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 34.53 | 1036 | tampon | coup de tampon sur un document | -6.0 LU |
| 35.80 | 1074 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 36.40 | 1092 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 36.60 | 1098 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 36.93 | 1108 | ding (gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -16.0 LU |
| 40.20 | 1206 | boing (gain_db=-6) | ressort de dessin animé | -14.0 LU |
| 41.37 | 1241 | bip (duree_s=0.14) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 41.57 | 1247 | bip (duree_s=0.14) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 41.73 | 1252 | bip (duree_s=0.14) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 41.93 | 1258 | bip (duree_s=0.14) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 42.13 | 1264 | bip (duree_s=0.14) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 42.30 | 1269 | bip (duree_s=0.14) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 42.50 | 1275 | bip (duree_s=0.14) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 43.03 | 1291 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 43.97 | 1319 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 45.67 | 1370 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 47.93 | 1438 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 48.90 | 1467 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 50.70 | 1521 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -13.0 LU |
| 56.83 | 1705 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 60.43 | 1813 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 61.27 | 1838 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 64.07 | 1922 | bip (duree_s=0.34) | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 65.57 | 1967 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.3 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -37.0 LUFS intégré ; **-38.0 LUFS pendant la parole** (écart 19.7 LU), -34.5 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 17.8 LU, 10e centile 9.7 LU, minimum 2.1 LU.
- Bruitages : -26.5 LUFS intégré. Crêtes : musique -18.2 dBTP, bruitages -9.2 dBTP.
- Durées des mp3 : musique.mp3 66.682 s, bruitages.mp3 66.682 s (vidéo 66.682 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.1 LU (gain +3.5 dB, limiteur 1.3 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.1 LU, crête -1.2 dBFS.
