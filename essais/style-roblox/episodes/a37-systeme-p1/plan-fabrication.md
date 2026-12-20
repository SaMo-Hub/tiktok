# « Le Système » partie 1 « Erreur » (a37) — plan de fabrication v1 (20/12/2026)

Série « Le Système » (chaîne Anime Cube), partie 1 sur 6, première vidéo de la série. **Script, voix, personnages et décors validés
par Sacha le 20/12/2026.** Bible et scripts : `episodes/serie-systeme.md`. Références fabriquées (troupe, écrans, décors, repères,
pièges) : **`docs/episodes/a37-systeme.md` (à lire en entier)** et planches `out/t4/systeme/{fiche,extras,decors}.jpg`.
9:16, 1080×1920, 30 i/s. Sortie `out/t4/sys1/systeme-p1-v1.mp4`. **Sortie publique le mercredi 23/12 à 14 h** : vise juste du premier coup.

## Voix : déjà faite, ne pas la refaire
`episodes/a37-systeme-p1/` contient `voice.mp3` (103,3 s), `lignes.json`, `mots.json`, `bouche.json`, `words.json`, `script.json`
(43 lignes). Locuteurs : `narr` (Noa, voix de Sacha), `seraphin` (`come`), `bao` (`bao` = Sacha −3), `systeme` (`directrice`, ×1,3).
Les temps des plans viennent de `lignes.json` / `mots.json` (`L(ligne, k)` / `M(ligne, "mot")`), comme dans les épisodes modèles.
Bouche : Noa ne parle jamais à l'image (narrateur) sauf s'il réplique (aucune réplique de Noa dans cette partie) → bouche fermée ;
Séraphin et Bao parlent sur leurs lignes (`parle` depuis `bouche.json`). Le Système n'a pas de corps : sa voix accompagne une fenêtre.

## Modèle à suivre
Structure de `src/t4/CadeauVideP1.tsx` / `DeuxiemeVieP1.tsx` (plans `{n, t, lieu, vue, jeu}`, caméra `suivi`, `Eclairage4` après
`Cam4`, sous-titres, `CartonFin`) et leurs outils (`outils/assembler_cv1_v6.sh` → copie en `assembler_sys1.sh`, `relecture_cv1.py`
→ `relecture_sys1.py`). Nouveau fichier `src/t4/SystemeP1.tsx`, compositions `SystemeP1` et `RelectureSys1` ajoutées à
**`src/index-a37.tsx`** (entrée réduite : ne pas passer par `src/index.ts`). Objets propres à l'épisode dans `src/t4/ObjetsSys1.tsx`.
Décors : `LIEUX_SYS` (`sysCour`, `sysCouloir`, `sysCantine`, `sysChambre`, `sysBlanc`) de `LieuxSysteme.tsx`, repères `SYS`,
lumières `ECL_SYS`. Troupe : `TroupeSysteme.ts`. Écrans : `EcranTete` + `posEcran` (AccessoiresSysteme).

## À fabriquer d'abord (petits modules, dans ObjetsSys1.tsx ou AccessoiresSysteme.tsx, additifs)
1. **`FenetreQuete`** (2D, superposée au rendu comme les sous-titres, en DOM/CSS) : cadre néon à coins renforcés, fond bleu nuit
   translucide, lignes de balayage, police Outfit. Titre en haut (« QUÊTE DU JOUR », « QUÊTE URGENTE », « QUÊTE ÉCHOUÉE », « QUÊTE
   RÉUSSIE »), 1 à 2 lignes de corps, une ligne « RÉCOMPENSE : … ». États et couleurs (`SYS` d'AccessoiresSysteme) : quête = bleu
   `#38d6ff`, urgente = orange-rouge `#ff6a2a` qui pulse, échouée = rouge `#ff2a3a` avec un petit grésillement, réussie = bleu puis
   « + 1 FORCE » (etc.) qui monte et s'efface en 0,8 s. Ouverture en 0,2 s (s'étire en hauteur depuis une ligne, petit dépassement),
   fermeture en 0,15 s. Position : tiers haut de l'image, **jamais sur un visage** (le placer au-dessus de la tête quand le cadrage
   le permet, sinon décaler le visage en bas du cadre), largeur ~80 % de l'image, texte lisible sur téléphone (titre ≥ 64 px).
2. **`GlitchPlein`** (2D) : grésillement plein cadre rouge pendant `d` s (tranches décalées, séparation rouge/cyan, lignes de bruit),
   pour « Erreur » (ligne 3) et « Calcul impossible » (ligne 38).
3. **`EcranTete` qui défile** (ligne 38) : `l1` qui change à chaque image (« NIV. 1 », « 40 », « 99 », « 512 », « 999 », « ??? »), puis
   « CALCUL IMPOSSIBLE », puis « ANOMALIE SIGNALÉE » ; `glitch` monté.
4. **Mouche** (petite, noire, deux ailes translucides qui vibrent) et **baguettes** (deux tiges de bois claires tenues dans la main).
5. **`CourSys` avec texte d'écran** : prop additive `ecranTexte` sur le grand écran de l'entrée (ligne 8 : « EXAMEN DANS 7 JOURS »
   en rouge) sans changer le rendu par défaut.
6. **Charrette portée** (ligne 26) : la `Charrette` de LieuxSysteme exportée (export additif) pour la poser au-dessus de la tête de Noa,
   avec le boulanger assis dessus (pose `assis`).

## Distribution
- `NOA` (tartine : `noaTartine(mordue)` ; deux doigts : `noaDeuxDoigts(mordue)`), écran **rouge « ERREUR »** dans tous les plans où sa
  tête est visible en plan moyen ou large.
- `BAO`, `baoTartine(mordue)`, écran bleu « SOIGNEUR / NIV. 6 ».
- `SERAPHIN`, `seraphinEpee(angle, lueur)`, écran **or** « ÉPÉISTE · RANG S / NIV. 99 ».
- `eleveSys(g)` (foule, écrans bleus de classes variées : MAGE, ARCHÈRE, GUERRIER, SOIGNEUSE, VOLEUR, INVOCATEUR, ALCHIMISTE…,
  niveaux 8 à 35). Le boulanger : `figurant(g, {maison: "village", genre: "garcon"})` avec écran « BOULANGER / NIV. 12 » ; la
  boulangère de l'insert : `figurant(g, {maison: "village", genre: "fille"})` « BOULANGÈRE / NIV. 12 » ; le chevalier : `GARDE4_A`
  (Troupe4) « CHEVALIER / NIV. 40 ».
- `correcteur(t, {allume})` : 5 à 7 dans la salle blanche.
- Écrans de foule au premier plan : `s` 0,7 et à ≥ 6 unités de la caméra (sinon ils mangent l'image). Pas plus de 4 ou 5 écrans
  lisibles dans un même plan : les autres hors champ ou flous.

## Règles de mise en scène (rappel, non négociables)
Personne n'est jamais statique (`PersoVif4`, humeur par plan) ; tout geste = anticipation / action du corps entier / impact / suivi ;
caméra déjà en mouvement à la 1re image ; un plan par membre de phrase dans l'action (~1 s), 2-3 s dans l'émotion ; **une couleur
dominante franche par plan** : bleu néon pour les écrans et les quêtes, rouge quand ça bugue, or pour Séraphin, vert pour les soins
de Bao, blanc clinique pour les Correcteurs ; gros plan à ~10 unités fov 32 ; aucun bras ni mèche devant un visage en gros plan ;
répliques en gros plan, visage vers la caméra, bouche sur la voix ; aucun visage brûlé (lumières d'effet loin des têtes) ; aucune
fenêtre ni écran sur un visage. **Logique des objets** (règle de Sacha) : la tartine est tenue face confiture visible, mordue du bon
côté, de plus en plus petite ; le plateau renversé tombe vers l'avant de Séraphin ; la lame est arrêtée par le côté plat, entre les
deux doigts tendus ; la charrette est portée à l'horizontale, roues vers le haut ou vers le bas mais jamais dans la tête de Noa.
Chaque idée dite doit se comprendre au premier visionnage (qui parle, quelle quête, quelle récompense).

## Plans (≈ 65 ; les temps viennent de la voix)

### Accroche (lignes 0-4) — un écran au-dessus de chaque tête, le sien dit ERREUR
- **0a** (0 → fin l0) — **image 0 = la promesse** (vue `cour-ouverture` de TestSysteme, à reprendre et améliorer) : la cour le matin,
  Noa au centre face caméra, écran rouge ERREUR qui grésille ; autour, des élèves de dos ou de 3/4 avec leurs écrans bleus, qui
  **s'écartent** de lui pendant le plan (un pas de côté chacun, regards en coin). Caméra qui descend des écrans (y ~9) jusqu'à son
  visage. Texte en haut pendant la phrase : « MON ÉCRAN : ERREUR » (blanc, « ERREUR » en rouge).
- **1a** « Ton nom. » — insert : la boulangère à la charrette, son écran « BOULANGÈRE / NIV. 12 » net, elle tend une baguette.
- **1b** « Ta classe. » — insert : le chevalier à la grille de la cour, écran « CHEVALIER / NIV. 40 ».
- **1c** « Ton niveau. » — insert gag : un pigeon de la cour, écran minuscule (`s` 0,4) « PIGEON / NIV. 1 ».
- **2a** « Au-dessus de la mienne… » — Noa de dos, contre-plongée, son écran rouge qui remplit le haut du cadre ; la caméra monte.
- **3a** « Erreur. » — très près de l'écran, « ERREUR » plein cadre, `GlitchPlein` 0,5 s, son de bug.
- **4a** « Moi, c'est Noa. Dix-sept ans. » — plan poitrine, Noa pince-sans-rire (neutre), mains dans les poches ou bras croisés,
  léger haussement d'épaules.
- **4b** « Le seul bug du pays. » — plongée haute (y ≥ 14) sur la cour pleine : des dizaines de carrés bleus, un seul rouge.

### Le rejet et l'enjeu (lignes 5-9)
- **5a** — couloir (vue `couloir`) : Noa avance vers la caméra qui recule ; de chaque côté, les élèves se plaquent contre les casiers
  ou font demi-tour.
- **6a** Séraphin « Reculez ! Ça s'attrape ! » — gros plan Séraphin (mépris), écran or au-dessus, il pointe Noa (bras vers le côté,
  jamais vers la caméra).
- **6b** (fin l6) — contrechamp : trois élèves qui rient (rire franc), **rires = voix de Sacha** (voir Son).
- **7a** « Séraphin. » — contre-plongée en pied, la cape qui bouge, écran or, lumière dorée.
- **7b** « Épéiste, niveau quatre-vingt-dix-neuf. » — insert sur l'écran or, le « 99 » qui s'allume avec un petit choc.
- **7c** « Le meilleur de l'académie. » — Séraphin traverse le couloir, les élèves s'inclinent ou s'écartent.
- **7d** « Son sport préféré : moi. » — en passant, Séraphin donne un coup d'épaule à Noa, qui part contre un casier (porte qui claque).
- **8a** « Dans sept jours, l'examen. » — la cour, le grand écran de l'entrée affiche « EXAMEN DANS 7 JOURS » (rouge), les élèves lèvent
  la tête. Texte à l'écran : « J-7 ».
- **8b** « Sous le niveau dix, on te renvoie. » — texte à l'écran « NIVEAU 10 MINIMUM » (rouge), un élève à l'écran « NIV. 9 » déglutit.
- **9a** « Moi, je n'avais même pas de niveau. » — gros plan Noa qui lève les yeux vers son écran ERREUR (triste), 2 s.

### Bao et la première quête (lignes 10-19)
- **10a** « Mon seul ami, c'est Bao. » — cantine (vue `cantine-table`) : Bao assis en face, lève la main pour saluer, joues pleines.
- **10b** « Soigneur, niveau six. » — insert : sa main brille vert sur une égratignure du dos de la main de Noa, qui se referme ; écran
  « SOIGNEUR / NIV. 6 ». Dominante verte.
- **10c** « Il soigne tout. Il mange tout. » — Bao engloutit une tartine en deux bouchées (sourire).
- **11a** Bao « Tu finis pas ta tartine ? » — gros plan Bao, regard sur l'assiette de Noa.
- **12a** « Puis un matin, une fenêtre s'est ouverte. » — plan poitrine Noa devant son assiette (3 tartines), lumière du matin ; la
  `FenetreQuete` s'ouvre devant lui (au-dessus de sa tête dans le cadre) ; son visage passe à « surpris », reflet bleu sur sa face.
- **12b** « Rien que pour moi. » — contrechamp : Bao mange sans rien voir ; la fenêtre vue de dos, semi-transparente.
- **13a** Système « Quête du jour : mange trois tartines. Récompense : force, plus un. » — la fenêtre plein écran lisible ; puis insert
  plongée sur l'assiette aux 3 tartines.
- **14a** « Dix-sept ans de silence… pour des tartines. » — gros plan Noa, regard caméra, blasé (neutre → malheureux).
- **15a** « J'en ai mangé deux. » — deux sauts de plan : tartine 1 portée à la bouche, tartine 2.
- **15b** « Bao a mangé la troisième. » — la main de Bao chipe la dernière, croque (gag).
- **16a** Système « Quête échouée. » — la fenêtre rouge « QUÊTE ÉCHOUÉE » au-dessus de Bao qui mâche, son de buzzer.
- **17a** Bao « Elle était bonne, pourtant. » — gros plan Bao, sourire, miettes.
- **18a** « Le lendemain, j'ai défendu mon assiette comme ma vie. » — Noa penché sur son assiette, bras en rempart, regard noir vers
  Bao qui tend la main ; texte « JOUR 2 ».
- **19a** Système « Quête réussie. Force, plus un. » — fenêtre « QUÊTE RÉUSSIE », « + 1 FORCE » qui monte ; son de montée de niveau.
- **20a** « Et pour la première fois, mes bras ont chauffé. » — Noa regarde ses mains, de fines lignes cyan lumineuses courent sur ses
  avant-bras et s'éteignent (effet discret), surpris.

### L'entraînement (lignes 21-28) — rafale
- **21a** « Alors j'ai tout fait. » — Noa se lève d'un coup (déterminé).
- **22a** Système « Dis bonjour à dix pigeons. Agilité, plus trois. » — fenêtre ; cour : Noa accroupi face aux pigeons, petit salut de
  la main à chacun, compteur « 1/10 … 9/10 » dans un coin.
- **23a** « Le dixième m'a mordu. » — le dixième pigeon lui pince le doigt, Noa grimace (douleur) ; « AGILITÉ + 3 ».
- **24a** Système « Dors neuf heures. Endurance, plus cinq. » — chambre (vue `chambre`) : Noa couché, la lumière de la fenêtre passe
  de la nuit au matin en accéléré ; le réveil passe de 21:00 à 06:00.
- **25a** « Facile. » — gros plan Noa endormi, sourire (ferme_heureux) ; « ENDURANCE + 5 ».
- **26a** « Le quatrième jour, je soulevais la charrette du boulanger. » — cour : Noa soulève la charrette au-dessus de sa tête,
  bras tendus ; texte « JOUR 4 ».
- **26b** « Avec le boulanger dessus. » — le boulanger assis sur la charrette, bras ballants, choqué (gag), des baguettes qui glissent.
- **27a** « Le sixième, j'attrapais les mouches avec des baguettes. » — cantine : Noa attrape une mouche au vol avec ses baguettes,
  Bao bouche bée ; texte « JOUR 6 ».
- **28a** « Et au-dessus de ma tête… toujours le même mot. » — Noa de dos dans le couloir, l'écran ERREUR qui grésille ; les élèves
  passent sans le regarder ; 2 s.

### La cantine (lignes 29-38) — le climax
- **29a** « Ce midi-là, Séraphin a renversé le plateau de Bao. » — Séraphin balaie le plateau de Bao d'un revers ; ralenti : la
  nourriture en l'air ; Bao horrifié (horreur).
- **30a** Séraphin « Un soigneur qui traîne avec un bug… C'est toi qu'il faut soigner. » — gros plan Séraphin (mépris), écran or.
- **31a** « Il a levé son épée. » — contre-plongée : `seraphinEpee(80)` bras levé, lame d'entraînement au-dessus de la tête, lueur dorée.
- **31b** « Sur Bao. » — Bao recroquevillé sur son banc (peur).
- **31c** « Devant toute la cantine. » — large : tous les élèves debout, figés.
- **32a** Système « Quête urgente : arrête la lame. Avec deux doigts. » — la lame descend **au ralenti** ; `FenetreQuete` urgente ; Noa
  se glisse entre les deux (de profil, vite).
- **33a** « Deux doigts. Évidemment. » — gros plan Noa, blasé, lève la main droite index et majeur tendus (`noaDeuxDoigts`).
- **34a** « La lame s'est arrêtée. » — **impact** : insert, la lame bloquée entre les deux doigts, étincelles dorées, onde de choc,
  flash bref, secousse caméra, plateaux qui sautent sur les tables.
- **34b** « Entre mon index et mon majeur. » — plus près encore, les deux doigts, la lame immobile.
- **35a** « Séraphin a poussé. » — Séraphin force des deux mains (colère, veine, tremblement).
- **35b** « Pas un millimètre. » — insert : la lame ne bouge pas, Noa impassible.
- **36a** « Dans l'autre main, j'avais encore ma tartine. » — travelling vers sa main gauche : la tartine mordue ; il en reprend une
  bouchée (gag).
- **37a** « Toute la cantine regardait au-dessus de ma tête. » — large, contre-plongée : toutes les têtes levées vers son écran.
- **38a** Système « Niveau… calcul impossible. Anomalie signalée. » — son écran : chiffres qui défilent, puis « CALCUL IMPOSSIBLE »,
  `GlitchPlein` court, puis « ANOMALIE SIGNALÉE » en rouge. **Indice** : pendant 2 images, à l'arrière-plan, l'écran or de Séraphin
  clignote rouge (on doit pouvoir le voir en image par image, pas plus).

### La menace et la chute (lignes 39-42)
- **39a** « Loin d'ici, dans une salle toute blanche, quelqu'un a ouvert les yeux. » — salle blanche (vue `blanc-rangee`) : rangée de
  Correcteurs immobiles, lente avancée de caméra ; sur « ouvert les yeux », une fente s'allume (`allume` 0 → 1) en gros plan
  (`blanc-masque`), curseur qui clignote au-dessus. Silence, un seul bip.
- **40a** « Séraphin a lâché son épée. » — cantine : l'épée tombe au sol (bruit métallique).
- **40b** « Pas de rage. De la peur. » — gros plan Séraphin, passage colère → peur, pupilles qui tremblent.
- **41a** Séraphin « T'as pas compris ? Les Correcteurs vont venir te chercher. » — gros plan, voix basse, il recule d'un pas.
- **42a** « Et au-dessus de sa tête, pendant une seconde… » — gros plan Noa qui lève les yeux.
- **42b** « …j'ai lu le même mot que sur la mienne. » — contre-plongée sur Séraphin : son écran or grésille et affiche **« ERREUR »
  en rouge** pendant ~1 s, puis redevient or « ÉPÉISTE · RANG S / NIV. 99 ». Coupe sec sur la dernière syllabe.
- **Carton** (1 s, `CartonFin`, fond = dernière image sans sous-titres) : « À SUIVRE… » / « PARTIE 2 » / « L'EXAMEN ».

## Son (bruitages seuls, `feuille.py` comme a34 ; la chaîne publie en « rappel », Sacha ajoute la musique dans TikTok)
Ambiances : cour (oiseaux, brouhaha d'élèves), couloir (pas, casiers), cantine (couverts, plateaux, murmure), chambre (silence,
réveil), salle blanche (silence total, un bip). Système : « ding » de cristal à l'ouverture de chaque fenêtre, buzzer pour « échouée »,
carillon + souffle qui monte pour « réussie » et chaque « + N », bzzt électrique pour ERREUR, cliquetis rapide pour les chiffres qui
défilent. Gags : roucoulement + petit « tac » du pigeon qui mord, grincement de la charrette, bourdonnement de la mouche qui s'arrête
net. Climax : plateau qui s'écrase, épée qui fend l'air, **CLANG** + onde de choc grave à l'impact, épée qui tombe au sol. **Rires
(ligne 6b) = voix de Sacha** : `outils/voix/` (« Ha ha ha ! », « Hahaha… », 3 à 4 prises, `demi_tons` −2 à +3, superposées et décalées),
comme `episodes/a34-cadeau-vide-p1/rires-foule.wav` (même méthode, nouvelles prises) ; jamais de rires synthétiques. Voix toujours
dominante (bruitages ×0,45 par défaut). Mix final `loudnorm` −14 LUFS.

## Livrables et contrôles (à me renvoyer)
1. Relecture `RelectureSys1`, 3 instants par plan → planches `out/t4/sys1/relecture-*.jpg` + `brulures.py`, `controle_images.py` sur
   le rendu complet, `planche_rythme.py`. Corrige toi-même ce qui ne va pas avant de me rendre (fenêtres sur un visage, écrans
   illisibles, visages noirs ou brûlés, personnage statique, objet illogique).
2. Rendu `out/t4/sys1/systeme-p1-v1.mp4` (avec carton), durée ≥ 61 s.
3. Une image fixe par plan, sans sous-titres, assemblée en planche finale `out/t4/sys1/planche-finale.jpg` (que je regarderai moi-même).
Renvoie : chemins, durée, nombre de plans, écarts au plan et doutes. Pas de code ni de journaux.
**Machine partagée** : d'autres sessions rendent en même temps (« La lame rouge », « Doomsday ») : `--concurrency=1`, jamais de
`npm install`, aucun fichier d'une autre série modifié (ajouts additifs seulement dans les fichiers communs) ; supprime les rendus
intermédiaires et vide `$TMPDIR/remotion-webpack-bundle-*` après chaque rendu ; si le disque passe sous 8 Go, arrête-toi et préviens.
Si Chrome ne démarre pas (« Timed out … connect to the browser »), relance simplement.
