# « Doomsday » (a49) — plan de fabrication v1 (20/12/2026)

Chaîne **Anime Cube** (`@foumaisvrai1`), **épisode unique** (pas de partie 2), fait pour surfer sur la sortie d'*Avengers : Doomsday*
(18/12/2026) : **il doit être prêt vite**, vise juste du premier coup. Script validé par Sacha : `script.md` (19 lignes) → `script.json`
(narrateur seul = voix `sacha`, `vitesse_commune` 1,05, `prononcer` Doomsday / Avengers / Riku). **Les lignes de `script.json` sont
numérotées de 0 à 18** (ligne 0 = ligne 1 du `script.md`). 260 mots : **~82 s de voix**, ~84 s avec la fin. 9:16, 1080 × 1920, 30 i/s.
Sortie : `out/t4/doomsday/doomsday-v1.mp4`.

## À lire d'abord (dans cet ordre)
1. `docs/episodes/a49-doomsday.md` : **API et pièges de toutes les références de l'épisode** (troupe, accessoires, objets, lieux, repères,
   lumières, cadrages qui marchent). À lire en entier.
2. Planches : `out/t4/doomsday/fiche.jpg` (personnages sous 4 angles + extras de poses), `fiche-visages.jpg`, `decors.jpg` (23 vues 9:16
   proches des plans ci-dessous : **leurs cadrages sont dans `VUES_DD` de `src/t4/TestDoomsday.tsx`, à reprendre tels quels**).
3. Modèle de structure : `src/t4/CadeauVideP1.tsx` (plans `{n, t, lieu, vue, jeu}` datés par `L(ligne,k)` / `M(ligne,mot,k,n)` sur
   `lignes.json`/`mots.json`, caméra `suivi`, `RelectureCV1`) et son plan `episodes/a34-cadeau-vide-p1/plan-fabrication.md`.
4. CLAUDE.md de l'essai : « Pièges relevés », règle de rythme, `Anim4.ts` / `PersoVif4` (couche vivante, `cles`, `chevaucher`, `recul`,
   `marcheLasse`, `lancerTerre`…), `Eclairage4` (lumière v6 : `face`, `ombreSoleil`).

## Fichiers à créer (ne modifie AUCUN fichier partagé ; d'autres sessions rendent en même temps)
- `src/t4/Doomsday.tsx` : compositions `Doomsday` (scène + fin) et `RelectureDoomsday` (mêmes options que `RelectureCV1` : sans props =
  3 instants par plan, `liste`, `pas`, `sansTexte`). Les ajouter à l'entrée réduite **`src/index-a49.tsx`** (déjà là : `FicheDoomsday`,
  `TestDoomsday`) ; ne jamais passer par `src/index.ts`.
- `episodes/a49-doomsday/feuille.py` (bruitages) et `episodes/a49-doomsday/musique_dd.py` (musique originale, voir § Son).
- Objets propres à un plan seulement s'il en manque (`src/t4/ObjetsA49.tsx`).

## Distribution, objets, lieux (API complète dans la doc)
- Troupe `src/t4/TroupeDoomsday.ts` (yeux et têtes enregistrés à l'import) : `RIKU`, `RIKU_BADGE` (badge « VISITEUR »), `MERE` (+ `loucheMere(angle)`
  en `objetD`), `MERE_SPORT` (survêtement « RECRUE », bandeau rouge), `GRAND_PERE` (taille 0,8), `RAMEN`, `CHEF`, `CHEF_PLATRE` (+ `bequilleChef()`
  en `objetG`), `THOR` (+ `marteauThor(angle, lueur, t)` en `objetD`), `THOR_CARTE`, `HULK` (taille 1,75, baskets), `HULK_DECHAUSSE` (une
  basket dans la main gauche), `HULK_PIEDS_NUS`, `fatalis(t, {yeux, capuche, cape})`, `FATALIS`, `FATALIS_TABLE`, `fatalisMarteau(t, angle)`,
  `villageois(g)` (figurants du village). Type `TenueDD` = Tenue4 + `objetD/objetG`.
- Objets `src/t4/ObjetsDoomsday.tsx` : `Vaisseau {t, rampe, poussee, trains}`, `Banderole`, `Calendrier {k}`, `PhotoVictor`, `Tele {allumee, ecran}`,
  `BolRamen {vapeur}`, `NouillesVol {de, vers, k, enroule, axe}`, `EclairVert`, `EclairVertProche`, `ApparitionFatalis {k}`, `CarteMembre`,
  `Smartphone {lumiere}` ; accessoires `src/t4/AccessoiresDoomsday.tsx` (`Marteau` en `cadre="libre"` pour le marteau qui vole, `ChaussureGeante`
  posée au sol, `Hachimaki`, `Badge`…).
- Lieux `src/t4/LieuxDoomsday.tsx` : `LIEUX_DD.ddVillage` (`VillageDD` : `vaisseau`, `vaisseauY`, `rampe`, `poussee`, `banderole`, `table`,
  `heure`, `porte`, `lanternes`, `orage`, `apparition`) et `LIEUX_DD.ddMaison` (`MaisonDD` : `tele`, `ecran`, `calendrier`, `capeChaise`, `ramen`,
  `soir`) ; repères `DD.village`, `DD.maison` ; lumières `ECL_DD.jour`, `ECL_DD.soir`, `ECL_DD.maison`, `vertDD(k)` (ciel bleu → vert, k = 0…1).
  Monter le lieu comme `TestDoomsday` : `<group position={O}><VillageDD t … /></group>` + `<Eclairage4 amb="jour" {...ecl} cible sujets … />`.
- Voix : `PATH=/opt/homebrew/bin:$PATH ../../outils/python/.venv/bin/python outils/voix_episode.py episodes/a49-doomsday`, puis contrôle
  mlx-whisper ligne par ligne (« Doomsday », « Avengers », « Fatalis », « Riku », « Hulk » bien dits ? sinon ajuster `prononcer`, refaire la prise).
  Si une prise sonne faux ou qu'un mot reste mal dit après deux essais, me le dire (ne pas changer de voix).

## Règles de mise en scène (non négociables)
Personne n'est jamais statique (`PersoVif4`, humeur par plan ; `VIF.souffle` pendant un geste précis) ; tout geste = anticipation / action du
corps entier / impact / suivi ; caméra déjà en mouvement à la 1re image ; **un plan par membre de phrase dans l'action (~1 s), 0,5-0,8 s sur
les énumérations comiques (« Refusé. »), 1,5-3 s dans l'émotion** (la télé, « Victor. », la chute) ; une couleur dominante franche par plan
(bleu ciel du matin, rouge des rideaux et du temple, **vert** dès que Fatalis est là, or chaud du soir et de la cuisine) ; gros plan à ~10
unités fov 32 ; aucun bras ni objet devant un visage en gros plan ; aucun visage brûlé ; **le narrateur parle seul** : bouches fermées, sauf
le grand-père sur les phrases que Riku cite de lui (ligne 7 « Il a bien grandi… », ligne 12 « Victor. », ligne 14 entière) : `parle` =
énergie de `bouche.json` pendant ces mots. **Les gags se lisent sans le son** : tampons « REFUSÉ » / « PRISE », badge lisible, baskets
géantes, louche, horloge, cape sur la chaise.

**Textes à l'écran** (en plus des sous-titres jaunes de la chaîne, mots jaunes : Avengers, fin du monde, Doomsday, Fatalis, nouilles, refusé,
prise, visiteur, Victor, douze minutes, dîner) : gros tampons de travers, en haut du cadre, jamais sur un visage, 0,6 s, entrée en « claque »
(échelle 1,6 → 1 en 3 images, secousse) : **« REFUSÉ »** rouge (lignes 2 et 3), **« PRISE ! »** vert (ligne 4) ; **« RIKU · 14 ANS »** blanc
(ligne 5) ; **« 18 DÉCEMBRE »** (ligne 1) ; **« 9 H 12 »** (ligne 16). Police Outfit Black, contour noir épais.

## Plans (≈ 62 ; les temps viennent de la voix ; `M()` veut le token exact de `mots.json` — vérifie « dix-huit », « l'audition », « s'est »)

### Ligne 0 — « Dans ce monde, avant chaque fin du monde, les Avengers viennent recruter dans les villages. » (accroche)
- **0a** `M(0,"Dans")` — **image 0 = la promesse** : contre-plongée depuis la place (vue `atterrissage` : de [9, 2.2, 22] → [7, 2.0, 18]),
  le vaisseau noir descend au-dessus du temple (`vaisseauY` 16 → 6 sur le plan, `poussee` 1, `rampe` 0, `trains` 0,4), flammes bleues,
  pins qui ploient (léger), éclats de lumière bleue. Dominante : bleu ciel + noir du vaisseau.
- **0b** `M(0,"avant")` — contrechamp : 4 villageois (`villageois(0…3)`) qui lèvent la tête, cheveux et tuniques soufflés (couche `vif`
  `nerveux`), caméra qui monte. Ombre du vaisseau qui passe sur eux (un `OmbreSeule`/plan sombre qui glisse, ou baisse de `force` 0,7).
- **0c** `M(0,"Avengers")` — le vaisseau se pose (`vaisseauY` 2 → 0 en 0,3 s, secousse caméra 0,15, poussière `Poussiere5` aux trains),
  la rampe s'ouvre (`rampe` 0 → 1 en 0,6 s, lumière chaude de la soute).
- **0d** `M(0,"recruter")` — plan large `place-large` (de [14, 13, 28]) : banderole « ON RECRUTE POUR LA FIN DU MONDE » au-dessus de la
  file (8 villageois, `DD.village.file`, petits pas sur place), Thor debout derrière la table « AUDITIONS » (`DD.village.table`), caméra qui
  recule et monte. Tenir jusqu'à la fin de la ligne.

### Ligne 1 — « Et la prochaine, c'était le dix-huit décembre. Doomsday. Le jour où Docteur Fatalis attaque. »
- **1a** `L(1)` — `ddMaison`, vue `calendrier` (jour : `soir: false`) : travelling lent vers le calendrier ; `calendrier` k : 0 jusqu'à
  « dix-huit », puis 0 → 0,8 pendant « dix-huit décembre » (le feutre vert entoure le 18), 0,8 → 1 sur « Doomsday » (« DOOMSDAY ! »
  griffonné). Texte « 18 DÉCEMBRE ».
- **1b** `M(1,"Le")` (2e phrase) — vue `ciel-apparition` (`vertDD(1)`, `orage` 1, `apparition` 0 → 1 sur 1,2 s) : la silhouette de Fatalis
  se dessine au-dessus du temple, deux éclairs verts sur « attaque » ; deux villageois au premier plan reculent (`recul`). Dominante verte.
  C'est une **image d'annonce** (le ciel redevient bleu au plan suivant : pas de transition).

### Ligne 2 — « Le marchand de ramen a passé l'audition. Son pouvoir : lancer des nouilles. Refusé. »
- **2a** `L(2)` — l'échoppe (vue `ramen-nouilles` élargie : de [-6, 6, 20]) : le marchand (`RAMEN`, `DD.village.marchand`) salue
  profondément derrière son comptoir, Thor (`THOR` + `marteauThor(-90)`) devant, bras croisés (`pose("brasCroises")`) ; vapeur de la marmite.
- **2b** `M(2,"lancer")` — le lancer, corps entier : anticipation (il plonge les deux mains dans la marmite, 0,3 s), il lance par-dessus
  l'épaule (`lancerRoc` de Anim4 adapté, sans rocher), `NouillesVol` de la main droite (`repereMain4(propsVif…)`) vers le manche du marteau
  de Thor (repère de sa main droite, `axe` = axe du manche) : `k` 0 → 1 en 0,45 s puis `enroule` 0 → 1 en 0,35 s. Whoosh.
- **2c** `M(2,"Refusé")` — gros plan Thor (fov 32, 10 unités) : il lève les yeux vers son marteau couvert de nouilles, expression `mepris`
  (sourcil levé), un brin qui pend et goutte. Tampon **« REFUSÉ »** rouge. 0,8 s.

### Ligne 3 — « Le chef du village a juré qu'il savait voler. Il a sauté du toit du temple. Refusé. Et plâtré. »
- **3a** `L(3)` — le chef (`CHEF`) debout sur le bord du toit du temple (`DD.village.bordToit`, debout sur le toit à y ≈ 9 : vérifier qu'il ne
  flotte pas, sinon le poser sur le faîtage de l'auvent), poing sur le cœur puis bras écartés, `fier`, contre-plongée (vue `temple-saut`).
  Villageois en bas qui regardent (2-3, flous).
- **3b** `M(3,"sauté")` — il saute : genoux pliés (anticipation 0,3 s), bond, bras qui battent comme des ailes (cycle 4 Hz), une demi-seconde
  de flottement comique, puis chute nette (caméra fixe, il sort du cadre par le bas).
- **3c** `M(3,"Refusé")` — au pied du temple : nuage de poussière (`Poussiere5`) et une sandale qui retombe ; tampon **« REFUSÉ »**. 0,6 s.
- **3d** `M(3,"plâtré")` — vue `chef-platre` : `CHEF_PLATRE` + `bequilleChef()`, il clopine vers la caméra (marche raide, jambe plâtrée tendue),
  `douleur`, signature « Courage ! » sur le plâtre lisible. Bras en écharpe : `brasD [18, -12, 80, 80]` (plus haut, l'avant-bras cache le visage).

### Ligne 4 — « Ma mère a crié sur Hulk parce qu'il n'avait pas enlevé ses chaussures. Hulk s'est excusé. Elle est prise. »
- **4a** `L(4)` — vue `seuil-hulk` (de [9.5, 6.4, 0.5], `porte` 1) : la mère dans l'encadrement de sa porte (`DD.village.porte`), petite,
  louche pointée vers le haut, bouche ouverte (`colere` ; `parle` ≈ 0,6 oscillant : elle crie, on ne l'entend pas), Hulk immense devant
  (`HULK`, dos voûté, tête rentrée, `cou` +20). Couleur : rouge prune de la mère contre le vert de Hulk.
- **4b** `M(4,"chaussures")` — insert bas, au ras du sol : les deux baskets géantes sur le seuil, la louche qui tape dessus deux fois (tic tic).
- **4c** `M(4,"Hulk",0,1)` (2e « Hulk ») — Hulk penaud (`triste`, `HULK_DECHAUSSE`), il retire la basket droite sur un pied, sautille pour
  garder l'équilibre, la pose bien rangée à côté de l'autre (`ChaussureGeante` posée au sol, échelle 1,75).
- **4d** `M(4,"prise")` — la mère, **bras croisés** (`pose("brasCroises")`, louche dans la main droite : vérifier qu'elle ne traverse pas le
  torse ; sinon louche à la ceinture), menton levé, satisfaite (`sourire`) ; tampon **« PRISE ! »** vert. 0,8 s.
  *(« Poings sur les hanches » n'a pas de pose validée dans le rig : les bras croisés lisent la même autorité.)*

### Ligne 5 — « Moi, c'est Riku. Quatorze ans. Aucun pouvoir. Ils m'ont donné un badge « visiteur ». »
- **5a** `L(5)` — vue `riku-badge` (gros plan, Riku `RIKU`, sans badge encore), Riku de face, petit salut de la main ; texte « RIKU · 14 ANS ».
- **5b** `M(5,"Aucun")` — gag : Riku tend la main en avant comme pour un pouvoir (pose de lancer `lancerLumiere` paume, mais rien ne sort) ;
  une feuille tombe devant lui. Silence de bruitage 0,3 s puis un petit « pfft ».
- **5c** `M(5,"badge")` — Thor (bord du cadre, seule sa main) lui colle le badge sur la poitrine : passage à `RIKU_BADGE` à l'instant du contact ;
  puis extra `riku-badge-gp` : Riku baisse les yeux sur le badge (`triste`), épaules qui tombent. Le mot « VISITEUR » doit se lire. 1,2 s.

### Ligne 6 — « Et ma mère est partie s'entraîner avec les Avengers. Avec sa louche. »
- **6a** `L(6)` — vue `entrainement` (place, `MERE_SPORT` + `loucheMere`) : la mère fait des pompes de bras / coups de louche dans le vide
  (`cles` : garde, coup, garde ; 2 coups), Thor et Hulk (`HULK`) à côté l'imitent, en retard ; Riku au fond, assis sur une marche du temple.
- **6b** `M(6,"Avec",0,1)` — gros plan mère louche brandie (extra `mere-louche-levee`, bras levé du côté opposé à la caméra), regard `determine`,
  éclat sur la louche (`EclairClaque` de la bibliothèque, petit). Contrechamp 0,5 s : Thor et Hulk se regardent.

### Ligne 7 — « Le soir, à la télé, on voyait Fatalis. Mon grand-père a souri : « Il a bien grandi, le petit Victor. » Je n'ai pas fait attention. » (émotion, l'indice)
- **7a** `L(7)` — vue `tele-ecran` : l'écran « FLASH INFO / DOOMSDAY : DEMAIN », masque de Fatalis ; légère poussée. Lueur verte.
- **7b** `M(7,"Mon")` — vue `salon-gp` : le grand-père agenouillé sur son coussin (`pose("aGenoux")` posé à y 0,42), éclairé vert par la télé,
  il sourit doucement (`sourire`), `parle` sur « Il a bien grandi, le petit Victor » (bouche du grand-père sur la voix).
- **7c** `M(7,"Victor")` — **l'indice, 1,6 s, net** : vue `photo-gp` (la photo sur le meuble à côté de la télé : grand-père jeune et enfant en
  sweat vert), travelling lent, lueur verte de la télé qui balaie le verre. Aucun texte.
- **7d** `M(7,"Je")` — Riku sur son coussin (`DD.maison.coussinRiku`), tête penchée sur son téléphone (`Smartphone lumiere 1,2` en `objetD`,
  bras `[40, -10, 100, 60]`, visage éclairé bleu), le grand-père flou derrière. Notification « clic ».

### Ligne 8 — « Le dix-huit au matin, le ciel est devenu vert. »
- **8a** `L(8)` — vue `ciel-vert` (de [-14, 16, 34]) : `vertDD(k)` avec k 0 → 1 de `M(8,"ciel")` à la fin de la ligne (quantifié par
  `vertDD`), `orage` 0 → 1 en même temps, éclair vert sur « vert » ; les villageois de la file lèvent la tête. Tenir 1,5 s.

### Ligne 9 — « Fatalis est descendu sur la place. Thor a lancé son marteau. Fatalis l'a attrapé. Et il l'a gardé. » (action, ~1 s par plan)
Tout ce qui suit sur la place : **moitié sud de la place** (z 10 à 20) pour que le vaisseau reste derrière sans boucher (vue `fatalis-marteau`).
- **9a** `L(9)` — Fatalis (`fatalis(t, {yeux: 1})`) descend du ciel debout, cape qui flotte (rien d'animé dans la cape : il descend lentement,
  y 22 → 0 en 1,2 s), atterrit en (−2, 0, 13) : un genou, poussière, anneau d'impact, dalles fissurées (`Anneau5`, `Poussiere5`). Contre-plongée.
- **9b** `M(9,"Thor")` — Thor (5, 0, 19) lance son marteau : anticipation (bras en arrière, torsion), lancer (`lancerTerre` `frappe` adapté),
  le marteau (`Marteau cadre="libre"`, lueur 1) vole vers Fatalis avec des éclairs bleus et une traînée (whoosh).
- **9c** `M(9,"attrapé")` — insert : la main gantée de Fatalis attrape le manche (extra `fatalis-attrape`), choc, ses pieds glissent de 0,3 en
  arrière, onde. Secousse caméra.
- **9d** `M(9,"gardé")` — gros plan Thor bouche bée (`choque`), main encore tendue, vide ; puis 0,4 s Fatalis qui pose le marteau sur son épaule.

### Ligne 10 — « Ma mère a levé sa louche. Les Avengers ont reculé. Fatalis aussi. Un peu. »
- **10a** `L(10)` — vue `louche-recul` : la mère (`MERE_SPORT`) avance et lève la louche (bras du côté opposé à la caméra), `colere`.
- **10b** `M(10,"reculé")` — Thor et Hulk reculent d'un pas ensemble (`recul`), mains levées.
- **10c** `M(10,"aussi")` — Fatalis recule aussi (un pas).
- **10d** `M(10,"peu")` — insert ras du sol : la botte d'acier de Fatalis recule de 10 cm, petit crissement. 0,6 s.

### Ligne 11 — « Moi, je n'avais pas de pouvoir. Alors j'ai couru chercher mon grand-père. »
- **11a** `L(11)` — Riku caché derrière le comptoir de l'échoppe, yeux qui dépassent (`peur`), ciel vert.
- **11b** `M(11,"couru")` — vue `ruelle-course` en **caméra qui suit** (`suivi`, 11-13 unités devant lui, il court vers la caméra, `pose("courir")`),
  guirlandes de lanternes qui défilent au-dessus, éclair vert au fond.

### Ligne 12 — « Il est arrivé en sandales, au milieu de la place. Il a regardé Fatalis. Et il a dit : « Victor. » »
- **12a** `L(12)` — insert : les sandales du grand-père qui avancent sur les dalles (pas lents, « flap flap »), caméra au ras du sol.
- **12b** `M(12,"milieu")` — **plan de couverture** (vue `gp-face-fatalis`) : le grand-père minuscule (1,5, 0, 19), de dos/3/4, face à Fatalis
  immense (−0,5, 0, 13) ; Thor, Hulk et la mère sur les côtés, reculés. Caméra basse qui monte lentement.
- **12c** `M(12,"regardé")` — gros plan grand-père, calme absolu (`neutre`, yeux mi-clos), il lève les yeux.
- **12d** `M(12,"Victor")` — même gros plan, **il le dit** (`parle`), texte « VICTOR. » ; la musique s'arrête net sur le mot (voir Son).

### Ligne 13 — « Fatalis s'est arrêté net. »
- **13a** `L(13)` — gros plan du masque (extra `fatalis-gp`, fov 26-32, ≥ 10 unités), **immobile** (couche vivante coupée : `vif` 0 ; seule la
  cape bouge au vent), les fentes vertes qui baissent d'intensité (`yeux` 1 → 0,5). Tenir 1,4 s. Vent seul.

### Ligne 14 — « « Victor, ta mère ne serait pas fière de toi. Rentre. Et range ta cape. » »
- **14a** `L(14)` — vue `gp-gronde` (le grand-père de face, Fatalis hors champ) : il agite l'index comme à un enfant (bras gauche à ~70° devant,
  doigt pointé, petits coups de poignet ; ne pas cacher le visage : bras côté opposé à la caméra, plus bas que dans la vue), `determine`, `parle`.
- **14b** `M(14,"Rentre")` — contrechamp : Fatalis baisse un peu la tête (extra `fatalis-tete-basse`), épaules qui tombent.
- **14c** `M(14,"range")` — Fatalis ramène sa cape devant lui des deux mains, gêné ; derrière, Thor et Hulk se regardent (`surpris`).

### Ligne 15 — « Fatalis a baissé la tête. Il a rendu le marteau. Et il est parti. »
- **15a** `L(15)` — Fatalis tête basse (`cou` +26), plan moyen.
- **15b** `M(15,"rendu")` — il tend le marteau à Thor, manche en avant ; Thor le prend du bout des doigts.
- **15c** `M(15,"parti")` — large : Fatalis s'éloigne vers le portique (`marcheLasse`), cape qui traîne, sous le ciel vert ; le grand-père de dos
  au premier plan, mains dans le dos. `orage` qui commence à baisser.

### Ligne 16 — « La fin du monde a duré douze minutes. »
- **16a** `L(16)` — vue `horloge` (élargir un peu : de [9.0, 8.4, -6]) : les aiguilles filent de 9 h 00 à 9 h 12 (`heure` 9 → 9,2 sur la ligne),
  texte « 9 H 12 » sur « douze minutes » ; le ciel derrière repasse au bleu (`vertDD` 1 → 0).
- **16b** (dernier tiers) — large de la place qui reprend vie au soleil : villageois qui se relèvent, la file qui se reforme.

### Ligne 17 — « Le soir, les Avengers ont voulu recruter mon grand-père. Il a dit non. Il avait un dîner. »
- **17a** `L(17)` — vue `seuil-soir` (`ECL_DD.soir`, `lanternes` 1, `porte` 0,6) : Thor tend la carte de membre (`THOR_CARTE`, carte lisible),
  Hulk tient ses baskets à la main (rappel du gag : `HULK_DECHAUSSE` ou pieds nus + `ChaussureGeante` au sol), la mère derrière eux.
- **17b** `M(17,"non")` — gros plan grand-père dans l'encadrement : petit non de la tête, sourire paisible.
- **17c** `M(17,"dîner")` — il fait coulisser la porte (`porte` 0,6 → 0 en 0,4 s, « coulisse ») ; Thor reste la carte tendue devant la porte fermée.

### Ligne 18 — « Avec Victor. » (la chute)
- **18a** `L(18) - 0.15` — vue `cuisine-fatalis` (`ddMaison`, `capeChaise`, `ramen`) **reprise de 3/4 arrière** pour que la cape sur la chaise se
  lise : caméra ≈ [8.6, 5.4, 6.2] → [5.4, 3.2, 1.2] (dans la pièce : z < 6,8) : Fatalis de dos (`FATALIS_TABLE`, `pose("assis")` : **vérifier la
  hauteur sur la chaise** (assise à `DD.maison.hSiege` 1,5) et corriger `pos[1]` à l'œil ; aucun pied dans le sol), qui mange (bras droit
  qui monte au masque et redescend, baguettes), la cape verte drapée sur le dossier, la mère (`MERE`) qui lui sert un 2e bol en souriant, le
  grand-père assis en face (`chaiseFace`), Riku dans l'encadrement de la porte, bouche ouverte (gag de fin). **Lumière** : le dos de Fatalis
  sortait noir sur la fiche (`fatalis-dos-table`) → ajouter un `Point` chaud derrière la caméra (i ≈ 12, portée 8) et passer Fatalis dans
  `sujets`.
- Tenir **1,2 s après la fin du mot « Victor »**, puis **noir sec 0,4 s** (surimpression noire, pas de scène vide) et fin. **Pas de
  `CartonFin`** (épisode unique). Pas de texte de fin.

**Couverture** (pour `meta.json`, `couverture.image_s`) : instant du plan 12b (le grand-père en sandales face à Fatalis) ; texte de couverture
« MON GRAND-PÈRE CONNAÎT LE MÉCHANT » (à mettre par Sacha dans TikTok, l'API ne le fait pas).

## Son
**Musique originale** (règle de la chaîne quand la vidéo part en publication automatique, `chaines/anime-cube/CLAUDE.md`) : copier
`episodes/a29-deuxieme-vie-p2/musique_dv2.py` vers `episodes/a49-doomsday/musique_dd.py` (même son d'arpège rêveur ~92 bpm, **autre grille, autre mélodie**, aucune suite
de 4 notes reprise de « Numbers » ni de musique Marvel ; jamais d'extrait du film). Grille proposée : **la mineur** — Am9 | Fmaj7 | Dm9 | E7sus4→E7.
Structure calée sur la voix :
| lignes | ambiance |
|---|---|
| 0-1 | arpège + grosse caisse épique (atterrissage), nappe sur l'apparition |
| 2-6 | arpège sautillant, pizzicati ; **un temps de silence sur chaque tampon** (« Refusé », « Refusé », « prise ») puis reprise |
| 7 | arpège seul, doux, filtré (la télé) |
| 8-11 | tension : basse, grosse caisse, charleston, arpège sombre (passe-bas) |
| 12 | baisse progressive ; **coupure nette sur « Victor. »** (fin du mot), silence musical sur toute la ligne 13 |
| 14-16 | reprise douce, nappe chaude ; montée légère sur « douze minutes » (ciel bleu) |
| 17 | arpège tendre, clair |
| 18 | **silence avant « Avec »**, un accord résolu (Am9 → A) sur « Victor », queue de réverbe sur le noir |
Niveaux comme a29 (réglage du 19/12) : musique −10 dB sous la narration, +6 dB dans les silences de plus de 0,4 s. Aperçu voix + musique :
`out/t4/doomsday/musique-apercu.mp3`.
**Bruitages** (`feuille.py` → `musique.json` → `../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a49-doomsday`, comme
a34 ; bruitages ×0,45 sous la voix) : `moteur` (vaisseau, 0a-0c, grave), `impact` + `tremble` (atterrissage), `coulisse` (rampe, porte du 17c),
`foule` murmure / oh (file, villageois), `bouillir` (marmite), `whoosh` (nouilles, marteau, saut), `tampon` + `ding` (REFUSÉ, PRISE), `boing`
(battements d'ailes du chef), `chute` + `impact` (chef), `bois` ×2 (louche sur les baskets), `foudre` (éclairs verts, ciel), `ombre` (apparition),
`roche` (impact de Fatalis), `prise` (attrape du marteau), `raclement` (botte qui recule), `clic` (téléphone), `tictac` accéléré (horloge 16a),
`clochettes` (ciel qui redevient bleu), vent (ambiance `rue` basse) pendant 12d-13a. **Aucun rire** prévu ; s'il en faut un (foule au 2c),
voix de Sacha uniquement (règle).

## Contrôles et livrables (à me renvoyer)
1. Après la voix : durée totale (≥ 61 s ; viser 82-86 s), lignes refaites, transcription mlx-whisper des noms propres.
2. Relecture : `RelectureDoomsday`, 3 instants par plan → planches `out/t4/doomsday/relecture-*.jpg` (+ `outils/brulures.py`,
   `outils/controle_images.py` sur le rendu complet : images noires/NaN, `outils/planche_rythme.py`). Corrige toi-même avant de rendre :
   visages lisibles (vert : `vertDD` garde un débouchage frontal), rien qui traverse (louche, marteau, béquille, baskets), personne de statique.
3. Rendu `out/t4/doomsday/doomsday-v1.mp4`, `loudnorm` −14 LUFS ; `--concurrency=1` si la place est lourde (sinon 2, en surveillant les
   images en mosaïque). Planche de couverture : still du plan 12b sans sous-titres.
Renvoie : chemins, durée, nombre de plans, écarts au plan et doutes. Pas de code ni de journaux. Vide `$TMPDIR/remotion-webpack-bundle-*`
après chaque rendu ; disque : arrête-toi sous 5 Go. Jamais de `npm install` ; aucun fichier d'une autre série modifié.

## Pièges qui s'appliquent (relevés sur les vues de contrôle du 20/12)
- **Caméras de la place** : |x| > 21 = dans une maison (sauf la ruelle est, z 4 → 12) ; z > 29 = dans les maisons de la rue sud ; le vaisseau
  occupe x ±10, z −19 → +9 (une caméra dedans sort noire : c'était la vue `chef-platre` d'origine) ; les **mâts de la banderole** (x ±5,65,
  z 13,5) se plantent devant l'objectif des plans de l'échoppe et de la file (`banderole: false` si besoin dès la ligne 8) ; la guirlande sud
  est à y 9,4 (z 21-22), la nord à y 7,6 (z −16/−18) : une caméra à y 6-9 près d'elles a une lanterne plein cadre.
- **Maison** : pièce x ±10, z ±7 : une caméra à z > 6,8 est dehors (image brune) ; la fenêtre du salon est au fond (z −7).
- **Vert** : sous `vertDD(1)` les tenues sombres (Fatalis, haori du grand-père) bouchent : `forcePerso` 1,3-1,5 et `sujets` sur chaque visage.
- Gros plan : ≥ 10 unités, fov 32 ; Hulk (taille 1,75) et Fatalis (1,2) se cadrent avec leur `taille` (centre de la tête à 4,7 × taille).
- `M(i, "mot")` = token exact, casse comprise ; « Hulk » apparaît deux fois ligne 4 (`n` = 1 pour le second), « Fatalis » plusieurs fois lignes 9-10.
