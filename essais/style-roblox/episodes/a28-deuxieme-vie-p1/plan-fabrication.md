# « La deuxième vie » partie 1 (a28) — plan de fabrication v1 (17/12/2026)

Série « La deuxième vie » (chaîne Anime Cube), épisode 1. Script validé par Sacha : `script.json` (35 lignes, 358 mots, ~88 s
avec ×1,15). Bible et images clés : `episodes/serie-deuxieme-vie.md`. 9:16, 1080×1920, 30 i/s. Sortie `out/t4/dv1/deuxieme-vie-p1-v1.mp4`.

## Modèle à suivre
Même structure que « Le tournoi » (a24) : `src/t4/Tournoi.tsx` (plans `{n, t, lieu, vue, jeu}` datés par `L(ligne,k)` / `M(ligne,mot,k,n)`
sur `lignes.json`/`mots.json` ; caméra `suivi` ; combats en simulation continue en temps absolu ; `CartonFin`), sons
`episodes/a24-flamme-blanche-p3/feuille.py` + `outils/musique/compose.py` (**bruitages seuls, pas de musique** : la musique est ajoutée
dans TikTok, la chaîne publie en « rappel »). Nouveau fichier `src/t4/DeuxiemeVieP1.tsx`, compositions `DeuxiemeVieP1` et
`RelectureDV1` (mêmes options que `RelectureTournoi`).

## Distribution, décors, voix
- Troupe : `src/t4/TroupeDeuxiemeVie.ts` : `KAEL`, `KAEL_ROI`, `LINA`, `AUREL`, `AUREL_GARDE`, `VAREN`, `BOULANGERE`, `mineur(g)`,
  `soldat(g)`, `gardeRoyal(g)` ; figurants de village `figurant(g, {maison: "village"})`. `CouronneRoyale` (AccessoiresDeuxiemeVie).
- Décors : `src/t4/LieuxDeuxiemeVie.tsx` : `LIEUX.dvTrone | dvChambre | dvPlace | dvMine | dvCaserne | dvEscalier`, repères `DV`,
  lumière `ECL_DV.<lieu>` ; place : cristal de rang `couleur` (neutre | gris | bleu | or) + `k` (flash) et `flashPlace(couleur, k)` dans
  l'éclairage du plan ; `Balai`, `Pioche` (objets tenus). Lire les notes et pièges du décor dans le `CLAUDE.md` de l'essai (caméra ≤ 16,5
  du centre de l'aire ou au-dessus de la foule y ≥ 7,5 ; visage ≥ 3 du cristal ; main sur le cristal lisible de 3/4 face seulement).
- Voix (`voix_commune` déjà dans `script.json`) : narr = `sacha`, Aurel = Sacha −2 demi-tons, Varen = `come`, Lina = `nina`.
  `outils/voix_episode.py` puis contrôle mlx-whisper ligne par ligne (prise brute du cache pour Aurel, décalée). Si Aurel sonne
  faux, me le dire (ne pas changer de voix soi-même).

## Règles de mise en scène (rappel, non négociables)
Personne n'est jamais statique (`PersoVif4`, humeur par plan) ; tout geste = anticipation / action du corps entier / impact / suivi ;
combat = simulation continue (positions et poses en temps absolu, chaque plan ne fait que filmer) ; caméra déjà en mouvement à la
1re image ; un plan par membre de phrase dans l'action (~1 s), ~0,5 s sur l'énumération des rangs, 2-4 s dans l'émotion ;
une couleur dominante franche par plan ; gros plan à ~10 unités fov 32 ; aucun bras ni mèche devant un visage en gros plan ;
répliques en gros plan, visage vers la caméra, bouche sur la voix (`parle`), bouche fermée quand on ne l'entend pas ; aucun visage brûlé.

## Objets / effets à créer (dans un fichier `ObjetsDV1.tsx`)
- **Dessin au charbon sur la joue** : décalque noir mat posé sur la joue gauche de Kael via `extraTete` (petite couronne à 3 pointes ;
  variante `epee` pour le souvenir). Lisible en gros plan, ne couvre ni l'œil ni la bouche (repère visage : yeux y +0,17, bouche −0,36).
- **Lame qui traverse** (ouverture) : pointe d'épée qui sort de la poitrine de Kael, sans sang : reflet doré, éclat blanc au bout.
- **Boule de feu de Varen** : sphère `matFX` flamme (teintes rouge-orange, cœur jaune) + traînée + petite lumière (≤ 110, loin des visages),
  née dans la main (`lancerFeu forge`), file, s'écrase au sol derrière Kael (`Anneau5`, `Etincelles5`, `Poussiere5`).
- **Trajectoire « souvenir »** : avant chaque coup de Varen, un fantôme bleuté translucide (silhouette de la boule et ligne de trajectoire)
  part 0,4 s avant la vraie : c'est ce que Kael « voit ». Toujours la même teinte (#8ab4ff, additif, faible).
- **Plongeon dans la fontaine** : Varen bascule en arrière dans le bassin (`chuteArriere`), gerbe d'eau (`Gerbe5` / `Eau5` petite colonne),
  il ressort assis, trempé, cheveux plaqués (gag).
- **Flashback désaturé** : passe d'étalonnage gris-sépia + vignette forte (lignes 7-8 et 11), pour la « première fois ».

## Plans (≈ 80 ; durées indicatives, les temps viennent de la voix)

### Ouverture — flash-forward du couronnement (lignes 0-2), salle du trône `dvTrone`, ECL_DV.trone
- 0a `M(0,"Le")` — très large depuis le fond de la nef, travelling avant sur le tapis vers l'estrade : foule de nobles, gardes en or,
  Kael roi debout devant le trône. (dominante or)
- 0b « devenu roi » — contre-plongée : la `CouronneRoyale` descend sur la tête de Kael (mains d'un prélat ou de gardes hors champ), éclat.
- 0c « mon meilleur ami » — Aurel garde derrière Kael, 3/4, visage grave, main sur la poignée de son épée.
- 0d « planté une épée » — gros plan Kael de face : expression `choque`, la pointe de lame sort de sa poitrine (reflet, éclat blanc).
- 0e « dans le dos » — plan large latéral : Kael s'affaisse, la foule recule (secousse caméra).
- 1a `L(1)` « Pardon, Kael. » — gros plan Aurel, larmes (`triste` + larme), il parle tout près ; fond flou doré.
- 1b — insert : la couronne qui roule sur les marches (son de pièce), image qui se décolore.
- 2a « ouvert les yeux » — NOIR 0,2 s puis coupe sèche : plafond de la chambre (`dvChambre`, vue « plafond au réveil »), aube bleue.
- 2b « Dans mon lit » — Kael (KAEL, 16 ans) se redresse d'un coup dans son lit, haletant, main sur la poitrine (`surpris`).
- 2c « Trois ans plus tôt » — il regarde ses mains (plus petites), large de la chambre, Lina endormie dans l'autre lit.

### Les rangs (lignes 3-6) — rafale, ~0,5-0,7 s par plan
- 3a « Dans ce monde » — `dvPlace` vue large au lever : le cristal de rang neutre au centre, foule qui s'installe.
- 3b « un cristal te donne ton rang » — gros plan du cristal, facettes, reflet ; une main s'y pose (figurant).
- 4a « Gris, rang F » — insert cristal qui vire gris (`couleur: "gris"`, flash), toute la place grise.
- 4b « tu descends aux mines » — `dvMine` : un mineur (mineur(1)) pousse le wagonnet dans la poussière, pioches. (gris)
- 5a « Bleu, rang B » — cristal bleu, flash bleu.
- 5b « l'armée te paie » — `dvCaserne` table de solde : un soldat reçoit une bourse qui tinte, il sourit. (bleu)
- 6a « Or, rang S » — cristal or, flash or.
- 6b « tu gardes le roi » — `dvEscalier` : rangée de gardes royaux qui frappent leur lance au sol en même temps (or).

### La première vie (lignes 7-8), flashback désaturé
- 7a « La première fois, j'avais eu F » — `dvPlace` désaturée : Kael devant le cristal gris, tête basse, foule qui ricane.
- 8a « au fond de la mine » — `dvMine` : Kael mineur (KAEL + `Pioche`) frappe la roche, couvert de poussière.
- 8b « mon village a brûlé » — vue lointaine du village en flammes la nuit (lueur orange au-dessus des toits ; peut être la place en
  lumière de nuit + `Feu5` sur les toits), fumée.
- 8c « Avec ma petite sœur dedans » — Kael s'arrête de frapper, lève la tête, visage vide (gros plan, poussière qui tombe). Tenir 1,5 s.

### Lina (lignes 9-11), chambre `dvChambre`
- 9a « Debout, Votre Majesté ! » — Lina saute sur le lit de Kael (`bondLeve`), un morceau de charbon à la main, grand sourire, parle.
- 10a « Lina. Vivante. » — gros plan Kael qui la regarde, yeux qui brillent (`surpris` → sourire tremblant).
- 10b « une couronne au charbon sur la joue » — gros plan joue de Kael : la petite couronne au charbon ; Lina rit derrière.
- 11a « Mais la première fois… » — flashback désaturé, même cadrage : sur la joue de Kael, une **épée** au charbon.
- 11b « une épée » — retour en couleur : Kael touche la couronne sur sa joue, trouble. Plan tenu ~1,2 s.

### La cérémonie (lignes 12-16), place `dvPlace`, ECL_DV.place
- 12a « À la cérémonie » — grue / plongée au-dessus de la foule (y ≥ 7,5) vers le cristal, fanions, la file des jeunes de 16 ans.
- 12b « comme la première fois » — Kael dans la file, Lina sur les épaules d'un figurant au premier rang qui agite les bras.
- 13a « Aurel a posé la main » — Aurel (AUREL) de 3/4 face, main sur le cristal (bras `[62, 55, 10]`).
- 13b « Or. Rang S. » — flash or (`flashPlace("or", k)`), Aurel ne sourit pas ; visage à ≥ 3 du cristal.
- 13c « Toute la place a crié son nom » — foule qui lève les bras (`encourager`), confettis / fanions qui volent.
- 14a « Varen, le fils du gouverneur » — Varen arrive en roulant des épaules (`marcheFiere`), cape rouge, sourire en coin.
- 14b « Le feu. Rang S. » — il pose la main ; une flamme lui monte au poing ; cristal or ; il lève le poing vers la foule.
- 15a « Puis moi » — Kael pose la main, 3/4 face, calme.
- 15b « Le cristal est devenu gris » — flash gris, toute la place se ternit ; silence (bruitage coupé net).
- 16a « Rang F ! » — gros plan Varen qui pointe Kael et rit (bras côté opposé à la caméra).
- 16b « Prends ta pioche, le paysan » — une pioche lancée tombe aux pieds de Kael ; la foule rit (rires de foule de a22 réutilisables).

### La règle (lignes 17-21)
- 17a « Mais cette fois » — gros plan Kael, il ne baisse pas les yeux (`determine`), léger sourire.
- 18a « Un rang F peut défier n'importe qui » — insert : la règle gravée sur le socle du cristal (texte en français sur pierre :
  « LE RANG F PEUT DÉFIER TOUT RANG. QUI GAGNE PREND SON RANG. »), recouverte de poussière, la main de Kael l'essuie.
- 18b « S'il gagne, il prend son rang » — murmures, des têtes se tournent (contrechamp foule).
- 19a « Personne n'avait jamais gagné » — plan large, l'aire de duel se vide en cercle autour d'eux.
- 20a « J'ai montré Varen du doigt » — Kael tend le bras vers Varen (de 3/4, bras opposé à la caméra), la foule fait « oooh ».
- 21a « Toi ? Contre moi ? » — Varen éclate de rire (`rireVif`), parle ; derrière lui ses amis rient.

### Le duel (lignes 22-27) — simulation continue `CombatVaren` en temps absolu sur l'aire (centre (0,-4))
- 22a « sous mes ordres pendant trois ans de guerre » — flash désaturé très court : Kael adulte en armure qui donne un ordre, Varen
  soldat derrière (2 plans de 0,6 s), retour sur le visage calme de Kael.
- 22b « Je connaissais tous ses coups » — les deux face à face, garde ; Varen `sautille`.
- 23a « Première boule de feu » — Varen forge la boule (`lancerFeu forge`), **le fantôme bleu part d'abord vers la gauche**.
- 23b « à gauche. Toujours à gauche. » — insert yeux de Kael qui suivent le fantôme.
- 23c « un pas à droite » — Kael fait un pas à droite, la vraie boule passe à gauche à 20 cm (ralenti court), explose derrière.
- 24a « La deuxième, il la lance en sautant » — Varen saute (fantôme bleu d'abord), boule plongeante.
- 24b « Je me suis baissé avant qu'il saute » — Kael s'accroupit AVANT le saut (décalage lisible), la boule passe au-dessus, ses cheveux bougent.
- 25a « Avant la troisième, il hésite » — gros plan Varen, main qui recule, une seconde de doute (`inquiet`), le temps ralentit.
- 25b « Une seconde. » — Kael attrape le balai de la boulangère (échoppe), la boulangère proteste (`surpris`).
- 26a « Un coup de balai » — `coupLame horiz` avec `Balai` en `objetD`, impact sur Varen (secousse, poussière de paille).
- 26b « Varen dans la fontaine » — Varen bascule en arrière dans la fontaine, gerbe ; il ressort assis, trempé, crachant de l'eau (gag).
- 26c — la boulangère reprend son balai, outrée ; Kael s'excuse d'un geste.

### Le verdict (lignes 27-28)
- 27a « Silence. » — plan large figé : foule bouche bée, aucun son (coupe de tous les bruitages 0,8 s).
- 27b « Puis le cristal est devenu or » — Kael pose la main, flash or, toute la place devient dorée (`flashPlace("or")`).
- 27c « Et celui de Varen… gris » — Varen trempé touche le cristal : gris ; sa flamme s'éteint en fumée. (dominante grise sur lui)
- 28a « Lina hurlait plus fort que toute la place » — Lina sur les épaules du figurant, bras levés, hurle de joie ; la foule explose.

### Le doute et la fin (lignes 29-34)
- 29a « Mais quelque chose clochait » — Kael sourit, puis son sourire s'efface ; la caméra se resserre.
- 29b « Aurel n'avait pas regardé ce duel. Il était déjà parti. » — flashback désaturé : même place, Aurel de dos qui s'en va au loin.
- 30a « Là, il était au premier rang » — retour en couleur : Aurel immobile au premier rang, au milieu de la foule qui bouge.
- 30b « Et il n'avait pas l'air surpris. Pas du tout. » — gros plan Aurel, neutre, regard fixe sur Kael. Tenir.
- 31a « Il s'est approché. » — Aurel traverse la foule qui s'écarte, vers Kael.
- 31b « Il m'a tendu la main » — insert la main tendue d'Aurel.
- 32a « Gauche, saut, hésitation. » — gros plan Aurel qui parle, très calme.
- 32b « Bien joué, Majesté. » — gros plan Kael, `choque` (il blêmit).
- 33a « Majesté. Dans cette vie, personne… » — Kael, plan lent qui se resserre, sons de la foule qui s'éloignent (assourdis).
- 34a « Toi aussi… tu te souviens ? » — très gros plan (≤ 55 % de la largeur) Aurel, léger sourire, il parle bas.
- → NOIR sec sur la fin du mot « souviens » (surimpression noire, pas de scène vide), puis `CartonFin` : « À SUIVRE… / PARTIE 2 /
  CELUI QUI SE SOUVIENT » posé sur une image fixe sans sous-titres du plan 34a.

## Son (bruitages seuls, `feuille.py` comme a24)
Ouverture : orgue/foule de salle, chœur léger, **coupure + battement de cœur** à la lame, cloche lointaine ; aube : oiseaux ; flashs
des rangs : « ding » cristallin + nappe de chaque rang (mine : coups de pioche ; caserne : pièces ; escalier : lances au sol) ;
cérémonie : foule, fanions ; verdict gris : silence ; rire de foule ; duel : souffle de la boule, explosion, saut, balai (paille),
plouf de fontaine, toux ; verdict or : clameur ; fin : foule qui s'assourdit, un seul battement de cœur sur « souviens ». Voix toujours
dominante (bruitages ×0,45 par défaut).

## Livrables et contrôles (à me renvoyer)
1. Après la voix : durée totale, lignes refaites, et un mp3 d'écoute des répliques d'Aurel, Varen, Lina (`out/t4/dv1/voix-persos.mp3`).
2. Relecture : `RelectureDV1` 3 instants par plan → planches `out/t4/dv1/relecture-*.jpg` (+ `brulures.py`, `controle_images.py` sur le
   rendu complet, `planche_rythme.py`). Corrige toi-même ce qui ne va pas avant de me rendre.
3. Rendu `out/t4/dv1/deuxieme-vie-p1-v1.mp4` (avec carton), `loudnorm` −14 LUFS.
Renvoie : chemins, durée, nombre de plans, écarts au plan et doutes. Pas de code ni de journaux. Disque presque plein (~9 Go) :
supprime les rendus intermédiaires et vide `$TMPDIR/remotion-webpack-bundle-*` après chaque rendu ; si le disque passe sous 5 Go,
arrête-toi et préviens-moi.
