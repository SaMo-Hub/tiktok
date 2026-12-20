# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **104 bpm**, graine 803, 61.60 s, calcul 332 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-7.18 | 0.00-6.92 | mi mineur | 3 | i III V7 | -13.9 (parole) | 9 notes, 0 hors accord (toutes résolues) |
| 2 | comique | 7.18-20.30 | 6.92-20.19 | sol majeur | 6 | I vi ii V7 I I | -13.5 (parole) | 36 notes, 11 hors accord (toutes résolues) |
| 3 | tension | 20.30-28.00 | 20.19-28.27 | mi mineur | 4 | i i bII V7 | -13.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | enquete | 28.00-33.69 | 28.27-33.46 | mi mineur | 3 | i i i | -14.0 (parole) | 9 notes, 2 hors accord (toutes résolues) |
| 5 | comique | 33.69-45.30 | 33.46-45.58 | sol majeur | 6 | I vi ii V7 I I | -13.5 (parole) | 33 notes, 10 hors accord (toutes résolues) |
| 6 | mystere | 45.30-54.87 | 45.58-54.87 | mi mineur | 4 | i III VI V7 | -13.8 (parole) | 12 notes, 0 hors accord (toutes résolues) |
| 7 | revelation | 54.87-59.00 | 54.87-59.00 | sol majeur | 2 | IV I | -14.1 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 8 | final | 59.00-61.60 | 59.00-61.60 | sol majeur | 2 | I I | -16.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (mi mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 6.92 | 208 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 20.19 | 606 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 25.40 | 762 | stab : accord percuté bII (mi mineur) |
| 28.27 | 848 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 32.20 | 966 | stab : accord percuté i (mi mineur) |
| 33.46 | 1004 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 33.60 | 1008 | stop : coupe nette, reprise à 34.60 s |
| 45.58 | 1367 | mystère (mi mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 54.87 | 1646 | montee : montée de 1.2 s vers 54.87 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 54.87 | 1646 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 59.00 | 1770 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.40 | 12 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 1.40 | 42 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 7.20 | 216 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 9.80 | 294 | boing | ressort de dessin animé | -8.0 LU |
| 12.60 | 378 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 15.20 | 456 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 17.00 | 510 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 22.10 | 663 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 26.40 | 792 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 27.00 | 810 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 28.10 | 843 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 33.70 | 1011 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 39.70 | 1191 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 44.20 | 1326 | boing | ressort de dessin animé | -8.0 LU |
| 45.40 | 1362 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 58.40 | 1752 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.4 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 16 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -32.7 LUFS intégré ; **-33.0 LUFS pendant la parole** (écart 15.6 LU), -31.3 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.8 LU, 10e centile 7.3 LU, minimum -0.6 LU.
- Bruitages : -26.5 LUFS intégré. Crêtes : musique -13.7 dBTP, bruitages -3.0 dBTP.
- Durées des mp3 : musique.mp3 61.600 s, bruitages.mp3 61.600 s (vidéo 61.600 s).
