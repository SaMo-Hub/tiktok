# « La flamme blanche » partie 1 (a22) — plan de fabrication v5 (16/12/2026)

Rendu : `out/t4/flamme/flamme-blanche-p1-v5.mp4` (v4 gardée : `flamme-blanche-p1-v4.mp4`, sources v4 dans `v4/`).
Une seule horloge : les temps des plans sont ceux de la voix actuelle (`lignes.json`, `mots.json`) via `L(ligne, k)` et
`M(ligne, mot, k, n)` dans `src/t4/FlammeBlanche.tsx` (plus de `recalage.json`). 9:16, 1080×1920, 30 i/s, 78,7 s, 74 plans.

## Chaîne de fabrication
1. `script.json` → `outils/voix_episode.py` (venv `outils/python/.venv`, `PATH` avec `/opt/homebrew/bin`) : narrateur Sacha
   (`voix_commune`) accéléré par `vitesse_commune` 1,15, voix edge-tts par `vitesse_edge` 1,1 (atempo, hauteur inchangée, cache intact).
   Contrôle : `mlx-whisper` sur `voice.mp3` (les lignes de l'Orbe, très graves, se transcrivent à part).
2. `python3 episodes/a22-flamme-blanche/feuille_v5.py` → `musique.json` (sections, événements, bruitages datés sur la voix), puis
   `outils/musique/compose.py episodes/a22-flamme-blanche` → `musique.mp3`, `bruitages.mp3` ; copier voix, musique et bruitages dans
   `public/ep/a22-flamme-blanche/`.
3. Relecture : `remotion render src/index.ts RelectureFlamme out/t4/flamme/rel5 --sequence --image-format=jpeg` (3 instants × 74 plans,
   ~1 min 20) puis `python3 outils/planche_flamme3.py out/t4/flamme/rel5 out/t4/flamme/rel5-a.jpg 4 170 0 28` (et 28-56, 56-80).
4. Rendu `FlammeBlanche` en concurrency 1, loudnorm deux passes à -14 LUFS, `outils/controle_images.py`, planche de rythme
   `python3 outils/planche_rythme.py <mp4> <jpg>` comparée à `out/t4/ref/rythme/ref-Dg6Gv4eRhix-05s.jpg`.

## Rythme (relevé sur la référence, règle durable)
- Référence « The Black Orb » (Dg6Gv4eRhix, 99 s) : 51 coupes détectées, moyenne 1,95 s, médiane 1,03 s ; le début (pouvoirs) coupe
  toutes les 0,5 s, l'action (0-46 s) toutes les ~1,1 s, l'émotion (le vide) tient 3 à 7 s.
- v5 : 74 plans pour 78,7 s (≈ 1,06 s), un plan par membre de phrase dans l'action, 1,5-2 s dans l'émotion.
- Chaque plan est déjà lancé à sa 1re image : caméra `vif` (départ franc, fin douce), gestes et effets démarrés 0,1-0,3 s avant la coupe.

## Plans (n → voix ; détail dans PLANS de FlammeBlanche.tsx)
- **1-13 pouvoirs** : main sur l'orbe (1), grue sur la salle (2), l'orbe s'allume rouge (3), visage rouge (4), feu (5), eau (6), terre (7),
  foudre (8), « Et blanc, la lumière » : orbe blanche, élève blasé avec une petite lueur (9), cour de nuit : un allumeur allume une
  lanterne d'une pichenette en bâillant, une passante éclaire son chemin (10), villageois sur l'orbe grise (11), emmené (12), la porte (13).
- **14-20 chaumière** : Milo (14), la mère coud (15), bougie (16), elle lève les mains (17), l'oiseau en ombre chinoise bat des ailes sur
  le mur du fond, Milo sourit (18), la mère parle, l'oiseau s'efface (19), Milo (20).
- **21-34 cérémonie** : grue (21), tribune (22), Naïa (23), la vague jusqu'aux vitraux (24), Bastien (25), premier rang qui recule (26),
  Côme dans l'allée (27), gros plan qui recule devant lui (28), sa flamme (29), jusqu'au plafond (30), la tribune se lève (31), premier
  rang (32), Côme bouscule Milo (33), Côme (34).
- **35-41 rien** : main (35), yeux fermés (36), plongée (37), orbe grise (38), visage qui tombe (39), directrice (40), « Sortez-le » (41).
- **42-49 expulsion** (`Expulsion4.ts`, d'après `out/t4/ref/expulsion/`) : les gardes foncent (42), la prise en face (43), Côme pointe
  (44), la tribune rit (45), traîné dans l'allée, caméra qui recule devant lui (46), au ras du sol devant ses talons (47), cour sous la
  pluie : jeté par la porte, un tour en l'air, gerbe (48), étendu, la porte se referme (49).
- **50-54 l'ombre** : rires (50), plongée sur son ombre restée devant l'orbe (51), elle tourne la tête (52), la lueur dans l'orbe (53),
  travelling dans le blanc (54).
- **55-58 le vide** : Milo et les yeux (55), le grand œil (56), l'étoile dans la paume (57), son ombre s'étire et éteint les flammes (58).
- **59-68 la nuit** : Milo passe près de sa mère endormie (59), la bougie consumée (60), le toit (61), la main s'ouvre (62), l'ombre se
  déploie sur la ville et avale les lumières (63), au-dessus des toits (64), une seule lumière (65), son visage (66), contrechamp (67),
  vue d'oiseau : l'ombre fait la taille de la ville, un instant l'oiseau de sa mère (68).
- **69-73 la fenêtre** : château noir (69), la fenêtre se rallume (69b), la directrice (70), l'ombre sur la ville (71), elle (72),
  elle souffle la bougie sur « tournoi » → noir (73).

## Musique et bruitages
`feuille_v5.py` : tension (pouvoirs), calme (chaumière), mystère (cérémonie), révélation (Côme), silence (« Rien »), tension
(expulsion, coupée sur « sous la pluie »), mystère (l'ombre, le vide), révélation (le toit), tension montante (ombre sur la ville,
fenêtre), arrêt au noir. Nouveaux bruitages (`outils/musique/bruitages.py`) : `pluie`, `prise`, `raclement`, `chute`, `ombre`
(grave, étouffé : sous-basse qui enfle), `extinction` ; rires de foule (`foule` « rires »).
