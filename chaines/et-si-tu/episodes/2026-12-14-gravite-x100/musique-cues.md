# Musique et bruitages — feuille de route

Généré par `pipeline/musique/compose.py` depuis `musique.json` : musique originale synthétisée (numpy/scipy), tonalité **ré mineur**, **84 bpm**, graine 7, 564.18 s, calcul 131 s.

Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). Les poser à volume 1 avec `voice.mp3`.

## Sections
Le début de chaque section est calé sur le temps le plus proche de la section précédente.

| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |
|---|---|---|---|---|---|---|---|---|
| 1 | calme | 0.00-564.18 | 0.00-564.18 | fa majeur | 198 | I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I V I I iii IV I IV I | -18.1 (parole) | 0 notes, 0 hors accord (toutes résolues) |

## Ce qui joue quand
| t (s) | image | musique |
|---|---|---|
| 0.00 | 0 | calme (fa majeur) : nappe chaude, basse pizz, vibraphone |

## Bruitages
Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix (-6 dB + réglage du type + `gain_db`).

| t (s) | image | type | rendu | niveau / voix |
|---|---|---|---|---|

## Niveaux mesurés (BS.1770)
- Voix : **-16.1 LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure du fichier mono). Réglage : musique 22 LU sous la voix pendant la parole, +2 dB dans les blancs (baisse calée sur words.json).
- Musique : -38.0 LUFS intégré ; **-38.1 LUFS pendant la parole** (écart 22.0 LU), -37.3 LUFS dans les blancs.
- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane 22.6 LU, 10e centile 19.3 LU, minimum 9.3 LU.
- Bruitages : -99.0 LUFS intégré. Crêtes : musique -23.6 dBTP, bruitages -600.0 dBTP.
- Durées des mp3 : musique.mp3 564.180 s, bruitages.mp3 564.180 s (vidéo 564.180 s).
- Mélange `mix.mp3` : **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 1.9 LU (gain +1.1 dB, limiteur 2.0 dB au plus). ffmpeg ebur128 : I -15.0 LUFS, LRA 1.9 LU, crête -1.1 dBFS.
