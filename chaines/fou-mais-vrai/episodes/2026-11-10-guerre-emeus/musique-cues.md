# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **124 bpm**, graine 71, 73.67 s, calcul 24 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-5.66 | 0.00-5.66 | la mineur | 3 | i VI V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 5.66-15.24 | 5.66-15.24 | la mineur | 5 | i i iv i i | -4.4 (parole) | 22 notes, 7 hors accord (toutes résolues) |
| 3 | comique | 15.24-24.29 | 15.24-24.29 | do majeur | 5 | I vi ii V7 I | -4.4 (parole) | 26 notes, 9 hors accord (toutes résolues) |
| 4 | tension | 24.29-42.49 | 24.29-42.49 | la mineur | 10 | i VI i VI iv iv V7 V7 i VI | -4.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | revelation | 42.49-50.79 | 42.49-50.79 | do majeur | 5 | I V vi IV I | -4.5 (parole) | 12 notes, 1 hors accord (toutes résolues) |
| 6 | calme | 50.79-56.61 | 50.79-56.61 | do majeur | 3 | I IV I | -4.8 (parole) | 9 notes, 3 hors accord (toutes résolues) |
| 7 | comique | 56.61-62.87 | 56.61-62.87 | do majeur | 4 | I vi ii I | -4.5 (parole) | 19 notes, 7 hors accord (toutes résolues) |
| 8 | tension | 62.87-69.05 | 62.87-69.05 | la mineur | 4 | i VI i V7 | -4.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | final | 69.05-73.67 | 69.05-73.67 | do majeur | 3 | I I I | -4.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 2.08 | 62 | stab : accord percuté VI (la mineur) |
| 5.66 | 170 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 10.24 | 307 | stab : accord percuté iv (la mineur) |
| 15.24 | 457 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 19.35 | 580 | stab : accord percuté ii (do majeur) |
| 24.29 | 729 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 34.22 | 1027 | stop : coupe nette, reprise à 34.83 s |
| 38.53 | 1156 | stab : accord percuté V7 (la mineur) |
| 42.49 | 1275 | montee : montée de 1.2 s vers 42.49 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 42.49 | 1275 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 50.79 | 1524 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 53.53 | 1606 | stab : accord percuté IV (do majeur) |
| 56.61 | 1698 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 62.87 | 1886 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 66.02 | 1981 | stop : coupe nette, reprise à 67.15 s |
| 67.85 | 2035 | stab : accord percuté i (la mineur) |
| 69.05 | 2072 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 72.41 | 2172 | stab : accord percuté I (do majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.20 | 6 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 4.08 | 122 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 5.16 | 155 | boing (gain_db=-6) | ressort de dessin animé | -14.0 LU |
| 5.66 | 170 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 10.24 | 307 | foule (variante=murmure, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 14.21 | 426 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 14.24 | 427 | grincement (gain_db=-8) | porte ou trappe qui grince | -16.0 LU |
| 19.35 | 580 | tampon | coup de tampon sur un document | -6.0 LU |
| 22.31 | 669 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 23.57 | 707 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 24.39 | 732 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 28.11 | 843 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 32.41 | 972 | tictac (gain_db=-4) | horloge (tic-tac, 2 par seconde) | -15.0 LU |
| 34.27 | 1028 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 34.42 | 1033 | boing (gain_db=-8) | ressort de dessin animé | -16.0 LU |
| 36.89 | 1107 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 38.53 | 1156 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 40.37 | 1211 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 40.72 | 1222 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 41.99 | 1260 | boing (gain_db=-6) | ressort de dessin animé | -14.0 LU |
| 42.49 | 1275 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 46.11 | 1383 | coulisse (variante=descend, gain_db=-8) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -17.0 LU |
| 46.99 | 1410 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 47.37 | 1421 | gratte (gain_db=-8) | grattage (ticket à gratter, ongle, crayon) | -16.0 LU |
| 52.25 | 1568 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 53.53 | 1606 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 54.41 | 1632 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 57.21 | 1716 | foule (variante=rires, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 58.35 | 1750 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 62.23 | 1867 | foule (variante=acclamation, gain_db=-10) | foule : « murmure », « oh », « rires », « acclamation » | -19.0 LU |
| 62.92 | 1888 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 66.07 | 1982 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 67.85 | 2035 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 70.67 | 2120 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 72.51 | 2175 | tampon | coup de tampon sur un document | -6.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.2 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.6 LUFS intégré ; **-23.6 LUFS pendant la parole** (écart 11.4 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 11.0 LU, 10e centile 6.1 LU, minimum -2.5 LU.
- Bruitages : -24.4 LUFS intégré. Crêtes : musique -6.7 dBTP, bruitages -1.0 dBTP.
- Durées des mp3 : musique.mp3 73.667 s, bruitages.mp3 73.667 s (vidéo 73.667 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-2.3 dBTP**, LRA 2.2 LU (gain -3.1 dB, limiteur -0.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.2 LU, crête -2.4 dBFS.
