# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **do majeur**, **116 bpm**, graine 808, 66.70 s, calcul 13 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-18.90 | 0.00-19.14 | do majeur | 10 | I I V/V V7 I IV V7 I I I | -14.1 (parole) | 40 notes, 11 hors accord (toutes résolues) |
| 2 | mystere | 18.90-27.30 | 19.14-27.41 | la mineur | 4 | i VI i i | -14.4 (parole) | 13 notes, 1 hors accord (toutes résolues) |
| 3 | tension | 27.30-38.30 | 27.41-38.28 | la mineur | 6 | i VI i VI iv V7 | -13.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | revelation | 38.60-51.20 | 38.60-51.01 | do majeur | 6 | IV V iii vi IV I | -14.2 (parole) | 16 notes, 3 hors accord (toutes résolues) |
| 5 | comique | 51.20-64.80 | 51.01-64.80 | do majeur | 7 | I I V/V V7 I IV I | -14.0 (parole) | 30 notes, 8 hors accord (toutes résolues) |
| 6 | final | 64.80-66.70 | 64.80-66.70 | do majeur | 1 | I | -16.1 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 19.14 | 574 | mystère (la mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 27.41 | 822 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 38.30 | 1149 | stop : coupe nette, reprise à 38.60 s |
| 38.60 | 1158 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 47.39 | 1422 | stab : accord percuté IV (do majeur) |
| 51.01 | 1530 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 64.80 | 1944 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 64.80 | 1944 | stop : coupe nette, reprise à 65.00 s |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 3.20 | 96 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 6.50 | 195 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 9.10 | 273 | boing | ressort de dessin animé | -8.0 LU |
| 12.20 | 366 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 15.40 | 462 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 19.00 | 570 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 21.70 | 651 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 27.40 | 822 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 29.00 | 870 | tampon | coup de tampon sur un document | -6.0 LU |
| 31.30 | 939 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 35.90 | 1077 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 38.70 | 1161 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 40.40 | 1212 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 47.40 | 1422 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 51.30 | 1539 | foule (variante=oh) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 54.70 | 1641 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 56.90 | 1707 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 59.80 | 1794 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 61.80 | 1854 | klaxon | klaxon de voiture (bouchons, queue de poisson) ; « duree_s » | -7.0 LU |
| 65.00 | 1950 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.0 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -33.0 LUFS intégré ; **-33.8 LUFS pendant la parole** (écart 16.8 LU), -31.1 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 15.1 LU, 10e centile 8.5 LU, minimum 0.6 LU.
- Bruitages : -26.7 LUFS intégré. Crêtes : musique -15.6 dBTP, bruitages -4.3 dBTP.
- Durées des mp3 : musique.mp3 66.700 s, bruitages.mp3 66.700 s (vidéo 66.700 s).
