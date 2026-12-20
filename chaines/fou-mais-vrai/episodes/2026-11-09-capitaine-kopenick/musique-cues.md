# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **sol mineur**, **116 bpm**, graine 63, 69.00 s, calcul 20 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-5.17 | 0.00-5.17 | sol mineur | 3 | i i V7 | -4.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 5.17-16.13 | 5.17-16.13 | sol mineur | 6 | i i VI VI iv V7 | -4.3 (parole) | 25 notes, 9 hors accord (toutes résolues) |
| 3 | comique | 16.13-27.77 | 16.13-27.77 | sib majeur | 6 | I IV I V7 I I | -4.3 (parole) | 29 notes, 5 hors accord (toutes résolues) |
| 4 | comique | 27.77-34.27 | 27.77-34.27 | sib majeur | 4 | I IV I I | -4.3 (parole) | 17 notes, 2 hors accord (toutes résolues) |
| 5 | revelation | 34.27-39.30 | 34.27-39.30 | sib majeur | 3 | IV V I | -4.8 (parole) | 6 notes, 0 hors accord (toutes résolues) |
| 6 | calme | 39.30-46.40 | 39.30-46.40 | sib majeur | 4 | I IV I I | -4.5 (parole) | 11 notes, 3 hors accord (toutes résolues) |
| 7 | tension | 46.40-56.03 | 46.40-56.03 | sol mineur | 5 | i i bII i V7 | -4.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | comique | 56.03-63.40 | 56.03-63.40 | sib majeur | 4 | I IV I I | -4.4 (parole) | 18 notes, 2 hors accord (toutes résolues) |
| 9 | final | 63.40-69.00 | 63.40-69.00 | sib majeur | 3 | I I I | -4.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 2.63 | 79 | stab : accord percuté i (sol mineur) |
| 5.17 | 155 | enquête (sol mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 10.18 | 305 | stab : accord percuté VI (sol mineur) |
| 16.13 | 484 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 19.40 | 582 | stab : accord percuté IV (sib majeur) |
| 25.50 | 765 | stab : accord percuté I (sib majeur) |
| 27.77 | 833 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 27.80 | 834 | stab : accord percuté I (sib majeur) |
| 32.60 | 978 | stab : accord percuté I (sib majeur) |
| 34.27 | 1028 | montee : montée de 1.2 s vers 34.27 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 34.27 | 1028 | révélation (sib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |
| 39.10 | 1173 | stop : coupe nette, reprise à 39.30 s |
| 39.30 | 1179 | calme (sib majeur) : nappe chaude, basse pizz, vibraphone |
| 42.37 | 1271 | stab : accord percuté IV (sib majeur) |
| 46.40 | 1392 | tension (sol mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 56.03 | 1681 | comique (sib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 57.87 | 1736 | stop : coupe nette, reprise à 58.10 s |
| 59.03 | 1771 | stab : accord percuté IV (sib majeur) |
| 61.49 | 1845 | stab : accord percuté I (sib majeur) |
| 63.40 | 1902 | final (sib majeur) : levée de glockenspiel, accord de tonique percuté qui résonne |
| 68.53 | 2056 | stab : accord percuté I (sib majeur) |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.25 | 8 | impact (gain_db=-10) | choc sourd + craquement (secousse de caméra) | -15.0 LU |
| 5.30 | 159 | grincement (gain_db=-8) | porte ou trappe qui grince | -16.0 LU |
| 5.40 | 162 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 8.85 | 266 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 10.18 | 305 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 13.00 | 390 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 13.60 | 408 | pop (hauteur=1.2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 14.40 | 432 | pop (hauteur=1.4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 15.40 | 462 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 16.20 | 486 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 17.30 | 519 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 19.42 | 583 | tampon | coup de tampon sur un document | -6.0 LU |
| 23.95 | 718 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 25.52 | 766 | tampon | coup de tampon sur un document | -6.0 LU |
| 26.80 | 804 | impact (gain_db=-8) | choc sourd + craquement (secousse de caméra) | -13.0 LU |
| 27.82 | 835 | tampon | coup de tampon sur un document | -6.0 LU |
| 29.11 | 873 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 29.60 | 888 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 32.35 | 970 | boing (gain_db=-6) | ressort de dessin animé | -14.0 LU |
| 32.62 | 979 | tampon | coup de tampon sur un document | -6.0 LU |
| 33.80 | 1014 | grincement (gain_db=-6) | porte ou trappe qui grince | -14.0 LU |
| 34.27 | 1028 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 34.50 | 1035 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 34.70 | 1041 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 34.90 | 1047 | papier (variante=feuille) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 36.40 | 1092 | papier (variante=froisse) | papier : « feuille » (glissé + claquement) ou « froisse » | -8.0 LU |
| 37.40 | 1122 | gratte (gain_db=-6) | grattage (ticket à gratter, ongle, crayon) | -14.0 LU |
| 39.30 | 1179 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 39.40 | 1182 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 42.37 | 1271 | ding (hz=1568, gain_db=-4) | clochette accordée sur la tonique (idée, bonne réponse) | -12.0 LU |
| 43.03 | 1291 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 45.40 | 1362 | grincement (gain_db=-6) | porte ou trappe qui grince | -14.0 LU |
| 46.50 | 1395 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 50.40 | 1512 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 53.20 | 1596 | clic | clic mécanique (bouton, appareil photo) | -10.0 LU |
| 54.00 | 1620 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 55.40 | 1662 | ding (hz=1318, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |
| 56.10 | 1683 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 56.40 | 1692 | foule (variante=acclamation, gain_db=-10) | foule : « murmure », « oh », « rires », « acclamation » | -19.0 LU |
| 57.90 | 1737 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 59.03 | 1771 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 61.49 | 1845 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -11.0 LU |
| 62.17 | 1865 | whoosh (sens=droite) | souffle filé de gauche à droite (panoramique, transition rapide) | -9.0 LU |
| 62.50 | 1875 | foule (variante=rires, gain_db=-10) | foule : « murmure », « oh », « rires », « acclamation » | -19.0 LU |
| 63.50 | 1905 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -8.0 LU |
| 66.71 | 2001 | ding (hz=1760, gain_db=-6) | clochette accordée sur la tonique (idée, bonne réponse) | -14.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-12.2 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 12 LU sous la voix pendant la parole, +4 dB dans les blancs (baisse calée sur words.json).
- Musique : -23.4 LUFS intégré ; **-23.4 LUFS pendant la parole** (écart 11.2 LU), -99.0 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 10.6 LU, 10e centile 4.8 LU, minimum -5.5 LU.
- Bruitages : -22.6 LUFS intégré. Crêtes : musique -6.8 dBTP, bruitages -2.4 dBTP.
- Durées des mp3 : musique.mp3 69.000 s, bruitages.mp3 69.000 s (vidéo 69.000 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.8 dBTP**, LRA 3.2 LU (gain -3.3 dB, limiteur -0.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 3.2 LU, crête -1.8 dBFS.
