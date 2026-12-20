# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **104 bpm**, graine 1414, 68.30 s, calcul 12 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | mystere | 0.00-19.90 | 0.00-19.62 | ré mineur | 9 | i III VI VII i III iv V7 i | -14.8 (parole) | 24 notes, 3 hors accord (toutes résolues) |
| 2 | comique | 19.90-24.80 | 19.62-24.80 | fa majeur | 3 | I vi I | -14.3 (parole) | 12 notes, 1 hors accord (toutes résolues) |
| 3 | tension | 24.80-30.40 | 24.81-30.58 | ré mineur | 3 | i bII V7 | -14.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | enquete | 30.40-36.20 | 30.58-36.35 | ré mineur | 3 | i i V7 | -14.8 (parole) | 11 notes, 3 hors accord (toutes résolues) |
| 5 | revers | 36.20-48.60 | 36.35-48.46 | ré mineur | 6 | i iv i iv VI V7 | -14.7 (parole) | 14 notes, 1 hors accord (toutes résolues) |
| 6 | enquete | 48.60-52.40 | 48.46-52.50 | ré mineur | 2 | i V7 | -14.1 (parole) | 8 notes, 2 hors accord (toutes résolues) |
| 7 | calme | 53.50-56.10 | 53.50-56.38 | fa majeur | 2 | I I | -14.3 (parole) | 4 notes, 1 hors accord (toutes résolues) |
| 8 | comique | 56.10-63.60 | 56.38-63.88 | fa majeur | 4 | I vi ii I | -14.6 (parole) | 19 notes, 3 hors accord (toutes résolues) |
| 9 | final | 64.10-68.30 | 64.10-68.30 | fa majeur | 2 | I I | -14.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | mystère (ré mineur) : nappe feutrée, basse pizz rare, boîte à musique, vibraphone clairsemé |
| 19.62 | 588 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 24.81 | 744 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 30.58 | 917 | enquête (ré mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 36.35 | 1090 | revers (ré mineur) : nappe grave, battement sourd de timbale, vibraphone lent |
| 48.46 | 1454 | enquête (ré mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 52.40 | 1572 | stop : coupe nette, reprise à 53.50 s |
| 53.50 | 1605 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |
| 56.38 | 1692 | comique (fa majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 63.60 | 1908 | stop : coupe nette, reprise à 64.10 s |
| 64.10 | 1923 | final (fa majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 65.40 | 1962 | stab : accord percuté I (fa majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 3.55 | 106 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 3.85 | 116 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 6.30 | 189 | grincement | porte ou trappe qui grince | -8.0 LU |
| 9.40 | 282 | boing | ressort de dessin animé | -8.0 LU |
| 12.20 | 366 | tampon | coup de tampon sur un document | -6.0 LU |
| 14.50 | 435 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 17.20 | 516 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 23.50 | 705 | boing | ressort de dessin animé | -8.0 LU |
| 25.10 | 753 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 28.05 | 842 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 28.35 | 850 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 31.00 | 930 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 36.60 | 1098 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 40.40 | 1212 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 44.20 | 1326 | tictac | horloge (tic-tac, 2 par seconde) | -11.0 LU |
| 49.00 | 1470 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 54.00 | 1620 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 57.00 | 1710 | grincement | porte ou trappe qui grince | -8.0 LU |
| 59.60 | 1788 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 62.20 | 1866 | ding | clochette accordée sur la tonique (idée, bonne réponse) | -8.0 LU |
| 64.15 | 1925 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 64.45 | 1934 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 65.50 | 1965 | impact | choc sourd + craquement (secousse de caméra) | -5.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-17.6 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 17 LU sous la voix pendant la parole, +5 dB dans les blancs (baisse calée sur words.json).
- Musique : -33.4 LUFS intégré ; **-34.4 LUFS pendant la parole** (écart 16.7 LU), -31.2 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 14.8 LU, 10e centile 7.2 LU, minimum -3.5 LU.
- Bruitages : -27.9 LUFS intégré. Crêtes : musique -17.6 dBTP, bruitages -4.3 dBTP.
- Durées des mp3 : musique.mp3 68.300 s, bruitages.mp3 68.300 s (vidéo 68.300 s).
