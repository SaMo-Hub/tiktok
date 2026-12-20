# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol mineur**, **108 bpm**, graine 73, 63.23 s, calcul 15 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-3.76 | 0.00-3.76 | sol mineur | 2 | i V7 | -19.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | revelation | 3.76-10.61 | 3.76-10.61 | sib majeur | 3 | IV V I | -18.8 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 3 | enquete | 10.61-19.05 | 10.61-19.05 | sol mineur | 4 | i iv V7 i | -18.5 (parole) | 14 notes, 3 hors accord (toutes résolues) |
| 4 | comique | 19.05-30.07 | 19.05-30.07 | sib majeur | 5 | I I V/V V7 I | -18.8 (parole) | 23 notes, 4 hors accord (toutes résolues) |
| 5 | tension | 30.07-39.54 | 30.07-39.54 | sol mineur | 5 | i bII i bII V7 | -18.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | revers | 39.54-47.50 | 39.54-47.50 | sol mineur | 4 | i i iv V7 | -19.0 (parole) | 11 notes, 0 hors accord (toutes résolues) |
| 7 | comique | 47.50-53.95 | 47.50-53.95 | sib majeur | 3 | I I I | -18.9 (parole) | 15 notes, 1 hors accord (toutes résolues) |
| 8 | calme | 53.95-61.73 | 53.95-61.73 | sib majeur | 4 | I vi IV I | -18.8 (parole) | 12 notes, 1 hors accord (toutes résolues) |
| 9 | final | 61.73-63.23 | 61.73-63.23 | sib majeur | 1 | I | -20.8 (section) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 3.76 | 113 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 10.61 | 318 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 19.05 | 572 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 30.07 | 902 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 39.54 | 1186 | revers (sol mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 39.57 | 1187 | stab : accord percuté i (sol mineur) |
| 47.50 | 1425 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 53.95 | 1618 | calme (sib majeur) : nappe chaude, basse pizz, vibraphone |
| 61.73 | 1852 | final (sib majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 61.73 | 1852 | montee : montée de 1.2 s vers 61.73 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.15 | 4 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 1.25 | 38 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 2.98 | 89 | impact (gain_db=2) | choc sourd + craquement (secousse de caméra) | -3.0 LU |
| 6.15 | 184 | tampon | coup de tampon sur un document | -6.0 LU |
| 8.95 | 268 | boing | ressort de dessin animé | -8.0 LU |
| 10.70 | 321 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 10.90 | 327 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 11.78 | 353 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 12.92 | 388 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.00 | 390 | boing (gain_db=-3) | ressort de dessin animé | -11.0 LU |
| 15.45 | 464 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 17.30 | 519 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 17.38 | 521 | boing (gain_db=-3) | ressort de dessin animé | -11.0 LU |
| 19.12 | 574 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 19.30 | 579 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 20.30 | 609 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 22.12 | 664 | boing (gain_db=-4) | ressort de dessin animé | -12.0 LU |
| 22.65 | 680 | boing (gain_db=-4) | ressort de dessin animé | -12.0 LU |
| 23.40 | 702 | boing (gain_db=-4) | ressort de dessin animé | -12.0 LU |
| 24.28 | 728 | boing (gain_db=-4) | ressort de dessin animé | -12.0 LU |
| 25.80 | 774 | foule (variante=murmure) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 25.85 | 776 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 26.05 | 782 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 26.25 | 788 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 26.45 | 794 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 29.38 | 881 | boing | ressort de dessin animé | -8.0 LU |
| 30.13 | 904 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 30.30 | 909 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 31.38 | 941 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 34.00 | 1020 | tampon (gain_db=-3) | coup de tampon sur un document | -9.0 LU |
| 35.70 | 1071 | boing | ressort de dessin animé | -8.0 LU |
| 37.00 | 1110 | coulisse (variante=monte, duree_s=2.3) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 41.02 | 1231 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 41.65 | 1250 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 44.85 | 1346 | tampon | coup de tampon sur un document | -6.0 LU |
| 48.90 | 1467 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 51.30 | 1539 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 53.35 | 1600 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 55.00 | 1650 | coulisse (variante=descend, duree_s=2.0) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 59.40 | 1782 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 62.20 | 1866 | boing (gain_db=2) | ressort de dessin animé | -6.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.7 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 20 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -38.0 LUFS intégré ; **-38.3 LUFS pendant la parole** (écart 19.6 LU), -36.4 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 16.6 LU, 10e centile 6.3 LU, minimum -6.2 LU.
- Bruitages : -27.9 LUFS intégré. Crêtes : musique -20.3 dBTP, bruitages -8.2 dBTP.
- Durées des mp3 : musique.mp3 63.229 s, bruitages.mp3 63.229 s (vidéo 63.229 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.0 LU (gain +3.6 dB, limiteur 1.4 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.0 LU, crête -1.2 dBFS.
