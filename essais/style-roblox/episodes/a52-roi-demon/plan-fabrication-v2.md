# « Le Roi Démon » partie 1 (a52) — plan v2 : compositions et caméra (22/12/2026)

Retour de Sacha sur la v4 : « on voit la tête du personnage principal zoomer, c'est tout », « trop statique, la vidéo change presque
pas », « les scènes se déplacent par les compositions, transitionnées avec la caméra ; on peut faire des cuts mais le must c'est la
caméra », « les personnages doivent plus bouger… leur bouche ne bouge même pas ». Grammaire tirée de l'original et de Moussa City :
`../../../../docs/veille/2026-12-22-compositions.md` (§2 types de plan, §6 les 12 recettes de transition R1…R12, §7 règles).

**Ce qui ne change pas** : voix (`voice.mp3`, `lignes.json`, `mots.json`, `bouche.json`), musique, sous-titres (temps), personnages,
décors (`LieuxRoiDemon.tsx`, lieux `rdClasse`, `rdRue`, `rdEscrime`, `rdCantine`, `rdPhoto`, `rdParvis`, `rdStatue`, `rdPasse`),
objets, 120 i/s → 60 i/s flou, règles de la v1 (`plan-fabrication.md` §Règles 1, 4, 5, 6, 7) et toutes les corrections de traversées
de la v4 (meubles à l'échelle, foules espacées, mains jamais dans un visage).

## Règles v2 (chiffrées, contrôlées sur la planche)
1. **Tête seule ≤ 20 % des plans**, jamais deux de suite, toujours avec un changement dans le plan. **≥ 25 % des plans à 2 personnages
   ou plus** (amorce, étagés en profondeur, plan large). **3 couches de profondeur** (premier plan flou, sujet, fond) sur la moitié des plans.
2. **Caméra par images clés** : un plan peut contenir un vrai trajet (`cles: [{t, de, vers, fov}]`, `easeInOutCubic`, petit dépassement
   à l'arrivée). Caméra fixe < 10 % du temps. **≥ 9 transitions par la caméra** (marquées ⟶ ci-dessous) ; entre elles, coupes sèches
   avec changement d'axe ≥ 30° et d'échelle.
3. **Chaque plan a une action du corps entier** (marche, se retourne, sursaute, se lève, recule, tombe) ; personne n'est figé, même en fond.
4. **Bouches** : tout personnage qui parle dans le plan a `qui` branché ; la bouche alterne 2 à 3 formes (fermée, entrouverte, ouverte)
   4 à 6 fois/s sur les syllabes, se ferme dans les trous, hauteur ouverte ≈ 1/3 de la largeur ; tout le corps sursaute sur un cri.
   **Haru parle face caméra dans la scène 2** (« Moi, c'est Haru… en sixième » : c'est sa voix, bouche synchro) ; ailleurs sa narration
   est off, bouche fermée mais expression qui change.
5. Le centre symétrique est réservé à l'épée sacrée (et à la statue), toujours en contre-plongée.

## Scènes (t en s ; ⟶ = transition par la caméra ; ✂ = coupe ; R = recette de `2026-12-22-compositions.md` §6)

### S1 — Ouverture (0,00 → 9,21)
- **1A** 0,00-3,57 « Dans ce monde, tous les cinq cents ans, le Roi Démon renaît. » — Classe, vue de côté depuis l'allée. Couche 1 :
  dos et épaule d'un élève flou en amorce à gauche ; couche 2 : Haru à son pupitre du fond, tiers bas droit ; couche 3 : sur le mur
  derrière lui, **l'ombre cornue énorme** qui occupe le tiers haut. Caméra : travelling latéral lent + légère montée (grue) ; Haru relève
  la tête et s'étire (corps entier) ; sur « renaît », les yeux rouges de l'ombre s'allument. (Remplace les plans 1 et 2 : plus de gros plan.)
- ⟶ R9 **balayage** vers la fenêtre (0,3 s, un montant de fenêtre passe devant l'objectif), coupe cachée dans le balayage.
- **1B** 3,57-5,36 « Et un héros naît pour le tuer. » — R1 **grue le long de l'épée sacrée** : départ sur le soleil derrière la garde
  (contre-plongée centrée, symétrique), descente le long de la lame jusqu'au socle ; en bas, des paladins entrent dans le cadre et
  s'agenouillent.
- ✂ flash rouge.
- **1C** 5,36-8,10 « Le dernier Roi Démon a brûlé la moitié du monde. » — Passé. Couche 1 : toits en flammes au premier plan, des
  villageois traversent le cadre en courant ; R8 **recul et montée** qui révèle le Roi Démon géant derrière, braises qui montent.
- **1D** 8,10-9,21 silence — R7 inverse : **avancée express** dans le visage du géant jusqu'à ses deux yeux rouges qui s'allument et
  remplissent l'écran.
- ⟶ R3 **raccord d'objet** : les deux yeux rouges du géant → les deux yeux de Haru **au même endroit de l'écran**.

### S2 — Haru se présente (9,21 → 13,57) : un seul plan
- **2A/2B** 9,21-13,57 « Moi, c'est Haru. Je suis le Roi Démon. Je suis aussi en sixième. » — Départ très gros plan des yeux de Haru
  (raccord) ; R8 **recul continu** : visage → buste (il parle, bouche synchro, sourcil qui monte) → la caméra recule le long de l'allée
  centrale de la classe (lignes directrices des pupitres), des têtes d'élèves passent en amorce, jusqu'au prof de dos au tableau au
  premier plan ; sur « sixième », Haru minuscule au fond lève une main molle. Sur « Roi Démon », l'ombre de sa main sur le pupitre
  prend des griffes une seconde.

### S3 — Les paladins (13,57 → 16,51)
- **3A** 13,57-14,97 « Si quelqu'un l'apprend, » — Rue, caméra basse qui **recule devant** un rang de paladins qui marche vers elle
  (comme l'original), étal ou lanterne en amorce qui défile.
- ✂
- **3B** 14,97-16,51 « tout le royaume viendra me chercher. » — **Deux plans de profondeur** : Haru net au premier plan (3/4, caché
  derrière un étal, il déglutit et se tasse), les paladins au fond qui tournent la tête d'un coup vers lui (ressort). Petite orbite.

### S4 — Un pour cent (16,51 → 22,93)
- **4A** 16,51-18,42 « Alors je garde mon pouvoir à un pour cent. » — Insert main sur le pupitre, étincelle rouge ; il serre le poing,
  fumée ; R2 **la caméra suit la fumée qui monte** jusqu'au visage de Haru de 3/4, voisin à lunettes flou en amorce.
- ✂
- **4B** 18,42-20,74 « Un pour cent, c'est déjà un problème. » — **Plan à deux** de face : Haru et son voisin. Le crayon casse, le
  pupitre craque, le voisin sursaute et s'écarte avec sa chaise (corps entier) ; Haru impassible. R5 orbite 25°.
- **4C** 20,74-22,93 « J'ai éternué en cours de maths. » — Plan moyen de côté, toute la rangée. Anticipation (tête en arrière, épaules
  qui montent) puis éternuement : **la caméra est soufflée en arrière avec l'onde** (recul rapide + secousse), feuilles qui volent vers
  l'objectif, voisins projetés, cheveux soufflés, la vitre éclate vers l'extérieur.
- ⟶ la caméra **continue son recul par la fenêtre brisée** (cadre dans le cadre) et pivote vers la montagne.

### S5 — La montagne (22,93 → 25,53)
- **5A** 22,93-24,45 « La montagne derrière l'école a perdu son » — Montagne par la fenêtre (montants en amorce), le sommet tranché glisse.
- **5B** 24,45-25,53 « sommet. » — Le sommet tombe, poussière ; ✂ contrechamp **depuis l'extérieur** : toute la classe collée à la
  fenêtre (cadre dans le cadre, 6 élèves bouche ouverte qui se poussent), Haru derrière regarde le plafond en sifflotant.

### S6 — Les chiens (25,53 → 28,05) : un seul plan
- **6A** « Tous les chiens de la ville s'inclinent quand je passe. » — **Travelling latéral bas** qui suit Haru qui marche en sautillant
  (cartable, mains dans les poches) ; au premier plan, 5 chiens défilent et s'aplatissent un à un à son passage ; des passants au fond
  s'arrêtent et regardent.

### S7 — L'escrime (28,05 → 32,98)
- **7A** 28,05-30,12 « Alors en cours d'épée, je perds exprès. » — **Plan large à deux, corps entiers** : le moqueur attaque, Haru en
  garde molle se laisse tomber en arrière ; R2 la caméra **suit l'épée de bois** qui tourne en l'air puis redescend vers Haru au sol.
- ✂ rafale (cuts voulus) **7B** 30,12-30,60 « Tous » : **plongée totale** sur le terrain, Haru à plat ventre (pion) ; **7C** 30,60-31,00
  « les » : Haru assis, l'épée lui retombe sur la tête ; **7D** 31,00-31,42 « matchs. » : Haru accroché à la barrière par les mains,
  pieds qui pendent.
- **7E** 31,42-32,98 (moqueur) « Son aura, c'est moins mille. » — **Trois couches** : Haru au sol de dos, flou, en amorce ; le moqueur
  net qui parle (bouche synchro) et pointe ; deux copains derrière qui se tordent de rire (corps entier).

### S8 — Le bulletin (32,98 → 37,32)
- **8A** 32,98-37,32 « Mon prof a écrit sur mon bulletin : Aucun pouvoir. Aucun avenir. » — Insert : la plume rouge écrit (main du
  prof) ; le prof tend le bulletin ; R2 **la caméra suit le bulletin** jusqu'aux mains de Haru, puis le bulletin baisse et révèle Haru
  qui le lit, un sourcil qui monte. Coup de zoom sur « Aucun ». Sous-titre au-dessus du bulletin.

### S9 — La cantine (37,32 → 57,21)
- **9A** 37,32-39,77 « Seule Aiko s'assoit avec moi à la cantine. » — R4 **arc d'approche** : départ large et bas sur la terrasse
  (autres tables d'élèves en amorce, arbre), travelling latéral et avancée jusqu'au bout de banc où Haru mange seul ; Aiko **traverse le
  cadre** en sautillant, enjambe le banc et s'assoit (rebond).
- ✂
- **9B** 39,77-42,41 « Elle me donne toujours la moitié de sa boule de riz. » — Insert : les mains d'Aiko cassent la boule ; R2 **la
  caméra suit la moitié tendue** jusqu'à la main de Haru et monte à son presque-sourire ; Aiko floue en amorce (par-dessus son épaule).
- **9C** 42,41-45,81 « Son père était paladin. Il est mort en combattant les démons. » — **Deux plans de profondeur** : Aiko au premier
  plan de 3/4 (sourire qui s'efface), Haru net derrière qui la regarde ; R5 orbite lente vers elle ; sur « démons », raccord insert de sa
  main qui serre la médaille.
- **9D** 45,81-48,35 « Aiko dit qu'un jour, elle fera payer les démons. » — **Plan large en contre-plongée** : Aiko bondit debout sur le
  banc, poing levé (corps entier, dépassement), l'arbre et le ciel derrière ; Haru à côté s'étouffe avec son riz et se tape la poitrine.
- **9E** 48,35-50,32 « Elle dit que les démons ont les yeux rouges. » — R11 **coup d'avancée** depuis le plan large jusqu'au très gros
  plan des yeux de Haru qui s'écarquillent (seule tête seule de la scène), goutte de sueur.
- **9F** 50,32-51,48 « Alors je porte des lunettes de soleil » — Haru chausse ses lunettes d'un geste sec (plan poitrine de 3/4, Aiko
  floue derrière).
- ⟶ R3 **raccord d'objet** : les lunettes → les mêmes lunettes au même endroit de l'écran sur la photo de classe.
- **9G** 51,48-53,64 « sur toutes les photos de classe. » — Photo : gradins, tout le monde sourit, Aiko fait un V et se penche sur Haru,
  un élève éternue (gag) ; R8 recul ; flash de l'appareil.
- **9H** 53,64-57,21 « Elle ne doit jamais savoir ce que je suis. » + silence — **De dos à deux** sur le banc face à la montagne
  (plan 12 de la grammaire) : Aiko rit et lui donne un coup d'épaule ; recul lent ; au sol, l'ombre de Haru prend des cornes puis
  redevient normale (le décor raconte).

### S10 — Tenzo arrive (57,21 → 64,20)
- **10A** 57,21-59,52 « Puis le Grand Prêtre Tenzo est venu à l'école, » — **Procession vers la caméra** : Tenzo avance entre deux rangs
  de paladins, la caméra recule devant lui ; des élèves en amorce de chaque côté tournent la tête.
- **10B** 59,52-60,83 « avec l'épée sacrée. » — Caméra au ras du sol, socle au premier plan : Tenzo plante l'épée, onde de poussière
  vers l'objectif, élèves qui reculent.
- ✂
- **10C** 60,83-62,70 « C'est lui qui a mis fin à la guerre des démons. » — R1 **grue le long de la statue** (centrée, contre-plongée),
  de l'épée levée jusqu'au pied, où des enfants déposent des fleurs.
- **10D** 62,70-64,20 « Toute la ville l'adore. » — **Foule en trois couches** : pétales au premier plan, foule qui acclame (bras levés),
  Tenzo au fond qui salue.

### S11 — La menace (64,20 → 72,15)
- **11A** 64,20-66,40 (Tenzo) « Le Roi Démon est dans cette école. » — **Par-dessus les épaules** des élèves (dos flous en amorce),
  Tenzo parle (bouche synchro), le sourire s'efface ; R5 orbite lente, coup de zoom sur « école ».
- **11B** 66,40-70,40 (Tenzo) « Quand on le trouvera, on le brûlera. Lui, et tous ceux qui l'ont caché. » — **L'épée sacrée en amorce**
  devant le rang d'élèves en diagonale (composition de l'original 66 s) ; Tenzo marche le long du rang en parlant (traverse le cadre),
  un élève recule d'un pas ; sur « caché », ✂ **deux plans de profondeur** : Aiko devant qui serre sa médaille, Haru net derrière elle.
- **11C** 70,40-72,15 silence — Même axe, la caméra glisse d'Aiko à Haru (R12) : il regarde sa main, une étincelle rouge s'en échappe,
  il la cache dans sa manche ; avancée lente.

### S12 — L'épreuve (72,15 → 81,39)
- **12A** 72,15-75,43 « L'épée sacrée choisit le héros. Puis elle trouve le Roi Démon. » — R1 **grue le long de la lame** (centrée,
  contre-plongée) ; sur « Roi Démon », le reflet de Haru au loin apparaît dans le métal, puis la caméra descend jusqu'au socle et révèle
  la file d'élèves (Haru dedans).
- **12B** 75,43-78,01 « Tous les élèves ont fait la queue pour la toucher. » — **Plongée totale** sur la file en diagonale vers le socle,
  rotation lente de la caméra ; les élèves avancent d'un pas à chaque passage.
- ✂ rafale **12C** 78,01-79,63 « Elle est restée éteinte pour tout le monde. » — 3 coupes, 3 axes : un élève tire à deux mains et tombe
  en arrière ; une main, rien ; le moqueur grimace et secoue sa main.
- **12D** 79,63-81,39 silence — **De dos derrière Aiko** qui marche vers l'épée (par-dessus l'épaule), la file en amorce des deux côtés ;
  Haru dans la file tourne la tête.

### S13 — Le retournement (81,39 → 97,42)
- **13A** 81,39-85,20 « Puis Aiko l'a touchée. Elle s'est allumée comme le soleil. » + silence — Insert : sa main se referme sur la
  poignée (mise en scène simple de la v4) ; flash ; R8 **recul et montée** : Aiko soulève l'épée embrasée, cheveux soufflés, la caméra
  révèle tout le parvis baigné d'or, les élèves reculent, Tenzo sourit.
- **13B** 85,20-86,15 silence — Haru dans la foule, main en visière, élèves flous en amorce.
- **13C** 86,15-88,73 « Puis l'épée a tourné dans sa main, toute seule… » — R5 **orbite autour d'Aiko** pendant que l'épée pivote ;
  elle résiste de tout le corps, pieds qui glissent.
- **13D** 88,73-89,65 « et elle s'est pointée sur moi. » — **La pointe nette en amorce**, au bout de l'axe Haru net au loin ; coup de
  zoom vers lui.
- **13E** 89,65-92,07 silence — Champ-contrechamp **en plans étagés** (pas des têtes seules) : Haru devant / Aiko floue derrière ;
  Aiko devant / Tenzo derrière qui plisse les yeux ; très gros plan des yeux de Haru (dernière tête seule).
- **13F** 92,07-94,74 « Mon pouvoir a sauté à dix pour cent. » — **Contre-plongée large** : aura rouge, dalles qui se fendent, élèves
  qui reculent autour ; R8 recul ; sur « cent », il chausse ses lunettes.
- **13G** 94,74-97,42 (Aiko) « Haru… pourquoi elle te montre, toi ?! » — **Haru de dos en amorce** (lunettes), Aiko face à lui avec
  l'épée d'or tendue, qui parle (bouche synchro, sursaut sur « toi ?! ») ; recul lent final en grue (fin vue de loin).

## Bilan des règles (à vérifier sur la planche)
- Transitions par la caméra : 1A→1B, 1B, 1C, 1D→2, 2 (recul), 4A, 4C→5, 7A, 8A, 9A, 9B, 9F→9G, 10C, 12A, 13A, 13C, 13G = 17 (≥ 9).
- Têtes seules : 9E, 13E (une) = 2 sur ~45 plans.
