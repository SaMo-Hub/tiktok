# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol majeur**, **122 bpm**, graine 1010, 62.10 s, calcul 13 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-28.40 | 0.00-28.52 | sol majeur | 15 | I IV I V7 I IV V7 I I IV I V7 I IV V7 | -14.4 (parole) | 69 notes, 14 hors accord (toutes résolues) |
| 2 | mystere | 28.40-41.90 | 28.52-41.80 | mi mineur | 7 | i i VI VI iv iv V7 | -14.6 (parole) | 22 notes, 4 hors accord (toutes résolues) |
| 3 | tension | 41.90-53.00 | 41.80-53.11 | mi mineur | 6 | i bII i bII VI V7 | -14.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | revelation | 54.80-59.80 | 54.80-59.80 | sol majeur | 3 | vi IV I | -14.7 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 5 | final | 59.80-62.10 | 59.80-62.10 | sol majeur | 2 | I I | -15.5 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 0.90 | 27 | stop : coupe nette, reprise à 1.50 s |
| 28.52 | 856 | mystère (mi mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 41.80 | 1254 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 53.00 | 1590 | stop : coupe nette, reprise à 54.80 s |
| 54.80 | 1644 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 54.85 | 1646 | stab : accord percuté vi (sol majeur) |
| 59.80 | 1794 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 1.00 | 30 | tampon | coup de tampon sur un document | -6.0 LU |
| 3.00 | 90 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 5.10 | 153 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 8.70 | 261 | boing | ressort de dessin animé | -8.0 LU |
| 12.90 | 387 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 16.80 | 504 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 19.20 | 576 | tampon | coup de tampon sur un document | -6.0 LU |
| 21.20 | 636 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 24.80 | 744 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 27.50 | 825 | boing | ressort de dessin animé | -8.0 LU |
| 31.10 | 933 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 34.20 | 1026 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 37.30 | 1119 | tampon | coup de tampon sur un document | -6.0 LU |
| 42.00 | 1260 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 44.60 | 1338 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 46.20 | 1386 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 48.60 | 1458 | grincement | porte ou trappe qui grince | -8.0 LU |
| 50.30 | 1509 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 56.20 | 1686 | foule (variante=oh) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 58.10 | 1743 | klaxon | klaxon de voiture (bouchons, queue de poisson) ; « duree_s » | -7.0 LU |
| 59.90 | 1797 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.3 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -33.3 LUFS intégré ; **-34.1 LUFS pendant la parole** (écart 16.8 LU), -31.6 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.9 LU, 10e centile 8.8 LU, minimum -3.5 LU.
- Bruitages : -27.8 LUFS intégré. Crêtes : musique -16.8 dBTP, bruitages -3.6 dBTP.
- Durées des mp3 : musique.mp3 62.100 s, bruitages.mp3 62.100 s (vidéo 62.100 s).
