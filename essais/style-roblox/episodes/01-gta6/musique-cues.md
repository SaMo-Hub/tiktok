# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **112 bpm**, graine 601, 65.60 s, calcul 30 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-3.95 | 0.00-3.95 | ré mineur | 2 | i i | -14.1 (parole) | 6 notes, 2 hors accord (toutes résolues) |
| 2 | revelation | 3.95-6.49 | 3.95-6.63 | fa majeur | 2 | IV I | -13.9 (parole) | 4 notes, 0 hors accord (toutes résolues) |
| 3 | comique | 6.49-22.68 | 6.63-22.68 | fa majeur | 8 | I IV I V7 I IV V7 I | -13.2 (parole) | 36 notes, 4 hors accord (toutes résolues) |
| 4 | comique | 22.68-36.98 | 22.70-37.16 | fa majeur | 7 | I IV I V7 I IV I | -13.3 (parole) | 34 notes, 4 hors accord (toutes résolues) |
| 5 | calme | 36.98-45.02 | 37.16-45.02 | fa majeur | 4 | I IV I I | -13.2 (parole) | 10 notes, 1 hors accord (toutes résolues) |
| 6 | tension | 45.02-52.40 | 45.02-52.52 | ré mineur | 4 | i bII i V7 | -13.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | comique | 52.58-63.20 | 52.58-63.20 | fa majeur | 5 | I IV I V7 I | -13.5 (parole) | 25 notes, 3 hors accord (toutes résolues) |
| 8 | final | 63.20-65.60 | 63.20-65.60 | fa majeur | 1 | I | -14.0 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (ré mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 3.95 | 118 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 3.95 | 118 | stab : accord percuté IV (fa majeur) |
| 6.63 | 199 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 16.57 | 497 | stab : accord percuté I (fa majeur) |
| 18.99 | 570 | stab : accord percuté IV (fa majeur) |
| 22.70 | 681 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 37.16 | 1115 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 45.02 | 1351 | stab : accord percuté i (ré mineur) |
| 45.02 | 1351 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 52.40 | 1572 | stop : coupe nette, reprise à 52.58 s |
| 52.58 | 1577 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 60.08 | 1802 | montee : montée de 1.2 s vers 60.08 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 63.20 | 1896 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 5.10 | 153 | foule (variante=acclamation) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 6.49 | 195 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 7.94 | 238 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 14.30 | 429 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 16.62 | 499 | tampon | coup de tampon sur un document | -6.0 LU |
| 19.04 | 571 | tampon | coup de tampon sur un document | -6.0 LU |
| 19.90 | 597 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 22.70 | 681 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 28.30 | 849 | foule (variante=oh) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 30.90 | 927 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 33.40 | 1002 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 37.00 | 1110 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 40.34 | 1210 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 45.02 | 1351 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 46.75 | 1402 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 47.15 | 1414 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 47.55 | 1426 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 47.95 | 1438 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 48.35 | 1450 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 48.75 | 1462 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 49.15 | 1474 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 49.55 | 1486 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 52.60 | 1578 | boing | ressort de dessin animé | -8.0 LU |
| 57.00 | 1710 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 60.80 | 1824 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.1 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 16 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -32.4 LUFS intégré ; **-32.6 LUFS pendant la parole** (écart 15.5 LU), -31.6 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.7 LU, 10e centile 6.9 LU, minimum -2.4 LU.
- Bruitages : -27.0 LUFS intégré. Crêtes : musique -16.8 dBTP, bruitages -4.7 dBTP.
- Durées des mp3 : musique.mp3 65.600 s, bruitages.mp3 65.600 s (vidéo 65.600 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.0 LU (gain +2.2 dB, limiteur 2.2 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.0 LU, crête -1.1 dBFS.
