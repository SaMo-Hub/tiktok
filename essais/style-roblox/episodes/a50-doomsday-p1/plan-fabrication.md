# « Doomsday » partie 1 (a50) — plan de fabrication v1 (20/12/2026)

Chaîne Anime Cube (@foumaisvrai1). **Script validé par Sacha** : `script.md` → `script.json` (20 lignes, 241 mots ; ~70 s de voix +
pauses ≈ **76 s**, + carton 1 s). 9:16, 1080×1920, 30 i/s. Sortie **`out/t4/doomsday-p1/doomsday-p1-v1.mp4`**.
**Urgent** : l'épisode doit sortir pendant la hype du film (sorti le 18/12). Vise juste du premier coup.

Références déjà fabriquées (personnages, effets, décors, repères, pièges) : **`docs/episodes/a50-doomsday-p1.md` (à lire en entier)** et
planches `out/t4/doomsday-p1/fiche.jpg`, `fiche-gros-plans.jpg`, `effets-decors.jpg` (vues `VUES_DDP1` de `src/t4/TestDoomsdayP1.tsx` :
partir de leurs cadrages, ils sont déjà vérifiés). Fatalis et Thor sont ceux de a49 (`TroupeDoomsday.ts`), rien d'autre de a49 ne sert.

## Modèle à suivre
- Structure de l'épisode : `src/t4/DeuxiemeVieP1.tsx` (plans `{n, t, lieu, vue, jeu}` datés par `L(ligne,k)` / `M(ligne,mot,k,n)` sur
  `lignes.json` / `mots.json`, caméra `suivi`, `CartonFin`) et son plan `episodes/a28-deuxieme-vie-p1/plan-fabrication.md`.
- **Le combat (lignes 9 à 15) est une simulation continue en temps absolu**, comme `src/t4/FoudreSim.ts` (a25) et `FinaleSim.ts` (a26)
  (lire `docs/episodes/a25-foudre.md` et `a26-finale.md`) : un fichier **`src/t4/DoomsdayP1Sim.ts`** = horloge (`L`, `M`), tous les
  repères de temps (`T_THOR`, `T_ECL`, `T_RET`, `T_TOR`, `T_VERT`, `T_OBEIT`, `T_LANCE`, `T_DOIGT`, `T_ONDE`, `T_MASQUE0/1`…),
  positions = sommes de déplacements qui partent de 0 et y restent, poses = UNE suite `cles(t, …)` par personnage (gestes du kit
  `Anim4.ts` : `lancerFoudre`, `lancerFeu`, `recul`, `encaisse`, `sautEsquive`, `reception`, `roulade`, `tombeGenoux`…), effets calculés
  depuis la main (`repereMain4(propsVif(props(t)))`). **Chaque plan ne fait que filmer** : rien ne saute à une coupe.
- Nouveaux fichiers : `src/t4/DoomsdayP1.tsx` (compositions `DoomsdayP1` et `RelectureDDP1`, mêmes options que `RelectureDV1`),
  `src/t4/DoomsdayP1Sim.ts`, ajoutés à l'entrée réduite **`src/index-a50.tsx`** (ne pas passer par `src/index.ts`). Objets propres à
  l'épisode dans `ObjetsDoomsdayP1.tsx` (par ajout seulement). Ne modifier aucun fichier d'une autre série.

## Distribution, effets, décors (tout existe, ne rien refaire)
- Troupe `src/t4/TroupeDoomsdayP1.ts` : `CAP` (bouclier au bras gauche), `CAP_SANS_BOUCLIER` + `bouclierMain()`, `STRANGE`, `PANTHERE`,
  `wolverine(sortie)` / `WOLVERINE` / `WOLVERINE_GRIFFES`, `REED`, `SUE`, `JOHNNY`, `torche(vert)` (à envelopper dans `<Embrase>`),
  `BEN`, `SPIDEY`, `SPIDEY_DECHIRE`, `fatalisDemasque(t, {leve, vert, capuche})`, `TONY`, `TONY_VERT`. De a49 : `fatalis(t, {yeux, capuche,
  cape})`, `THOR`, `marteauThor(angle, lueur, t)`.
- Objets `ObjetsDoomsdayP1.tsx` : `BouclierCap {cadre, eclat}`, `Griffes {sortie, eclat}`, `MasqueFatalisLeve {leve}`,
  `masqueFatalisMain()`, `LueurYeux {k}`, `Embrase {k}`, `Invisible {k}`.
- Effets `FXDoomsday.tsx` : `TerresAlignees`, `Terre`, `TerreCubes`, `SignalCiel`, `PortailStrange` (orange / `couleur="bleu"`),
  `EclairDD` (bleu `#7ab8ff` pour Thor, vert `#5aff6a` pour Fatalis), `ArcsArmure`, `JetFlammes {vert, retour}`, `FlammesCorps {vert}`,
  `FumeeVerte`, `ChampForce`, `BrasElastique`, `TirToile {k, mou}`. Plus FX5 : `Anneau5`, `Etincelles5`, `HaloFX`.
- Lieux `LieuxDoomsdayP1.tsx` : `LIEUX_DDP1.ddEspace` (origine 60000) et `LIEUX_DDP1.ddVille` (origine 61000), repères `DDP1`,
  lumières `ECL_DDP1.espace | ville | trone`. Coordonnées ci-dessous = LOCALES du lieu.
- **Repères de la bataille** (ville) : Fatalis debout en `F` = (0, 0, −52), lacet 0 (il regarde +z), taille 1,2 (tête à y 5,5). Trône :
  assis en `DDP1.ville.siege` (0, 3,6, −69,2) avec `pose("assis")` (tête à y ≈ 9,8). Héros en demi-cercle de rayon 14 autour de `F`,
  face à lui, de gauche à droite pour une caméra placée derrière eux (côté +z) :

  | Héros | x | z | | Héros | x | z |
  |---|---|---|---|---|---|---|
  | Wolverine | −12,1 | −45,0 | | Torche | 4,8 | −38,8 |
  | Black Panther | −10,2 | −42,4 | | Mr Fantastique | 7,7 | −40,3 |
  | Strange | −7,7 | −40,3 | | Femme invisible | 10,2 | −42,4 |
  | Captain | −4,8 | −38,8 | | la Chose | 12,1 | −45,0 |
  | Thor | −1,6 | −38,1 | | Spider-Man | 1,6 | −38,1 (arrive en dernier) |

  Lacet de chacun = `atan2(F.x − x, F.z − z)` (en degrés). Toit de Captain : `DDP1.ville.bordToit` (−14,4, 24,1, 11), il regarde l'avenue.
- Voix (`voix_commune` déjà dans `script.json`) : narr = `sacha` ; **Fatalis = `ombre` clonée telle quelle** (ni `demi_tons` ni `effet`) ;
  Spider-Man = `{"voix": "sacha", "demi_tons": 2}` ; `prononcer` posé pour Fatalis, Wolverine, Wakanda, Stark, Spider-Man, Strange.
  `PATH=/opt/homebrew/bin:$PATH ../../outils/python/.venv/bin/python outils/voix_episode.py episodes/a50-doomsday-p1`, puis contrôle
  mlx-whisper ligne par ligne (venv `.venv-qwen-tts`) ; copier `voice.mp3` dans `public/ep/a50-doomsday-p1/`. Si un nom est mal dit,
  retoucher `prononcer` et refaire la prise (supprimer `.voix-max/<clé>.*`). Si une voix sonne faux, me le dire (ne pas changer de voix).

## Règles de mise en scène (non négociables)
- Personne n'est jamais statique (`PersoVif4` / `propsVif`, humeur par plan ; `VIF.souffle` pendant un geste, `VIF.corps` pendant un geste
  de bras). Tout coup = **anticipation** (0,3-0,5 s : le corps se ramasse, la main recule) / **action du corps entier** (pied qui avance,
  taille qui tourne, tête qui suit, 2-3 images) / **impact** (secousse caméra `secousse`, recul, l'effet naît à cet instant) / **suivi**
  (dépassement puis pose tenue qui vibre). Fatalis, lui, ne bouge **pas** jusqu'à la ligne 12 (respiration seule, `VIF.souffle`, ampl
  0,4) : c'est le sujet de la ligne 9 ; il ne lève qu'une main, lentement, et c'est tout.
- Caméra déjà en mouvement à la 1re image (`vif`), geste ou effet lancé 0,1-0,3 s avant la coupe. **Un plan par membre de phrase** dans
  l'action (~1 s), ~0,5-0,7 s sur les énumérations (lignes 6-8), 2-4 s dans l'émotion (lignes 15-19).
- **Une entrée = un plan** pour chaque héros (lignes 6-8), dans l'ordre du texte.
- Gros plan = caméra à ~10 unités, fov 32 (tête ≤ 55 % de la largeur). **Aucun bras, aucun masque, aucune mèche devant un visage en gros
  plan** (bras côté opposé à la caméra, gestes ≤ 45° près de l'objectif). Répliques : visage vers la caméra, `parle` sur la voix (Fatalis
  masqué : pas de bouche, les fentes des yeux pulsent avec la voix : `fatalis(t, {yeux: 0.6 + 0.4 × énergie})`).
- **Aucun visage brûlé** : lumières d'effet ≤ 40 à moins de 3 d'une tête, `EclairDD lumiere` ≤ 120 et loin des visages, `JetFlammes`
  jamais devant un visage, `HaloFX` ≤ 0,3. Contrôle `brulures.py` sur le rendu complet.
- **Une couleur dominante franche par plan** : bleu nuit + violet (espace), vert (Fatalis, ciel), orange (portails, feu de la Torche),
  bleu électrique (foudre de Thor), blanc (le signal), rouge (Spider-Man).
- Pièges du décor : caméra à |x| > 12,5 entre z −46 et +60 = dans un immeuble (image noire) ; sur le toit, rester dans x −31 → −14 ;
  les fragments flottants passent devant l'objectif au-dessus de y 14 (préférer des plans bas, ou `debris: false` pour un gros plan
  en hauteur) ; ne jamais poser une caméra dans une colonne de fumée des foyers (`FOYERS` de `VilleRuinesDD`) ; la fumée verte
  (`FumeeVerte`) reste sous y 1,5 : caméra au-dessus de 2 pour les plans de corps à terre.
- Ouverture : la 1re phrase est « Dans ce monde, … » (règle de la chaîne) ; **image 0 = l'image choc** (la file de Terres déjà en
  mouvement, avec le texte « DES MILLIERS D'UNIVERS »).
- Textes à l'écran (sous-titres + mots jaunes de `script.json` → `mots_jaunes`) ; sous-titres coupés aux fins de phrase.

## Plans (≈ 78 ; durées indicatives, les temps viennent de la voix)
Notation : `cam de → a, vers` en coordonnées LOCALES ; `F` = (0, 0, −52).

### Ligne 0 — les milliers d'univers (espace)
- 0a `M(0,"Dans")` — **image choc** : `TerresAlignees o=DDP1.espace.file` (n 1500) ; cam (9, 3,5, −16) → (5, 2,5, −24), vers
  (−2, 0, −120), fov 46 (vue `terres-file`). La file file vers l'horizon, la caméra avance. Texte « DES MILLIERS D'UNIVERS » en haut.
- 0b « Il y en a des milliers » — cam de côté (70, 26, −40) → (60, 22, −70), vers (0, 0, −160), fov 40 (vue `terres-pages`) : la
  file entière, comme les tranches d'un livre.
- 0c « Empilés comme les pages d'un livre » — travelling latéral le long de la file à 14 de distance (cam x 14 → 14, z −60 → −110,
  y 2), vers (0, 0, z − 30) : les Terres défilent comme des pages qu'on feuillette (motion blur léger, `flou` 1).

### Ligne 1 — les chocs (espace)
- 1a « ils se rentrent dedans » — deux Terres : `Terre` (graine 14) part de (30, 0,4, −40) et file vers `DDP1.espace.choc` + (8,6, 0, 0)
  en 1,1 s (accélère) ; l'autre (`TerreCubes k=0`) attend. Cam (3, 4, −16) → (2, 3, −20), vers (4, 0, −40) (vue `choc-terres`).
- 1b « Chaque choc » — **impact** au contact : flash blanc 3 images (`HaloFX` 18, o 0,3 → 0), `Anneau5` vertical rayon 16 blanc, secousse
  caméra, bruit sourd.
- 1c « efface un monde entier » — `TerreCubes k` 0 → 0,7 en 1,6 s (courbe `sortie`), `choc=[1,0,0]`, l'autre Terre ressort fissurée de
  l'autre côté ; cam qui recule (−6, 6, −14) → (−10, 8, −6) (vue `terre-cubes`). Texte « EFFACÉ ». Les cubes partent vers la caméra.

### Ligne 2-3 — Fatalis sur son trône (ville, `ECL_DDP1.trone`)
- 2a « Derrière les chocs » — plongée qui descend du ciel vert vers la place : cam (0, 60, −20) → (4, 12, −40), vers (0, 6, −70), fov 50 ;
  les fragments flottent, éclairs verts au loin (`eclairs: 1`).
- 2b « il y a un seul homme » — Fatalis assis sur le trône, contre-plongée : cam (6, 4,5, −36) → (4, 5, −42), vers (0, 8, −70), fov 44
  (vue `trone-large`) ; fragments en orbite, lumière verte, cape verte qui pend. Fatalis : `fatalis(t, {yeux: 0.5})`, `pose("assis")`,
  mains sur les accoudoirs (`brasD/G: [30, 10, 30]`), immobile.
- 2c « Docteur Fatalis. » — gros plan du masque (vue `trone-masque-gp`, cam (2,2, 10,4, −57,5) → (1,4, 10,2, −59,5)) ; texte
  « DOCTEUR FATALIS » en jaune. Tenir 1 s.
- 3a `L(3)` « S'il ne doit rester qu'un monde… » — même axe, plus serré (cam à 10 de la tête, fov 32) ; les fentes des yeux s'allument
  du vert pâle au vert vif (yeux 0,4 → 1 sur la ligne, pulsées par la voix) ; éclair vert dans le ciel derrière lui (contre-jour).
- 3b « …ce sera le mien. » — il serre le poing droit sur l'accoudoir (seul geste, lent), une onde verte part du trône sur la place
  (`Anneau5` vert au sol, rayon 30), les fragments tremblent.

### Ligne 4 — Captain appelle tout le monde (toit)
- 4a « Alors Captain America » — Captain debout sur le bord du toit (`DDP1.ville.bordToit`, lacet 160 : il regarde l'avenue et le
  trône au loin), bouclier au bras ; cam (−6, 27,5, 25) → (−8, 27, 21), vers (−15, 28,5, 11), fov 40 (vue `toit-cap`) ; le vent, la ville
  en ruine derrière. Texte « CAPTAIN AMERICA ».
- 4b « a fait ce que personne n'avait jamais fait » — gros plan de 3/4 face, il lève les yeux vers le ciel (`determine`), mâchoire serrée.
- 4c « Il a appelé tout le monde » — il lève le bras gauche (bouclier) d'un coup au-dessus de la tête : anticipation (épaule qui
  descend, genoux pliés 0,3 s), bras qui monte, impact : `SignalCiel de=main(gauche)` part du bouclier (`age` 0 ici). Contre-plongée
  depuis le toit (cam (−20, 25, 16), vers (−14, 34, 10)). Dominante blanc-bleu.
- 4d « De tous les univers. » — plan large depuis la rue (vue `signal-ciel`, cam (2, 2,5, 30) → (2, 3, 26), vers (−12, 60, −10), fov 60) :
  l'emblème éclate dans le ciel vert, ondes ; coupe sur une vue de l'espace (0,7 s) : le signal traverse la file de Terres (une onde
  blanche qui court le long de `TerresAlignees`, `Anneau5` sur chaque Terre visible).

### Ligne 5 — Strange ouvre les portes
- 5a « Doctor Strange a ouvert les portes » — Strange dans l'avenue en (0, 0, 6), de dos puis de 3/4, les deux bras qui s'ouvrent en
  cercle (anticipation : mains croisées devant la poitrine, puis bras qui s'écartent : `brasD/G` 0 → [120, 40, 20]) ; cape qui flotte ;
  un premier `PortailStrange` naît de ses mains (r 0 → 2,5 en 0,4 s) devant lui. Cam (3, 4, 14) → (2, 4,5, 11), vers (0, 5, 0).
- 5b « Et ils sont arrivés. » — plan large (vue `portails`) : cinq portails s'ouvrent l'un après l'autre (0,15 s d'écart) dans le ciel et
  dans la rue, `k` 0 → 1 ; dominante orange sur le vert.

### Ligne 6 — Thor, Black Panther, Wolverine (une entrée = un plan)
- 6a « Thor, par la foudre. » — un `EclairDD` bleu tombe du ciel sur (−3, 0, −16) (`age` 0 au début du mot « foudre »), `Anneau5` au
  sol, poussière ; Thor atterrit en `reception {super}` (un genou et une main au sol, marteau levé avec `lueur` 1), se relève
  (vue `arrivees` pour le décor, mais cadrée sur lui seul : cam (−8, 3, −8) → (−6, 3,5, −10), vers (−3, 3, −16)). Dominante bleu
  électrique.
- 6b « Black Panther, depuis le Wakanda » — un portail orange à (6, 6, −20), Black Panther en jaillit d'un bond (`sautEsquive` → vol
  en arc de 1 s → `reception`), atterrit accroupi en (5, 0, −16), se redresse en garde (vue `panthere-garde` de la fiche). Ses yeux
  d'argent luisent. Cam basse (8, 1,5, −8), vers (5, 4, −17).
- 6c « Wolverine… » — un portail s'ouvre de travers au-dessus du trottoir est (12, 5, −13) ; Wolverine en tombe tête la première.
- 6d « …par la mauvaise porte. » — il atterrit **dans la poubelle** (`DDP1.ville.poubelle`) : on ne voit plus que ses jambes jaunes et
  bleues qui gigotent, puis il ressort d'un coup, une peau de banane sur la tête (objet à faire : simple, jaune, 3 lanières),
  griffes qui sortent (`sortie` 0 → 1 en 0,15 s, `eclat`), regard noir vers la caméra. Gag : tenir 0,3 s sur la banane. Cam (6, 3, −8),
  vers (11, 2,5, −14).

### Ligne 7 — les Quatre Fantastiques
- 7a « Les Quatre Fantastiques » — portail BLEU (`PortailStrange couleur="bleu"`, r 6) en (0, 6,5, −17) ; les quatre en sortent en
  marchant côte à côte vers la caméra (vue `ff-portail`, cam qui recule (2, 4,6, 6) → (2, 4,6, 10)). Texte « LES QUATRE
  FANTASTIQUES ».
- 7b « d'un univers où on ne les connaît pas encore » — plan à quatre plus serré, Johnny fait un signe de la main (moqueur), Ben fait
  craquer sa nuque (épaules), Sue regarde autour, Reed observe le ciel (intrigués : ils ne connaissent personne).
- 7c « Un homme élastique. » — Reed tend le bras droit : `BrasElastique` de sa main jusqu'à un fragment qui tombe à 12 de là, l'attrape
  et le repose (0,7 s). Cam de profil.
- 7d « Une femme invisible. » — Sue disparaît (`Invisible k` 0 → 1 en 0,4 s) puis réapparaît ailleurs dans le plan (k 1 → 0) en déployant
  un `ChampForce` (k 0 → 1) qui arrête une poutre qui tombe (vue `sue-champ`, mais face à elle : cam (3, 5, −30)).
- 7e « Un homme en feu. » — Johnny s'embrase : `JOHNNY` → `torche()` sous `<Embrase k>` (k 0 → 1 en 0,25 s, flash orange), `FlammesCorps`,
  il décolle de 2 (léger vol, traînée de flammes). Dominante orange.
- 7f « Et un rocher qui parle. » — Ben de face, gros plan (`BEN`, `parle` 0 : il ne parle pas, c'est le narrateur ; il hausse un sourcil,
  air blasé), puis il frappe ses poings l'un contre l'autre (poussière de roche, `Eclats5` orange).

### Ligne 8 — Spider-Man en retard
- 8a « Et Spider-Man. » — Spider-Man arrive en se balançant au bout d'un fil (`TirToile` accroché à un immeuble en (−14, 30, −6)),
  arc de pendule rapide au-dessus de l'avenue. Cam basse qui le suit (`suivi`).
- 8b « En retard. » — il lâche le fil trop tard et **s'écrase sur la Chose** (vue `spidey-ben`) : impact (secousse), il glisse le long du
  dos de Ben, Ben ne bouge pas d'un millimètre.
- 8c « Évidemment. » — Spider-Man à terre aux pieds de Ben, qui le regarde de haut (contre-plongée depuis Spidey) ; Spidey lève une main
  « pardon » (geste d'excuse, tête penchée). Gag : tenir 0,5 s.

### Ligne 9 — cent contre un (début de la simulation)
- 9a « Ils étaient cent contre un. » — **plan large** (vue `demi-cercle`), grue qui monte : cam (0, 6, 2) → (0, 16, 4), vers (0, 3, −48),
  fov 48 : les dix héros en demi-cercle (table des repères), chacun en garde (Wolverine griffes sorties, Thor marteau `lueur`, Strange
  un portail dans chaque main (r 0,8), la Torche en feu, Panther accroupi), Fatalis seul au centre, le trône derrière lui. Texte
  « 100 CONTRE 1 » (jaune). Dominante vert + couleurs des héros.
- 9b « Fatalis n'a même pas bougé. » — contrechamp : derrière Fatalis, à hauteur d'épaule (cam (2,5, 6, −58) → (2, 6, −57), vers
  (0, 4, −40)), sa cape au premier plan qui ondule, les héros en face ; puis plan rapproché de face sur lui, immobile, les fentes des
  yeux qui s'allument (0,6 s).

### Ligne 10 — la foudre de Thor (simulation)
- 10a « Thor a frappé. » — Thor (−1,6, 0, −38,1) prend son élan : anticipation (marteau ramené derrière l'épaule, genoux pliés 0,35 s),
  saut en arc vers (−0,8, 0, −46,5) (0,6 s, `lancerFoudre` sur la réception), marteau qui s'abat vers Fatalis. Cam de profil qui suit
  (x 10 → 8, y 5, z −42), fov 50.
- 10b « La foudre est entrée dans l'armure » — au moment de l'impact (`T_ECL`) : `EclairDD` bleu du ciel dans le marteau (0,15 s) puis du
  marteau à la poitrine de Fatalis (w 0,22, branches 2), `ArcsArmure` bleus sur tout son corps pendant 0,8 s (vue `eclair-armure`) ;
  Fatalis ne bouge pas. Insert : les arcs qui courent sur le casque (gros plan 0,5 s, arcs loin des fentes).
- 10c « et elle est ressortie contre lui. » — Fatalis ouvre la main droite vers Thor (lent, 0,3 s) : `EclairDD` **vert** de sa paume à
  Thor (`T_RET`), Thor projeté en arrière (`recul` puis vol de 9 unités, `roulade`, il finit couché en (1, 0, −34)), le marteau lui
  échappe et roule. Secousse. Dominante bleu → vert.

### Ligne 11 — les flammes vertes (simulation)
- 11a « La Torche l'a enflammé. » — Torche en feu (4,8, 0, −38,8) : anticipation (bras droit ramené, flammes qui grossissent dans la
  main), `lancerFeu` : `JetFlammes de=main droite vers=F+(0,3, 5,5, 1,2)`, orange (vue `flammes-vertes`, cam de côté (11, 5, −42)).
- 11b « Les flammes sont devenues vertes. » — gros plan sur Fatalis dans les flammes (cam à 10 de sa tête, 3/4 face, jet hors du
  visage : il frappe la poitrine) ; `vert` 0 → 1 sur 0,8 s : le vert gagne depuis Fatalis jusqu'à la main de la Torche.
- 11c « Et elles lui obéissaient. » — `retour` 0 → 1 : le flot repart vers la Torche ; Fatalis lève la main gauche, les flammes vertes
  tournent autour de sa paume puis frappent la Torche, qui passe au vert (`torche(true)`, `FlammesCorps vert`) et tombe à genoux puis
  à terre (`tombeGenoux`). Dominante verte.

### Ligne 12 — le bouclier arrêté d'un doigt (simulation)
- 12a « Captain America a lancé son bouclier. » — Captain (−4,8, 0, −38,8) : anticipation (torsion du buste, bouclier ramené derrière
  la hanche gauche 0,4 s), lancer de tout le corps (pied avant, taille qui tourne de 20°, bras qui fouette), le bouclier part en
  tournant (rotation propre 14 tours/s, trajet légèrement courbe, 0,55 s jusqu'à Fatalis). Cam qui suit le bouclier.
- 12b « Fatalis l'a arrêté. » — Fatalis lève la main droite, l'index en haut (`brasD: [168, 6, 0]`) : le bouclier s'arrête net, posé à
  plat sur le bout du poing (`main(-1, 0,32)` + 0,03, vue `bouclier-doigt`), étincelles (`Etincelles5`), petit `Anneau5` blanc ; le
  bouclier continue de tourner sur lui-même (vitesse qui baisse de 14 à 4 tours/s).
- 12c « D'un doigt. » — **insert très serré** sur la main et le bouclier qui tourne (cam à 4 de la main, fov 34, flou de fond) ; texte
  « D'UN DOIGT » ; puis Fatalis incline la main : le bouclier tombe à ses pieds (clang).

### Ligne 13 — la moitié à terre (montage rapide, simulation)
- 13a « En trois minutes » — Fatalis frappe le sol du talon (`frappeSol`, son seul vrai geste) : onde verte au sol (`Anneau5` vert rayon
  30, `EclairDD` verts vers 6 héros à la fois) ; quatre plans de 0,4 s : Black Panther fauché en plein bond, Wolverine projeté griffes
  en avant, la Chose repoussée qui laboure le sol, le portail de Strange qui se referme sur lui-même. Pendant ce montage, un éclair vert
  frôle Spider-Man : il tombe sur un genou, se relève : **à partir d'ici `SPIDEY_DECHIRE`**.
- 13b « la moitié des héros était à terre. » — plan large en plongée (vue `heros-a-terre`, cam (8, 6, −22) → (6, 9, −24)) : les corps
  au sol (`pose("chuteArriere", ≥ 1,5)`), `FumeeVerte` qui monte (k 0 → 1), le bouclier par terre, le marteau de Thor, les flammes vertes
  qui s'éteignent. Dominante verte.

### Ligne 14 — Spider-Man seul
- 14a « Il ne restait que Spider-Man. » — plan bas derrière Spider-Man (vue `spidey-seul`, cam (−2, 2,2, −22) → (−1, 2,4, −24)) : il se
  tient en (0, 0, −30), face à Fatalis au loin, les corps de part et d'autre, fumée verte ; il a marché jusque-là (simulation).
- 14b « Seul. » — contrechamp large depuis derrière Fatalis : Spidey minuscule au milieu de l'avenue. Tenir 1,2 s (vide).

### Ligne 15 — la réplique de Spider-Man
- 15a `L(15)` « Vous voulez tous nous effacer… Mais pourquoi ? » — **gros plan** (vue `spidey-gp-dechire`, cam (1, 4,8, −24,5) →
  (0,8, 4,8, −25)) : masque déchiré sur l'œil gauche, on voit son œil d'ado, `peur` → `triste` ; bras le long du corps (rien devant le
  visage), il respire vite. Le masque ne bouge pas (pas de bouche) : le jeu passe par l'œil visible et la tête qui tremble.

### Ligne 16 — le masque s'enlève
- 16a « Fatalis a posé la main sur son masque. » — Fatalis de face, contre-jour vert (`ECL_DDP1.trone`), plan rapproché (cam (1,5, 6,6,
  −40,5), vers (0, 6,4, −52), fov 32) : la main droite monte lentement (1,2 s) jusqu'au côté du casque (`brasD` → [150, 30, 70, 10] :
  la main au niveau de la tempe, **côté opposé à la caméra si possible**, jamais devant les fentes).
- 16b « Et il l'a enlevé. » — `fatalisDemasque(t, {leve})`, `leve` 0 → 1 en 1,8 s (courbe `douce2`), la main suit le casque vers le haut ;
  vue `demasque`. On ne voit le visage que dans le noir de la capuche (débouchage bas, `forcePerso` 0,6) : **pas encore lisible**. Le son
  se vide (souffle). Puis le casque passe dans la main (`leve: null`, `masqueFatalisMain()` en `objetD`), bras qui redescend.

### Ligne 17 — la réaction de Spider-Man (la chute tenue)
- 17a « Spider-Man a lâché sa toile. » — insert : la main de Spidey s'ouvre, le fil de toile (`TirToile mou` 0 → 1) tombe au sol.
- 17b « Ce visage, il le connaissait. » — **gros plan Spider-Man** (même axe que 15a) : il recule d'un pas, l'œil visible s'écarquille
  (`choque`), la tête qui recule de 10°. On ne montre PAS encore le visage de Fatalis.
- 17c « Il l'avait vu mourir. » — très léger flash blanc (0,15 s, souvenir) sur l'œil de Spidey ; texte « IL L'AVAIT VU MOURIR » ; tenir 1 s
  sur sa réaction (`triste` + larme au coin de l'œil visible si l'expression le permet).

### Lignes 18-19 — « Monsieur Stark ? » / « Pas tout à fait, gamin. »
- 18a `L(18)` « Monsieur Stark ? » — gros plan Spider-Man, voix brisée (`parle`), l'œil tremble. Puis contrechamp : Fatalis **dans
  l'ombre** de la capuche (vue `tony-ombre` mais `forcePerso` 0,35 et clé à 0,6 : on devine le bouc et le regard fatigué, la moitié du
  visage dans le noir). Tenir 1 s, caméra qui avance très lentement.
- 19a `L(19)` « Pas tout à fait, gamin. » — le visage sort de l'ombre (clé 0,6 → 2,4 en 0,6 s) : **Tony**, `moqueur` (sourire en coin)
  sur « tout à fait », `parle` sur la voix ; puis sur « gamin » les yeux virent au vert (`fatalisDemasque({leve: null, vert})`, `vert`
  0 → 1 en 0,4 s : iris vert + `LueurYeux`). Cam à 10 de la tête, fov 32, flou de fond. Dominante verte.
- 19b — **NOIR sec** sur la fin de « gamin » (surimpression noire ≤ 0,2 s), puis `CartonFin` : « À SUIVRE… / PARTIE 2 / DOOMSDAY »
  posé sur une image fixe sans sous-titres du plan 19a (le carton ne couvre jamais le visage : `fond` = `RelectureDDP1
  {"liste":[["19a",0.8]],"sansTexte":true}`). 1 s, textes visibles dès la 1re image.

## Son
1. **Bruitages** (`feuille.py` sur le modèle de `episodes/a34-cadeau-vide-p1/feuille.py` + `outils/musique/compose.py`) : espace (grondement
  sourd, choc des Terres = boum grave + craquements de cubes) ; trône (tonnerre lointain, bourdonnement vert) ; toit (vent) ; signal
  (sifflement qui monte + onde) ; portails (crépitement d'étincelles en boucle) ; foudre de Thor (craquement + tonnerre) ; poubelle
  (fracas métallique, couvercle) ; portail bleu (whoosh) ; « fwoomp » de la Torche ; impact de Spider-Man sur la Chose (choc mat) ;
  bataille (arcs électriques, flammes qui rugissent puis s'inversent, bouclier qui siffle puis « tiiing » métallique net sur le doigt,
  onde verte) ; masque (déclic métallique, puis **silence** et souffle sur 16b-17c). Voix toujours dominante (bruitages ×0,45).
  Les temps de `feuille.py` recopient ceux de `DoomsdayP1Sim.ts` (à recaler ensemble).
2. **Musique originale** (règle de la chaîne, `chaines/anime-cube/CLAUDE.md`) : dans l'esprit de « Numbers » (Temporex), ~92 bpm, arpège
  rêveur en croches, chorus, réverbe, nappe, basse, batterie lo-fi — **autre grille et autre mélodie que a29 ET que a49** (a49 :
  Am9 | Fmaj7 | Dm9 | E7sus4, même fonction i-VI-iv-V : ne pas la transposer). Proposition : mi mineur, **Em9 | D6/9 | Cmaj7 | B7sus4 →
  B7** (descente andalouse). Modèle de code : `episodes/a49-doomsday/musique_dd.py` (copier en `musique_ddp1.py`, changer grille et
  notes, vérifier 0 suite de 4 notes commune avec a29 et a49) + `musique-notes.md`. Structure : 0-12 s arpège + nappe large (espace) ;
  silence net 0,3 s sur « efface » ; trône : basse grave et nappe sombre ; 4c (signal) montée, grosse caisse sur l'emblème ; lignes 5-8
  arpège sautillant, rim (énumération) ; ligne 9 tout tombe sauf une nappe ; 10-13 batterie tendue, basse en croches ; **16b coupure
  nette** (le masque), silence jusqu'à 18a ; 18a-19a une seule note tenue grave ; « gamin » : accord Em9 arpégé puis noir. ~10 dB sous la
  voix. Le `meta.json` aura `"rappel": false` (publication automatique avec cette musique).

## Livrables et contrôles (à me renvoyer)
1. Après la voix : durée totale (≥ 61 s obligatoire), lignes refaites, et un mp3 d'écoute des répliques de Fatalis et de Spider-Man
   (`out/t4/doomsday-p1/voix-persos.mp3`).
2. Relecture : `RelectureDDP1`, 3 instants par plan → planches `out/t4/doomsday-p1/relecture-*.jpg` (+ `brulures.py`,
   `controle_images.py` sur le rendu complet, `planche_rythme.py`). Corrige toi-même ce qui ne va pas avant de me rendre (visages
   cachés, caméras dans un mur, effets devant un visage, mot jaune absent).
3. Rendu :
   ```
   ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a50.tsx DoomsdayP1 out/t4/doomsday-p1/doomsday-p1-brut.mp4 --concurrency=1 --timeout=240000
   ```
   puis carton `CartonFin` (partie 2, titre « DOOMSDAY », `fond` = 19a sans texte), assemblage ffmpeg `concat` brut + carton
   (+ musique ~10 dB sous la voix), `loudnorm=I=-14:TP=-1.5`, ré-encodage crf 22 → **`out/t4/doomsday-p1/doomsday-p1-v1.mp4`**.
Renvoie : chemins, durée, nombre de plans, écarts au plan et doutes. Pas de code ni de journaux.
**Disque** : supprime les rendus intermédiaires et vide `$TMPDIR/remotion-webpack-bundle-*` après chaque rendu ; sous 5 Go libres,
arrête-toi et préviens-moi. D'autres sessions rendent en même temps : `--concurrency=1`, jamais de `npm install`, aucun fichier d'une
autre série modifié.
