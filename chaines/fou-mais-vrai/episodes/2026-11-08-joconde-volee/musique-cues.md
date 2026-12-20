# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **104 bpm**, graine 57, 68.90 s, calcul 24 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-5.78 | 0.00-5.78 | la mineur | 3 | i VI V7 | -4.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 5.78-15.74 | 5.78-15.74 | la mineur | 5 | i iv V7 i i | -3.9 (parole) | 16 notes, 2 hors accord (toutes résolues) |
| 3 | tension | 15.74-19.64 | 15.74-19.64 | la mineur | 2 | i V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | comique | 19.64-23.44 | 19.64-23.44 | do majeur | 2 | I I | -4.1 (parole) | 9 notes, 4 hors accord (toutes résolues) |
| 5 | revelation | 23.44-31.60 | 23.44-31.60 | do majeur | 4 | IV V iii I | -4.2 (parole) | 12 notes, 2 hors accord (toutes résolues) |
| 6 | enquete | 31.60-37.64 | 31.60-37.64 | la mineur | 3 | i iv i | -3.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | calme | 37.64-44.38 | 37.64-44.38 | do majeur | 3 | I vi I | -4.4 (parole) | 9 notes, 1 hors accord (toutes résolues) |
| 8 | tension | 44.38-51.81 | 44.38-51.81 | la mineur | 4 | i VI i V7 | -4.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | comique | 51.81-59.21 | 51.81-59.21 | do majeur | 4 | I I V7 I | -4.0 (parole) | 18 notes, 6 hors accord (toutes résolues) |
| 10 | comique | 59.21-64.27 | 59.21-64.27 | do majeur | 3 | I I I | -4.1 (parole) | 12 notes, 4 hors accord (toutes résolues) |
| 11 | final | 64.27-68.90 | 64.27-68.90 | do majeur | 2 | I I | -4.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 4.32 | 130 | stab : accord percuté VI (la mineur) |
| 5.78 | 173 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 14.86 | 446 | stab : accord percuté i (la mineur) |
| 15.60 | 468 | stop : coupe nette, reprise à 15.74 s |
| 15.74 | 472 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 19.64 | 589 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 23.44 | 703 | montee : montée de 1.4 s vers 23.44 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 23.44 | 703 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 31.60 | 948 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 37.20 | 1116 | stab : accord percuté i (la mineur) |
| 37.64 | 1129 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 44.38 | 1331 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 49.95 | 1498 | stab : accord percuté i (la mineur) |
| 51.81 | 1554 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 55.40 | 1662 | stop : coupe nette, reprise à 55.55 s |
| 55.55 | 1666 | stab : accord percuté I (do majeur) |
| 59.21 | 1776 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 63.71 | 1911 | stab : accord percuté I (do majeur) |
| 64.27 | 1928 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 68.45 | 2054 | stab : accord percuté I (do majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | foule (variante=murmure, gain_db=-10) | foule : « murmure », « oh », « rires », « acclamation » | -19.0 LU |
| 3.78 | 113 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 4.10 | 123 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 4.30 | 129 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 4.90 | 147 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 5.30 | 159 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 5.95 | 178 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 9.85 | 296 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 14.86 | 446 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 15.90 | 477 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 17.25 | 518 | gratte (gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -14.0 LU |
| 17.80 | 534 | papier (variante=froisse) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 19.80 | 594 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 22.10 | 663 | boing (gain_db=-6) | ressort de dessin animé | -14.0 LU |
| 23.44 | 703 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 23.65 | 710 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 23.92 | 718 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 24.18 | 725 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 26.00 | 780 | foule (variante=murmure, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 28.65 | 860 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 29.60 | 888 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 31.80 | 954 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 33.20 | 996 | grincement (gain_db=-6) | porte ou trappe qui grince | -14.0 LU |
| 37.20 | 1116 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 37.90 | 1137 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 41.46 | 1244 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 43.20 | 1296 | ding (hz=1568, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 44.60 | 1338 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 49.95 | 1498 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -9.0 LU |
| 51.25 | 1538 | sirene (variante=fr, gain_db=-12) | sirène de police au loin (« us » ou « fr ») | -22.0 LU |
| 52.00 | 1560 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 54.90 | 1647 | boing (gain_db=-6) | ressort de dessin animé | -14.0 LU |
| 55.45 | 1664 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 55.60 | 1668 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 59.40 | 1782 | foule (variante=acclamation, gain_db=-10) | foule : « murmure », « oh », « rires », « acclamation » | -19.0 LU |
| 63.71 | 1911 | foule (variante=oh, gain_db=-6) | foule : « murmure », « oh », « rires », « acclamation » | -15.0 LU |
| 63.80 | 1914 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 64.60 | 1938 | foule (variante=murmure, gain_db=-8) | foule : « murmure », « oh », « rires », « acclamation » | -17.0 LU |
| 66.90 | 2007 | whoosh (sens=droite, gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -17.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-11.9 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.3 LUFS intégré ; **-23.3 LUFS pendant la parole** (écart 11.4 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 11.3 LU, 10e centile 5.5 LU, minimum -2.7 LU.
- Bruitages : -23.8 LUFS intégré. Crêtes : musique -6.6 dBTP, bruitages 0.1 dBTP.
- Durées des mp3 : musique.mp3 68.900 s, bruitages.mp3 68.900 s (vidéo 68.900 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.6 dBTP**, LRA 2.1 LU (gain -3.5 dB, limiteur -0.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.1 LU, crête -1.7 dBFS.
