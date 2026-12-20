# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol mineur**, **104 bpm**, graine 47, 75.33 s, calcul 13 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-8.87 | 0.00-8.65 | sol mineur | 4 | i bII i V7 | -11.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 8.87-23.31 | 8.65-23.08 | sol mineur | 7 | i VI iv V7 i VI i | -11.2 (parole) | 28 notes, 8 hors accord (toutes résolues) |
| 3 | enquete | 23.31-37.99 | 23.08-38.08 | sol mineur | 7 | i VI iv V7 i VI i | -13.2 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | tension | 37.99-52.01 | 38.08-51.92 | sol mineur | 6 | i bII i bII VI V7 | -11.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | tension | 52.01-58.82 | 51.92-58.82 | sol mineur | 3 | i bII V7 | -10.0 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | revelation | 58.82-75.33 | 58.85-75.33 | sib majeur | 8 | vi IV I V vi IV V7 I | -11.1 (parole) | 22 notes, 1 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 8.01 | 240 | stab : accord percuté V7 (sol mineur) |
| 8.65 | 260 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 22.17 | 665 | stop : coupe nette, reprise à 22.42 s |
| 22.42 | 672 | stab : accord percuté V7 (sol mineur) |
| 23.08 | 692 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 38.08 | 1142 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 44.20 | 1326 | stab : accord percuté i (sol mineur) |
| 51.92 | 1558 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 54.68 | 1640 | stab : accord percuté V7 (sol mineur) |
| 58.85 | 1765 | montee : montée de 1.0 s vers 58.85 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 58.85 | 1765 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-9 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.20 | 6 | bip (n=2, hz=1300) | bip électronique (n impulsions, hz) | -13.0 LU |
| 3.85 | 116 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 8.01 | 240 | pop (hauteur=0.8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 8.87 | 266 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 10.12 | 304 | clic | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 10.73 | 322 | gratte | grattage (ticket à gratter, ongle, crayon) | -11.0 LU |
| 14.72 | 442 | gratte | grattage (ticket à gratter, ongle, crayon) | -11.0 LU |
| 15.83 | 475 | pop (hauteur=1.2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 17.50 | 525 | impact (gain_db=-5) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 18.69 | 561 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 19.15 | 575 | bip (n=2, hz=880) | bip électronique (n impulsions, hz) | -13.0 LU |
| 20.94 | 628 | ding (hz=880) | clochette accordée sur la tonique (idée, bonne réponse) | -11.0 LU |
| 21.85 | 656 | ding (hz=880) | clochette accordée sur la tonique (idée, bonne réponse) | -11.0 LU |
| 22.42 | 672 | ding (hz=660) | clochette accordée sur la tonique (idée, bonne réponse) | -11.0 LU |
| 23.31 | 699 | moteur (variante=passe, duree_s=1.6) | voiture qui passe (« passe », Doppler + panoramique) ou démarre (« demarre ») | -14.0 LU |
| 25.05 | 752 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -11.0 LU |
| 30.75 | 923 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -11.0 LU |
| 33.66 | 1010 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -11.0 LU |
| 37.36 | 1121 | tampon | coup de tampon sur un document | -9.0 LU |
| 37.99 | 1140 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 41.10 | 1233 | gratte | grattage (ticket à gratter, ongle, crayon) | -11.0 LU |
| 42.36 | 1271 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 44.89 | 1347 | pop (hauteur=1.2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 46.90 | 1407 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 51.28 | 1538 | impact (gain_db=-5) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 54.68 | 1640 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 55.60 | 1668 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 58.09 | 1743 | trombone (gain_db=-8) | trombone bouché « wah-wah-wah-waaah » qui tombe (échec comique) | -20.0 LU |
| 61.06 | 1832 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 64.24 | 1927 | pop (hauteur=1.2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.3 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 13 LU sous la voix pendant la parole, +3 dB dans les blancs (baisse calée sur words.json).
- Musique : -30.5 LUFS intégré ; **-31.0 LUFS pendant la parole** (écart 12.7 LU), -29.1 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 12.8 LU, 10e centile 7.4 LU, minimum -2.4 LU.
- Bruitages : -31.7 LUFS intégré. Crêtes : musique -13.6 dBTP, bruitages -9.8 dBTP.
- Durées des mp3 : musique.mp3 75.333 s, bruitages.mp3 75.333 s (vidéo 75.333 s).
