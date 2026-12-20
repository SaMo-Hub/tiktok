# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **100 bpm**, graine 47, 77.67 s, calcul 14 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-6.96 | 0.00-7.20 | mi mineur | 3 | i bII V7 | -11.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | comique | 6.96-16.94 | 7.20-16.80 | sol majeur | 4 | I I V7 I | -11.6 (parole) | 18 notes, 3 hors accord (toutes résolues) |
| 3 | revelation | 16.94-27.62 | 16.80-27.60 | sol majeur | 5 | vi IV I V I | -11.8 (parole) | 14 notes, 1 hors accord (toutes résolues) |
| 4 | regle | 27.62-38.26 | 27.60-38.40 | sol majeur | 5 | I V vi iii V7 | -12.0 (parole) | 14 notes, 1 hors accord (toutes résolues) |
| 5 | enquete | 38.26-49.01 | 38.40-49.20 | mi mineur | 5 | i VI iv V7 i | -11.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | tension | 49.01-62.19 | 49.20-62.40 | mi mineur | 6 | i bII i bII VI V7 | -11.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | tension | 62.19-77.67 | 62.40-77.67 | mi mineur | 7 | i bII i bII VI VI V7 | -11.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 5.83 | 175 | stab : accord percuté V7 (mi mineur) |
| 7.20 | 216 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 9.72 | 292 | stop : coupe nette, reprise à 10.17 s |
| 16.80 | 504 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 27.60 | 828 | règle (sol majeur) : orgue doux, basse en blanches, tic de bloc de bois, vibraphone |
| 38.40 | 1152 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 41.17 | 1235 | stab : accord percuté VI (mi mineur) |
| 49.20 | 1476 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 49.66 | 1490 | stop : coupe nette, reprise à 51.84 s |
| 51.84 | 1555 | stab : accord percuté bII (mi mineur) |
| 62.40 | 1872 | montee : montée de 1.0 s vers 62.40 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 62.40 | 1872 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-9 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 1.87 | 56 | ding (hz=1320, gain_db=-8) | clochette accordée sur la tonique (idée, bonne réponse) | -19.0 LU |
| 3.55 | 107 | grincement (gain_db=-4) | porte ou trappe qui grince | -15.0 LU |
| 5.32 | 160 | gratte (gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -17.0 LU |
| 5.83 | 175 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 9.77 | 293 | boing (gain_db=-4) | ressort de dessin animé | -15.0 LU |
| 11.58 | 347 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 14.70 | 441 | tampon (gain_db=-5) | coup de tampon sur un document | -14.0 LU |
| 18.00 | 540 | ding (gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -15.0 LU |
| 21.58 | 647 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 22.95 | 689 | whoosh (gain_db=-6) | souffle filé de gauche à droite (panoramique, transition rapide) | -18.0 LU |
| 24.79 | 744 | tampon (gain_db=-3) | coup de tampon sur un document | -12.0 LU |
| 25.47 | 764 | ding (hz=1568, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 27.62 | 829 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 38.44 | 1153 | gratte (gain_db=-4) | grattage (ticket à gratter, ongle, crayon) | -15.0 LU |
| 40.09 | 1203 | gratte (gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -17.0 LU |
| 45.28 | 1359 | tampon (gain_db=-3) | coup de tampon sur un document | -12.0 LU |
| 48.25 | 1448 | tampon (gain_db=-5) | coup de tampon sur un document | -14.0 LU |
| 49.66 | 1490 | impact | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 51.24 | 1537 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 53.50 | 1605 | impact | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 56.13 | 1684 | gratte (gain_db=-5) | grattage (ticket à gratter, ongle, crayon) | -16.0 LU |
| 56.89 | 1707 | whoosh (gain_db=-4) | souffle filé de gauche à droite (panoramique, transition rapide) | -16.0 LU |
| 61.43 | 1843 | grincement (gain_db=-4) | porte ou trappe qui grince | -15.0 LU |
| 63.35 | 1901 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 67.69 | 2031 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.6 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 13 LU sous la voix pendant la parole, +3 dB dans les blancs (baisse calée sur words.json).
- Musique : -30.8 LUFS intégré ; **-31.1 LUFS pendant la parole** (écart 12.6 LU), -30.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 13.1 LU, 10e centile 8.2 LU, minimum 0.1 LU.
- Bruitages : -33.7 LUFS intégré. Crêtes : musique -15.2 dBTP, bruitages -14.4 dBTP.
- Durées des mp3 : musique.mp3 77.667 s, bruitages.mp3 77.667 s (vidéo 77.667 s).
