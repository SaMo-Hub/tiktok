# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **100 bpm**, graine 11, 69.60 s, calcul 27 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | tension | 0.00-7.19 | 0.00-7.19 | ré mineur | 3 | i bII V7 | -11.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 2 | enquete | 7.19-36.65 | 7.20-36.60 | ré mineur | 13 | i i VI VI iv iv V7 V7 i i VI VI iv | -11.1 (parole) | 60 notes, 16 hors accord (toutes résolues) |
| 3 | tension | 36.65-45.28 | 36.60-45.00 | ré mineur | 4 | i bII i V7 | -13.4 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 4 | tension | 45.28-56.48 | 45.00-56.40 | ré mineur | 5 | i bII i bII V7 | -11.3 (parole) | 0 notes, 0 hors accord (toutes résolues) |
| 5 | revelation | 56.48-69.60 | 56.40-69.60 | fa majeur | 6 | vi IV I V vi I | -10.8 (parole) | 15 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 7.20 | 216 | enquête (ré mineur, swing 0.60) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué |
| 36.60 | 1098 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 45.00 | 1350 | montee : montée de 1.2 s vers 45.00 s (caisse claire, timbales, cymbale à l'envers, glockenspiel) |
| 45.00 | 1350 | tension (ré mineur) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton |
| 53.12 | 1594 | stop : coupe nette, reprise à 54.35 s |
| 54.35 | 1631 | stab : accord percuté bII (ré mineur) |
| 56.40 | 1692 | révélation (fa majeur) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-9 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|
| 0.12 | 4 | impact (gain_db=-6) | choc sourd + craquement (secousse de caméra) | -14.0 LU |
| 4.09 | 123 | pop | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 5.28 | 158 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 7.49 | 225 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -11.0 LU |
| 8.49 | 255 | papier | papier : « feuille » (glissé + claquement) ou « froisse » | -11.0 LU |
| 9.38 | 281 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 16.00 | 480 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 21.82 | 655 | coulisse (variante=descend) | sifflet à coulisse (« descend » : chute, « monte » : surprise) | -12.0 LU |
| 24.41 | 732 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 28.62 | 859 | tampon | coup de tampon sur un document | -9.0 LU |
| 32.05 | 961 | whoosh | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 41.46 | 1244 | whoosh (sens=gauche) | souffle filé de gauche à droite (panoramique, transition rapide) | -12.0 LU |
| 42.88 | 1286 | tampon | coup de tampon sur un document | -9.0 LU |
| 46.44 | 1393 | bip (n=3, hz=900) | bip électronique (n impulsions, hz) | -13.0 LU |
| 48.18 | 1445 | pop (hauteur=1.2) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 51.18 | 1535 | pop (hauteur=1.3) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 53.17 | 1595 | impact | choc sourd + craquement (secousse de caméra) | -8.0 LU |
| 56.48 | 1694 | tictac (duree_s=2.4) | horloge (tic-tac, 2 par seconde) | -14.0 LU |
| 58.81 | 1764 | pop (hauteur=1.4) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |
| 60.81 | 1824 | pop (hauteur=1.1) | « plop » qui monte (apparition d'un objet, d'une étiquette) | -11.0 LU |

## Niveaux mesurés (BS.1770)
- Voix : **-18.2 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 13 LU sous la voix pendant la parole, +3 dB dans les blancs (baisse calée sur words.json).
- Musique : -30.6 LUFS intégré ; **-31.1 LUFS pendant la parole** (écart 12.9 LU), -29.5 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 13.2 LU, 10e centile 9.4 LU, minimum -2.1 LU.
- Bruitages : -31.1 LUFS intégré. Crêtes : musique -14.3 dBTP, bruitages -6.5 dBTP.
- Durées des mp3 : musique.mp3 69.600 s, bruitages.mp3 69.600 s (vidéo 69.600 s).
