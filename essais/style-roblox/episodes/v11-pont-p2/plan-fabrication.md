# « Le pont d'une seule fois », partie 2 (fin) (v11) — plan de fabrication (20/12/2026)

Script validé par Sacha : `chaines/ville-absurde/scripts/14b-pont-une-fois-p2.md`. Texte de la voix : `script.json` de ce dossier
(18 lignes, 308 mots, **mot pour mot**, ~80 s attendues à `vitesse_commune` 1,15). Fin de série, fin heureuse. Sortie lundi 21/12 à
13 h, en brouillon-rappel (Sacha ajoute le son dans TikTok) : **pas de musique**, voix + bruitages.

**Suite directe de la partie 1** (`episodes/v08-pont-p1/`, `src/t4/PontP1.tsx`, notes `docs/episodes/v08-pont-p1.md`) : même lieu
(`LieuPont`, `PONT`, `ECL_PONT`), même troupe (`TroupePont.ts` : `LOU`, `LEO_ETE`, `LEO_PULL`, `MAMAN_ETE`, `MAMAN_NUIT`,
`MAIRE_SKI`, `BOULANGER_ETE`, figurants), mêmes accessoires (`AccessoiresPont.tsx`), même lumière, mêmes cadrages et même grammaire
(couche vivante, sous-titres, mots jaunes, couleurs des locuteurs, relecture, carton) : les deux parties doivent se suivre sans
couture. **`PontP1.tsx` est le gabarit** : on le copie en `PontP2.tsx`, on ne le modifie pas. **Ne rien changer au rendu de la
partie 1 ni des autres épisodes** : tout ajout à un module partagé (`LieuPont`, `AccessoiresPont`, `TroupePont`…) est additif
(nouvelle prop, défaut = rendu inchangé) ; les nouveaux personnages vont dans `src/t4/TroupePontP2.ts`.

## Fichiers

- `src/t4/TroupePontP2.ts` : nouveaux personnages et variantes (ci-dessous).
- `src/t4/AccessoiresPontP2.tsx` : nouveaux objets (pont bancal, ponts de la ville, pont en carton, écharpe nouée, cerises, vieux pont…),
  ou ajouts additifs dans `LieuPont` (props nouvelles, défaut faux).
- `src/t4/FichePontP2.tsx` : fiche de contrôle (gros plans des nouveaux personnages + vues des nouveaux décors), comme `FichePont`.
- `src/t4/PontP2.tsx` : compositions `PontP2` et `RelecturePontP2` (mêmes props que `RelecturePontP1`).
- Enregistrer FichePontP2, PontP2, RelecturePontP2 dans l'entrée réduite `src/index-pont.tsx` (additif ; PontP1 reste rendable).
  Bundle propre dans **`out/t4/pont2/bundle`** (pas celui de la p1) : `remotion bundle src/index-pont.tsx --out-dir=out/t4/pont2/bundle`.
- Outils copiés et renommés si besoin : `outils/assembler_pont_p2.sh`, `outils/relecture_pont_p2.py`, `outils/planche_pont_p2.py`
  (ceux de la p1 restent intacts). `public/ep/v11-pont-p2` = lien vers ce dossier.
- **Machine** : deux autres sessions fabriquent peut-être en même temps (v12 « La corde » p2, v13 « Le train » p1) et touchent à
  `src/index.ts`, `Root.tsx`, `LIEUX` : ne pas dépendre de leur code en cours (tsc : `out/t4/pont/tsconfig.pont.json` ou une copie pour
  la p2). Avant chaque rendu : `ps -eo command | grep -E "remotion (render|still)" | grep -v grep` ; si 2 rendus 3D tournent déjà,
  attendre. `--concurrency=1` ou 2, port libre.
- Commandes longues : `../../outils/silence.sh <commande>`.

## Voix (phase A, étape 1)

`script.json` prêt : `narr` = sacha, `lou` = nina, `mere` = mere ; émotions : maman `tendre` (l. 2), `grave` (l. 7). Affichage :
« quarante degrés » → « 40 degrés », « mille deux cents » → « 1 200 ». `voix_episode.py` (PATH avec `/opt/homebrew/bin`), comme v08.
Contrôle de chaque ligne au `mlx-whisper` ; refaire une prise ratée (mot avalé, « Lou » mal dit, « cerises », « rejoints », « fichaient »).
Maman : posée, pas chuchotée au point d'être plus basse que le narrateur (`niveau_db` si besoin, comme en p1). Lou (l. 11) : taquine,
sourire dans la voix (prendre la meilleure de 2 ou 3 prises).

## Personnages et variantes : fiche en gros plan AVANT toute animation (phase A, étape 2)

Fiche `FichePontP2` : pour **chaque** entrée ci-dessous, tête en gros plan **face, 3/4, profil** + une vue en pied ; planches
`episodes/v11-pont-p2/fiches/persos-*.jpg`. La session principale les regarde et valide avant la phase B. Points à vérifier : lunettes
sur les yeux, oreilles à la bonne hauteur (au niveau des yeux, collées au crâne côté arrière), cheveux et bonnets qui ne traversent ni
le visage ni les oreilles, écharpe autour du cou sans entrer dans le menton ni la bouche, rien qui traverse le corps.

- **Papa** (`PAPA`, nouveau personnage récurrent : le père de Léo, côté été). Pas de nouveau dessin de visage : **alias** (comme
  `VisagesPont.aliasVisage`) d'une tête de figurant adulte masculine (`tete-fig1` à `fig7` : montrer les candidates masculines en face
  sur la fiche, prendre celle qui fait le plus « papa gentil, 40 ans ») ; **iris ambre comme Léo** (#e8a030 : le fils a les yeux du
  père), cheveux bruns comme Léo (#4a2c1a), coupe courte un peu ébouriffée, barbe de trois jours possible si elle existe déjà dans le
  kit. **Signe distinctif : les oreilles décollées**, grandes et rondes, couleur de peau, bien visibles de face (c'est l'indice de la
  l. 4 : « le garçon a les oreilles de papa »). Tenue d'été : chemisette à manches courtes (bleu ciel à petits motifs de cerises si
  faisable, sinon unie), bermuda beige, sandales. Pas d'écharpe rouge ni de rayures rouge et blanc (réservées à l'écharpe).
- **Papa enfant** (`PAPA_12`, souvenir sépia l. 3-4) : même tête alias, à 12 ans (taille 0,97 comme Léo), mêmes oreilles décollées
  (proportionnellement aussi grandes : c'est le raccord), cheveux en bataille, t-shirt rayé bleu et blanc (marinière d'enfant), short,
  pieds nus ou tongs ; un panier de cerises possible (`objetG`).
- **Maman à 12 ans** (`MAMAN_12`, souvenir sépia l. 3) : tête `MAMAN` (`TroupeLutins.ts`, `mamanleo`) sur un corps d'enfant (taille 0,97),
  cheveux châtains (sa couleur) en deux couettes courtes, bonnet tricoté moutarde, manteau d'hiver rouge brique, moufles, bottes. **Elle
  ne doit pas ressembler à Lou** (Lou : tresses rousses, bonnet blanc à torsades, doudoune bleu ciel). Pas encore d'écharpe rayée.
- **Maman à 18 ans** (`MAMAN_18`, souvenir sépia l. 5) : tête `MAMAN`, cheveux longs détachés, long manteau d'hiver vert sapin, et
  **l'écharpe rayée rouge et blanc entière** (`EcharpeRayeeCou` sans `brule`, un pan long qui tombe dans le dos, que sa mère peut tenir).
  Valise à la main (`Valise` de la p1).
- **Mamie** (`MAMIE_HIVER`, la mère de maman, aujourd'hui) : **c'est `MAMIE` de `TroupeLutins.ts`** (même tête, œil 28, mêmes
  `LUNETTES_MAMIE` validées, cheveux blancs en chignon) en tenue d'hiver : long manteau prune, bonnet de laine gris, bottes fourrées ;
  tient **sa moitié d'écharpe** (bout brûlé) à deux mains devant elle (`EcharpeEnMain` de la p1, posée à la paume comme `mamanNuit`).
  Lunettes **sur les yeux** (défaut de la Mère Noël : les vérifier de profil).
- **Mamie jeune** (`MAMIE_45`, souvenir sépia l. 5-6) : même tête, lunettes, cheveux gris foncé (#6a6470) en chignon, même manteau
  prune (raccord pour qu'on la reconnaisse à la l. 15), bonnet.
- **L'écharpe nouée** (`EcharpeNouee`, l. 16 et couverture) : maman (`MAMAN_ETE` sans son écharpe au cou) et mamie côte à côte, joue
  contre joue, **une seule écharpe rayée qui passe derrière les deux nuques** et revient devant chacune ; au milieu, sous les mentons, le
  **nœud** des deux moitiés, les deux bouts calcinés qui dépassent du nœud. Trop courte : elle les serre l'une contre l'autre. Fiche :
  face, 3/4 des deux côtés, de dos (vérifier qu'elle ne traverse ni les cous ni les épaules).
- Variantes déjà validées en p1, à reprendre telles quelles : `LOU`, `LEO_ETE`, `LEO_PULL`, `MAMAN_ETE`, `MAMAN_NUIT`, `MAIRE_SKI`,
  `BOULANGER_ETE`, figurants. Léo à la fenêtre (l. 8-9) = `LEO_ETE` (rentré, sans pull). Léo et Lou bricoleurs (l. 10) : `LEO_ETE` avec un
  marteau (`objetD`), `LOU` avec un marteau en moufle ; si un marteau n'existe pas dans le kit, un simple (manche bois, tête acier).

## Décors nouveaux (phase A, étape 3, vues sur la même fiche)

Tout dans le monde de `LieuPont` (même origine), props nouvelles à défaut faux.

- **Le pont de Léo et Lou** (`pontBancal`, à l'étroit, z ≈ 62, entre le replat de Lou et le rocher de Léo, ~12 de long) : deux moitiés
  qui ne se ressemblent pas. Côté été (Léo) : planches dépareillées de couleurs différentes clouées de travers, **la porte du garage**
  (grande porte sectionnelle blanche à panneaux, avec sa poignée, posée à plat comme tablier, un peu tordue), ficelle en garde-corps sur
  des piquets penchés. Côté hiver (Lou) : planches neigeuses, une luge clouée dedans, ficelle rouge. Au milieu, les deux moitiés se
  rejoignent **à des hauteurs un peu différentes** (marche de 0,3), une ficelle qui les attache. Il est moche et il tient. Prop
  `pontBancal` 0…1 = avancement de la construction (0 = rien, 0,5 = chaque moitié à mi-chemin, 1 = rejoint) pour la l. 10.
- **Ponts de la ville** (`pontsVille` 0…1, l. 13 et 17) : des dizaines de petits ponts bricolés sur toute la longueur de la rivière
  (planches, échelles, portes, une barque attachée en travers, un pont de cordes, un toboggan…), plus nombreux quand la valeur monte
  (l. 17 : la rivière couverte, en plan aérien on ne voit presque plus l'eau entre eux). Deux ponts à soigner en premier plan :
  - **le pont en baguettes** du boulanger : tablier fait de baguettes géantes dorées côte à côte, ficelées, le boulanger dessus (fier) ;
  - **le pont payant** du maire : un joli pont de bois à barrière levante rouge et blanc, guérite, panneau « PÉAGE 5 € », le maire en
    combinaison de ski (`MAIRE_SKI`, sans skis) dans la guérite qui tend la main.
- **Le pont en carton** (`pontCarton`, l. 14-15, dans la ville, z ≈ 30, à l'écart des autres) : un vrai pont à taille réelle en
  cartons d'emballage scotchés (rubans adhésifs visibles, rabats, inscriptions « FRAGILE » et flèches « HAUT »), **peint de rayures
  rouge et blanc** comme l'écharpe, des fleurs peintes, un peu gondolé. Il doit pouvoir porter maman (on la voit dessus à la l. 15).
- **La fenêtre de Léo, la nuit** (l. 8-9) : maison de Léo (`maisonLeo`, rive été) vue de dehors, une fenêtre de l'étage ouverte,
  volets bleus ouverts, lumière chaude de lampe à l'intérieur, Léo accoudé ; contrechamp depuis la fenêtre : le pont au loin, lanternes
  allumées, la neige qui tombe sur sa moitié gauche.
- **La collection de Lou** (l. 18) : dans la montagne (`PONT.montagne` ou un replat enneigé neuf), un **champ** de vraies fleurs
  piquées dans la neige à perte de vue, en rangs (le `ParterreNeige` de la p1 multiplié, des centaines), un trou dans un rang (« il en
  manque une »), Lou qui fait signe au loin.
- **Le vieux pont de pierre** (`vieuxPont`, porte vers une saison 2, **à l'image seulement**, dernière image) : tout au fond, en aval
  (bien après l'étroit, z ≈ 250-400 selon le cadrage du plan 18c), un vieux pont de pierre moussue dans la brume, une arche, **une
  lanterne allumée** dessus, et **il ne touche aucune des deux rives** : ses deux bouts s'arrêtent dans le vide au-dessus de l'eau. Assez
  visible pour qu'un spectateur attentif le remarque et le commente, pas au centre de l'image ; personne ne le regarde.
- Souvenir sépia : filtre de `MurEauP3` (`sepiaDe`, `blancDe` : filtre CSS sur le canevas, vignette, grain, fondu blanc d'entrée et de
  sortie), réutilisé tel quel.

## Règles de fabrication

- Animation comme la p1 et le Mur d'eau : personne n'est jamais statique, caméra déjà en mouvement à la 1re image, un plan par membre
  de phrase dans l'action et les gags (l. 10, 12, 13), on tient dans l'émotion (l. 7, 15-16). Gestes avec anticipation, action, suivi
  (marteau, lancer de cerise, course, saut de joie).
- **Sous-titres** comme la p1 (coupés aux fins de phrase, jamais sur un visage, sous le menton) ; Lou en rose, maman dans sa couleur de
  la p1. **Mots jaunes** : `qu'une fois` (l. 1), `cerises` (l. 3), `papa` (l. 4), `brûlé` (l. 5), `40 degrés` (l. 6), `ma mère` (l. 7),
  `qu'un seul pont` (l. 9), `au milieu` (l. 10), `Ça marchait` (l. 12), `baguettes`, `payant` (l. 13), `carton` (l. 14), `la moitié
  d'une écharpe` (l. 15), `s'en fichaient` (l. 16), `1 200` (l. 17), `Par mon pont` (l. 18).
- **Lumière** : jamais de visage brûlé ni plus sombre que le fond. Nuit (l. 1-2, 7-9) : `nuitPont` / `nuitProche` de la p1, lune +
  lanternes. Jour (l. 6b, 10-18) : `hiver` / `ete` / `etroit` / `aerien`. Souvenirs (l. 3-6a) : jour, passés au sépia.
- **Logique des objets** : l'écharpe que la mère retient se tend entre les deux, se déchire **au milieu du pont** (là où neige et soleil
  se mélangent) ; le bout côté été fume et noircit au soleil. Le marteau frappe le clou du côté de celui qui le tient. Le pont en carton
  plie un peu sous le pas, sans céder.
- **Fin** : image figée de 18c, coupe sèche après « Par mon pont. » (≤ 0,2 s de noir), puis `CartonFin` 1 s, textes visibles dès la
  1re image : `suite: "FIN"`, `partie: null`, `titre: "Et toi, tu garderais ta traversée pour qui ?"`, fond = image figée de 18c sans
  sous-titres (le vieux pont doit rester visible derrière le carton : `haut` réglé pour ne couvrir ni Léo, ni Lou, ni le vieux pont).
  Assemblage ffmpeg comme la p1 (pas de nouveau rendu de l'épisode pour le carton).

## Plans (une ligne du script = un groupe de plans ; ajouter des plans pour couper les phrases longues, comme en p1)

| L | Texte (début) | Plans |
|---|---|---|
| 1 | « Dans cette ville, il neige d'un côté… qu'une fois. » | **Image choc, carte postale, lisible sans le son** (elle redit la règle et fait les likes) : 1a plan aérien haut **de nuit**, la rivière coupe l'image en deux verticalement, à gauche les toits sous la neige qui tombe, fenêtres et cheminées allumées, à droite la plage, les palmiers, les lucioles, la mer sous la lune ; le pont au centre, ses deux lanternes allumées, et **deux petites silhouettes au milieu** (maman et Léo) ; la grue descend lentement vers le pont. Le rideau de neige s'arrête net au-dessus de l'eau. 1b au mot « Et le pont » : plus près, de 3/4, maman au milieu du pont avec **les deux moitiés d'écharpe** (l'une au cou, l'autre en main, `MAMAN_NUIT` + écharpe du parapet comme 20a-20b de la p1), Léo en pull face à elle, travelling avant. |
| 2 | Maman : « Je suis née de l'autre côté… Dans la neige. » | 2a gros plan de maman (`tendre`), lanterne de face, neige qui tombe derrière elle côté hiver ; au mot « neige » elle tourne la tête vers la rive hiver. 2b court contrechamp : Léo en pull, bouche bée qui se referme (`surpris` → `triste`). |
| 3 | « À douze ans… des cerises. » | **Souvenir sépia** (entrée en fondu blanc). 3a l'étroit d'autrefois, plan large de profil, même cadrage que le 7a de la p1 : maman à 12 ans sur le replat enneigé, le garçon de l'été sur le rocher chaud (même place que Lou et Léo : l'histoire se répète). 3b au mot « cerises » : le garçon lance une paire de cerises (anticipation, lancer), elles volent au-dessus de l'eau ; 3c maman petite les attrape dans ses moufles et rit. |
| 4 | « Le garçon aux cerises, c'était papa. » | 4a gros plan du garçon de face, **ses grandes oreilles** bien dans le cadre, il rit ; 4b au mot « papa » : fondu enchaîné, le sépia se colore, **papa aujourd'hui** au même cadrage, mêmes oreilles, même rire, sur la terrasse de la maison au soleil (`TerrasseLeo`), un bol de cerises. Mot jaune `papa`. |
| 5 | « À dix-huit ans… le bout a brûlé. » | Sépia. 5a maman à 18 ans, valise à la main, avance sur le pont depuis le bout hiver ; 5b au mot « retenait » : sa mère (`MAMIE_45`) derrière elle tient le pan de l'écharpe, tire, maman tire de l'autre côté, l'écharpe se tend au milieu du pont ; 5c au mot « déchirée » : gros plan de l'écharpe qui se déchire (mailles qui lâchent, fils qui pendent), maman part en avant d'un pas ; 5d au mot « brûlé » : le bout déchiré côté été fume, rougeoie et noircit au soleil (fumée fine, braise sur le bord), sortie en fondu blanc. Mot jaune `brûlé`. |
| 6 | « Depuis, sa mère accroche… Même à quarante degrés. » | 6a sépia (dernier plan du souvenir) : mamie jeune noue sa moitié au parapet, de nuit ou au crépuscule, et la regarde ; fondu : la même écharpe aujourd'hui, au même endroit, plus vieille et délavée (l'écharpe pendue de la p1, travelling). 6b au mot « maman porte la sienne » : maman en plein soleil, rive été, son écharpe au cou, sueur ; 6c « 40 degrés » : le thermomètre de rue de la p1 qui monte à 40, maman derrière qui s'évente. |
| 7 | Maman : « Je n'ai jamais regretté ton père… revu ma mère. » | Retour de nuit sur le pont. 7a gros plan de maman (`grave`), elle caresse du pouce l'écharpe du parapet qu'elle tient ; au mot « mère » ses yeux brillent (larmes retenues), elle regarde la rive hiver. Plan tenu, travelling avant lent. Mot jaune `ma mère`. |
| 8 | « Je suis rentré avec elle… toute la nuit. » | 8a plan large : Léo et maman qui rentrent côté été, de dos, sous la lune, elle le tient par l'épaule ; 8b Léo accoudé à sa fenêtre ouverte (dehors vers la maison, lumière chaude derrière lui), il ne dort pas, menton dans les mains ; 8c contrechamp depuis la fenêtre : le pont au loin, ses lanternes, la neige d'un côté, le ciel qui pâlit (fin de nuit). |
| 9 | « Et j'ai compris… qu'un seul pont. » | 9a gros plan Léo à la fenêtre, il réfléchit (regard sur le pont) ; 9b au mot « personne » : il **se redresse d'un coup** (anticipation, il se cogne presque au volet), yeux grands ouverts (`surpris` → `determine`), caméra qui recule vite ; texte jaune géant **« UN SEUL PONT ? »** qui claque à l'écran au-dessus de sa tête (jamais sur son visage), en plus du sous-titre. |
| 10 | « Le lendemain, avec Lou… au milieu. » | Montage rapide, un plan par membre de phrase, à l'étroit, de jour. 10a Léo qui tire des planches sur son rocher (plan large, Lou en face fait pareil) ; 10b « Des planches » insert : marteau qui tape un clou dans une planche ; 10c « de la ficelle » : Lou qui noue une ficelle rouge sur un piquet ; 10d « la porte du garage » : Léo et papa (oreilles !) qui portent la porte du garage sur l'épaule, ou Léo seul qui la traîne, comique ; 10e « Chacun de son côté » : plan large de profil, chaque moitié avance au-dessus de l'eau (`pontBancal` 0,3 → 0,8) ; 10f « au milieu » : les deux moitiés se touchent, Léo et Lou à genoux au bout de chaque moitié nouent la ficelle, leurs mains presque l'une contre l'autre. Mot jaune `au milieu`. |
| 11 | Lou : « Il est un peu moche, ton pont. » | 11a Lou debout sur sa berge, bras croisés, moue taquine puis sourire, le pont bancal entier devant elle (cadrage qui montre le pont et elle) ; 11b court contrechamp Léo vexé (`moqueur` côté Lou, Léo bouche en biais). |
| 12 | « J'ai traversé… Ça marchait. » | 12a Léo s'élance sur le pont (anticipation, course), le pont qui ondule, il franchit la marche du milieu ; 12b il pose le pied dans la neige, s'accroupit et **touche la neige de la main** (première fois), émerveillé, flocons sur ses cheveux, Lou à côté qui rit ; 12c il repart en courant dans l'autre sens ; 12d au mot « marchait » : de retour sur son rocher, il **saute de joie** (bond, bras en l'air), Lou applaudit des moufles en face. Mot jaune `Ça marchait`. |
| 13 | « Deux jours plus tard… un pont payant. » | 13a plan large de la rivière en ville, de haut : une trentaine de petits ponts bricolés (`pontsVille` 0,5), des gens qui traversent dans les deux sens, une famille d'hiver qui découvre le sable ; 13b au mot « baguettes » : le boulanger fier sur son pont en baguettes, il croque un bout du garde-corps ; 13c au mot « payant » : le maire en combinaison de ski dans sa guérite, barrière baissée, panneau « PÉAGE 5 € », il tend la main à un passant qui soupire. Mots jaunes `baguettes`, `payant`. |
| 14 | « Pour maman, j'en ai fait un en carton… une heure. » | 14a Léo fier à côté du pont en carton rayé rouge et blanc (comme l'écharpe), il le présente des deux bras ; 14b maman (`MAMAN_ETE`) **immobile** devant le pont, de dos puis 3/4, la main sur son écharpe ; le temps passe : l'ombre de maman tourne sur le sable, le soleil descend (accéléré), Léo assis qui attend à côté, qui bâille. Mot jaune `carton`. |
| 15 | « Puis elle a traversé… la moitié d'une écharpe. » | 15a au mot « traversé » : maman pose un pied sur le carton (il plie un peu), puis marche, la neige commence à tomber sur elle au milieu ; 15b contrechamp sur la rive hiver : **mamie** (`MAMIE_HIVER`) qui attend dans la neige, sa moitié d'écharpe brûlée serrée à deux mains (raccord avec le souvenir : même manteau prune) ; 15c au mot « écharpe » : maman qui **court les derniers mètres** dans la neige, en robe d'été, plan qui la suit ; elles se jettent dans les bras l'une de l'autre. Mot jaune `la moitié d'une écharpe`. On tient. |
| 16 | « Elles ont noué… Elles s'en fichaient. » | 16a gros plan des mains : les deux moitiés nouées, les deux bouts brûlés côte à côte dans le nœud ; 16b au mot « courte » : les deux femmes serrées joue contre joue dans l'écharpe nouée trop courte (`EcharpeNouee`), la neige qui tombe, elles rient en pleurant (larmes de joie) ; 16c « s'en fichaient » : plan plus large, elles se balancent l'une contre l'autre, Léo au bout du pont en carton qui sourit. **Image de couverture : 16b.** Mot jaune `s'en fichaient`. |
| 17 | « Lou est partie… mille deux cents. » | 17a Lou au loin dans la montagne, une valise, elle se retourne et fait signe (plan large, neige) ; 17b au mot « partout » : plan aérien haut de jour, même axe que 1a, la rivière **couverte de ponts** (`pontsVille` 1) ; 17c « 1 200 » : la grue monte encore, les ponts à perte de vue jusqu'à la mer. Mot jaune `1 200`. |
| 18 | « Elle garde toujours mes fleurs… Par mon pont. » | 18a la collection de Lou : le champ de fleurs piquées dans la neige à perte de vue, travelling latéral, Lou qui plante une fleur ; 18b au mot « manque une » : le trou dans le rang, Lou qui le montre du doigt en souriant ; 18c **dernière image** (« Je la lui apporte demain. Par mon pont. ») : Léo qui traverse son pont moche à l'étroit, **une fleur rouge à la main** (`rx` de la p1 pour la tenir droite), vu de 3/4 arrière puis de profil, Lou qui fait signe au loin sur la rive hiver ; **tout au fond, en aval, le vieux pont de pierre dans la brume, lanterne allumée, qui ne touche aucune rive** (personne ne le regarde, il n'est pas au centre). Au dernier mot, **image figée**, coupe sèche. Mot jaune `Par mon pont`. |
| — | carton | `CartonFin` 1 s : « FIN » / « Et toi, tu garderais ta traversée pour qui ? », fond = image figée de 18c sans sous-titres. |

## Couverture

`couverture.jpg` dédiée (image fixe hors montage, 1080 × 1920) : maman et mamie dans l'écharpe nouée (16b), joue contre joue, neige,
lumière douce, visages bien lisibles, place en haut pour le texte. Le texte « ELLE A ENFIN TRAVERSÉ » est ajouté par Sacha dans l'appli
(comme en p1) ; `meta.json` → `couverture.image_s` = l'instant de 16b dans le rendu.

## Livrables

1. Phase A : voix contrôlée (`voix.wav`, `words.json`…), fiches `fiches/persos-*.jpg` et `fiches/decor-*.jpg` → **arrêt, validation
   par la session principale**.
2. Phase B : `PontP2.tsx`, bruitages (`feuille.py` → `musique.json` → `compose.py` → `bruitages.mp3`, comme v08 : vent de neige,
   lucioles, eau, marteau, déchirure, pas dans la neige, carton qui plie, cris de joie…), relecture intermédiaire par le relecteur, rendu,
   mixage (−14 LUFS), carton, planche finale `python3 outils/planche_finale_pont.py <mp4> <dossier>` (une image par plan).
3. Copie dans `chaines/ville-absurde/episodes/2026-12-21-pont-p2/` : `render.mp4`, `couverture.jpg`, `meta.json` (`pret_a_publier:
   false`, `rappel: true`, `etiquette_ia: false`, texte de la légende du script, `couverture.image_s`, `duree_s`, note).
4. Notes : `docs/episodes/v11-pont-p2.md` (décors, personnages, pièges, commandes), réutilisables.
