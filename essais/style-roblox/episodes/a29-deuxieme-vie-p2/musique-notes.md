# Musique « La deuxième vie » p2 (a29) — musique_dv2.py

Originale, inspirée par la couleur de « Numbers » (arpège de guitare claire en croches, médium, chorus, notes chromatiques), autre grille, autres notes. Aucun échantillon de la référence.

- **Tempo** 92 bpm, 4/4, croche 0,326 s, mesure 2,609 s. Si mineur / ré majeur.
- **Grille** (1 accord par mesure, boucle de 4) : Bm9 | Gmaj7#11 | Gm6 | F#7(b9). Voix intérieure chromatique sur la 4e croche : B (m1, m2) -> Bb (m3) -> A# (m4). Deux variantes d'arpège (A / B) en alternance un cycle sur deux. Registre C#4-B4.
- **Son** : pluck additif (`instruments.pluck`) + chorus (2 copies à +-8 cents, gauche / droite), passe-bas variable, bosse à 760 Hz, wow de bande +-5 cents à 0,3 Hz, réverbe de plaque (RT60 1,6 s), nappe `pad`, basse sinus (fondamentales B2 G2 G2 F#2), batterie lo-fi (grosse caisse feutrée, rim sur 2 et 4, charleston en croches, swing 55 %), bruit de vinyle à -38 dB.
- **Structure** (temps de la voix, sections calées à la croche) :

| s | lignes | contenu |
|---|---|---|
| 0-8 | 0-2 | arpège seul, fort et clair |
| 8-33,4 | 3-12 | arpège + nappe ; mélodie douce sur 2 mesures à 20,9 s |
| 33,4-42,2 | 13-14 | basse + grosse caisse, arpège plus sombre (passe-bas 2,6 kHz) |
| 42,2-48,9 | 15-17 | arpège seul, sec (notes courtes, peu de réverbe) |
| 48,9-58,5 | 18-20 | batterie complète, basse, mélodie (cycle à 52,2 s) |
| 58,5-65,4 | 21-23 | doux, sans batterie (nappe, basse légère) ; fin de la mélodie |
| 65,4-83,8 | 24-27 | arpège filtré (passe-bas 5,2 kHz -> 0,56 kHz), nappe tendue, plus de batterie |
| 83,8-88,3 | 28 | respiration : une croche sur deux, très filtré, nappe |
| 88,3-92,85 | 29-30 | montée (octave aigu, charleston en doubles, grosse caisse, souffle à l'envers, mélodie) |
| 92,85-94,48 | | **silence net** (fondu de 12 ms, vinyle et réverbe coupés) |
| 94,48-97,18 | carton | Bm9 résolu, accord arpégé, F#5 tenu, queue de réverbe, fondu 1,3 s |

- **Fichiers** : `musique-brute.wav` (97,184 s, 48 kHz stéréo 24 bits, -16,0 LUFS intégrée, true peak -3,4 dBTP) ; `musique.wav` (même durée, prête à poser à volume 1 sous `voice.mp3`) ; aperçu `out/t4/dv2/musique-apercu.mp3` (voix + musique) ; `musique-partition.json` (notes jouées, pour le contrôle).
- **Niveaux de `musique.wav`** (voix : -15,8 LUFS en narration, -16,1 sur les répliques, -16,2 au total) : musique à -29,8 LUFS sous la narration (-14 dB), -33,6 sous les répliques (aurel, kael, lina, soit -18 dB), +6 dB dans les silences de plus de 0,6 s et sur le carton, +3 dB sur la montée finale. Baisse en 80 ms, remontée en 350 ms. Gain global appliqué à la brute : -14,0 dB. True peak de la version mixée : -12,2 dBTP.
- **Refaire** (depuis `essais/style-roblox`) :
  `../../outils/silence.sh ../../outils/python/.venv/bin/python -I episodes/a29-deuxieme-vie-p2/musique_dv2.py --apercu`
  (~25 s). Pour changer les niveaux : `courbe_niveau` (dB par situation) et `mixer` (-14 dB) ; pour les couches : `OFFSETS`.
- **Contrôle d'originalité** : comparer `musique-partition.json` aux notes de la référence (pyin sur la version instrumentale) : aucune suite de 4 notes en commun (hauteurs exactes, classes de hauteur, intervalles), pour l'arpège comme pour la mélodie.

## Réglage du 19/12/2026 (remplace les niveaux ci-dessus)
Musique à -10 dB sous la narration, -3 dB de plus sous les répliques, silences > 0,4 s à -6 dB sous la voix, carton +6 et montée +3 relatifs à la narration, passe-haut 120 Hz, creux -3 dB à 2,2 kHz pendant la parole. `musique-brute.wav` n'est réécrite qu'avec `--brute`.
