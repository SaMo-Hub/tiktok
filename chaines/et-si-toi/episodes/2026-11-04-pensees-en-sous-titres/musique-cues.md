# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **108 bpm**, graine 53, 62.95 s, calcul 22 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-3.96 | 0.00-3.96 | ré mineur | 2 | i i | -20.0 (parole) | 6 notes, 1 hors accord (toutes résolues) |
| 2 | revelation | 3.96-10.14 | 3.96-10.14 | fa majeur | 3 | IV V I | -19.5 (parole) | 9 notes, 1 hors accord (toutes résolues) |
| 3 | tension | 10.14-15.56 | 10.14-15.56 | ré mineur | 3 | i i V7 | -19.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | comique | 15.56-20.79 | 15.56-20.79 | fa majeur | 3 | I I I | -19.3 (parole) | 11 notes, 3 hors accord (toutes résolues) |
| 5 | revers | 20.79-32.63 | 20.79-32.63 | ré mineur | 6 | i i iv iv bII V7 | -19.3 (parole) | 15 notes, 0 hors accord (toutes résolues) |
| 6 | enquete | 32.63-48.32 | 32.63-48.32 | ré mineur | 7 | i iv V7 i VI iv i | -19.2 (parole) | 29 notes, 7 hors accord (toutes résolues) |
| 7 | calme | 48.32-59.78 | 48.32-59.78 | fa majeur | 6 | I vi IV V I I | -19.3 (parole) | 17 notes, 2 hors accord (toutes résolues) |
| 8 | final | 59.78-62.97 | 59.78-62.95 | fa majeur | 2 | I I | -20.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (ré mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 0.87 | 26 | stab : accord percuté i (ré mineur) |
| 3.96 | 119 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 6.30 | 189 | stab : accord percuté V (fa majeur) |
| 10.14 | 304 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 15.56 | 467 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 20.79 | 624 | revers (ré mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 26.27 | 788 | stab : accord percuté iv (ré mineur) |
| 32.63 | 979 | enquête (ré mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 45.60 | 1368 | stab : accord percuté iv (ré mineur) |
| 48.32 | 1450 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 54.80 | 1644 | stab : accord percuté IV (fa majeur) |
| 59.78 | 1794 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 62.01 | 1860 | montee : montée de 1.2 s vers 62.01 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.87 | 26 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 6.30 | 189 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 6.40 | 192 | tampon | coup de tampon sur un document | -6.0 LU |
| 8.60 | 258 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 8.83 | 265 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 9.10 | 273 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 11.90 | 357 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 12.40 | 372 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.40 | 402 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.93 | 418 | boing | ressort de dessin animé | -8.0 LU |
| 14.53 | 436 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 16.70 | 501 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 18.30 | 549 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 18.80 | 564 | ding (hz=1000, duree_s=0.8) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 19.90 | 597 | tampon | coup de tampon sur un document | -6.0 LU |
| 20.85 | 626 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 21.13 | 634 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 21.14 | 634 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 22.70 | 681 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 26.30 | 789 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 26.60 | 798 | foule (variante=oh) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 28.33 | 850 | ding (hz=2600) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 28.75 | 862 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 30.55 | 916 | tampon | coup de tampon sur un document | -6.0 LU |
| 32.68 | 980 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 32.96 | 989 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 32.97 | 989 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 34.75 | 1042 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 36.80 | 1104 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 38.46 | 1154 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 40.10 | 1203 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 41.43 | 1243 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 43.13 | 1294 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 44.00 | 1320 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 44.12 | 1324 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 44.24 | 1327 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 44.36 | 1331 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 45.60 | 1368 | tampon | coup de tampon sur un document | -6.0 LU |
| 45.75 | 1372 | foule (variante=acclamation) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 47.23 | 1417 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 48.38 | 1451 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 48.66 | 1460 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 48.67 | 1460 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 51.80 | 1554 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 54.83 | 1645 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 57.40 | 1722 | ding (hz=1400) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 58.20 | 1746 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 61.85 | 1856 | boing | ressort de dessin animé | -8.0 LU |
| 62.23 | 1867 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-19.2 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -38.4 LUFS intégré ; **-38.6 LUFS pendant la parole** (écart 19.4 LU), -37.2 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 16.8 LU, 10e centile 6.4 LU, minimum -2.8 LU.
- Bruitages : -27.6 LUFS intégré. Crêtes : musique -21.8 dBTP, bruitages -3.7 dBTP.
- Durées des mp3 : musique.mp3 62.947 s, bruitages.mp3 62.947 s (vidéo 62.947 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 1.8 LU (gain +4.1 dB, limiteur 2.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 1.9 LU, crête -1.2 dBFS.
