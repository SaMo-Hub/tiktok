# « La flamme blanche » partie 6 — « La flamme blanche » (a27, fin de la saison 1) — plan de fabrication v1 (20/12/2026)

Suite directe de a26 (`src/t4/Finale.tsx`, `FinaleSim.ts`, `ObjetsFinale.tsx` = **gabarit le plus récent, à lire en entier**, avec
`docs/episodes/a26-finale.md` (pièges v1 à v4) et les sections a24 à a26 du `CLAUDE.md` de l'essai). Script `script.json` (34 lignes,
fin B validée : la deuxième ombre est celle de Côme). Fichiers à créer : `src/t4/FlammeP6.tsx` (compositions `FlammeP6` et
`RelectureFlammeP6`), `src/t4/FlammeP6Sim.ts` (horloge et repères de temps, tout en temps absolu), `src/t4/ObjetsFlammeP6.tsx` (objets
nouveaux), entrée de rendu réduite `src/index-a27.ts` + `RootA27.tsx` (comme `index-a26.ts` : un épisode en cours dans une autre session
peut casser `src/index.ts`). Sortie `out/t4/flamme6/flamme-p6-v1.mp4`, 9:16, 1080×1920, 30 i/s, ~85 s + carton 1 s. Copies de la voix
et des sons dans `public/ep/a27-flamme-blanche-p6/`.

**Voix** : `vitesse_commune` **1,05** (règle d'Anime Cube depuis le 18/12 ; a26 était à 1,15), narrateur = Sacha, Orbe = `ombre`,
directrice = `directrice` (comme a26, `voix_commune` déjà dans `script.json`). Contrôle mlx-whisper de chaque ligne (prises brutes du cache
pour l'Orbe). **Pas de musique** (voix + bruitages ; Sacha ajoute le son dans TikTok, mode rappel). **Aucun rire** dans cet épisode ; si
un rire s'impose quand même, il se fait avec le clone de Sacha (règle), jamais `foule rires` ni `rire_ombre`.

Pas de validation intermédiaire : tout d'une traite. Relectures intermédiaires par le sous-agent `relecteur` ; la session principale
regarde la planche finale. **Avant chaque étape et avant tout rendu, relire `RETOURS.md` de ce dossier s'il existe** et appliquer les
avis nouveaux.

## Règles (retours de Sacha sur a22-a26, prioritaires)
- Personnages vivants partout (`propsVif`, `vif` ≥ 1,3, `VIF.corps` pendant un geste ; foule en `vague`) ; jamais statiques.
- Un phénomène continu (l'ombre géante, les rubans d'ombre, la salve de feu, la montée des lumières, la flamme blanche) = **une
  simulation en temps absolu** dans `FlammeP6Sim.ts` ; `Monde` dessine tout, les plans ne font que filmer.
- Rythme : ~0,5-1,1 s par plan dans l'action et sur les énumérations (lignes 3, 16, 18), 2-4 s tenus dans l'émotion (mère qui
  s'efface, mère qui allume sa bougie, « Parce qu'une lumière sans ombre… », les deux oiseaux) ; caméra déjà en mouvement à la 1re
  image ; geste ou effet lancé 0,1-0,3 s avant la coupe.
- Leçons de a25/a26 : jamais l'arrière de la tête ni la frange de Milo à la place de son visage (3/4 face, caméra à hauteur d'yeux ou
  dessous) ; aucun bras, corps ou flamme flou au premier plan ; aucun voile laiteux, flash ≤ 2 images ; inserts éclairés et nets ;
  flamme tenue en main sous le menton, caméra du côté opposé à la main ; contrôle de distance entre personnages (≥ 2,6 entre centres,
  sauf contact voulu) sur tout l'épisode, comme `controle_distance_finale.sh`.
- **Nuit lisible** : une ville dont toutes les lumières s'éteignent devient illisible → lune renforcée (`NUIT_CLAIRE`, a22 v5) pour que
  l'ombre noire se découpe sur un ciel bleu nuit ; un rond de lumière additif derrière une silhouette noire la rend lisible.
- Logique des objets : bougie tenue flamme en haut, livre qui s'ouvre vers la directrice (pages lisibles de son côté et de la caméra),
  insigne épinglé sur la poitrine de Milo, côté cœur.
- Lumières en main ≤ 18 (sinon visage brûlé) ; `brulures.py` sur le rendu : aucun visage brûlé, seules les sources peuvent saturer.
- Lieux, pièges connus : village |x| > 9 = dans les maisons, porte de ville z 74-82 pleine ; salle |x| ≥ 7 = dans les rangs ; chaumière
  x > 11 = dehors ; `OmbrePlate long` ≥ 0,05 (sinon NaN, image noire) ; silhouette `Perso4` = deux yeux blancs par défaut.

## Textes à l'écran (règle du monde, palier par palier, en jaune, en haut-milieu, jamais sur un visage ni dans la zone basse)
- Ligne 0 : **PLUS DE LUMIÈRE = PLUS D'OMBRE** (dès la 1re image, jusqu'à la fin de la ligne 1).
- Ligne 8 : **PLUS DE FEU = PLUS D'OMBRE** (pendant que l'ombre double).
- Ligne 11 : **LUMIÈRE DE PARTOUT = ZÉRO OMBRE** (pendant la démonstration).
- Ligne 18 : compteur **1 000 → 10 000** lumières qui défile sur « Mille… Dix mille ».
Sous-titres habituels en plus (coupés aux fins de phrase, `st` par plan).

## Distribution
Milo (uniforme indigo, flamme blanche à la fin ; son ombre redevient normale et le suit), l'Orbe = ombre géante aux six yeux et au
sourire (`OmbreGeante` de a26, ici à l'échelle de la ville), la mère (debout, corps entier opaque, bougie), la directrice, Côme (feu) et
4-6 élèves de feu (uniformes de la maison du feu), la fillette (celle qui bâille en a22 : `PASSANT` ou le figurant fillette de
`FlammeBlanche.tsx` § 5), l'allumeur (`ALLUMEUR` de a22, perche à crochet), le boulanger (figurant `village` + `tablierPlein`, toque
si elle existe), foule de villageois (`figurant(graine, "village")`), plus tard Zéphine et d'autres élèves dans la salle.

## Lieux
1. **`terrasse`** (`TerrasseNuit ville lum` de `LieuNuit.tsx`) = « le plus haut toit » (la terrasse crénelée de l'académie au-dessus
   de la ville) et toutes les vues larges de la ville (`VilleBasse`, `lum(x, z)` pour éteindre puis rallumer quartier par quartier).
   L'ombre géante se tient **dans la ville**, devant la terrasse, à 50-80 unités, plus haute que la terrasse (s ≈ 12 puis ×2 après le
   feu ; régler pour qu'elle remplisse ~70 % de la hauteur de l'image en plan large).
2. **`village` de nuit** (`LieuVillage` + `LanterneRue5`/`LanternesRue` allumées puis éteintes) = la rue où sont la foule, la mère, la
   fillette, l'allumeur, le boulanger, la directrice, Côme et les élèves de feu. Ambiance soir/nuit (`ECL_VILLAGE_SOIR` assombri), puis
   lune renforcée quand les lanternes sont mangées. L'ombre géante visible au bout de la rue, au-dessus des toits (filmer vers le château
   sur la colline, caméra basse).
3. **`salle` de jour** (`LieuSalle`, `ECL_REF.salleJour`) = le lendemain, remise de l'insigne.
4. **`chaumiere` de nuit** (`ChaumiereNuit`, `ECL_REF.bougie`) = les deux oiseaux.
5. **Fenêtre de la tour** (`FenetreDirectrice` de a22 v4, bougie, registre) = le livre fermé depuis mille ans.
6. **Rue du village de nuit**, vide, lanternes allumées, pour la dernière scène de Côme.

## Effets et objets nouveaux (`ObjetsFlammeP6.tsx`, additifs : a22-a26 inchangés)
1. **Ombre géante en ville** : `OmbreGeante` agrandie, penchée sur les toits, bord en vrilles, six yeux blancs, sourire ; elle **avale
   les lumières** : chaque lanterne / fenêtre / torche proche de sa bouche se tord en filet de lumière aspiré vers la gueule puis s'éteint
   (`lum(x, z)` en vague qui suit sa progression). `taille(t)` : s0 → ×2 sous le feu (ligne 8) → 0 de hauteur dans la dissolution
   (ligne 19-20) → taille d'une ombre humaine derrière Milo (ligne 25).
2. **Rubans d'ombre arrachés** (`RubanOmbre`) : l'`OmbrePlate` d'un passant se décolle du sol par le pied, s'étire en ruban noir à
   liseré violet qui monte en courbe vers la gueule ; le passant devient translucide (`fantome` sur tout le corps ; additif si `fantome`
   ne couvre que les bras). Retour inverse ligne 24 : les rubans redescendent et se recollent sous les pieds, les corps redeviennent
   opaques.
3. **Salve de feu** : Côme et les élèves de feu font un `lancerFeu` (`forge`) ensemble ; colonnes de flammes (`Feu5`) qui traversent le
   ciel et frappent l'ombre ; à chaque impact, l'ombre gonfle (secousse + gros plan des yeux qui se plissent de plaisir).
4. **Démonstration « lumière de partout »** (ligne 11, plongée presque verticale sur un pavé de la rue, comme un schéma vivant) : un
   passant immobile, une seule lanterne d'un côté → une longue ombre nette ; puis 8-12 petites lueurs s'allument tout autour en cercle
   → l'ombre raccourcit et disparaît. Faux mais exact à l'œil : `OmbrePlate` dont `long` et l'opacité suivent le nombre de lueurs.
5. **Montée des lumières** : petites étoiles `Lumiere5` dans les paumes (la fillette en premier, minuscule ; puis l'allumeur, le
   boulanger, la rue), puis vues larges de la ville où des milliers de points chauds s'allument en vague **de tous les côtés** (instances
   dans les rues + `lum()` des fenêtres) ; la mère allume sa bougie (vraie flamme de bougie, pas un pouvoir).
6. **Dissolution** : sous les lumières venues de partout, l'ombre géante pâlit par le bas (bords qui s'effilochent, devient grise puis
   translucide), les six yeux se plissent (peur), elle se tord.
7. **Flamme blanche** : toutes les lumières de la ville se détachent en traînées qui convergent vers la paume levée de Milo sur la
   terrasse (main du côté opposé à la caméra) → boule blanche à cœur bleuté, sous le menton (≤ 18 en lumière) ; Milo saute en traînée de
   lumière (comme les sauts de torche de a25) jusqu'à la poitrine de l'ombre et pose la paume sur son cœur ; onde blanche.
8. **Retour à la normale** : l'ombre rétrécit en spirale, rend les rubans (effet 2 à l'envers), et devient une ombre debout de taille
   humaine derrière Milo (`OmbreDebout` de a22, deux yeux blancs calmes, plus de sourire de dents).
9. **Insigne blanc** : petite plaque blanche nacrée en forme de flamme (émissive faible), que la directrice épingle sur la poitrine de
   Milo ; les autres élèves ont des insignes de couleur (rouge, bleu, vert, violet).
10. **Deux oiseaux** : `OmbreChinoise` oiseau de la mère (bougie + mains) et un second oiseau d'ombre, plus grand, projeté par l'ombre de
    Milo (Milo assis à côté, mains au repos : c'est son ombre qui fait le geste toute seule) ; les deux oiseaux battent des ailes et
    s'envolent ensemble le long du mur.
11. **Livre fermé depuis mille ans** : gros grimoire à fermoir, poussière qui s'envole à l'ouverture ; double page illustrée (dessin
    canvas à l'encre sépia) : deux silhouettes noires côte à côte, chacune avec ses yeux, au-dessus d'une ville en flammes, légende
    illisible.
12. **La deuxième ombre** : Côme de dos qui s'éloigne dans la rue ; une lanterne **devant** lui, donc son ombre s'étire derrière lui vers
    la caméra ; elle s'arrête, se détache de ses talons, et Côme continue sans elle ; la tête de l'ombre se tourne vers la caméra et
    **deux yeux rouges** s'ouvrent (rouge = le feu de Côme). Dernière image = fond du carton.

## Plans (n → ligne ; viser 80-90 plans)
- **0** (choc, dès la 1re image, effet déjà en cours) : plan large depuis la terrasse : l'ombre géante penchée sur la ville noire, six yeux
  blancs, gueule ouverte qui aspire la dernière fenêtre allumée (filet de lumière tordu). Texte « PLUS DE LUMIÈRE = PLUS D'OMBRE ».
  0b : contre-plongée, l'ombre domine le cadre, lune derrière.
- **1** Milo sur la terrasse (3/4 face, lune en clé, `horreur`), minuscule devant la silhouette ; 1b : plan très large, toute la ville
  noire sauf la zone que l'ombre n'a pas encore mangée.
- **2** (Orbe) gros plan des six yeux et du sourire qui s'élargit ; 2b : sa tête se penche vers la caméra sur « je mange ».
- **3** énumération, un plan par mot : lanterne de rue aspirée (insert), torche du rempart aspirée, rangée de fenêtres qui s'éteint en
  vague ; « Rue après rue » : plan aérien, l'extinction avance vers la caméra.
- **4** rue du village : la foule court dans le noir ; insert : l'ombre d'un passant se décolle du sol et monte (effet 2) ; le passant
  regarde ses mains devenir transparentes (`peur`) ; « on s'efface » : deux ou trois figurants translucides.
- **5** la mère dans la foule : son ombre est tirée au sol, s'étire vers le ciel ; gros plan de la mère (`peur`) qui pâlit (plan tenu
  ~2 s) ; contrechamp Milo sur la terrasse (`horreur`, il tend la main vers elle, main côté opposé à la caméra).
- **6** la directrice dans la rue (contre-plongée, 3/4 face, bras tendu vers l'ombre **hors champ côté opposé à la caméra**, parle,
  `colere`).
- **7** Côme au premier rang des élèves de feu (gros plan 3/4 face, `determine`) ; anticipation du lancer ; « tiré en même temps » :
  plan large de dos de la rangée, six colonnes de feu partent ensemble vers l'ombre.
- **8** impact : l'ombre gonfle, double de taille (plan large depuis la terrasse, secousse) ; texte « PLUS DE FEU = PLUS D'OMBRE » ;
  « plus elle grandissait » : contre-plongée depuis la rue, la silhouette déborde du cadre ; Côme qui recule (`choque`).
- **9** (Orbe) gros plan des yeux mi-clos de plaisir, le feu qui rentre dans sa gueule comme une boisson.
- **10** gros plan Milo (`determine`), il baisse les yeux vers la ville ; insert : sa propre ombre au sol, longue, à cause d'une flamme.
- **11** démonstration (effet 4), plongée presque verticale, deux temps : une lanterne → longue ombre ; un cercle de lueurs → plus
  d'ombre. Texte « LUMIÈRE DE PARTOUT = ZÉRO OMBRE ».
- **12** Milo grimpe sur le créneau le plus haut de la terrasse (contre-plongée, lune derrière, de 3/4 face) ; inspiration.
- **13** il crie (gros plan, bouche grande ouverte, `determine`, bras levés vers le ciel, **pas vers la caméra**) ; plan très large : sa
  petite lumière seule sur le toit au-dessus de la ville noire.
- **14** « Personne n'a bougé » : la rue, les gens se regardent, immobiles (vivants : respiration, regards) ; « le pouvoir des
  allumeurs » : l'allumeur baisse les yeux sur sa perche ; « Des gens comme moi » : Milo, petit sourire triste.
- **15** la fillette dans la foule lève la main (gros plan 3/4 face, `determine`), une lueur minuscule dans sa paume ; insert de la lueur.
- **16** un plan par membre : l'allumeur lève sa main (lueur), le boulanger (lueur), toute la rue (plan de face, la foule lève la main,
  vague de lueurs qui se propage).
- **17** la mère allume sa bougie (plan tenu ~2 s, gros plan 3/4 face éclairé par la bougie, `tendre`, elle lève les yeux vers le toit) ;
  contrechamp Milo, ému.
- **18** compteur 1 000 → 10 000 : plans aériens de la ville qui s'allume en vague **de toutes les directions** (rues, ponts, remparts,
  fenêtres), trois plans de plus en plus larges.
- **19** « plus rien n'avait d'ombre » : rue vue de haut, les gens n'ont plus d'ombre au sol ; insert des pieds de la mère sans ombre
  (lumières tout autour).
- **20** « Même pas elle » : l'ombre géante pâlit et s'effiloche par le bas (effet 6).
- **21** (Orbe) gros plan des six yeux en peur, la silhouette qui se tord.
- **22** Milo lève la main (côté opposé à la caméra), les traînées de toute la ville convergent dans sa paume (plan large puis gros plan) ;
  « blanches » : la boule devient blanche sous son menton.
- **23** « Une flamme blanche » : insert de la flamme (plan tenu ~1 s, très net) ; « posée sur son cœur » : Milo saute en traînée de
  lumière jusqu'à la poitrine de l'ombre (plan large), pose la paume (gros plan de côté, 11-13 unités), onde blanche.
- **24** les rubans redescendent dans la ville et se recollent sous les pieds (plan aérien puis la mère : son ombre revient, ses mains
  redeviennent opaques).
- **25** l'ombre rétrécit en spirale (plan large) et se pose derrière Milo, de sa taille, sur la terrasse (plan moyen, Milo 3/4 face,
  l'ombre debout derrière lui, deux yeux calmes).
- **26** (Orbe) l'ombre penchée par-dessus l'épaule de Milo (sans masquer son visage), deux yeux blancs ; contrechamp Milo.
- **27** gros plan Milo (plan tenu ~2,5 s, `sourire` léger), puis plan large des deux silhouettes, Milo et son ombre, face à la ville
  illuminée.
- **28** salle de jour (le lendemain) : la directrice épingle l'insigne blanc (insert de l'insigne sur la poitrine, net) ; plan large de
  la salle qui applaudit ; « le premier insigne blanc » : insert des insignes de couleur des autres élèves puis le blanc de Milo ; Côme
  au fond (mâchoire serrée), Zéphine qui sourit.
- **29** chaumière : la mère à la bougie fait l'oiseau sur le mur (gros plan de l'ombre chinoise) ; « Mon ombre en a fait un
  deuxième » : sur le mur, à côté, un second oiseau naît de l'ombre de Milo (Milo assis, mains immobiles, il sourit).
- **30** les deux oiseaux s'envolent ensemble le long du mur (plan tenu ~2,5 s) ; la mère et Milo se regardent (`tendre`).
- **31** coupe nette : la tour la nuit, la fenêtre allumée (plan large, travelling avant) ; la directrice ouvre le livre (insert, poussière) ;
  la double page : deux silhouettes d'ombre (effet 11).
- **32** (directrice) gros plan à la bougie, `peur`, elle parle bas ; « Où est la deuxième ? » : elle lève les yeux vers la ville.
- **33** la rue vide, lanternes allumées : Côme de dos s'éloigne (caméra basse, derrière) ; « son ombre s'est arrêtée » : l'ombre se
  détache de ses talons, reste sur place, Côme continue ; la tête de l'ombre se tourne vers la caméra, deux yeux rouges s'ouvrent
  (effet 12). Coupe au carton juste après l'ouverture des yeux (≤ 0,2 s de noir).

## Carton de fin (1 s, textes visibles dès la 1re image, sans fondu au noir)
`CartonFin` sur le fond = plan 33 à la dernière image, **sans** sous-titres (`RelectureFlammeP6 {"liste":[["33x",0.95]],"sansTexte":true}`) :
`suite` « FIN DE LA SAISON 1 » (blanc), `partie` null, `titre` « SAISON 2 : LA DEUXIÈME OMBRE » (jaune), en haut-milieu, jamais sur les
yeux rouges ni dans la zone basse de TikTok. Si « FIN DE LA SAISON 1 » ne tient pas à 150 px, ajouter une prop additive de taille.

## Sons (`feuille.py` + `compose.py`, bruitages seuls, temps recopiés de `FlammeP6Sim.ts`)
Grondement grave continu de l'ombre (monte quand elle double), extinctions en souffle (`extinction`) à chaque lumière avalée,
foule qui fuit et crie (sans rires), succion des rubans d'ombre, salve de feu + impacts sourds, petits tintements cristallins pour chaque
lueur qui s'allume (crescendo jusqu'à un nappage lumineux à la ligne 18), craquement de dissolution, souffle aspiré + coup de cloche
grave pour la flamme blanche, onde, applaudissements de salle (ligne 28), crépitement de bougie et battements d'ailes (29-30), livre qui
s'ouvre et poussière (31), pas de Côme sur les pavés puis silence, et un grave sourd à l'ouverture des yeux rouges.

## Chaîne de fabrication (comme a26)
1. Voix : `PATH=/opt/homebrew/bin:$PATH ../../outils/python/.venv/bin/python outils/voix_episode.py episodes/a27-flamme-blanche-p6`
   (contrôle mlx-whisper ligne par ligne ; refaire une prise ratée) → `lignes.json`, `mots.json`, `bouche.json`, copie dans
   `public/ep/a27-flamme-blanche-p6/`. Minutage : `python3 ~/.claude/skills/narration-virale/scripts/minutage.py episodes/a27-flamme-blanche-p6`.
2. Code (`FlammeP6Sim.ts`, `ObjetsFlammeP6.tsx`, `FlammeP6.tsx`, `index-a27.ts`) ; `npx tsc --noEmit` propre.
3. Relecture intermédiaire en planches (outil comme `relecture_temps_finale.py`, adapté) → envoyer les planches au `relecteur`
   (la session principale le lance) et corriger.
4. Rendu `outils/silence.sh ../../node_modules/.bin/remotion render src/index-a27.ts FlammeP6 out/t4/flamme6/flamme-p6-brut.mp4 --concurrency=1`,
   `controle_images.py`, `brulures.py`, carton, assemblage (concat + silence stéréo + `loudnorm=I=-14:TP=-1.5`), **une seule piste audio
   stéréo**, durée ≥ 61 s. Planche finale : une image par plan (`out/t4/flamme6/planche-v1.jpg`) + `planche_rythme.py`.
5. Vider `$TMPDIR/remotion-webpack-bundle-*` après les rendus. Notes dans `docs/episodes/a27-flamme-p6.md` + une ligne de renvoi dans
   le `CLAUDE.md` de l'essai.
