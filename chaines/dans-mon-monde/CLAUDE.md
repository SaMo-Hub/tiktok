# Dans mon monde (chaîne, nom provisoire, 22/11/2026)

Série Roblox : **l'univers d'une œuvre connue (animé, série) raconté par son héros enfant**, « Dans mon monde… ». La
règle centrale de l'œuvre devient la règle du monde dès la 1re phrase, l'œuvre n'est **jamais nommée** (ni noms de
personnages, ni logo, ni musique de l'animé : allusions seulement), et ses signes distinctifs sont à l'image (chapeau
de paille, fruit à spirales, manteau « Justice »…) pour que le spectateur la reconnaisse et commente. Une œuvre par
épisode, en commençant par One Piece. Analyse du format (7 vidéos des enregistrés Instagram de Sacha) :
`docs/veille/2026-11-22-univers-oeuvres.md`.

> **Depuis le 01/12/2026 (décision de Sacha), les épisodes se font en Three.js** (style « cubique fait maison »,
> `essais/style-roblox/src/t3/`), comme les deux autres séries Roblox. Les épisodes 1 à 6 (c01 à c06) ont été tournés
> dans Roblox Studio : leurs notes de fabrication ci-dessous restent pour mémoire (troupes, signes des œuvres, voix),
> mais plus aucun tournage dans Studio. Les signes des œuvres (chapeau de paille, sabres, bandeaux…) se modélisent en code.

- Compte : TikTok **@flagrantdelire** (décision de Sacha, 22/11/2026), branché dans Buffer le 23/11/2026 : chaîne
  `dans-mon-monde` de `outils/publication/config.json`, même `buffer_channel` qu'a-toi-de-choisir (passé en
  `buffer_channel_ancien`), créneaux 7 h 30 + 17 h 30 en semaine, 10 h + 17 h 30 le week-end (soir passé de 19 h à 17 h 30 le 25/11/2026 à la demande de Sacha : public collégien à la sortie des cours, à recaler sur l'onglet Abonnés de TikTok Studio ; 19 h seul jusqu'au 24/11/2026 ; un créneau sans vidéo prête reste vide, le meilleur épisode va à 19 h). La production d'« À toi de choisir » est en pause (`a_partir_du` 2099).
- Fabrication : dans `essais/style-roblox/`, épisodes `cNN-<slug>`, méthode animée (image par image à 30 i/s).
  Épisode 1 : `episodes/c01-roi-des-pirates/`, mise en scène `studio/C01.lua` (57 plans, pouvoirs dessinés à chaque
  image : fumée, morceaux volants, cou de girafe par copie de la tête, sable, bras qui s'étire, monstre), troupe
  `studio/C01Troupe.lua`, décors `studio/C01Decors.lua` (monstre) + ponton `OP_Ponton` (x = 3000) + village
  `OP_Village` (x = 3800). Voix : `heros` (narrateur, Rémy +52 % +45 Hz, comme Lucas : choix de Sacha, voix off sans
  lèvres), `capitaine` (Shanks : même voix plus grave et plus lente), `sable` (Crocodile, Henri), `mere`.
  Tournage : `E.tourner2(0, 2046, 0, 0.7)` (dossier `t30/`) puis `E.tourner2(2047, fin, 2047, 0.7)` (`t30b/`, codes
  décalés). Ici, seulement les épisodes à publier : `episodes/<date-slug>/render.mp4` + `meta.json`.
- Pièges vus sur c01 : un motif `"Hand"` attrape aussi les poignées d'accessoires (`Handle`) → `"Hand$"` ; l'avant
  d'une pièce Roblox est vers -Z (`LookVector`) ; un code-barres de test laissé affiché est enregistré comme image par
  `capture.py --continu` (afficher 2047 avant de lancer la capture) ; l'éclairage « soir » de Plateau donne une nuit
  étoilée, le coucher de soleil de c01 est réglé à la main (ClockTime 17,35).
- Épisode 1 (One Piece, `c01-roi-des-pirates`) : **adaptation française presque mot pour mot** du script de la vidéo de
  yougplat (Instagram `DfVpmChgtux`), décision de Sacha du 22/11/2026, risque « contenu non original » signalé. Les
  personnages sont ceux de One Piece, à reproduire à l'image (Shanks, Crocodile, Smoker, Baggy, Kaku), sans les nommer.
- **Méthode d'écriture de chaque épisode** (décision de Sacha du 23/11/2026, pour tous les prochains animés et séries) :
  1. prendre dans ses enregistrés la vidéo qui **raconte vraiment l'histoire de l'œuvre** (arc d'origine, vrais
     personnages, vrais retournements), pas une vidéo générique sur le thème (Naruto : craftee_films `DfRyPOQj03F`,
     pas zaylento) ;
  2. l'adapter en français **presque mot pour mot** (même charpente, mêmes phrases, même fin) ;
  3. ne retoucher que pour la reconnaissance : un personnage inventé par la référence devient le vrai personnage,
     décrit par ses signes (« le garçon à la gourde de sable »), et on glisse les signes connus (balançoire, falaise aux
     visages, boule bleue), sans jamais rien nommer.
  Pas de scénario à nous : Sacha les a écartés (3 versions One Piece, « mille clones » pour Naruto, `c02…/script-v1.json`).
  Le risque « contenu non original » est signalé une fois.
- Épisode 2 (Naruto, `c02-mille-clones`, nom de dossier hérité de la v1) : adaptation du script de craftee_films.
  Studio : `studio/C02.lua` (moteur : aides, effets, monstres) + `studio/C02Plans.lua` (les 84 plans, module séparé
  pour être corrigé sans renvoyer tout le moteur), `C02Troupe.lua` (fiches NA_* ajoutées à C01Troupe : bandeau à la
  feuille 81679902674806, masque en spirale 14846715107…), `C02Decors.lua` (village généré « Sunlit Ninja Village »
  à x = 4600, falaise aux visages, tour, balançoire, forêt, renard, monstre à dix queues), `C02Reprise.lua`.
  Calques v8 ajoutés : `extra_op_moustaches` (+ `_fortes`, `_larmes`), `extra_op_cernes`, `extra_op_larmes`,
  `yeux_op_renard`. Queues dessinées à chaque image par `queues()` (chaînes de boules en éventail).
- Épisode 3 (Star Wars, `c03-sabre-rouge`) : adaptation du script de deadframetales (Instagram `Df6Vfl9NmWh`, choix de
  Sacha du 24/11/2026). Retouches de reconnaissance : le Grand Maître devient « le vieux maître vert aux grandes oreilles »
  (mots à l'envers, neuf cents ans), cicatrice verticale sur l'œil, caïd chauve au sabre violet. Voix `maitre` (Henri
  -14 % +22 Hz) et `caid`. Studio : `C03.lua` (moteur : `sabre()` tenu par la main, lame perpendiculaire au poing ou
  `axe = "bras"` / `"bas"`, lumière réglable `lumiere`), `C03Plans.lua` (76 plans), `C03Troupe.lua` (SW_Heros : cape brune
  d'apprenti + tresse ; SW_Maitre : vert, oreilles, canne ; SW_Caid ; six élèves), `C03Decors.lua` (cour x = 5400, temple,
  statue au sabre violet, gratte-ciel à néons ; salle d'entraînement x = 5650 ; chambre au miroir x = 5750),
  `C03Reprise.lua`. Calques v8 ajoutés : `extra_op_balafre`, `yeux_op_sith`, `yeux_op_sith_colere`. Pièges vus : la
  lumière des lames (PointLight + halo) brûle les visages proches (lumière 0,7, portée 3 à 7) ; la tête classique fait
  2 × 1 × 1 avec un maillage ×1,25 et ne suit pas `taille` (un accessoire de tête se règle sur ≈ 1,25 de large) ; une
  lame tenue bras baissé dans l'axe du bras s'enfonce dans le sol (`axe = "bas"`, inclinée de 27°).
- Épisode 4 (Le Mentaliste, partie 1, `c04-smiley-rouge`) : adaptation du script de cyro7223 (Instagram `DfnGfRioISC`,
  8,6 M vues ; parties 2 `DfscNxTodfn` et 3 `Df0PNtKompV` transcrites dans `docs/veille/mentaliste-2026-11-26/`, série
  prévue en 3 épisodes). Faux noms de la référence remplacés par les signes (tueur au smiley rouge, cheffe brune,
  interrogateur qui ne sourit jamais, grand costaud qui mange, rousse de l'informatique) ; héros en tenue de détective
  du catalogue (chemise blanche, gilet noir, cravate grise à pois `6135550549`, pantalon `16419869728`, choix de Sacha
  sur la référence Roblox, cheveux roses gardés) avec sa tasse de thé. Retour de Sacha : un gilet et une cravate faits
  de blocs collés « ne ressemblent à rien » → toujours partir des vêtements du catalogue. Voix `cheffe` (Denise) et `tueur` (Henri grave). Studio : `C04.lua` (lumières par lieu, `tasse()`,
  `sandwich()`, `smiley()` et `ecran()` : messages sur les écrans, `gyros()`, `rec()` vue de caméra de surveillance),
  `C04Plans.lua` (55 plans), `C04Troupe.lua` (fiches MT_*, manches colorées), `C04Decors.lua` (salon x = 6400, bureau
  des enquêtes 6500, scène de crime 6600, interrogatoire 6700, rue de nuit z = 60), `C04Reprise.lua` (avec `E.apercu`).
  Pièges vus : un texte d'écran doit tenir dans la largeur du cadre 9:16 (≈ 2 × distance × tan 13,5°) → panneau à
  45 % de l'écran, `TextWrapped` ; un personnage assis devant un écran le cache (plans d'écran sans lui) ; un Part
  cylindre « disque » se taille (épaisseur, diamètre, diamètre) puis se tourne de 90° en Z ; un tiroir « vide » se
  construit en parois, pas en bloc plein.
- Épisode 5 (Le Mentaliste, partie 2, `c05-smiley-rouge-2`, 68,8 s, validé et programmé le 27/11/2026 à 17 h 30) : même moteur que C04
  (`C05.lua` = `C04.lua` avec `C05Donnees` / `C05Plans`, dérivé dans Studio par `gsub` du source de C04), 29 plans.
  Ajouts : mur avant avec porte et couloir dans la salle d'interrogatoire (dans `C04Decors`), vitre sans tain réfléchissante
  avec cadre et reflets en biais, `noir()` (coupure de courant = plaque noire collée à l'objectif), `cadrePhoto()` (bord
  blanc + sépia pour la vieille photo), `ecranTexte()` (texte seul en grand sur l'écran de la rousse), `alarme()`.
  Le costaud (complice révélé dans la partie 3) apparaît flou au bord de la photo et de dos sur la caméra de
  surveillance, jamais de face. Piège : un personnage posé à côté d'un autre filmé en gros plan (`face`) se retrouve
  collé à l'objectif ; vérifier chaque `face()` contre les positions des autres acteurs du plan.
- Épisode 6 (Le Mentaliste, partie 3, `c06-smiley-rouge-3`, 115,5 s, validé et programmé le 28/11/2026 à 10 h) : `C06.lua` (= C04 avec
  `C06Donnees` / `C06Plans`, lèvres du directeur ajoutées à `PAROLE`), 48 plans, décors ajoutés par `C06Decors.lua` (bureau du
  directeur x = 6800 avec écran éteint réfléchissant et plaque « DIRECTEUR », cellule x = 6900, porte « SORTIE » du bureau des
  enquêtes). Nouveau personnage `MT_Dir` (directeur : costume gris clair à cravate rouge 122559132815959, pantalon 6552396358,
  validé par Sacha sur capture). Voix `directeur` (Henri, -12 Hz). Silhouette du vrai tueur = `Highlight` noir sur un acteur.
  Pièges : les aperçus de Studio sont plus sombres que les images capturées (une exposition qui semble juste en aperçu sort
  brûlée) ; bras croisés en position assise = blocs qui cachent le visage ; Studio plante ou recharge son Lua pendant les
  longs tournages : capture relancée en boucle (`capt_boucle.sh` dans le carnet de la session) et surveillance par nombre d'images.
- **Héros récurrent** (choisi par Sacha le 23/11/2026) : notre propre personnage, pas le héros de l'œuvre. Cheveux roses
  ébouriffés remontés (99412965088406), ensemble Tech Fleece Nike noir (haut 108613282634208, jogging 16311883547), peau
  mate ; souvent un seul œil visible sous la mèche. Dans chaque épisode, il ne porte que les signes de l'œuvre (ici le
  chapeau de paille). Fiche `OP_Heros` de `studio/C01Troupe.lua`.
- **Personnages secondaires** : ressemblances comiques voulues avec l'œuvre (la mère a l'air de Smoker : cheveux blancs
  plaqués, manteau blanc à fourrure, jean, deux cigares, mine renfrognée, voix de femme).
- **Musique** : toujours la même que les autres vidéos Roblox, TEMPOREX « Numbers » (`essais/style-roblox/musique-gta/`),
  posée par `outils/musique_coupee.py` (baisses de 12 dB par défaut, 2-3 coupures nettes) ; les bruitages viennent du
  compositeur (`outils/musique/compose.py`, `musique.json`).
- Accessoires du catalogue parfois mal accrochés (à des dizaines de studs de la tête) : `raccroche()` de C01Troupe les
  recale sur leur point d'attache avant tout réglage.
- **Accessoires tenus par RigidConstraint** (pas de Weld) : déplacer la poignée (`deplace`, `monteCheveux`…) peut être
  sans effet, car `Kit.releve` relit les points d'attache. Pour monter des cheveux ou un chapeau, décaler l'`Attachment`
  de la poignée (`leveCheveux` / `leveChapeau` de C01Troupe), puis `Kit.releve(m)`. Retour de Sacha du 23/11/2026 :
  frange du héros trop basse (+0,16), cheveux de Shanks enfoncés « comme une calvitie » (+0,34, ×1,06).
- **Fruit du démon** : boule violette couverte de spirales en relief (petites boules claires), queue et feuille
  (`fruit()` de C01.lua), toujours bien en vue : devant le héros, jamais au bord du cadre ni derrière un bras.
- Rien n'est publié sans validation de Sacha.

## Nouveau format (01/12/2026, choix de Sacha)

- **Plus d'adaptation d'œuvres** : Sacha a envoyé ses modèles (`docs/veille/2026-12-01-modeles-sacha.md`). Deux familles en
  alternance, avec notre héros aux cheveux roses **Noa** (voix `heros`) et sa petite sœur **Zoé** (voix `zoe`) :
  **A. le chiffre au-dessus de la tête** (le héros est tout en bas, son chiffre grimpe à l'écran pendant l'épreuve) ;
  **B. la frontière interdite** (mur, ligne, amour ou injustice derrière, retournement sur un détail planté). **Pas de sport.**
- On ne reprend que le principe d'un modèle, jamais ses gags, ses personnages ni sa chute.
- Épisode 1 : « Avoir trop d'aura est interdit » (`essais/style-roblox/src/t3/Aura.tsx`, voix `episodes/c10-aura`,
  `episodes/2026-12-01-aura/`). Suivants : le jour et la nuit (B), le chiffre à 0 (A), le pont (B).
- Fabrication : même recette que « Dans ce monde » (son `CLAUDE.md`, « État au 01/12/2026 »), épisodes `cNN-<slug>`.
  Composant `Jauge` (vert < 90, orange 90-99, rouge ≥ 100) dans `Aura.tsx`.

## Nouvelles séries et analyse (règle de Sacha, 01/12/2026)

- **Une histoire complète par vidéo** (décision du 01/12/2026), 3 vidéos par jour, toutes différentes, chacune finie par une
  chute en une phrase sur la règle. Une **partie 2 seulement après un succès** (> 5× la médiane du compte), publiée 2 ou 3
  jours plus tard. Preuves : `docs/veille/2026-12-01-francais-vs-nous.md`.
- Dès qu'il n'y a plus de séries écrites : lire les **favoris TikTok récents** de Sacha (compte `@flagrantdelire`, onglet
  Favoris, dans Chrome) et sa **collection Instagram « Ai Creative »**, et en tirer de nouvelles séries (on ne reprend que la règle de départ, jamais l'intrigue).
- À chaque fois, analyser nos vidéos (`stats_tiktok.py` du skill `narration-virale`) : ce qui a marché ou pas, comparé aux
  **vidéos françaises** de ces enregistrés (pourquoi elles marchent et pas nous). Outils : `docs/veille/outils/fetch_videos.py`
  (stats publiques), `analyse_videos.py` (transcription, coupes, planches).

## Maintenance de ce fichier

Garde ce CLAUDE.md à jour. Dès qu'une nouvelle fonctionnalité, dépendance, partie d'architecture, convention ou commande importante apparaît ou change, mets à jour la section concernée du fichier. N'ajoute que des informations utiles et durables, jamais de détails éphémères.
