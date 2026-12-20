# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **mi mineur**, **116 bpm**, graine 34, 67.40 s, calcul 16 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-5.85 | 0.00-5.85 | mi mineur | 3 | i VI V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | comique | 5.85-14.50 | 5.85-14.50 | sol majeur | 5 | I IV I V7 I | -4.3 (parole) | 20 notes, 4 hors accord (toutes résolues) |
| 3 | tension | 14.50-20.70 | 14.50-20.70 | mi mineur | 3 | i VI V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | comique | 20.70-23.25 | 20.70-23.25 | sol majeur | 2 | I I | -4.5 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 5 | comique | 23.25-30.70 | 23.25-30.70 | sol majeur | 4 | I IV I I | -4.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | enquete | 30.70-38.55 | 30.70-38.55 | mi mineur | 4 | i i iv i | -4.2 (parole) | 15 notes, 3 hors accord (toutes résolues) |
| 7 | revelation | 38.55-45.30 | 38.55-45.30 | sol majeur | 4 | IV V iii I | -4.4 (parole) | 11 notes, 0 hors accord (toutes résolues) |
| 8 | calme | 45.30-56.40 | 45.30-56.40 | sol majeur | 6 | I iii IV I IV I | -4.5 (parole) | 18 notes, 1 hors accord (toutes résolues) |
| 9 | final | 56.40-63.10 | 56.40-63.10 | sol majeur | 4 | I I I I | -4.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 10 | revelation | 63.10-67.40 | 63.10-67.40 | sol majeur | 2 | IV I | -4.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 5.85 | 176 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 14.50 | 435 | tension (mi mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 20.70 | 621 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 20.70 | 621 | montee : montée de 1.4 s vers 20.70 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 20.70 | 621 | stab : accord percuté I (sol majeur) |
| 23.25 | 698 | comique (sol majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 23.25 | 698 | stop : coupe nette, reprise à 23.60 s |
| 25.35 | 760 | stab : accord percuté IV (sol majeur) |
| 30.27 | 908 | stab : accord percuté I (sol majeur) |
| 30.70 | 921 | enquête (mi mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 38.55 | 1156 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 38.55 | 1156 | stop : coupe nette, reprise à 38.90 s |
| 43.05 | 1292 | stab : accord percuté iii (sol majeur) |
| 45.30 | 1359 | calme (sol majeur) : nappe chaude, basse pizz, vibraphone |
| 56.40 | 1692 | final (sol majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 60.05 | 1802 | stab : accord percuté I (sol majeur) |
| 63.10 | 1893 | révélation (sol majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 66.55 | 1996 | stab : accord percuté I (sol majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.40 | 12 | foule (variante=oh) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 1.55 | 46 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 5.90 | 177 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 9.05 | 272 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 11.85 | 356 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 13.86 | 416 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 17.27 | 518 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 20.72 | 622 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 23.25 | 698 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 25.35 | 760 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 28.17 | 845 | boing | ressort de dessin animé | -8.0 LU |
| 30.27 | 908 | tampon | coup de tampon sur un document | -6.0 LU |
| 30.90 | 927 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 33.00 | 990 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 36.49 | 1095 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 37.91 | 1137 | tampon | coup de tampon sur un document | -6.0 LU |
| 38.55 | 1156 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 41.19 | 1236 | ding (hz=660) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 43.05 | 1292 | grincement | porte ou trappe qui grince | -8.0 LU |
| 44.10 | 1323 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 45.50 | 1365 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 48.65 | 1460 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 49.70 | 1491 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 51.15 | 1534 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 52.00 | 1560 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 53.60 | 1608 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 58.16 | 1745 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 60.08 | 1802 | tampon | coup de tampon sur un document | -6.0 LU |
| 61.30 | 1839 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 63.30 | 1899 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 65.62 | 1969 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 66.58 | 1997 | ding (hz=880) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.2 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.7 LUFS intégré ; **-23.7 LUFS pendant la parole** (écart 11.5 LU), -24.7 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 10.9 LU, 10e centile 5.4 LU, minimum -1.5 LU.
- Bruitages : -21.7 LUFS intégré. Crêtes : musique -6.6 dBTP, bruitages -2.8 dBTP.
- Durées des mp3 : musique.mp3 67.400 s, bruitages.mp3 67.400 s (vidéo 67.400 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.2 LU (gain -3.2 dB, limiteur 0.1 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.2 LU, crête -1.2 dBFS.
