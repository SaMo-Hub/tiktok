# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **96 bpm**, graine 53, 82.57 s, calcul 18 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-7.18 | 0.00-6.88 | ré mineur | 3 | i i V7 | -11.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | comique | 7.18-15.89 | 6.88-15.62 | fa majeur | 4 | I I V7 I | -11.5 (parole) | 18 notes, 4 hors accord (toutes résolues) |
| 3 | comique | 15.89-23.47 | 15.62-23.75 | fa majeur | 4 | I I V7 I | -11.4 (parole) | 17 notes, 4 hors accord (toutes résolues) |
| 4 | regle | 23.47-37.27 | 23.75-37.50 | fa majeur | 6 | I IV V I vi I | -11.9 (parole) | 16 notes, 0 hors accord (toutes résolues) |
| 5 | enquete | 37.27-44.16 | 37.50-44.38 | ré mineur | 3 | i iv i | -11.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | tension | 44.16-54.53 | 44.38-54.38 | ré mineur | 4 | i i bII V7 | -11.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | revelation | 54.53-65.79 | 54.38-65.62 | fa majeur | 5 | IV V iii vi I | -11.7 (parole) | 14 notes, 1 hors accord (toutes résolues) |
| 8 | tension | 65.79-82.57 | 65.62-82.57 | ré mineur | 7 | i i bII i i i V7 | -11.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 1.97 | 59 | stab : accord percuté i (ré mineur) |
| 6.88 | 206 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 15.62 | 469 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 21.01 | 630 | stop : coupe nette, reprise à 21.41 s |
| 23.75 | 712 | règle (fa majeur) : orgue doux, basse en blanches, tic de bloc de bois, vibraphone |
| 37.50 | 1125 | enquête (ré mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 44.38 | 1331 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 46.62 | 1399 | stab : accord percuté i (ré mineur) |
| 52.46 | 1574 | stop : coupe nette, reprise à 54.53 s |
| 54.38 | 1631 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 58.42 | 1753 | stab : accord percuté V (fa majeur) |
| 65.62 | 1969 | montee : montée de 1.2 s vers 65.62 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 65.62 | 1969 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-9 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.06 | 2 | clic | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 1.28 | 39 | clic (gain_db=-2) | clic mécanique (bouton, appareil photo) | -15.0 LU |
| 2.83 | 85 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 5.96 | 179 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -15.0 LU |
| 7.72 | 232 | grincement (gain_db=-5) | porte ou trappe qui grince | -16.0 LU |
| 8.72 | 262 | ding (hz=1568, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -19.0 LU |
| 10.07 | 302 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -18.0 LU |
| 12.33 | 370 | tampon (gain_db=-5) | coup de tampon sur un document | -14.0 LU |
| 13.49 | 405 | grincement (gain_db=-6) | porte ou trappe qui grince | -17.0 LU |
| 14.98 | 449 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -17.0 LU |
| 16.93 | 508 | whoosh (gain_db=-8) | souffle filé de gauche à droite (panoramique, transition rapide) | -20.0 LU |
| 21.51 | 645 | gratte (gain_db=-4) | grattage (ticket à gratter, ongle, crayon) | -15.0 LU |
| 22.58 | 677 | tampon (gain_db=-4) | coup de tampon sur un document | -13.0 LU |
| 24.21 | 726 | trombone (gain_db=-8) | trombone bouché « wah-wah-wah-waaah » qui tombe (échec comique) | -20.0 LU |
| 31.28 | 938 | ding (hz=1320, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 38.27 | 1148 | clic (gain_db=-8) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 38.97 | 1169 | clic (gain_db=-8) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 40.14 | 1204 | clic (gain_db=-8) | clic mécanique (bouton, appareil photo) | -21.0 LU |
| 41.46 | 1244 | ding (hz=1568, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 46.62 | 1399 | impact (gain_db=-2) | choc sourd + craquement (secousse de caméra) | -10.0 LU |
| 50.73 | 1522 | tampon (gain_db=-4) | coup de tampon sur un document | -13.0 LU |
| 52.46 | 1574 | bip (n=2, hz=880, gain_db=-8) | bip électronique (n impulsions, hz) | -21.0 LU |
| 55.74 | 1672 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -17.0 LU |
| 56.40 | 1692 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -17.0 LU |
| 57.40 | 1722 | pop (gain_db=-4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -15.0 LU |
| 58.18 | 1745 | tampon (gain_db=-4) | coup de tampon sur un document | -13.0 LU |
| 62.01 | 1860 | grincement (gain_db=-4) | porte ou trappe qui grince | -15.0 LU |
| 64.80 | 1944 | tampon (gain_db=-3) | coup de tampon sur un document | -12.0 LU |
| 65.79 | 1974 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 71.32 | 2140 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.6 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 13 LU sous la voix pendant la parole, +3 dB dans les blancs (baisse calée sur words.json).
- Musique : -30.9 LUFS intégré ; **-31.3 LUFS pendant la parole** (écart 12.7 LU), -29.9 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 13.1 LU, 10e centile 9.2 LU, minimum 1.4 LU.
- Bruitages : -35.8 LUFS intégré. Crêtes : musique -14.8 dBTP, bruitages -11.7 dBTP.
- Durées des mp3 : musique.mp3 82.567 s, bruitages.mp3 82.567 s (vidéo 82.567 s).
- Mélange `ecoute.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.7 LU (gain +3.5 dB, limiteur 1.4 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.8 LU, crête -1.2 dBFS.
