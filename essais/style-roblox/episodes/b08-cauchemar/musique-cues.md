# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **do mineur**, **100 bpm**, graine 808, 64.90 s, calcul 11 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | comique | 0.00-13.80 | 0.00-13.80 | mib majeur | 6 | I I V/V V7 I I | -13.0 (parole) | 25 notes, 4 hors accord (toutes résolues) |
| 2 | calme | 13.80-21.00 | 13.80-21.00 | mib majeur | 3 | I iii I | -13.2 (parole) | 9 notes, 2 hors accord (toutes résolues) |
| 3 | tension | 21.00-24.50 | 21.00-24.60 | do mineur | 2 | i V7 | -13.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | tension | 25.60-37.50 | 25.60-37.60 | do mineur | 5 | i VI i VI V7 | -13.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | calme | 37.50-46.10 | 37.60-46.00 | mib majeur | 4 | I iii IV I | -13.1 (parole) | 11 notes, 2 hors accord (toutes résolues) |
| 6 | revers | 46.10-52.30 | 46.00-52.00 | do mineur | 3 | i iv V7 | -13.2 (parole) | 7 notes, 0 hors accord (toutes résolues) |
| 7 | revelation | 52.30-58.50 | 52.00-58.60 | mib majeur | 3 | IV V I | -13.1 (parole) | 7 notes, 1 hors accord (toutes résolues) |
| 8 | final | 58.96-64.90 | 58.96-64.90 | mib majeur | 3 | I I I | -14.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | comique (mib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 13.80 | 414 | calme (mib majeur) : nappe chaude, basse pizz, vibraphone |
| 21.00 | 630 | tension (do mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 24.50 | 735 | stop : coupe nette, reprise à 25.60 s |
| 25.60 | 768 | tension (do mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 37.60 | 1128 | calme (mib majeur) : nappe chaude, basse pizz, vibraphone |
| 46.00 | 1380 | revers (do mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 52.00 | 1560 | révélation (mib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 58.50 | 1755 | stop : coupe nette, reprise à 58.96 s |
| 58.96 | 1769 | final (mib majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 58.96 | 1769 | stab : accord percuté I (mib majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 3.00 | 90 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 6.00 | 180 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 9.20 | 276 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 12.00 | 360 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 14.00 | 420 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 21.20 | 636 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 22.60 | 678 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 24.70 | 741 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 25.10 | 753 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 27.80 | 834 | grincement | porte ou trappe qui grince | -8.0 LU |
| 30.10 | 903 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |
| 41.20 | 1236 | boing | ressort de dessin animé | -8.0 LU |
| 43.00 | 1290 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 47.40 | 1422 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 49.50 | 1485 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 52.60 | 1578 | boing | ressort de dessin animé | -8.0 LU |
| 62.20 | 1866 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 63.40 | 1902 | boing | ressort de dessin animé | -8.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-16.0 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -31.9 LUFS intégré ; **-32.7 LUFS pendant la parole** (écart 16.7 LU), -30.5 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 15.6 LU, 10e centile 8.6 LU, minimum -0.4 LU.
- Bruitages : -26.4 LUFS intégré. Crêtes : musique -13.5 dBTP, bruitages -0.4 dBTP.
- Durées des mp3 : musique.mp3 64.900 s, bruitages.mp3 64.900 s (vidéo 64.900 s).
