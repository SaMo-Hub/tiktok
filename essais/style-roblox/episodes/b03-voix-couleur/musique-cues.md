# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **100 bpm**, graine 1313, 74.20 s, calcul 15 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-14.30 | 0.00-14.40 | do majeur | 6 | I vi ii V7 I I | -12.5 (parole) | 36 notes, 12 hors accord (toutes résolues) |
| 2 | calme | 14.30-32.30 | 14.40-32.40 | do majeur | 8 | I iii IV I IV I V I | -12.4 (parole) | 23 notes, 5 hors accord (toutes résolues) |
| 3 | calme | 32.30-38.90 | 32.40-39.00 | do majeur | 3 | I iii I | -12.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | tension | 38.90-50.40 | 39.00-50.40 | la mineur | 5 | i VI i VI V7 | -12.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | revelation | 50.60-64.40 | 50.60-64.40 | do majeur | 6 | vi IV I V vi I | -12.6 (parole) | 13 notes, 1 hors accord (toutes résolues) |
| 6 | calme | 64.40-72.30 | 64.40-72.30 | do majeur | 4 | I iii IV I | -12.7 (parole) | 10 notes, 1 hors accord (toutes résolues) |
| 7 | final | 72.30-74.20 | 72.30-74.20 | do majeur | 1 | I | -14.2 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 14.40 | 432 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 19.20 | 576 | stop : coupe nette, reprise à 20.40 s |
| 32.40 | 972 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 39.00 | 1170 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 50.30 | 1509 | stop : coupe nette, reprise à 50.60 s |
| 50.60 | 1518 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 50.60 | 1518 | stab : accord percuté vi (do majeur) |
| 64.40 | 1932 | calme (do majeur) : nappe chaude, basse pizz, vibraphone |
| 72.30 | 2169 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 2.50 | 75 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 3.60 | 108 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 5.30 | 159 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 8.10 | 243 | tampon | coup de tampon sur un document | -6.0 LU |
| 11.80 | 354 | boing | ressort de dessin animé | -8.0 LU |
| 14.40 | 432 | foule (variante=murmure) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 19.30 | 579 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 23.00 | 690 | foule (variante=rires, gain_db=-4) | foule : « murmure », « oh », « rires », « acclamation » | -13.0 LU |
| 24.90 | 747 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 41.30 | 1239 | papier (variante=froisse) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 44.50 | 1335 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 48.80 | 1464 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 50.60 | 1518 | impact (gain_db=3) | choc sourd + craquement (secousse de caméra) | -2.0 LU |
| 54.70 | 1641 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 56.50 | 1695 | boing | ressort de dessin animé | -8.0 LU |
| 59.30 | 1779 | bip | bip de censure (1 kHz) qui couvre un gros mot ; « duree_s » | -4.0 LU |
| 64.50 | 1935 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 69.80 | 2094 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 72.50 | 2175 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-15.4 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -31.4 LUFS intégré ; **-32.1 LUFS pendant la parole** (écart 16.7 LU), -30.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.9 LU, 10e centile 8.8 LU, minimum 2.8 LU.
- Bruitages : -25.5 LUFS intégré. Crêtes : musique -13.0 dBTP, bruitages -5.6 dBTP.
- Durées des mp3 : musique.mp3 74.200 s, bruitages.mp3 74.200 s (vidéo 74.200 s).
