# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **fa majeur**, **124 bpm**, graine 1111, 70.60 s, calcul 16 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-21.00 | 0.00-20.81 | fa majeur | 11 | I I V/V V7 I IV V7 I I I V/V | -14.6 (parole) | 51 notes, 6 hors accord (toutes résolues) |
| 2 | comique | 21.00-31.80 | 20.81-31.94 | fa majeur | 6 | I I V/V V7 I I | -14.6 (parole) | 28 notes, 3 hors accord (toutes résolues) |
| 3 | comique | 31.80-42.60 | 31.94-42.58 | fa majeur | 6 | I I V/V V7 I I | -14.9 (parole) | 27 notes, 3 hors accord (toutes résolues) |
| 4 | mystere | 42.60-48.00 | 42.58-47.90 | ré mineur | 3 | i VI i | -14.9 (parole) | 9 notes, 1 hors accord (toutes résolues) |
| 5 | calme | 48.00-51.90 | 47.90-51.77 | fa majeur | 2 | I I | -14.8 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 6 | revelation | 52.40-59.50 | 52.40-59.66 | fa majeur | 4 | IV V iii I | -14.9 (parole) | 11 notes, 1 hors accord (toutes résolues) |
| 7 | comique | 59.50-63.80 | 59.66-64.01 | fa majeur | 3 | I I I | -14.9 (parole) | 11 notes, 2 hors accord (toutes résolues) |
| 8 | tension | 63.80-66.70 | 64.01-66.92 | ré mineur | 2 | i V7 | -15.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 9 | final | 67.60-70.60 | 67.60-70.60 | fa majeur | 2 | I I | -13.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 20.81 | 624 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 25.70 | 771 | stop : coupe nette, reprise à 27.30 s |
| 31.94 | 958 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 42.58 | 1277 | mystère (ré mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 47.90 | 1437 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 51.90 | 1557 | stop : coupe nette, reprise à 52.40 s |
| 52.40 | 1572 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 52.40 | 1572 | stab : accord percuté IV (fa majeur) |
| 59.66 | 1790 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 64.01 | 1920 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 66.70 | 2001 | stop : coupe nette, reprise à 67.60 s |
| 67.60 | 2028 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 68.30 | 2049 | stab : accord percuté I (fa majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 2.80 | 84 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 3.30 | 99 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 6.60 | 198 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 9.40 | 282 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 10.60 | 318 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.30 | 399 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 15.60 | 468 | grincement | porte ou trappe qui grince | -8.0 LU |
| 16.90 | 507 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 18.40 | 552 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 20.10 | 603 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 21.20 | 636 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 23.70 | 711 | boing | ressort de dessin animé | -8.0 LU |
| 29.90 | 897 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -9.0 LU |
| 33.00 | 990 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 34.00 | 1020 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 35.40 | 1062 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 36.50 | 1095 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 37.60 | 1128 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 39.30 | 1179 | boing | ressort de dessin animé | -8.0 LU |
| 41.70 | 1251 | klaxon | klaxon de voiture (bouchons, queue de poisson) ; « duree_s » | -7.0 LU |
| 48.10 | 1443 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 52.40 | 1572 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 52.45 | 1574 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 53.50 | 1605 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 54.50 | 1635 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 55.60 | 1668 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 57.40 | 1722 | foule (variante=oh) | foule : « murmure », « oh », « rires », « acclamation » | -9.0 LU |
| 59.60 | 1788 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 63.00 | 1890 | tampon | coup de tampon sur un document | -6.0 LU |
| 67.30 | 2019 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 68.80 | 2064 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.6 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -33.4 LUFS intégré ; **-34.4 LUFS pendant la parole** (écart 16.8 LU), -31.1 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.0 LU, 10e centile 6.4 LU, minimum -3.5 LU.
- Bruitages : -27.9 LUFS intégré. Crêtes : musique -13.8 dBTP, bruitages -4.2 dBTP.
- Durées des mp3 : musique.mp3 70.600 s, bruitages.mp3 70.600 s (vidéo 70.600 s).
