# « La flamme blanche » partie 1 (a22) — plan de fabrication v9 (16/12/2026)

Rendu : `out/t4/flamme/flamme-blanche-p1-v9.mp4` (v7 gardée : `flamme-blanche-p1-v7.mp4` ; sources v7 dans `v7/` : voix, musique,
feuille v6, `FlammeBlanche-v7.tsx.txt`, ancien plan `plan-fabrication-v6.md`). 9:16, 1080×1920, 30 i/s, ~82,5 s, 95 plans.
Première vidéo de la chaîne « Anime Cube ».

## Ce qui change en v9
- **Script** (`script.json`, 36 lignes ; ancien `script-v6.json`) : ouverture « Dans ce monde, à quinze ans, une orbe choisit ton
  pouvoir » + une ligne par pouvoir (armée, fontaines du roi, remparts, une chance sur mille, lanternes, jeté hors des murs) ; la
  mère tousse, les guérisseurs ne soignent que les familles de l'académie ; Côme : « Pas d'académie, pas de guérisseur. Dommage pour
  ta mère. » ; l'Orbe : « Ta mère, je peux la sauver… si tu me laisses sortir. »
- **Voix** : `voix_commune` par objet : narr = Sacha, Côme = Sacha +2 demi-tons, Orbe = Sacha −6 + effet « orbe » ; mère et
  directrice en edge-tts ; ×1,15 / ×1,1. Contrôle mlx-whisper ligne par ligne (les lignes de l'Orbe se vérifient sur la prise
  brute du cache, avant le décalage : « ne loue » pour « n'a eu l'ombre » sur la version décalée).
- **Ouverture en rafale** (Dg6Gv4eRhix 0-12 s) : `Explosion` / `planOrbe` (o1-o4 : feu, eau, foudre, terre, effet né 0,17 s avant
  la coupe ; o5 : la salle, éclat blanc `Lumiere5 rayons`) ; à chaque couleur un insert d'orbe (1a-4a) puis le gag dans la ville :
  1b-1c général (`GENERAL` = garde au tabard rouge, cape, `lancerFeu`, `Feu5 mur` derrière lui) et l'armée (`Armee`, poings levés),
  2b-2c fontainière (`lancerEau`, `Eau5 colonne` s 2,3 sur le puits) et le roi (`ROI`, nouvelle `couronne` de `Perso4`), 3b-3c maçon
  et rempart (`MurMonte` 15 × 12 rangs), 4b-4c éclair dans la rue et Zéphine, 5a-5d lumière (blasé, allumeur, rue, fillette), 6a-6c
  orbe vide puis jeté hors de la porte de ville (`JeteCorps`, généralisation de `Jete`, côté champs z ≈ 93).
- **Chaumière** : `MereV9` (coud → quinte de toux `quinte`/`quintes` : buste et épaules qui sautent toutes les 0,3 s, main devant la
  bouche, l'aiguille tombe ; puis main tendue vers Milo), `Pieces` (trois pièces et une bourse vide), `MiloPres` (debout à côté
  d'elle, placé par calcul pour que sa main rejoigne la sienne : `MILO_PRES_A`), plans 19-19d, 20, 20c.
- **Cérémonie** : 34 raccourci, 36 yeux fermés sur « pensé », 36b souvenir de la mère (flash chaud), 44-44c Côme attend au bord de
  l'allée et se penche sur Milo traîné (`ComePique`, traîné dès la ligne 21, `VIT_TRAINE` 3,6).
- **Le vide** : 57 grand œil plein cadre, 57b Milo tenté, 58 son ombre debout derrière lui (`OmbreDebout` : `Perso4 silhouette`
  ×1,22, monte du sol, main sur l'épaule). `Vide` reçoit `rose` (lumière rose réglable : 0 quand Milo fait face à l'œil) ; le vide
  n'est plus rendu deux fois par `Lx.Comp`.
- **Lumière** : préréglages `ECL_REF` (méthode de `EssaiEclRef-v8.tsx.txt`), chaumière `ECL_REF.bougie`.
- **Son** : `feuille_v9.py` ; nouveaux bruitages `toux` et `pieces` (`outils/musique/bruitages.py`).

## Chaîne de fabrication
1. `script.json` → `outils/voix_episode.py` (venv `outils/python/.venv`, `PATH` avec `/opt/homebrew/bin`) : narrateur Sacha
   (`voix_commune`) accéléré par `vitesse_commune` 1,15, voix edge-tts par `vitesse_edge` 1,1 (atempo, hauteur inchangée, cache intact).
   Contrôle : `mlx-whisper` sur `voice.mp3` (les lignes de l'Orbe, très graves, se transcrivent à part).
2. `python3 episodes/a22-flamme-blanche/feuille_v9.py` → `musique.json` (sections, événements, bruitages datés sur la voix), puis
   `outils/musique/compose.py episodes/a22-flamme-blanche` → `musique.mp3`, `bruitages.mp3` ; copier voix, musique et bruitages dans
   `public/ep/a22-flamme-blanche/`.
3. Relecture : `remotion render src/index.ts RelectureFlamme out/t4/flamme/rel6 --sequence --image-format=jpeg` (3 instants × 74 plans,
   ~1 min 20) puis `python3 outils/planche_flamme3.py out/t4/flamme/rel6 out/t4/flamme/rel6-a.jpg 4 170 0 28` (et 28-56, 56-80).
4. Rendu `FlammeBlanche` en concurrency 1, loudnorm deux passes à -14 LUFS, `outils/controle_images.py`, planche de rythme
   `python3 outils/planche_rythme.py <mp4> <jpg>` comparée à `out/t4/ref/rythme/ref-Dg6Gv4eRhix-05s.jpg`.

## Rythme (relevé sur la référence, règle durable)
- Référence « The Black Orb » (Dg6Gv4eRhix, 99 s) : 51 coupes détectées, moyenne 1,95 s, médiane 1,03 s ; le début (pouvoirs) coupe
  toutes les 0,5 s, l'action (0-46 s) toutes les ~1,1 s, l'émotion (le vide) tient 3 à 7 s.
- v5 : 74 plans pour 78,7 s (≈ 1,06 s), un plan par membre de phrase dans l'action, 1,5-2 s dans l'émotion.
- Chaque plan est déjà lancé à sa 1re image : caméra `vif` (départ franc, fin douce), gestes et effets démarrés 0,1-0,3 s avant la coupe.

## Plans v9 (n → voix ; détail dans PLANS de FlammeBlanche.tsx)
- **o1-o5 (ligne 0)** : orbes qui explosent (feu, eau, foudre, terre), la salle dans l'éclat blanc.
- **1a-6c (lignes 1-6)** : par couleur, insert d'orbe puis gag dans la ville (général et armée ; fontainière et roi ; maçon et
  rempart ; éclair et Zéphine ; blasé, allumeur, rue, fillette ; orbe vide, jeté hors des murs).
- **14-20c (lignes 7-10)** : Milo, couture, bougie, oiseau ; toux (19), Milo inquiet (19b), pièces (19c), Milo près d'elle (19d) ;
  « Entre à l'académie » (20), Milo décidé (20c).
- **21-34 cérémonie**, **35-36b** main, yeux fermés, souvenir de la mère ; **38-43** orbe sombre, directrice, prise ; **44-45** pique
  de Côme ; **46-49** traîné, jeté sous la pluie ; **50-54** l'ombre restée, la lueur ; **55-58** le vide, le grand œil, Milo tenté,
  son ombre debout ; **59-68** la nuit, le toit, la ville s'éteint ; **69-73** la fenêtre de la directrice, noir sur « tournoi ».

## Musique et bruitages
`feuille_v9.py` : tension (pouvoirs, stabs sur chaque orbe), comique (la lumière), revers (la toux, « pour nous deux »)… ; v6 : tension (pouvoirs), calme (chaumière), mystère (cérémonie), révélation (Côme), silence (« Rien »), tension
(expulsion, coupée sur « sous la pluie »), mystère (l'ombre, le vide), révélation (le toit), tension montante (ombre sur la ville,
fenêtre), arrêt au noir. Nouveaux bruitages (`outils/musique/bruitages.py`) : `pluie`, `prise`, `raclement`, `chute`, `ombre`
(grave, étouffé : sous-basse qui enfle), `extinction` ; rires de foule (`foule` « rires »).

## Mesures v9 (16/12/2026)
- 82,5 s, 95 plans (94 coupes détectées, moyenne 0,88 s, médiane 0,83 s ; 0-15 s : 24 plans) ; -14,0 LUFS ; `controle_images.py` : aucune image suspecte (noir final voulu).
- Contraste (`out/t4/flamme/contraste/mesures-ref-v7-v9.md`) : % < 0,08 21,4 (réf. 24,9), 30 % sombres 0,105 (0,097), médiane 0,263 (0,259), saturation 0,633 (0,625), visage clair/ombre 2,75 (2,88). Chaumière et nuit plus claires que la référence.
- Brûlures (`out/t4/flamme/brulures-v9.txt`, planche `brulures-v9.jpg`) : 0,50 % de l'image (effets plein cadre), visages 0,14 % ; les 5 images > 1 % sont des disques de masque posés sur un effet (foudre de 4a, colonne de feu de 29) ou sur la joue éclairée par la bougie (20c), pas de visage blanc.
- Planches : `out/t4/flamme/v9-05s.jpg` (film, une image / 0,5 s), `out/t4/flamme/debut-ref-v9.jpg` (0-12 s, référence en haut), relectures `rel9a-{a,b,c,d}.jpg`.
