# Style t3 et tournage Studio (déplacé du CLAUDE.md le 17/12/2026)

Texte déplacé tel quel depuis le `CLAUDE.md` de l'essai (allègement du 17/12/2026). Les pièges généraux sont aussi résumés dans la section « Pièges relevés » du `CLAUDE.md`.

## Repères rapides

- Un épisode = `episodes/<n°-slug>/` (`script.json` → `outils/voix_episode.py` → `outils/donnees_luau.py` →
  module Studio `EpNNDonnees`) ; mise en scène dans `studio/EpNN.lua`, envoyée dans Studio par `execute_luau`
  (HTTP refusé par Studio). Le texte des modules dans Studio peut avoir divergé du fichier local (corrections
  envoyées par remplacement) : le fichier local reste la référence, garder les deux alignés.
- `EpNN.verifier(pas)` (Ep06 et suivants) : contrôle sans capture des personnages à moins de 2 studs et des
  caméras collées à un personnage (cheveux, corps). À lancer avant les aperçus et le tournage.
- Aperçus : `outils/apercus.py <dossier> <nom1> …` + boucle Studio qui affiche les vues marquées 1700, 1701…
  (sous zsh, passer la liste de noms par `xargs`, pas par une variable : zsh ne la découpe pas).
- Tournage : `Kit.tournage_fixe` + `outils/capture.py <dossier> --continu <n>` ; montage : composition
  `EpisodeRoblox` (`--props=episodes/<slug>/props.json`) puis `loudnorm` à -14 LUFS.
- Rendu : `../../node_modules/.bin/remotion render src/index.ts <Compo> out/x.mp4`.
- **Images fixes (22/11/2026, voie actuelle)** : `script.json` → `outils/voix_episode.py` (voix `narr` Léo, `jade`, `clemence`…) →
  `studio/<A|B>NN.lua` sur `studio/Fixe.lua` → `outils/plans_depuis_lua.py` → capture `--continu <n>` + `E.tourner(1.3)` →
  `outils/monteur_plans.py` → `musique.json` + `outils/musique/compose.py` (musique continue, coupures rares) →
  `outils/props_episode.py` → `props_montage.py` (habillage `{}`) → rendu `EpisodeRoblox` → `loudnorm`. Épisodes `aNN-*` =
  « Dans cette ville… » (`chaines/dans-cette-ville`), `bNN-*` = « Dans ce monde… » (`chaines/dans-ce-monde`), `cNN-*` = « Dans mon monde… » (`chaines/dans-mon-monde`, voix `heros`, `roi`, `grandpere`).
- **Style Three.js « cubique fait maison » (23/11/2026, validé par Sacha sur images fixes)** : tout en code dans `src/t3/`,
  sans Studio. `Perso.tsx` (proportions R6, corps à arêtes presque vives, tête arrondie comme la tête classique, vêtements
  peints en canvas par `Textures.ts`, cheveux en touffes, `couche`, `teteSeule`), `Visages.ts` (visages dessinés en code :
  14 expressions, sourcils, reflets, bouches à dents, larmes, sueur ; `levres()` pour parler), `Ville.tsx` (place pavée,
  maisons, guirlandes, `Pouf` = nuage de voix), `Lieux.tsx` (chambre, classe, cantine, cabinet posés à x = 300…600,
  affiches et objets à texte). Composition `FicheT3` (vues fixes), épisode `CouleurP1` (plans `{t, lieu, cam, jeu, r}`) et
  `ApercuC1` (une image au milieu de chaque plan : `--sequence --image-format=jpeg`, ~15 s pour 57 plans). Post-traitement
  `@react-three/postprocessing` : N8AO (ombres de contact), flou de profondeur sur les gros plans, SMAA, vignette.
  **Pièges** : en 9:16 le champ horizontal est étroit (≈ 28° pour 48° vertical) : un gros plan épaules demande ~7 unités,
  d'où le recul `r` (1,6 par défaut) appliqué à chaque caméra ; un nuage de voix face caméra cache le visage → `ecart` ;
  les murs des pièces sont des plans à une face (invisibles de derrière), mais pas les affiches (boîtes). Rendu ≈ 0,3 s
  par image (épisode de 104 s en ~15 min).
  **Partie 2 (`CouleurP2`, 24/11/2026)** : réutilise distribution, décors et outils de `CouleurP1` (exportés : `A`, `face`, `glisse`,
  `PoufDe`, repères `L_COL`, `CH/CL/CA/CB`…, `razActeurs()` à appeler en tête de `Scene`), ajoute le plateau télé (x = 700, bureau
  ouvert de 4,3 de haut pour cacher un enfant assis dessous) et l'hôpital (x = 800, machine à écran), `Perso` accepte `dort`
  (yeux fermés). Leçons : un duo qui se tient la main (`paire`, 3 à 3,6 d'écart) se filme à 12 unités au moins, sinon on ne voit
  que les bras ; un nuage de réplique en gros plan se pose au-dessus de la tête (`PoufTete`), jamais devant ; les fanions de la
  place coupent les visages si la caméra est à leur hauteur (y 5 à 7) : filmer en dessous (y 3,6) ou au-dessus (y 9,5).
  **« L'ombre » (`OmbreP1`, 25/11/2026)** : `Perso` accepte `silhouette` (tout noir mat, yeux et bouche blancs) et `plat` (visage
  avancé pour rester visible une fois écrasé) ; un personnage aplati = groupe `scale` 0,12 (y au sol, z au mur) autour d'un `Perso`
  couché. Pièges : `SA`, `CH`, `CL`, `CA` prennent (x, z, y), pas (x, y, z) ; les pièces n'ont ni mur de devant ni sol au-delà (le
  ciel apparaît en regardant vers +z) ; sur la place, une caméra à z > −10,8 ou vers x ±12…14 a un fanion collé à l'objectif ; un
  objet tenu (téléphone qui filme) se lit mieux en vue subjective que par-dessus l'épaule. Partie 2 (`OmbreP2`, 26/11/2026) : importe
  salon, `Ombre`, `Sol`, `Mur` et objets d'`OmbreP1` (exportés) ; `Salon` accepte `lampe` (lampadaire éteint/allumé) ; `Change` (l'ombre
  prend les couleurs, écrasement latéral), `Releve` (l'aplat se relève), `OmbrePortee` (ombre dessinée au sol, pieds → direction).
  Une caméra « face » à un personnage tourné vers −z regarde vers +z et montre le ciel : pour un gros plan, tourner le personnage vers +z.
  **« Cauchemar » (`CauchemarP1/P2`, 25/11/2026)** : module réutilisable `Cauchemar.tsx` (créature, lumières `nuit`/`panne`/`aube`,
  éclairs, dessins lumineux, carton, bruitages `public/sfx/k_*`). Nuit lisible = lune bleue forte + une lumière ponctuelle à la
  caméra (`decay` 0, ≈ 1,15). Couché : tête en `pos + (0, 0, −4,66 × taille)`, filmer d'au-dessus côté pieds ; assis : `pos.y` =
  hauteur de l'assise − 1,5 ; objet tenu placé par `pt(pos, lacet, x, y, z)` dans le repère du personnage.

  **Qualité « soignée » (01/12/2026)** : `Habillage.tsx` commun : `Lumiere` (ambiances `jour`, `doree`, `soir`, `nuit` : ciel en dégradé,
  soleil bas et coloré, brume ; remplace `Ciel` + `Lumieres`), mobilier (`Plante`, `Etagere`, `Tapis`, `Cadre`, `Coussin`, `Carton`, `Ballon`) et
  habillages de pièces (`HabillageSalon` avec `raclette`, `HabillageChambre`, `HabillageClasse`) ; `Classe` accepte `tableau` (texte du tableau).
  Ajouter `Bloom` (seuil 0,82) au post-traitement. Comparatif actuel / soigné : composition `MensongeApercu` (images 0-5 / 6-11).
  Pièges : le lit rose de la chambre occupe x 3,2…7,8 et z −6,2…2,2 (personnage dedans = coupé) ; un figurant entre la caméra et le sujet
  bouche toute l'image en contre-plongée ; une pièce n'a pas de plafond (caméra trop haute = ciel au-dessus des murs).

  **Bouches qui parlent (01/12/2026, retour de Sacha)** : `levres()` choisit la forme d'après l'énergie de la voix (`e` < 0,4 ≤ `a` < 0,72 ≤ `o`),
  plus d'alternance a/o à l'horloge ; l'énergie se lisse (maximum sur ±2 images puis moyenne, `energie()` de `Mensonge.tsx`) ; jamais de
  fausse parole (énergie inventée) pour un personnage qu'on n'entend pas ; une réplique se filme en gros plan, visage vers la caméra.

