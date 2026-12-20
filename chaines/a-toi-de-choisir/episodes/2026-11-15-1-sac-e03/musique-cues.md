# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **108 bpm**, graine 31, 72.63 s, calcul 13 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-8.68 | 0.00-8.89 | ré mineur | 4 | i i bII V7 | -11.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 8.68-19.31 | 8.89-19.44 | ré mineur | 5 | i VI iv V7 i | -11.8 (parole) | 24 notes, 7 hors accord (toutes résolues) |
| 3 | enquete | 19.31-38.33 | 19.44-38.33 | ré mineur | 9 | i VI iv V7 i VI iv/V7 i i | -13.7 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | tension | 38.33-50.78 | 38.33-50.56 | ré mineur | 6 | i i bII i i V7 | -11.6 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | tension | 50.78-57.86 | 50.56-57.78 | ré mineur | 4 | i i bII V7 | -10.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 6 | revelation | 57.86-72.63 | 57.78-72.63 | fa majeur | 7 | IV V iii vi IV V I | -11.4 (parole) | 21 notes, 1 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 8.89 | 267 | enquête (ré mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 13.31 | 399 | stab : accord percuté VI (ré mineur) |
| 18.91 | 567 | stop : coupe nette, reprise à 19.31 s |
| 19.31 | 579 | stab : accord percuté i (ré mineur) |
| 19.44 | 583 | enquête (ré mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 38.33 | 1150 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 44.01 | 1320 | stab : accord percuté V7 (ré mineur) |
| 50.56 | 1517 | montee : montée de 1.0 s vers 50.56 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 50.56 | 1517 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 57.78 | 1733 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-9 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | grincement | porte ou trappe qui grince | -11.0 LU |
| 3.29 | 99 | impact (gain_db=-5) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 3.80 | 114 | boing (gain_db=-4) | ressort de dessin animé | -15.0 LU |
| 5.08 | 152 | impact (gain_db=-3) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 6.01 | 180 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 7.90 | 237 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 8.68 | 260 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 13.31 | 399 | pop (hauteur=0.8) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 13.88 | 416 | clic | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 15.42 | 463 | ding (hz=880) | clochette accordée sur la tonique (idée, bonne réponse) | -11.0 LU |
| 16.47 | 494 | tictac (duree_s=1.2) | horloge (tic-tac, 2 par seconde) | -14.0 LU |
| 17.32 | 520 | pop (hauteur=1.2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 19.31 | 579 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -11.0 LU |
| 24.11 | 723 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 26.84 | 805 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -11.0 LU |
| 30.13 | 904 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 33.19 | 996 | tampon | coup de tampon sur un document | -9.0 LU |
| 33.88 | 1016 | kaching | caisse enregistreuse : l'amende tombe | -12.0 LU |
| 36.92 | 1108 | trombone (gain_db=-6) | trombone bouché « wah-wah-wah-waaah » qui tombe (échec comique) | -18.0 LU |
| 38.33 | 1150 | bip (n=3, hz=420) | bip électronique (n impulsions, hz) | -13.0 LU |
| 41.36 | 1241 | pop (hauteur=1.2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 43.17 | 1295 | ding (hz=660) | clochette accordée sur la tonique (idée, bonne réponse) | -11.0 LU |
| 44.01 | 1320 | impact (gain_db=-4) | choc sourd + craquement (secousse de caméra) | -12.0 LU |
| 44.69 | 1341 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 49.61 | 1488 | clic | clic mécanique (bouton, appareil photo) | -13.0 LU |
| 50.78 | 1523 | bip (n=2, hz=1300) | bip électronique (n impulsions, hz) | -13.0 LU |
| 51.65 | 1549 | gratte | grattage (ticket à gratter, ongle, crayon) | -11.0 LU |
| 52.90 | 1587 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 55.07 | 1652 | moteur (variante=passe, duree_s=2.2) | voiture qui passe (« passe », Doppler + panoramique) ou démarre (« demarre ») | -14.0 LU |
| 56.40 | 1692 | tictac (duree_s=1.5) | horloge (tic-tac, 2 par seconde) | -14.0 LU |
| 57.86 | 1736 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 59.19 | 1776 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 62.15 | 1864 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.6 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 13 LU sous la voix pendant la parole, +3 dB dans les blancs (baisse calée sur words.json).
- Musique : -31.1 LUFS intégré ; **-31.5 LUFS pendant la parole** (écart 12.9 LU), -30.1 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 13.1 LU, 10e centile 8.6 LU, minimum -0.3 LU.
- Bruitages : -32.1 LUFS intégré. Crêtes : musique -15.9 dBTP, bruitages -8.3 dBTP.
- Durées des mp3 : musique.mp3 72.633 s, bruitages.mp3 72.633 s (vidéo 72.633 s).
