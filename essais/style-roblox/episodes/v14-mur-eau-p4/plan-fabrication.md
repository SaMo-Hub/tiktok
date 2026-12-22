# « Le mur d'eau », partie 4 « La date » (v14) — plan de fabrication (21/12/2026)

Script source : `chaines/ville-absurde/scripts/08d-mur-eau-p4.md`. Texte de la voix : `script.json` de ce dossier (22 lignes,
**à reprendre mot pour mot**). Seul écart avec le script : la ligne 1 redit la règle de la série en entier (règle de Sacha du 21/12 :
dans une suite, la première phrase redit la règle de la série) : « Dans cette ville, un mur d'eau sépare les gens du sable et les gens
de l'eau. Il a une porte. Elle ne s'ouvre que pour deux mains. Une de chaque côté. »

Ouverture de la saison 2, suite directe de la partie 3 (`episodes/v05-mur-eau-p3/`, code `src/t4/MurEauP3.tsx`, version publiée v4 =
`out/t4/mureau/mur-eau-p3-v4.mp4`, notes `docs/episodes/v05-mur-eau-p3.md`). Mêmes décors (`LieuMurEau.tsx`), même troupe
(`TroupeVille.ts`, `BOULANGER` de `TroupeLutins.ts`), même lumière, même qualité : le spectateur doit croire que c'est le même film.
La p1 a fait 859 000 vues : c'est la vidéo la plus attendue de la chaîne. Kit t4, 9:16, 1080×1920, **30 i/s**, ~80-90 s.

## Règles

- **Ne pas changer le rendu des parties 1 à 3** : nouvelle composition `MurEauP4` (+ `RelectureMurEauP4`), code dans
  `src/t4/MurEauP4.tsx`, entrée réduite `src/index-mureau4.tsx` (comme `index-corde2.tsx`). Copier de `MurEauP3.tsx` ce qu'il faut
  (`Mur3` avec arche, `CoupleMur`, `tendre`, `palmeDe`, `CoeurRocher`, `VilleEauDerriere`, `LumiereArche`, `PoissonsArche`, `Ac`…) ;
  ce qui est factorisé ne doit rien changer aux compositions existantes.
- **Voix** : `script.json` est prêt (`narr` = sacha, `nina` = nina en float32, `par_ligne` pour caler Nina sur le narrateur,
  `vitesse_commune` 1,15). Contrôle de chaque ligne au `mlx-whisper` ; refaire une prise ratée (mot avalé, intonation de question absente
  sur « T'as vu la date ? » et « Il se passe quoi, le vingt-quatre ? », « Léo… » de la dernière réplique qui doit être suspendu, pas
  conclusif). La mère et papi ne parlent pas.
- **Pas de musique** : voix + bruitages (eau, bulles, rumeur de foule dans la file, éclaboussure et « splotch » du boulanger recraché,
  gargouillis et bulles du maire coincé, petit « clac » de pince du homard, craie au tableau, **rires de la classe = clone de la voix de
  Sacha** (« Ha ha ha ! », plusieurs prises et hauteurs superposées et décalées, `outils/voix/`), jamais `foule` variante `rires` ni
  ancien fichier de rires ; souffle de Léo qui court, scotch qui se déroule, silence sur la dernière réplique).
- **Animation** comme la p3 : couche vivante partout (`Ac`, humeur constante par plan, changement d'expression fondu), personne n'est
  jamais statique, caméra déjà en mouvement à la 1re image ; Nina et les gens de l'eau flottent (`NINA_V`, `MERE_V`, cheveux qui ondulent),
  bulles quand un personnage de l'eau parle ; Nina côté sable = `ninaAir()` (cheveux mouillés, `Gouttes`).
- **Caméra façon Moussa City** (règle de Sacha du 21/12) : avancée lente permanente (~4 % de l'image par seconde), coup de zoom rapide sur
  les mots forts (« recraché », « homard », « vingt-quatre décembre », « quatre jours ») ; **3 à 5 très gros plans** (yeux plein cadre,
  visage coupé au front et au menton) : 15 (Léo comprend), 18 (Nina), 20 (la mère), 22 (Nina) ; **inserts de l'objet de l'histoire** : la
  date du rocher (10, 11, 14), l'horloge 16 h (6) ; **contre-plongée centrée et symétrique sur l'arche** (1) ; **champ-contrechamp de plus
  en plus serré** de 16 à 22 (Léo / Nina) ; jamais trois gros plans de suite sur la même tête.
- **Montage** : plans d'au moins 1,2 s (sauf un insert de choc, ≥ 0,8 s), coupe au début d'un mot, axe de caméra changé d'au moins 30° à
  chaque coupe sur un même sujet, jamais deux plans consécutifs avec la même caméra. Plans courts (0,8-1,5 s) dans les gags 3-5, plans
  tenus dans l'émotion (13-22).
- **Sous-titres** comme la p3 (position `st` par plan, jamais sur un visage ni sous ~1 450 px, tous les mots à la même taille).
  **Mots jaunes** : deux mains, homard, 16 h, date, 24 décembre, quatre jours, cartons.
- **Lumière** : 1 à 6 = fin d'après-midi (soleil blanc chaud, ciel bleu, **pas orange**), 7-9 = matin dans les écoles, 10-15 = matin tôt
  à la cachette (lumière fraîche), 16-22 = matin à la porte (même lumière que 13-15, la scène suit). Aucun visage brûlé ni à contre-jour
  noir (`outils/brulures.py`).
- **Pas de nouveau personnage principal** : seuls des figurants (élèves de la classe = `figurantVille` enfants) et la main de la
  maîtresse. Si une variante change un visage (maire trempé, mère qui pleure), la vérifier en gros plan avant d'animer.

## Nouveaux éléments à fabriquer (fiche de contrôle d'abord : `out/t4/mureau/p4/fiche-decors.png`)

- **File d'attente dans les dunes** : côté sable, une longue file de figurants du sable (`figurantVille`, peaux et tenues variées) qui
  serpente dans les dunes jusqu'à l'arche, chacun attend son partenaire de l'eau ; côté eau, une file symétrique de gens de l'eau
  derrière la paroi. Personnes espacées pour qu'aucun corps ne se touche (≥ 2,8 entre deux racines, voir p3), quelques-uns qui
  s'impatientent (poids d'une jambe sur l'autre, regard à la montre).
  Panneau de bois planté « ATTENTE : 3 H » (même facture que le panneau « NE PAS TOUCHER » de `LieuMurEau`).
- **Baguette molle** : la baguette du boulanger, version trempée qui pend (pliée en deux, gouttes).
- **Cartons qui flottent** : cartons de déménagement (kraft, rubans de scotch, rabats), qui montent et dérivent lentement autour de la
  maison de corail de la mère, rotation lente, quelques bulles ; un rouleau de scotch dans la main de la mère.
- **Larmes-bulles** : petites bulles rondes et brillantes posées sous les yeux de la mère, **immobiles** (elles ne remontent pas), dans
  le repère du visage (voir le repère des yeux de `extraTete` dans le CLAUDE.md de l'essai), cachées quand la tête est cachée.
- **Salle de classe côté sable** : intérieur de l'école (murs crème, carrelage ou parquet, tableau noir avec craie, grande fenêtre par
  laquelle on voit **le mur d'eau** et ses poissons au loin : c'est ce qui dit le lieu), pupitres de la bibliothèque (`Pupitre`,
  `ASSISE_PUPITRE`, `three/objets/Ecole.tsx`) : Léo et Nina à **deux pupitres collés**, élèves figurants aux autres. Une fiche fixe.
- **Date du rocher en 4 états** (même dalle que `CoeurRocher` de la p3, sous « L + N ») : floue (état de la p3), un peu moins floue,
  presque nette mais illisible, puis **« 24.12 » net et profond** ; l'année reste couverte de sable humide (on ne la lit pas : elle sert
  à la p5). Personne ne doit pouvoir lire les trois premiers états, même en pause.

## Plans (une ligne du script = un groupe de plans)

| L | Texte (début) | Plans |
|---|---|---|
| 1 | « Dans cette ville, un mur d'eau… Une de chaque côté. » | **Image choc dès la 1re image**. 1a contre-plongée centrée et symétrique sur l'arche ouverte (décor de la fin de la p3, `Mur3 arc`), fin d'après-midi, le mur monte jusqu'aux nuages, poissons au-dessus de l'arche ; Léo et Nina passent dessous main dans la main, de dos puis de 3/4. 1b au mot « sable » : plan large de profil sur le mur, côté sable à gauche (dunes, maisons), côté eau à droite (ville de corail), pour que la règle se lise sans le son. 1c au mot « deux mains » : gros plan des deux mains jointes de Léo et Nina sous l'arche (la main de Nina mouillée, quelques bulles qui s'échappent de sa manche). 1d « Une de chaque côté » : plan moyen, un couple de figurants (un du sable, un de l'eau) passe à son tour. |
| 2 | « Depuis, toute la ville fait la queue. » | 2a grue qui monte : la file serpente dans les dunes jusqu'à l'arche, panneau « ATTENTE : 3 H » au premier plan (coup de zoom sur le panneau). |
| 3 | « Le boulanger… La baguette aussi. » | Gag, coupes rapides. 3a le boulanger (`BOULANGER`, sans bonnet) avance sous l'arche en tenant fièrement une baguette dans la main, `determine`. 3b au mot « recraché » : la porte le projette en arrière, gerbe d'eau (`Eclaboussure`), il atterrit assis sur le sable (choc, secousse). 3c « Trempé » : plan rapproché, cheveux plaqués, `choque`, gouttes. 3d « La baguette aussi » : insert de la baguette molle qui pend et goutte. |
| 4 | « Le maire… jusqu'au soir. » | 4a côté sable : le maire à moitié dans la paroi (près de l'arche, pas dessous), on ne voit que ses jambes qui gigotent et son ventre, son melon tombé sur le sable. 4b côté eau : sa tête et ses bras dans l'eau, joues gonflées, bulles, `colere`, une moustache qui flotte ; un poisson passe devant lui. 4c au mot « soir » : même cadre que 4a (axe changé de 30°), lumière du soir (fondu de lumière rapide), il est toujours coincé. |
| 5 | « Les pompiers… Personne ne sait pourquoi. » | 5a un pompier de l'eau (`pompier`) arrive au seuil, côté eau, **la main dans la pince du homard** (`Homard`), le homard marche à côté de lui ; ils passent l'arche (petit « clac »). 5b la foule de la file, bouche bée (`surpris`), le boulanger trempé au premier rang. 5c « Personne ne sait pourquoi » : gros plan du homard qui fait claquer sa pince, l'air content. |
| 6 | « Moi, c'est Léo… Avec Nina. » | 6a au mot « Léo » : plan rapproché de Léo, côté sable, devant l'arche, il regarde la caméra puis l'arche, `sourire` (Léo doit être reconnu tout de suite). 6b insert : l'horloge de l'école (`heure` 16) qui marque 16:00, coup de zoom. 6c Nina sur le seuil côté eau qui lui tend la main ; ils se prennent la main et passent l'arche ensemble (plan moyen, `joie`). |
| 7 | « Le lundi… elle se noie dans l'air. » | 7a salle de classe : plan large légèrement en plongée, la fenêtre et le mur d'eau au fond, Léo et Nina à leurs pupitres collés, mains jointes **posées sur la jonction des deux pupitres** (main droite de Léo dans la main gauche de Nina), chacun écrit de l'autre main ; cheveux de Nina mouillés qui gouttent. 7b « Sinon, elle se noie dans l'air » : gros plan de Nina, une bulle de travers qui sort de sa bouche, elle serre plus fort la main. |
| 8 | « La maîtresse… Nina a dit oui. » | 8a la main de la maîtresse (seulement sa main et sa manche) qui écrit à la craie au tableau, puis pointe la craie vers eux. 8b au mot « oui » : Nina hoche la tête, très sérieuse (`determine`), Léo rougit légèrement et regarde ailleurs (`gene`) ; 8c la classe rit (figurants qui se tournent vers eux, épaules qui sautent). |
| 9 | « Le mardi… Les bébés m'aident. » | 9a l'école sous l'eau (décor de la p2 : `EcoleFront`, `BEBES`, `MAITRESSE`) : Léo (`LEO_EAU`, foulard qui flotte) tient la main de Nina et coule doucement, `inquiet`, bulles. 9b au mot « bébés » : deux bébés nageurs passent sous lui et le poussent vers le haut (leurs mains à son dos et à ses pieds, sans traverser son corps), Léo remonte, `joie`. |
| 10 | « Mais chaque matin… la date, en dessous. » | Changement de ton : lumière fraîche du matin, silence de l'eau. 10a la cachette : Léo marche seul vers le rocher (travelling latéral, barrières de la p3 au loin). 10b insert : le rocher, caméra qui descend : « A + M 1526 », puis « L + N », puis la date floue (état 1). |
| 11 | « Chaque matin, elle était un peu moins floue… pendant la nuit. » | 11a même cadrage serré sur la date, **trois fondus enchaînés** jour après jour (la lumière change un peu à chaque fondu) : états 1 → 2 → 3, toujours illisible. 11b « la gravait pendant la nuit » : plan de nuit très court du rocher, dans le noir, sous la lune, **personne** (on ne voit pas qui grave ; une petite poussière de pierre tombe de la dalle). |
| 12 | « Papi, lui… Par les dunes. » | **Indice** : 12a plan large depuis la cachette : au loin sur la crête des dunes, papi fait un grand détour, sans regarder le rocher ; 12b plan rapproché de papi qui marche, la main serrée sur le cordon du collier sous sa chemise (même cordon que la p3), regard fuyant (`triste`). |
| 13 | « Ce matin, je l'ai lue. » | 13a Léo s'accroupit devant le rocher, de 3/4, il souffle le sable de la dalle. |
| 14 | « Vingt-quatre décembre. » | 14a **insert net et symétrique** : « 24.12 » gravé profond dans la pierre, sous le cœur L + N, l'année couverte de sable ; coup de zoom au mot. |
| 15 | « Dans quatre jours. » | 15a **très gros plan des yeux de Léo** (yeux plein cadre, front et menton coupés) qui s'agrandissent (`choque`). |
| 16 | « J'ai couru… elle ne m'a pas tendu la main. » | 16a Léo court dans la rue côté sable vers la porte (caméra qui le suit, souffle). 16b au mot « Nina » : Nina derrière la paroi (**pas sous l'arche** : à quelques mètres, la membrane plane entre eux), côté eau, flottante. 16c au mot « première fois » : plan moyen de Nina, **les mains dans le dos**, les yeux baissés (`triste`), cheveux qui ondulent. |
| 17 | « Nina… T'as vu la date ? » | 17a Léo essoufflé devant la paroi, de 3/4 (contrechamp de 16c), `inquiet`. |
| 18 | Nina : « Je la vois tous les matins. Depuis le début. » | 18a **très gros plan** de Nina à travers l'eau, `triste`, bulles à chaque mot, elle relève à peine les yeux. |
| 19 | « Derrière elle, sa mère… qui flottaient. » | 19a plan large côté eau, par-dessus l'épaule de Nina : devant la maison de corail, la mère scotche un carton ; d'autres cartons flottent et montent lentement. 19b au mot « flottaient » : un carton qui monte passe devant la caméra (sans couvrir un visage plus de 0,3 s). |
| 20 | « Et elle pleurait… qui ne remontent pas. » | 20a gros plan de la mère qui pleure (`triste`), visage incliné vers le carton ; 20b **très gros plan** de ses yeux : les petites bulles immobiles sous ses yeux, une nouvelle bulle naît et reste posée. |
| 21 | « Il se passe quoi, le vingt-quatre ? » | 21a Léo pose la main à plat sur la paroi (la paume exactement sur le plan de la membrane, anneaux d'ondes : `palmeDe` comme la p3), plan serré de 3/4 sur Léo et sa main. |
| 22 | Nina : « Léo… Le vingt-quatre, à minuit… » | 22a **très gros plan** de Nina qui lève les yeux vers lui, bulles ; au dernier mot, image figée ; noir sec. |
| — | carton | `CartonFin` : « À SUIVRE… », « PARTIE 4 » en jaune, titre jaune « Il se passe quoi le 24 à minuit, d'après toi ? » ; fond = image figée de 22a sans sous-titres, **1 s seulement, textes visibles dès la 1re image** (retour du 19/12 : le carton fait partir les spectateurs). |

## Contrôles obligatoires avant de livrer (règles de Sacha, §1 de `docs/retours-sacha.md`)

1. `outils/sauts.py` sur le rendu : zéro saut non expliqué hors coupes ; `outils/sauts_tetes.py` ; triplets sur chaque suspect.
2. Contrôle chiffré des distances (copier `controle_mureau_p3.py` / `controle_corde2.sh`) : aucun corps dans un corps (file d'attente,
   classe, bébés et Léo, pompier et homard), mains jointes de Léo et Nina **jointes** (paumes à moins de 0,1), paume de Léo sur la paroi en 21a.
3. IK continue dans le temps (départ fixe par plan, `tendre` de la p3 / `CordeP2.tsx`), aucune expression `t < x ? A : B` : pistes fondues.
4. Planches denses à 4 images/s sur les plans à contact (1c, 3b, 5a, 6c, 7a, 9b, 21a) et sur les gags.
5. Planche de revue : une image par plan (`out/t4/mureau/revue-p4/`), visages non brûlés (`brulures.py`), sous-titres jamais sur un visage.

## Couverture

Insert 14a : gros plan du rocher, « 24.12 » gravé sous le cœur L + N. Texte (ajouté dans l'appli) « DANS 4 JOURS… ». Renseigner
`couverture.image_s` dans le `meta.json`.

## Sortie attendue

- Vidéo : `out/t4/mureau/mur-eau-p4-v1.mp4`, puis copie dans `chaines/ville-absurde/episodes/2026-12-23-mur-eau-p4/render.mp4`
  (date provisoire).
- `meta.json` sur le modèle de `chaines/ville-absurde/episodes/2026-12-19-mur-eau-p3/meta.json` (sans le bloc `publication`) :
  `titre` « Le mur d'eau — partie 4 », `serie` « Le mur d'eau », `texte_tiktok` = « Partie 4 🌊🏜️ La date sous le cœur… c'est dans
  4 jours. Il se passe quoi le 24 à minuit, d'après toi ? 👇 #histoire #animation #roblox #partie4 », `etiquette_ia` false,
  `rappel` true, **`"pret_a_publier": false`** (validation de Sacha), `note` avec le texte de couverture, `duree_s`.
- Notes de l'épisode (modules nouveaux, pièges) dans `docs/episodes/v14-mur-eau-p4.md` (une ligne de renvoi dans le CLAUDE.md de
  l'essai seulement si un module est réutilisable).
