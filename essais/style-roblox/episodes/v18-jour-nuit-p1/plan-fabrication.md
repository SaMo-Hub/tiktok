# « Le jour et la nuit », partie 1 : la barque (v18, ville-absurde) — plan de fabrication (22/12/2026)

Script : `chaines/ville-absurde/scripts/20-jour-nuit-p1.md` (adaptation fidèle de « Sun and Night » de niko.xanimation, demandée
par Sacha). Texte de la voix : `script.json` de ce dossier (43 lignes, **mot pour mot**, ne rien changer). Kit t4, 9:16,
1080×1920, 30 i/s, durée attendue ~150-160 s (pas de carton « À suivre » : l'épisode se tient seul, fin sur une coupe sèche).
Gabarits les plus proches : `src/t4/MinuteGrise.tsx` (même monde jour / nuit, `JourNuitGlobal` de `LieuMinuteGrise.tsx`,
sous-titres, relecture) et `src/t4/MurEau.tsx`. Code de l'épisode : `src/t4/JourNuit.tsx`, compositions `JourNuit` et
`RelectureJourNuit`, dans une **entrée de rendu réduite `src/index-v18.tsx`** (d'autres sessions éditent `src/index.ts`).
Sorties : `out/t4/jourNuit/`.

**Ce qui a fait le succès de l'original (660 k likes) et qu'il faut garder** : voir `docs/veille/2026-12-22-soleil-nuit-animation.md` (~70 plans, médiane 1,9 s, plans tenus 4 à 9 s sur les moments forts ; corps presque immobiles, le mouvement vient de la caméra et de la lumière ; aucun gag). Notre version précédente sur la même idée (« La minute grise », gags en rafale) a fait 4,8 k vues. **Ne pas ajouter de gags ni de victimes en rafale.**

## Règles

- **Voix** : `narr` = sacha (le garçon du jour, sans nom), `lila` = nina ; `vitesse_commune` 1,05 (plus lente que d'habitude,
  retour de Sacha « voix moins rapide ») ; pauses déjà réglées dans `script.json` (silence long après « La moitié. Un filet. »,
  lignes 30-33). Émotions : ligne 16 `curieuse`, 21 et 31 `chuchote`, 28 `excitee`. Répliques de Lila calées sur le niveau du
  narrateur (`par_ligne`). Faire écouter `voice.mp3` (chemin) avant tout rendu complet.
- **Pas de musique** sur cette chaîne : voix + bruitages (`feuille.py` → `musique.json` → `outils/musique/compose.py` →
  `bruitages.mp3`). Aucun rire synthétique : à la ligne 35 (« J'ai ri si fort… »), un vrai rire fabriqué avec la voix de Sacha
  (`outils/voix/`, « Ha ha ! », 2 prises, l'une à +1 demi-ton), avec un écho sur l'eau, mixé sous la voix.
- **Animation (décision de Sacha, 22/12/2026)** : la caméra et le décor de l'original **en plus** de nos personnages vivants. Personnages : couche vivante partout (`PersoVif4` / `propsVif`, humeur par plan), personne n'est jamais statique, gestes doux et lents (ton tendre). Caméra (`docs/veille/2026-12-22-soleil-nuit-animation.md`) : déjà en mouvement à la 1re image, zoom avant lent (10 à 35 % sur le plan) sur la plupart des plans, zoom arrière pour révéler (« Elle m'a pris la main », « Donc ça marche »), plans de dos face au soleil, très gros plans des mains et de l'étoile en papier, plongée sur la barque (22a), plan penché sur « Aucun de nous n'a lâché » (29c), plans tenus 4 à 9 s sur les moments forts (lignes 5, 12-13, 23, 29, 30, 33-34, 39, 42), ~2 s ailleurs, aucun tremblement. Décor vivant dans chaque plan : **un phare** sur le lac au faisceau qui tourne, soleil qui descend pendant le plan, eau qui scintille, roseaux, linge au vent, étoiles qui s'allument. Lumière qui suit l'émotion : doré (rencontre), violet (« La moitié. Un filet. »), bleu nuit (l'échange). **Le passé en noir et blanc** (photo du boulanger jeune, ligne 26). Effacement discret (petites étincelles). En gros plan : aucun bras, mèche ni objet devant le visage ; bras tendu = celui du côté opposé à la caméra.
- **Sous-titres** comme `MinuteGrise` ; **mots jaunes** : le jour, la nuit, une seule minute, lâche la main, Lila, échangé,
  mon jour, ta nuit.
- **Première image = carte postale** qui montre la règle sans le son, **sans ville coupée en deux** (retour de Sacha, 22/12 : « pas de mur comme un mur d'eau, on comprend en voyant les gens disparaître ») : le quai au coucher, soleil à moitié dans le lac, phare, et des gens qui s'effacent en étincelles dorées pendant que d'autres apparaissent en étincelles bleu argent.
  C'est elle qui fait les likes.
- **Fin** : sur « …et moi, j'ai ta nuit. », plan tenu ~0,8 s sur l'étoile en papier, coupe sèche (pas de carton).
- **Contrôles** (retour de Sacha : « vérifier toutes les frames ») : relecture dense (3-4 images/s) de tout plan à deux personnages
  ou à contact (mains tenues lignes 29-33, étoile en papier tendue, assis sur la barque), contrôle chiffré dans le code (distances
  entre racines ≥ 2,4 × taille, mains sur l'objet par `repereMain4`, personne ne traverse la barque ni le sol),
  `outils/brulures.py` (visages, surtout au soleil rasant et au clair de lune), `controle_images.py` sur le rendu complet.
- **Mémoire** (règle du CLAUDE.md racine) : jamais de `new …Geometry/Material/Texture` ni de canevas dans le corps d'un rendu,
  tout en cache ; tout rendu par `outils/silence.sh`, `bash outils/nettoyer_chrome.sh` avant, au plus 2 rendus sur le Mac,
  long rendu en `--concurrency=1` et par morceaux (`--frames`).
- Avant chaque étape et avant tout rendu : relire `RETOURS.md` de ce dossier s'il existe.

## Références (à faire avant l'animation ; fiches et vues regardées par la session principale)

### Décor : `src/t4/LieuJourNuit.tsx` (`LIEUX.jourNuit`, repères `JN`)

Ambiance de l'original : petite ville d'Europe du Nord au bord d'un lac, **maisons à colombages** (pans de bois sombres, crépi
crème, ocre, rose pâle, toits d'ardoise et de tuiles brunes, cheminées), pavés, quai de bois, lanternes, roseaux, eau calme qui
reflète le ciel. Beau, doux, chaud ; pas de pisé ni de Noël.

- **La rivière** traverse la ville : rive est (gens du jour), rive ouest (gens de la nuit). **Une seule lumière pour toute l'image** (retour de Sacha du 22/12 : pas de coupure jour / nuit façon « Mur d'eau ») ; `JourNuitGlobal` et le ciel coupé ne servent pas.
- **Crépuscule** : prop `soleil` 0…1 (1 = soleil au-dessus du lac, 0,5 = à moitié dans l'eau, 0,1 = un filet, 0 = couché), qui
  pilote la lumière rasante orange-rose, le ciel (orange → rose → bleu nuit), le reflet doré du soleil sur le lac (traînée qui se
  rétrécit), et `etoiles` 0…1 (les étoiles s'allument une à une, reflets dans le lac). En mode crépuscule, **toute la ville est dans
  la même lumière** (le patch jour/nuit est coupé : c'est la minute commune).
- **Le lac** au bout de la ville : eau calme à petites ondulations, reflets du ciel et du soleil ; au loin, collines sombres.
- **Le phare** sur un rocher dans le lac (tour blanche, lanterne en haut) : faisceau visible qui tourne en continu dès que le soleil baisse (`phare` 0…1), reflet sur l'eau ; c'est l'élément vivant de la plupart des plans du crépuscule et de la nuit.
- **La boulangerie** au milieu, au bord de l'eau, à cheval sur rien (côté jour, près du pont) : façade à colombages, grande vitrine
  (pains, lumière chaude), enseigne en fer forgé (une miche), **une marche de pierre** devant la porte (repère `JN.marche`).
- **Fils à linge** tendus au-dessus de la rivière d'une rive à l'autre (draps, chemises qui bougent au vent) ; **lanternes**
  allumées posées sur les marches côté nuit.
- **Le bout du lac** : une rive herbeuse, un grand bosquet de **roseaux** (qui ondulent), et **la barque retournée** en bois
  (coque peinte délavée, bleu vert, planches visibles), posée sur la berge, assez large pour deux enfants assis côte à côte
  (repère `JN.barque` : places assises gauche et droite). Traits de comptage gravés sur la coque (prop `traits` 0…212, visibles
  en 22).
- **Intérieur** : une chambre côté nuit (lit, volets, l'homme de la nuit qui se couche avant l'aube, plan 6).
- **Affiche** clouée sur le quai : « BARQUES RENTRÉES POUR L'HIVER » (`PanneauTexte` ou papier cloué).
- Contrôle : composition `TestJourNuit` (une vue par nom), planches `out/t4/jourNuit/decor-*.jpg`. Vues obligatoires : `carte`
  (1a), `rivieres` (2a), `linge` (3a), `lanternes` (4b), `quai-crepuscule` (7a), `boulangerie` (9a, 11a), `roseaux` (12a),
  `barque-face` (13a), `barque-deux` (19a), `soleil-moitie` (30a), `etoiles` (34a), `rue-nuit` (40a), `marche-nuit` (41a).

### Effet : `Effacement` (générique → `bibliotheque/three/effets/Effacement.tsx`)

Une personne qui s'efface, **discrètement** (comme l'original : quelques étincelles, puis plus rien) : le corps pâlit et devient transparent du bas vers le haut en ~0,8 s, pendant que **quelques étincelles** s'en échappent et montent (petites étoiles additives, dorées pour un homme du jour au coucher, bleu argent pour un homme de la
nuit au lever), puis plus rien ; l'apparition est l'inverse (la poussière se rassemble, le corps se remplit du haut vers le bas).
Paramètres : `age` (s depuis le début, < 0 rien), `sens` "part" | "vient", `c` couleur, `h` hauteur du corps, `n` particules.
Pour le corps : prop d'opacité / fondu sur `Perso4` s'il existe, sinon l'ajouter proprement (matériaux en cache, valeur changée sur
l'instance). Vérifier sur une fiche en 5 images (0 / 25 / 50 / 75 / 100 %).

### Personnages : `src/t4/TroupeJourNuit.ts` (fiches en gros plan face, 3/4, 3/4, profil, puis fiche de groupe en pied)

Visages nouveaux par la chaîne des têtes (copie d'une tête de figurant + œil reconstruit par `outils/yeux2`), jamais l'œil de Léo,
Nina, Lune, Lou, Céleste ni d'un héros d'Anime Cube. Rien qui rappelle Léo ni Lune.

- **Le garçon du jour** (~13 ans, narrateur, sans nom) : peau mate claire, cheveux châtain clair un peu longs en bataille, iris
  noisette doux ; pull de laine moutarde à col roulé, écharpe rouille, pantalon brun, bottines. Expressions : `pensif`,
  `surpris`, `sourire`, `rire`, `emerveille`, `triste`, `choque`.
- **Lila** (~12 ans, fille de la nuit) : peau claire, **cheveux bleu nuit très foncé** en carré court avec une frange, iris gris
  argent lumineux, taches de rousseur légères ; manteau bleu nuit à boutons dorés, bonnet tricoté gris clair, mitaines ; tient
  souvent **l'étoile en papier** (étoile à 5 branches en papier plié jaune pâle, ~0,5 × taille, `EtoilePapier` en main par
  `objetD`). Expressions : `malice` (sourire en coin), `curieuse`, `emerveille`, `determine`, `yeux fermés`.
- **Le vieux boulanger** (homme du jour, ~70 ans) : grand, un peu voûté, cheveux blancs courts, moustache blanche bien sous le nez,
  tablier blanc enfariné sur chemise bleue, manches retroussées ; regard doux et triste. Variante **jeune** (~18 ans, même tête
  sans moustache, cheveux bruns) pour le souvenir en noir et blanc (ligne 26 ; servira aussi à la partie 2).
- **La vieille dame de la nuit** (Jeanne, ~70 ans, aucun nom dit dans cette partie) : cheveux gris argent en chignon, **chapeau de
  paille jaune délavé**, châle bleu nuit, longue robe ; démarche lente. (Elle reviendra en p2 jeune et en p3.)
- **Figurants** : 4 à 6 gens du jour et 4 à 6 gens de la nuit (tenues de la ville : laine, manteaux ; ceux de la nuit en tons froids
  bleus et gris, ceux du jour en tons chauds), dont **l'homme de la nuit** des plans 5-6 (bonnet de nuit).
- **Papi** n'apparaît pas (cité en voix off seulement).
- Objets : `EtoilePapier`, `Miche` (pain rond doré, croûte qu'on casse : prop `entame` 0…1), `Lanterne` (posée, flamme qui vit),
  `LingeFil` (fil + linge au vent), `Barque` (retournée, `traits`), `Roseaux`, 
  `PanneauTexte` existant pour l'affiche. Génériques → `bibliotheque/three/objets/` (voir son README et le catalogue d'abord).
- Contrôle : fiches dans `episodes/v18-jour-nuit-p1/fiches/`, entrée réduite `src/index-v18-fiche.tsx`.

## Plans (une ligne du script = un groupe de plans ; coupes calées sur les mots avec `M(ligne, "mot")`)

**Retour de Sacha (22/12/2026) : UNE seule ville sous UN seul ciel, jamais de coupure jour / nuit dans l'image (`JourNuitGlobal`, modes `deux` et `carte` abandonnés). Le jour et la nuit sont des moments, pas des moitiés de l'image ; la règle se voit aux gens qui s'effacent et apparaissent. Visuel au plus près de l'original (`docs/veille/ai-creative/videos/DhDiOcGO64T.mp4`).** Lumières : `jour` (soleil, ciel bleu), `nuit` (lune, lanternes, bleu nuit), `crep` (crépuscule, `soleil` piloté), `aube`.

**Validé par Sacha le 22/12/2026 (« Lance la fabrication »)** : références de l'étape 1 (carte `CarteJourNuit`, décor `out/t4/jourNuit/decor-*.jpg`, fiches, voix de 165,9 s gardée telle quelle). Barque : abaisser `JN.barque.haut` pour que les pieds des enfants assis reposent sur l'herbe (vérifier qu'aucun pied ne traverse le sol).

| L | Texte (début) | Plans |
|---|---|---|
| 1 | « Dans cette ville, au lever du soleil… une seule minute. » | **1a CARTE POSTALE** (dès l'image 0, zoom avant lent) : `crep` (`soleil` 0,5), le quai au bord du lac comme la 1re image de l'original (balustrade, maison à colombages et arbre à gauche, soleil à moitié dans le lac, traînée dorée, phare au faisceau) ; sur le quai, quelques gens du jour s'effacent en étincelles dorées pendant que des gens de la nuit apparaissent en étincelles bleu argent ; au centre, de dos face au soleil, le garçon et Lila assis côte à côte sur la balustrade ou la barque. 1b « au coucher du soleil, c'est nous » : un passant du jour s'efface de près ; 1c « une seule minute » : le soleil qui touche le lac. |
| 2 | « Moi, je suis du jour… rive ouest. » | 2a `jour` : la rive est en plein soleil, ciel bleu, gens au marché, le garçon parmi eux ; 2b « rive ouest » : l'autre rive la nuit (autre moment, fenêtres allumées, gens de la nuit), jamais les deux dans la même image. |
| 3 | « On partage la rivière… les fils à linge. » | Un plan par membre : 3a la rivière et le pont de pierre ; 3b la boulangerie au bord de l'eau ; 3c les fils à linge tendus d'une rive à l'autre, draps au vent. |
| 4 | « Ils étendent leur linge… sur leurs marches. » | 4a jour : un drap qui sèche au soleil, côté nuit du fil (le linge des gens de la nuit traverse au soleil) ; 4b nuit : une main de la rive est (le garçon, de dos) pose une lanterne allumée sur une marche de la rive ouest ; la lanterne reste, chaude, dans la nuit. |
| 5 | « Quand tu t'effaces… là où tu étais. » | 5a `nuit` vers l'aube : l'homme de la nuit au bonnet dans une ruelle, le ciel pâlit, il s'efface (`Effacement` bleu argent) ; 5b raccord : même cadre, le soir, il réapparaît exactement au même endroit, en plein pas. |
| 6 | « Alors les gens de la nuit… au lever du soleil. » | 6a intérieur côté nuit : il se dépêche de se coucher, tire la couverture, regarde la fenêtre qui pâlit, sourire satisfait. |
| 7 | « Et au crépuscule… Une minute. » | 7a `crep` (`soleil` 1 → 0,8) : le quai au bord du lac, le soleil touche l'eau ; des gens des deux rives apparaissent ensemble sur le quai (`Effacement` "vient"), se saluent. 7b « Une minute » : gros plan du soleil qui touche le lac, silence. |
| 8 | « On sait une seule chose… Personne ne dit pourquoi. » | 8a gros plan : deux mains (adultes, gens du jour et de la nuit) qui se lâchent au moment où le soleil disparaît au fond. 8b « Personne ne dit pourquoi » : des gens sur le quai qui se taisent et rentrent chez eux. |
| 9 | « Le boulanger est le seul qui sursaute… » | 9a boulangerie, lumière du soir : un client dit quelque chose (on n'entend pas), le vieux boulanger sursaute derrière son comptoir, fait tomber un pain dans sa main. |
| 10 | « C'est un homme du jour… comme s'il les avait vues. » | 10a jour : le boulanger sur le pas de sa porte, il lève les yeux vers le ciel bleu, regard lointain, petit sourire triste ; 10b gros plan de ses yeux. |
| 11 | « Chaque soir, il laisse un pain… et il rentre chez lui. » | 11a `crep` (`soleil` 0,9) : il pose une miche sur la marche de pierre ; 11b il s'éloigne de dos dans la rue, sans se retourner. |
| 12 | « Derrière les roseaux… que personne n'utilise. » | 12a travelling latéral à travers les roseaux qui ondulent, le lac derrière ; 12b on découvre la barque retournée sur la berge. |
| 13 | « C'est là que je vais… Tout seul. » | 13a `crep` : le garçon assis seul sur la barque (place gauche), face au soleil couchant, de 3/4 dos ; 13b gros plan de son visage dans la lumière orange, `pensif`. |
| 14 | « Sauf qu'un soir… une étoile en papier dans la main. » | 14a « le soleil a touché l'eau » : le soleil qui touche le lac ; 14b Lila apparaît à côté de lui sur la barque (`Effacement` "vient", poussière bleu argent qui se rassemble), le garçon sursaute ; 14c gros plan : l'étoile en papier dans sa main. |
| 15 | « « T'es sur ma barque », j'ai dit. » | 15a le garçon, `surpris`, se tourne vers elle. |
| 16 | Lila : « Je me suis effacée ici ce matin… sur la mienne. » | 16a gros plan de Lila, `malice` / `curieuse`, elle parle, l'étoile tenue sous le menton (pas devant la bouche). |
| 17 | « Elle s'appelait Lila… et j'ai disparu. » | 17a les deux sur la barque, le soleil s'enfonce (`soleil` 0,3 → 0) ; 17b sur « j'ai disparu » : le garçon s'efface (poussière dorée) ; Lila reste seule, les premières étoiles s'allument, elle regarde la place vide. |
| 18 | « Après ça, elle faisait en sorte… à chaque coucher. » | 18a aube (rose froid) : Lila s'installe sur la barque juste avant le lever du soleil ; 18b crépuscule : le garçon arrive en courant à travers les roseaux, s'assoit à côté d'elle. |
| 19 | « On jouait à un jeu… Les ombres. » | 19a `crep` : les deux assis côte à côte, il raconte avec les mains ; incrustations douces (vignettes rondes en fondu, jamais sur les visages) : 19b un ciel bleu, 19c un papillon, 19d son ombre sur l'herbe. |
| 20 | « Elle me racontait… Le lac qui brille. » | 20a Lila raconte, les yeux brillants ; incrustations : 20b des lucioles, 20c la lune, 20d le lac qui brille dans la nuit. |
| 21 | Lila : « Toi, t'as ma nuit. Moi, j'ai ton jour. » | 21a plan rapproché des deux ; Lila lui tend l'étoile en papier, il la prend ; `chuchote`. |
| 22 | « Deux cent douze échanges… minutes. » | 22a gros plan : la coque de la barque couverte de traits de comptage (`traits` 212), la main de Lila qui en grave un de plus avec un caillou ; 22b plan large, la barque au crépuscule, plusieurs soirs en fondu (soleil à des hauteurs différentes). |
| 23 | « Elle a entendu parler du soleil… sentie chauffer. » | 23a Lila tend la main vers le soleil couchant (bras côté opposé à la caméra), la lumière s'arrête juste avant ses doigts, `triste` doux ; plan tenu. |
| 24 | « Puis la ville a dit… n'existerait plus. » | 24a jour : l'affiche clouée sur le quai « BARQUES RENTRÉES POUR L'HIVER », un marteau finit de la clouer ; 24b la barque seule, première neige légère qui tombe. |
| 25 | « C'est là que je me suis souvenu du boulanger. » | 25a `crep` : le boulanger pose sa miche sur la marche, le garçon l'observe de loin, `pensif`. |
| 26 | « Avant, c'était un homme de la nuit… il est du jour. » | 26a souvenir en noir et blanc : le boulanger jeune, homme de la nuit, sous les étoiles au bord du lac (zoom avant lent) ; 26b le boulanger âgé, de dos, rentre chez lui. |
| 27 | « Donc ça marche. On peut passer. » | 27a gros plan du garçon, les yeux qui s'allument, `emerveille`. |
| 28 | Lila : « Si je tiens bon, je passe de ton côté. » | 28a Lila, `determine`, sur la barque, l'étoile serrée contre elle. |
| 29 | « Notre dernier soir… Aucun de nous n'a lâché. » | 29a `crep` (`soleil` 1 → 0,5) : la barque, le soleil touche le lac ; 29b gros plan : sa main à elle prend la sienne (contact contrôlé, doigts sur la main) ; 29c les deux de dos face au soleil, mains serrées entre eux. |
| 30 | « La moitié. Un filet. » | 30a « La moitié » : le soleil à moitié dans le lac (`soleil` 0,5), silence ; 30b « Un filet » : un mince filet de lumière (`soleil` 0,1), les ombres des deux s'allongent. Plans tenus, silences longs. |
| 31 | Lila : « Lâche pas. » | 31a gros plan de Lila, yeux fermés, `chuchote`. |
| 32 | « J'ai pas lâché. » | 32a gros plan des mains qui se serrent plus fort. |
| 33 | « Le soleil a disparu… j'étais toujours là. » | 33a le soleil disparaît (`soleil` 0) ; 33b le garçon toujours assis, il ouvre les yeux, stupéfait. |
| 34 | « Les étoiles sont sorties… de ma vie. » | 34a contre-plongée : le ciel qui se remplit d'étoiles (`etoiles` 0 → 1), reflets dans le lac ; 34b gros plan du garçon qui lève la tête, `emerveille`, étoiles dans les yeux. |
| 35 | « Ça a marché ! … sur l'eau. » | 35a le garçon debout sur la barque, il rit (vrai rire de Sacha, écho sur l'eau), bras levés ; 35b le lac de nuit, l'onde du rire (`OndeSon` léger) qui court sur l'eau. |
| 36 | « Puis j'ai regardé ma main. Elle était vide. » | 36a il baisse les yeux ; 36b gros plan de sa main ouverte, vide. Silence. |
| 37 | « Elle n'était pas passée… On avait échangé. » | 37a la place vide de Lila sur la barque, l'étoile en papier posée là ; 37b le garçon `choque`, lent travelling arrière. |
| 38 | « J'étais devenu un garçon de la nuit… partie à la seconde où le soleil l'était. » | 38a le garçon seul sur la barque sous les étoiles, l'étoile en papier dans la main, plan large qui s'éloigne, `triste`. |
| 39 | « Demain, au lever du soleil… là où je serai. » | 39a image rêvée (bord flou doux) : Lila sur la barque au soleil levant, les yeux fermés, le visage au chaud pour la première fois, elle sourit ; 39b retour au garçon dans la nuit. |
| 40 | « Je suis rentré en ville dans le noir. » | 40a `nuit` : il marche dans la rue de la rive ouest, lanternes, de dos, les mains dans les poches. |
| 41 | « Sur la marche… le boulanger avait tenu la main. » | 41a la vieille dame au chapeau de paille délavé arrive à la boulangerie, ramasse la miche sur la marche ; 41b gros plan : elle casse la croûte du dessus en premier ; 41c le garçon, dans l'ombre, comprend. |
| 42 | « Elle a regardé la vitrine… Puis elle est partie. » | 42a la vieille dame de dos devant la vitrine éteinte de la boulangerie, longtemps ; à l'étage, une fenêtre éteinte. 42b elle s'éloigne dans la rue de nuit. |
| 43 | « Et j'ai enfin compris notre jeu… j'ai ta nuit. » | 43a le garçon de retour sur la barque sous les étoiles, `pensif` puis petit sourire ; 43b sur « j'ai ta nuit » : gros plan de l'étoile en papier dans sa main, posée contre le ciel étoilé ; tenu ~0,8 s, coupe sèche. |

## Son (bruitages, pas de musique)

Ambiance jour (oiseaux légers, eau) le jour, nuit (grillons, clapotis) la nuit ; au crépuscule :
eau du lac, vent doux dans les roseaux, une cloche lointaine. Effacements : petit scintillement cristallin (doré ou argent) ; linge
qui claque doucement, lanterne posée, sursaut et pain qui tombe (9a), roseaux froissés, graver au caillou (22a), marteau (24a),
**silence presque total de 30a à 33a** (juste l'eau), le rire de Sacha avec écho (35), croûte qui craque (41b), pas dans la rue.

## Couverture et livrable

- Couverture : 1a ou 29c (la barque, les deux main dans la main, soleil à moitié dans le lac) ; texte à ajouter
  dans l'appli : « UNE MINUTE PAR JOUR ». `couverture.image_s` dans le `meta.json`.
- Vidéo `out/t4/jourNuit/jour-nuit-p1-vN.mp4`, copiée dans `chaines/ville-absurde/episodes/2026-12-23-jour-nuit-p1/render.mp4`.
- `meta.json` sur le modèle de `chaines/ville-absurde/episodes/2026-12-19-minute-grise-p1/meta.json` (sans `publication`) :
  `titre` « Le jour et la nuit — partie 1 », `serie` « Le jour et la nuit », `texte_tiktok` = légende du script, `etiquette_ia`
  false, **`pret_a_publier` false** (validation de Sacha), `note` avec le texte de couverture, `duree_s`.
- Notes de l'épisode (modules nouveaux, repères, pièges) : `docs/episodes/v18-jour-nuit.md`, et une ligne dans le `CLAUDE.md`
  de l'essai si un piège nouveau apparaît.
