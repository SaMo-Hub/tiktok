# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **la mineur**, **104 bpm**, graine 52, 66.00 s, calcul 22 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-6.10 | 0.00-6.10 | la mineur | 3 | i VI V7 | -4.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | comique | 6.10-14.90 | 6.10-14.90 | do majeur | 4 | I IV I I | -4.1 (parole) | 22 notes, 7 hors accord (toutes résolues) |
| 3 | comique | 14.90-22.40 | 14.90-22.40 | do majeur | 4 | I IV I I | -4.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | revelation | 22.40-30.10 | 22.40-30.10 | do majeur | 4 | vi IV I I | -4.3 (parole) | 10 notes, 2 hors accord (toutes résolues) |
| 5 | comique | 30.10-33.20 | 30.10-33.20 | do majeur | 2 | I I | -4.3 (parole) | 9 notes, 3 hors accord (toutes résolues) |
| 6 | enquete | 33.20-38.60 | 33.20-38.60 | la mineur | 3 | i i V7 | -4.0 (parole) | 10 notes, 2 hors accord (toutes résolues) |
| 7 | tension | 38.60-42.50 | 38.60-42.50 | la mineur | 2 | i V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | revelation | 42.50-45.40 | 42.50-45.40 | do majeur | 2 | vi I | -4.8 (parole) | 4 notes, 1 hors accord (toutes résolues) |
| 9 | comique | 45.40-49.10 | 45.40-49.10 | do majeur | 2 | I I | -4.1 (parole) | 11 notes, 4 hors accord (toutes résolues) |
| 10 | enquete | 49.10-55.60 | 49.10-55.60 | la mineur | 3 | i i V7 | -4.0 (parole) | 12 notes, 3 hors accord (toutes résolues) |
| 11 | tension | 55.60-61.60 | 55.60-61.60 | la mineur | 3 | i VI V7 | -4.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 12 | final | 61.60-66.00 | 61.60-66.00 | do majeur | 2 | I I | -4.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 2.36 | 71 | stab : accord percuté VI (la mineur) |
| 6.10 | 183 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 6.10 | 183 | stop : coupe nette, reprise à 6.40 s |
| 14.90 | 447 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 17.39 | 522 | stab : accord percuté IV (do majeur) |
| 21.00 | 630 | stab : accord percuté I (do majeur) |
| 22.40 | 672 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 24.71 | 741 | montee : montée de 1.2 s vers 24.71 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 30.10 | 903 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 31.37 | 941 | stab : accord percuté I (do majeur) |
| 33.20 | 996 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 38.60 | 1158 | stop : coupe nette, reprise à 38.90 s |
| 38.60 | 1158 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 40.47 | 1214 | stab : accord percuté i (la mineur) |
| 42.50 | 1275 | révélation (do majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 43.91 | 1317 | stab : accord percuté vi (do majeur) |
| 45.40 | 1362 | comique (do majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 49.10 | 1473 | enquête (la mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 50.21 | 1506 | stab : accord percuté i (la mineur) |
| 55.60 | 1668 | tension (la mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 56.56 | 1697 | stab : accord percuté i (la mineur) |
| 61.60 | 1848 | final (do majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 65.36 | 1961 | stab : accord percuté I (do majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 1.00 | 30 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 2.36 | 71 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 5.58 | 167 | foule (variante=oh) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 6.30 | 189 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 10.10 | 303 | ding (hz=1320) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 14.40 | 432 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 14.95 | 448 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 17.40 | 522 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 18.60 | 558 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 21.00 | 630 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 25.10 | 753 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 26.60 | 798 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 27.80 | 834 | ding (hz=1100) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 28.60 | 858 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 31.40 | 942 | coulisse (variante=monte) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 34.20 | 1026 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 35.60 | 1068 | gratte | grattage (ticket à gratter, ongle, crayon) | -8.0 LU |
| 37.30 | 1119 | ding (hz=1500) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 40.47 | 1214 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 41.13 | 1234 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 42.60 | 1278 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 43.91 | 1317 | tampon | coup de tampon sur un document | -6.0 LU |
| 45.70 | 1371 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 47.97 | 1439 | boing | ressort de dessin animé | -8.0 LU |
| 50.21 | 1506 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 51.31 | 1539 | ding (hz=880) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 55.03 | 1651 | boing | ressort de dessin animé | -8.0 LU |
| 55.66 | 1670 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 56.56 | 1697 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 58.90 | 1767 | papier (variante=froisse) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 60.60 | 1818 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 65.36 | 1961 | ding (hz=990) | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.1 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.5 LUFS intégré ; **-23.5 LUFS pendant la parole** (écart 11.4 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 10.0 LU, 10e centile 4.8 LU, minimum -3.3 LU.
- Bruitages : -21.9 LUFS intégré. Crêtes : musique -6.9 dBTP, bruitages -4.0 dBTP.
- Durées des mp3 : musique.mp3 66.000 s, bruitages.mp3 66.000 s (vidéo 66.000 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.8 dBTP**, LRA 2.5 LU (gain -3.4 dB, limiteur -0.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 2.6 LU, crête -1.8 dBFS.
