# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **96 bpm**, graine 31, 71.70 s, calcul 12 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-3.85 | 0.00-3.75 | ré mineur | 2 | i V7 | -12.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | comique | 3.85-17.77 | 3.75-17.50 | fa majeur | 6 | I I V/V V7 I I | -11.6 (parole) | 26 notes, 5 hors accord (toutes résolues) |
| 3 | regle | 17.77-28.73 | 17.50-28.73 | fa majeur | 5 | I iii IV V I | -11.7 (parole) | 12 notes, 0 hors accord (toutes résolues) |
| 4 | tension | 28.73-34.70 | 28.75-35.00 | ré mineur | 3 | i i V7 | -11.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | enquete | 34.70-45.49 | 35.00-45.62 | ré mineur | 5 | i VI iv V7 i | -11.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | tension | 45.49-52.53 | 45.62-52.50 | ré mineur | 3 | i i V7 | -11.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 7 | revelation | 53.53-55.54 | 53.75-55.62 | fa majeur | 1 | IV | -12.5 (section) | 3 notes, 0 hors accord (toutes résolues) |
| 8 | tension | 55.54-71.70 | 55.62-71.70 | ré mineur | 7 | i i bII i i i V7 | -11.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 3.75 | 112 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 3.75 | 112 | montee : montée de 1.2 s vers 3.75 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 17.50 | 525 | règle (fa majeur) : orgue doux, basse en blanches, tic de bloc de bois, vibraphone |
| 28.75 | 862 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 32.78 | 984 | stop : coupe nette, reprise à 33.31 s |
| 33.31 | 999 | stab : accord percuté i (ré mineur) |
| 35.00 | 1050 | enquête (ré mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 45.62 | 1369 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 52.53 | 1576 | stop : coupe nette, reprise à 53.53 s |
| 53.53 | 1606 | stab : accord percuté V7 (ré mineur) |
| 53.75 | 1612 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 55.62 | 1669 | montee : montée de 1.0 s vers 55.62 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 55.62 | 1669 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-9 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 1.28 | 38 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 4.36 | 131 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 4.51 | 135 | ding (hz=1320, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 5.21 | 156 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 8.95 | 268 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 12.23 | 367 | pop (gain_db=-3) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -14.0 LU |
| 13.36 | 401 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 15.32 | 460 | ding (gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -15.0 LU |
| 19.70 | 591 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 25.89 | 777 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 28.06 | 842 | tampon (gain_db=-3) | coup de tampon sur un document | -12.0 LU |
| 29.93 | 898 | grincement (gain_db=-6) | porte ou trappe qui grince | -17.0 LU |
| 32.14 | 964 | pop (gain_db=-6) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -17.0 LU |
| 32.78 | 984 | impact | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 34.70 | 1041 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 40.20 | 1206 | gratte (gain_db=-4) | grattage (ticket à gratter, ongle, crayon) | -15.0 LU |
| 41.12 | 1234 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 41.30 | 1239 | gratte (gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -17.0 LU |
| 44.57 | 1337 | impact | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 45.49 | 1365 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 48.35 | 1451 | ding (gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -17.0 LU |
| 55.54 | 1666 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 58.05 | 1742 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 61.35 | 1841 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.5 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 13 LU sous la voix pendant la parole, +3 dB dans les blancs (baisse calée sur words.json).
- Musique : -30.8 LUFS intégré ; **-31.2 LUFS pendant la parole** (écart 12.7 LU), -30.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 12.8 LU, 10e centile 8.9 LU, minimum 2.1 LU.
- Bruitages : -32.6 LUFS intégré. Crêtes : musique -16.0 dBTP, bruitages -14.3 dBTP.
- Durées des mp3 : musique.mp3 71.700 s, bruitages.mp3 71.700 s (vidéo 71.700 s).
