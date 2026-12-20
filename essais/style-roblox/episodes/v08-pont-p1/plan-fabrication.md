# « Le pont d'une seule fois », partie 1 (v08) — plan de fabrication (19/12/2026)

Script validé par Sacha : `chaines/ville-absurde/scripts/14-pont-une-fois-p1.md`. Texte de la voix : `script.json` de ce dossier
(21 lignes, 337 mots, **à reprendre mot pour mot**, ~96 s attendues à `vitesse_commune` 1,15). Série en 2 parties ; le secret est
maman (partie 2 : `scripts/14b-…`, ne rien en montrer).

Kit t4, 9:16, 1080×1920, 30 i/s. Même qualité et même grammaire que « Le mur d'eau » (`src/t4/MurEauP3.tsx` = gabarit : couche
vivante `Ac`, sous-titres, mots jaunes, relecture, carton). **Ne rien changer au rendu des épisodes existants** : tout le neuf va dans
de nouveaux fichiers ; un ajout à un module partagé doit être additif (défaut = rendu inchangé).

## Fichiers à créer

- `src/t4/LieuPont.tsx` : le lieu (registre `LIEUX.pont`, repères `PONT`, lumières `ECL_PONT.*`).
- `src/t4/TroupePont.ts` (+ `TenuesPont.ts` si besoin) : Lou et les variantes.
- `src/t4/AccessoiresPont.tsx` : objets (écharpe rayée, panneau, fleurs, flocon, boule de neige, valise, sac, pull…).
- `src/t4/FichePont.tsx` : fiche de contrôle (gros plans des personnages + vues du décor).
- `src/t4/PontP1.tsx` : compositions `PontP1` et `RelecturePontP1` (mêmes props que `RelectureMurEauP3` : `liste`, `pas`, `sansTexte`, `t0`).
- **Entrée réduite `src/index-pont.tsx`** (comme `src/index-fiche-boule-v3.tsx`) qui n'enregistre que FichePont, PontP1, RelecturePontP1
  et CartonFin : deux autres sessions fabriquent en même temps (v07 « La minute grise », v09 « La corde de lettres ») et modifient
  `src/index.ts` / `Root.tsx` ; ne pas dépendre de leur code en cours. Rendu par bundle propre :
  `../../node_modules/.bin/remotion bundle src/index-pont.tsx --out-dir=out/t4/pont/bundle` puis
  `remotion render out/t4/pont/bundle <Compo> … --port=<libre>` (piège du `$TMPDIR` vidé par une autre session).
- **Machine** : avant chaque rendu, `ps -eo command | grep -E "remotion (render|still)" | grep -v grep` : si 2 rendus tournent déjà,
  attendre. Rendre en `--concurrency=1` ou 2.

## Règles

- **Voix** : `script.json` prêt (`narr` = sacha, `lou` = nina, `mere` = mere, émotions : Lou `curieuse` l. 8, `triste` l. 15 ; maman
  `grave` l. 21). `voix_episode.py` (PATH avec `/opt/homebrew/bin`). Contrôle de chaque ligne au `mlx-whisper` ; refaire une prise ratée
  (mot avalé, « Lou » mal dit, intonation de question absente l. 8). Réplique finale de maman : posée, grave, pas chuchotée au point
  d'être plus basse que le narrateur (régler `niveau_db` si besoin).
- **Pas de musique** : voix + bruitages (`feuille.py` → `musique.json` → `outils/musique/compose.py` → `bruitages.mp3`, comme v05).
- Animation comme le Mur d'eau : personne n'est jamais statique, caméra déjà en mouvement à la 1re image, un plan par membre de
  phrase dans l'action et les gags, on tient dans l'émotion (l. 14-17, 20-21). Gestes avec anticipation, action, suivi (lancer de fleur
  et de boule de neige : vraie anticipation du bras).
- **Sous-titres** comme la p3 du Mur d'eau (coupés aux fins de phrase, jamais sur un visage, sous le menton). Lou en rose (comme
  Nina), maman dans sa couleur de la p3. **Mots jaunes** : `une fois` (l. 2 et 17), `retour`, `fleur`/`fleurs` (l. 3 seulement),
  `flocon`, `ski` (2ᵉ occurrence, l. 5), `Lou` (l. 6), `écharpe` (l. 11 et 12), `Jamais` (l. 13, le second), `trois jours` (l. 15-16),
  `pour elle`, `Maman` (l. 20), `Moi, je l'ai fait` (l. 21).
- **Lumière** : jamais de visage brûlé, ni plus sombre que le fond. Côté hiver = lumière froide de jour couvert (neige qui ne brûle pas :
  surveiller la neige au blanc pur, garder du modelé) ; côté été = soleil doré franc (`ECL_REF.villeJour`). Nuit (l. 19-21) : lune +
  lanternes du pont.
- Fin : image figée du gros plan de maman (l. 21), coupe sèche après « Moi, je l'ai fait. » (≤ 0,2 s de noir), puis `CartonFin` 1 s,
  textes visibles dès la 1re image : « À SUIVRE… » / « PARTIE 1 » / « Maman a traversé pour qui, d'après toi ? », fond = image figée
  sans sous-titres. Assemblage ffmpeg comme v05/v06 (pas de nouveau rendu de l'épisode pour le carton).

## Le lieu : `LieuPont` (nouveau décor de référence)

Une petite ville coupée en deux par une rivière qui coule vers la caméra des plans larges (axe z). Origine propre (loin des autres
lieux). Échelle : Léo = 5,2 unités (1,52 m) → 1 m ≈ 3,4 unités.

- **Rivière** : ~30 de large en ville, eau bleu-vert qui défile (courant, reflets), bord gauche frangé de glace (plaques, glaçons, givre
  sur les pierres), bord droit clair et turquoise sur sable. **L'étroit** (en aval du pont, ~60 plus loin) : la rivière se resserre entre
  deux berges de rochers à **~12 de large** (« quatre mètres ») ; sur la rive hiver, un petit replat enneigé où Lou se tient ; sur la
  rive été, un rocher plat chaud où Léo se tient.
- **Rive gauche (x < 0) = hiver** : maisons à colombages et toits pentus **enterrées dans la neige jusqu'aux toits** (congères arrondies
  contre les façades, fenêtres à moitié dégagées, cheminées qui fument, chemins creusés en tranchée), sapins chargés, réverbères
  enneigés, neige qui tombe en permanence **et s'arrête net au milieu de la rivière** (le rideau de flocons a un bord visible en plan
  large). Ciel couvert gris-bleu au-dessus de cette moitié. Montagnes enneigées au lointain. Réutiliser matières et briques du village
  enneigé (`LieuxLutins.tsx`, `LieuMontagne`, `AccessoiresHiver`) quand c'est possible.
- **Rive droite (x > 0) = été** : sable doré jusqu'à l'eau, palmiers (ceux de `LieuMurEau`), parasols rayés, serviettes, maisons basses
  aux enduits pastel et toits de tuiles (côté sable du Mur d'eau), ciel bleu franc, soleil, légère brume de chaleur. Mer au lointain.
- **Jardin aux fleurs en laine** (rive hiver, plan 3a) : un jardinet devant une maison enfouie, plein de fleurs **tricotées** (tiges en
  laine verte, pétales en mailles bien visibles, couleurs vives), plantées dans la neige.
- **Le pont, un seul** : pont de pierre en dos d'âne à une arche, parapets, **deux lanternes** au milieu ; sa moitié gauche enneigée
  (neige sur le tablier et les parapets, glaçons sous l'arche), sa moitié droite sèche et chaude (pierre claire, herbes sèches, une fleur
  dans une fente) ; au milieu, la neige fond en flaque fumante (fine vapeur). À chaque bout, un **panneau** de bois peint
  « UNE FOIS. / PAS DE RETOUR. » (lettres blanches sur rouge, lisibles en plan rapproché). Sur le parapet, au milieu, **l'écharpe**
  (voir accessoires) nouée et qui pend.
- **Version nuit** (prop `nuit`) : lune, ciel étoilé côté été, nuit bleue et neige qui tombe côté hiver, lanternes du pont allumées
  (flaques chaudes), lucioles côté été, fenêtres allumées des deux côtés.
- **Repères `PONT`** à exporter : `pont` (centre du tablier), `bouts` (deux entrées), `echarpe`, `panneaux`, `etroit` (centres des deux
  berges de l'étroit), `jardin`, `boulangerie` (étal de glace pilée, rive été), `plageMaire`, `maisonLeo` (rive été, à quelques
  dizaines du bord de l'eau), `cheminMaman` (le chemin qui longe la berge et le détour qui l'évite, plan 13a).
- **Lumières** `ECL_PONT.hiver | ete | aerien | etroit | nuitPont | nuitProche` (à partir de `ECL_REF`). Plan large aérien : soleil côté
  été, l'hiver garde son voile gris par la matière et le ciel (pas de deuxième soleil).

## Personnages et variantes (fiche en gros plan AVANT toute animation)

Fiche `FichePont` : pour **chaque** personnage et variante ci-dessous, tête en gros plan face, 3/4, profil + une vue en pied ; puis
planche. La session principale la regarde et valide (bonnet sur la tête et autour des oreilles, rien qui traverse, écharpe autour du
cou sans entrer dans le menton, lunettes de ski sur le front, rougeurs à la bonne place).

- **Lou** (12 ans, côté hiver ; voix nina) : **pas de nouveau visage** : tête `tete-nina20-1` (visage jamais publié), iris vert
  (#5fb07a), peau claire `#f6d6c4`, **nez et joues rouges en permanence** (froid) ; cheveux **roux** (#b8532a / #e07a3c) en deux
  tresses épaisses qui sortent du bonnet ; bonnet de laine blanc cassé à grosses torsades et pompon rouge, oreilles couvertes ; doudoune
  longue bleu ciel matelassée (bourrelets), moufles rouges, bottes fourrées. Taille ≈ celle de Léo (−3 %). Elle ne doit pas ressembler à
  Nina (pas de turquoise, pas de cheveux qui flottent).
- **Léo été** (`LEO_ETE`) : son visage et ses mèches, **t-shirt** jaune soleil, short en jean, tongs, **sans foulard rouge** (aucune
  écharpe rouge sur Léo : l'écharpe rayée est l'indice), **coup de soleil** permanent : nez et pommettes rouges, petite marque de
  bronzage. Peau un peu plus dorée.
- **Léo en pull** (`LEO_PULL`, plans 18-19) : le même en **gros pull de laine** épais à torsades (vert sapin, col roulé), pantalon,
  baskets, sac à dos de randonnée sur le dos ; la fleur rouge en main droite (`objetD`).
- **Maman été** (`MAMAN_ETE`) : son visage (`MAMAN` de `TroupeLutins.ts`), robe d'été légère (lin jaune pâle, manches courtes),
  sandales, lunettes de soleil remontées sur la tête possibles, **écharpe longue à rayures rouge et blanc** (8 à 10 rayures
  régulières, tricot visible) enroulée deux fois autour du cou, un pan qui tombe devant ; c'est **la même écharpe** que celle du pont
  (même largeur, mêmes rayures, mêmes couleurs, même tricot). Sueur légère (expression ou gouttes) en plein soleil.
- **Le maire en combinaison de ski** (`MAIRE_SKI`) : son visage, moustache guidon, melon remplacé par un **bonnet de ski** ou rien,
  **masque de ski** remonté sur le front, combinaison une pièce années 90 (violet + bandes turquoise et rose fluo), skis aux pieds (posés
  sur le sable), bâtons ; sueur à grosses gouttes (`sueur`), joues rouges.
- **Le boulanger été** (`BOULANGER` de `TroupeLutins.ts`) : marcel blanc, tablier, toque ou bandana, bras nus ; tient une **pince à
  sucre** dorée avec **un seul flocon** (cristal de glace à 6 branches, ~0,4 de large, bleu pâle brillant) au bout.
- **Figurants** : enfants d'hiver (`figurantHiver`), gens de plage pour la file d'attente (`figurantVille` sable ou tenues d'été : maillots,
  chapeaux de paille, chemises à fleurs) ; aucune nouvelle tête.

## Accessoires (`AccessoiresPont.tsx`)

- `EcharpeRayee` : rayures rouge (#c8242c) et blanc cassé, texture tricot (mailles), deux modes : **au cou** (accessoire de maman) et
  **pendue** (nouée au parapet, pend sur ~1,2 de long). Prop `brule` 0…1 : le bout est **calciné** (noir, effiloché, bord dentelé avec
  liseré orange sombre éteint, quelques mailles qui pendent). L'écharpe du pont et celle de maman ont **chacune un bout brûlé** (les deux
  moitiés d'une même écharpe) : au plan 20, mises côte à côte, les bouts brûlés se répondent.
- `PanneauUneFois` : panneau sur poteau, « UNE FOIS. » / « PAS DE RETOUR. ».
- `FleurLaine` (pétales en mailles, plusieurs couleurs), `Fleur` vraie (rouge type coquelicot/hibiscus, et quelques autres couleurs pour le
  parterre de Lou), `ParterreNeige` (une vingtaine de vraies fleurs piquées dans la neige en rangs, légèrement givrées).
- `FloconGlace` + `PinceSucre`, étal « GLACE PILÉE — 3 € LE FLOCON » (pancarte à la craie).
- `BouleNeigeFond` : boule de neige `age` → rétrécit, devient translucide, goutte, arrive en grosse goutte (utiliser `GoutteChute` /
  `Eclaboussure` de `bibliotheque/three/effets/Eclaboussure.tsx`).
- `Valise` (vieille valise à sangles, à roulettes), `SacRando`, pull plié (insert 18).
- Neige qui tombe (côté hiver), brume de chaleur, vapeur au milieu du pont, lucioles (nuit).

## Plans (une ligne du script = un groupe de plans)

| L | Texte (début) | Plans |
|---|---|---|
| 1 | « Dans cette ville, il neige… toujours l'été. » | **Image choc, carte postale** (c'est elle qui fait les likes) : 1a plan aérien haut (grue qui descend lentement), la rivière coupe l'image en deux verticalement, neige jusqu'aux toits à gauche avec flocons, plage et palmiers à droite, **le pont seul** au centre-bas, rideau de neige qui s'arrête net au-dessus de l'eau. Dès la 1re image, tout se lit. 1b au mot « l'été » : vue plus basse rasant l'eau, neige qui tombe à gauche, soleil à droite. |
| 2 | « Entre les deux, un seul pont… Pas de retour. » | 2a le pont de 3/4, travelling latéral ; 2b au mot « une fois » : panneau « UNE FOIS. PAS DE RETOUR. » en plan rapproché (travelling avant) ; 2c « Pas de retour » : un habitant de l'hiver (figurant) s'arrête au bout du pont, regarde, recule d'un pas. |
| 3 | « Côté hiver… ça se tricote. » | 3a rive hiver, enfants en bonnets dans un jardinet plein de **fleurs en laine** plantées dans la neige ; 3b insert : une grand-mère / un enfant tricote une fleur (aiguilles), la fleur finie piquée dans la neige. |
| 4 | « Côté été… Trois euros le flocon. » | 4a rive été, plage, gens en maillot qui regardent la rive d'en face ; 4b le boulanger derrière son étal, file d'attente au soleil ; 4c au mot « flocon » : gros plan de la pince à sucre et du flocon unique qui brille (le boulanger fier), un client qui paie. |
| 5 | « Le maire, lui… en combinaison de ski. » | 5a le maire sur la plage en combinaison de ski et skis aux pieds, en sueur, plan large comique (parasols autour) ; 5b au mot « vingt ans » : gros plan, sueur qui coule, il s'éponge ; 5c il essaie d'avancer sur le sable, skis qui s'enfoncent. |
| 6 | « Moi, c'est Léo… Côté hiver. » | 6a Léo en t-shirt sur sa berge (rocher de l'étroit, côté été), présenté face caméra, petit geste ; 6b au mot « Lou » : contrechamp, Lou en bonnet sur l'autre berge, salue de la moufle. |
| 7 | « Là où la rivière… un coup de soleil. » | 7a **plan large** de l'étroit, de profil : Léo à droite au soleil, Lou à gauche sous la neige, l'eau entre eux (flocons qui fondent en touchant l'air chaud au milieu) ; 7b « le nez rouge » : gros plan Lou, nez rouge, elle renifle ; 7c « coup de soleil » : gros plan Léo, nez rouge pelé, il grimace en se touchant le nez. |
| 8 | Lou : « Elles sentent quoi, les vraies fleurs ? » | 8a gros plan de Lou, curieuse, regard vers l'autre rive, buée qui sort de la bouche. |
| 9 | « Alors chaque jour… Ça les conserve. » | 9a Léo lance une fleur (anticipation, lancer), la caméra suit la fleur qui tourne au-dessus de l'eau ; 9b Lou l'attrape des deux moufles, la sent, sourit (`joie`) ; 9c au mot « neige » : le **parterre** de vraies fleurs piquées dans la neige derrière elle, travelling. |
| 10 | « Elle, elle me lance… c'est de l'eau. » | 10a Lou lance une boule de neige (vraie anticipation) ; 10b la boule fond en vol au-dessus de l'eau (gouttes qui s'en détachent) ; 10c au mot « l'eau » : elle arrive en paquet d'eau et **éclabousse Léo** en pleine face (`choc` léger, cheveux mouillés), il rit. |
| 11 | « Sur le pont… Personne n'y touche. » | Ton qui change (plus lent). 11a le pont désert, travelling vers le milieu ; 11b gros plan de **l'écharpe rayée rouge et blanc nouée au parapet**, qui bouge au vent, la caméra descend jusqu'au bout **calciné** ; 11c « Personne n'y touche » : un passant qui la contourne en l'évitant. |
| 12 | « Maman, elle, porte une écharpe… frileuse. » | 12a **indice** : maman en plein soleil sur la rive été, **même écharpe rayée rouge et blanc** au cou, sueur, elle remonte l'écharpe ; cadrage qui laisse voir clairement les rayures (même cadrage que 11b si possible, pour que l'œil compare) ; 12b « frileuse » : elle frissonne en souriant à Léo (mensonge gentil), thermomètre de rue à 40 °C derrière elle. |
| 13 | « Et maman ne s'approche jamais… Jamais. » | 13a plan large en plongée : maman marche avec Léo le long du chemin de la berge et **fait un détour** pour s'en écarter, sans regarder l'eau ; 13b au second « Jamais » : gros plan maman qui détourne les yeux de la rivière (`triste` discret). |
| 14 | « Un soir, Lou n'a pas attrapé ma fleur. Elle pleurait. » | Fin d'après-midi dorée (`crepuscule`). 14a la fleur lancée qui tombe dans l'eau et part au courant (ralenti) ; 14b Lou en larmes (`triste`, larmes), plan tenu. |
| 15 | Lou : « Mes parents partent… Dans trois jours. » | 15a Lou, une **valise** derrière elle dans la neige, larmes ; 15b au mot « montagne » : contrechamp large : la montagne enneigée au loin, côté hiver ; 15c « trois jours » : retour gros plan Lou. |
| 16 | « Trois jours… Plus rien. » | 16a Léo seul sur sa berge au crépuscule, la berge d'en face vide (le parterre de fleurs reste), plan tenu, travelling arrière lent. |
| 17 | « On ne traverse le pont… pour elle. » | 17a Léo regarde le pont au loin, **décidé** (`determine`), contre-plongée ; 17b le pont au loin en plan large, les lanternes s'allument. |
| 18 | « J'ai préparé mon sac… Et une fleur. » | Inserts rapides, un par membre de phrase : 18a le sac à dos ouvert sur le lit, mains de Léo qui le remplissent ; 18b le pull épais enfilé (Léo en pull, en sueur dans la chaleur du soir) ; 18c la **fleur rouge**, gros plan dans sa main. |
| 19 | « À minuit… il y avait quelqu'un. » | Nuit. 19a Léo en pull, sac au dos, arrive au bout du pont côté été (panneau « UNE FOIS. » éclairé par la lanterne), de dos puis 3/4 ; 19b au mot « se mélangent » : le milieu du pont, neige qui tombe d'un côté, lucioles de l'autre, flocons qui se changent en gouttes, vapeur ; 19c « quelqu'un » : une **silhouette** au milieu du pont, à contre-jour de la lanterne, immobile. |
| 20 | « Maman. Elle tenait l'écharpe brûlée… autour du cou. » | 20a au mot « Maman » : elle se retourne, visage éclairé par la lanterne (lisible) ; 20b gros plan des mains : l'écharpe du parapet dans une main, à côté de l'écharpe qu'elle a au cou ; les deux **bouts brûlés** se répondent ; 20c Léo, bouche bée (`choque`), fleur à la main. |
| 21 | Maman : « Si tu traverses… Moi, je l'ai fait. » | 21a gros plan de maman, grave, les yeux brillants (`triste` qui se tient), neige qui tombe derrière elle d'un côté, lucioles de l'autre ; lent travelling avant ; au dernier mot, **image figée**, coupe sèche. |
| — | carton | `CartonFin` 1 s : « À SUIVRE… » / « PARTIE 1 » / « Maman a traversé pour qui, d'après toi ? », fond = image figée de 21a sans sous-titres. |

## Couverture

Plan dédié (`couv`, non monté, ou une image de l'épisode si elle convient) : le pont moitié neige moitié été, Léo d'un côté, Lou de
l'autre, de face ; texte ajouté par Sacha dans l'appli « UNE SEULE FOIS DANS TA VIE ». Renseigner `couverture.image_s` si c'est une
image de l'épisode.

## Sortie attendue

- Vidéo : `out/t4/pont/pont-p1-vN.mp4`, puis copie dans `chaines/ville-absurde/episodes/2026-12-21-pont-p1/render.mp4`.
- `meta.json` sur le modèle de `chaines/ville-absurde/episodes/2026-12-19-mur-eau-p3/meta.json` : `titre` « Le pont d'une seule fois —
  partie 1 », `serie` « Le pont d'une seule fois », `texte_tiktok` = « Dans cette ville, on ne traverse le pont qu'une fois dans sa vie
  ❄️☀️ Maman a traversé pour qui, d'après toi ? 👇 #histoire #animation #roblox #partie1 », `etiquette_ia` false,
  **`"pret_a_publier": false`**, `rappel` true, `note` (texte de couverture « UNE SEULE FOIS DANS TA VIE », sans musique),
  `couverture.image_s`, `duree_s`.
- Planche de revue : une image par plan (`out/t4/pont/revue/`).
- Notes de l'épisode (modules nouveaux, repères, pièges) dans `docs/episodes/v08-pont-p1.md` ; une ligne de renvoi dans le CLAUDE.md
  de l'essai seulement pour un module réutilisable.
