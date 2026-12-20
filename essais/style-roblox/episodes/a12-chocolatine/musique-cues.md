# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol majeur**, **120 bpm**, graine 1212, 68.50 s, calcul 11 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-23.00 | 0.00-23.00 | sol majeur | 12 | I vi ii V7 I vi ii/V7 I I vi ii V7 | -14.6 (parole) | 54 notes, 8 hors accord (toutes résolues) |
| 2 | comique | 23.00-41.50 | 23.00-41.50 | sol majeur | 10 | I vi ii V7 I vi ii/V7 I I vi | -14.2 (parole) | 42 notes, 5 hors accord (toutes résolues) |
| 3 | tension | 41.50-47.30 | 41.50-47.50 | mi mineur | 3 | i VI V7 | -14.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | enquete | 47.30-55.90 | 47.50-56.00 | mi mineur | 5 | i i iv i i | -14.3 (parole) | 16 notes, 2 hors accord (toutes résolues) |
| 5 | revelation | 55.90-62.70 | 56.00-62.50 | sol majeur | 4 | IV V iii I | -14.4 (parole) | 9 notes, 1 hors accord (toutes résolues) |
| 6 | final | 63.30-68.50 | 63.30-68.50 | sol majeur | 3 | I I I | -15.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 23.00 | 690 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 41.50 | 1245 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 47.50 | 1425 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 56.00 | 1680 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 62.70 | 1881 | stop : coupe nette, reprise à 63.30 s |
| 63.30 | 1899 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 63.30 | 1899 | stab : accord percuté I (sol majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 3.70 | 111 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 5.00 | 150 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 10.00 | 300 | tampon | coup de tampon sur un document | -6.0 LU |
| 12.00 | 360 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 14.20 | 426 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 17.20 | 516 | grincement | porte ou trappe qui grince | -8.0 LU |
| 18.90 | 567 | boing | ressort de dessin animé | -8.0 LU |
| 21.00 | 630 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 24.20 | 726 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 25.20 | 756 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 26.40 | 792 | boing | ressort de dessin animé | -8.0 LU |
| 29.30 | 879 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 32.90 | 987 | tampon | coup de tampon sur un document | -6.0 LU |
| 34.00 | 1020 | tampon | coup de tampon sur un document | -6.0 LU |
| 36.60 | 1098 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 38.60 | 1158 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 40.30 | 1209 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 44.00 | 1320 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 47.80 | 1434 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 49.40 | 1482 | grincement | porte ou trappe qui grince | -8.0 LU |
| 52.00 | 1560 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 56.70 | 1701 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 57.90 | 1737 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 59.60 | 1788 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 64.60 | 1938 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 65.60 | 1968 | foule (variante=rires) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 66.70 | 2001 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.5 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -33.5 LUFS intégré ; **-34.2 LUFS pendant la parole** (écart 16.8 LU), -31.7 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.0 LU, 10e centile 6.9 LU, minimum -2.8 LU.
- Bruitages : -27.2 LUFS intégré. Crêtes : musique -17.9 dBTP, bruitages -4.6 dBTP.
- Durées des mp3 : musique.mp3 68.500 s, bruitages.mp3 68.500 s (vidéo 68.500 s).
