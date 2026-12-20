# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **do mineur**, **92 bpm**, graine 23, 72.30 s, calcul 41 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-8.37 | 0.00-8.48 | do mineur | 4 | i VI i V7 | -10.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 8.37-22.80 | 8.48-22.80 | do mineur | 6 | i i iv i VI i | -11.0 (parole) | 21 notes, 4 hors accord (toutes résolues) |
| 3 | tension | 22.80-35.14 | 22.83-35.22 | do mineur | 5 | i VI i VI V7 | -10.9 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | enquete | 35.14-42.69 | 35.22-42.39 | do mineur | 3 | i i i | -10.5 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | comique | 42.69-46.23 | 42.39-46.30 | mib majeur | 2 | I I | -11.0 (parole) | 8 notes, 2 hors accord (toutes résolues) |
| 6 | regle | 46.23-50.34 | 46.30-50.22 | mib majeur | 2 | I V7 | -11.5 (parole) | 4 notes, 0 hors accord (toutes résolues) |
| 7 | tension | 51.83-60.03 | 51.52-60.00 | do mineur | 4 | i VI i V7 | -10.8 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 8 | revelation | 60.03-72.30 | 60.00-72.30 | mib majeur | 5 | vi IV I V I | -10.9 (parole) | 15 notes, 3 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (do mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 8.48 | 254 | enquête (do mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 22.83 | 685 | montee : montée de 1.0 s vers 22.83 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 22.83 | 685 | tension (do mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 35.22 | 1057 | enquête (do mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 42.39 | 1272 | comique (mib majeur) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel |
| 46.30 | 1389 | règle (mib majeur) : orgue doux, basse en blanches, tic de bloc de bois, vibraphone |
| 50.29 | 1509 | stop : coupe nette, reprise à 51.83 s |
| 51.52 | 1546 | tension (do mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 51.83 | 1555 | stab : accord percuté i (do mineur) |
| 60.00 | 1800 | révélation (mib majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-9 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.30 | 9 | sirene (variante=fr, duree_s=5.5, gain_db=-4) | sirène de police au loin (« us » ou « fr ») | -17.0 LU |
| 3.59 | 108 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 4.62 | 139 | tampon (gain_db=-4) | coup de tampon sur un document | -13.0 LU |
| 7.57 | 227 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 8.37 | 251 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 17.03 | 511 | tampon | coup de tampon sur un document | -9.0 LU |
| 17.89 | 537 | bip (n=5, hz=1400) | bip électronique (n impulsions, hz) | -13.0 LU |
| 22.80 | 684 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 29.80 | 894 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 34.24 | 1027 | impact | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 35.14 | 1054 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 38.54 | 1156 | pop (hauteur=1.0) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 39.16 | 1175 | pop (hauteur=1.1) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 40.13 | 1204 | pop (hauteur=1.2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 40.85 | 1225 | pop (hauteur=1.3) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 41.63 | 1249 | pop (hauteur=1.4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 44.01 | 1320 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -12.0 LU |
| 47.72 | 1432 | pop (hauteur=1.0) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 48.64 | 1459 | pop (hauteur=1.15) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 49.78 | 1494 | pop (hauteur=1.3) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 50.74 | 1522 | toc | coup frappé à une porte en bois (un coup ; en placer trois pour « toc toc toc ») | -10.0 LU |
| 51.02 | 1531 | toc | coup frappé à une porte en bois (un coup ; en placer trois pour « toc toc toc ») | -10.0 LU |
| 51.30 | 1539 | toc | coup frappé à une porte en bois (un coup ; en placer trois pour « toc toc toc ») | -10.0 LU |
| 51.93 | 1558 | toc | coup frappé à une porte en bois (un coup ; en placer trois pour « toc toc toc ») | -10.0 LU |
| 54.70 | 1641 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 57.88 | 1736 | toc | coup frappé à une porte en bois (un coup ; en placer trois pour « toc toc toc ») | -10.0 LU |
| 58.13 | 1744 | toc | coup frappé à une porte en bois (un coup ; en placer trois pour « toc toc toc ») | -10.0 LU |
| 60.84 | 1825 | pop (hauteur=1.4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 62.50 | 1875 | pop (hauteur=1.1) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.0 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 13 LU sous la voix pendant la parole, +3 dB dans les blancs (baisse calée sur words.json).
- Musique : -30.2 LUFS intégré ; **-30.7 LUFS pendant la parole** (écart 12.7 LU), -29.3 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 12.9 LU, 10e centile 8.3 LU, minimum 2.1 LU.
- Bruitages : -30.6 LUFS intégré. Crêtes : musique -15.9 dBTP, bruitages -11.2 dBTP.
- Durées des mp3 : musique.mp3 72.300 s, bruitages.mp3 72.300 s (vidéo 72.300 s).
