# « Dix pas » (a55) — plan de fabrication plan par plan (22/12/2026)

Script validé : `script.md`. Voix faite (`voice.mp3`, `lignes.json`, `mots.json` corrigé par `corriger_mots.py`, `bouche.json`), 133,8 s ; vidéo = 135,0 s (1,2 s de queue pour le dernier ballon). Musique montée : `musique.wav` (`musique_a55.py`). Indices de ligne = ceux de `lignes.json` (attention : « Pousse ! » = ligne 32, la dernière = 36).

Grammaire : `../../../../docs/veille/2026-12-22-compositions.md` (recettes R1…R12, §7) ; leçons de a52 v5 et a54 (`docs/episodes/a52-roi-demon.md`, `a54-main-vide.md`).

## Règles (contrôlées sur la planche)
1. **Tête seule ≤ 20 % des plans**, jamais deux de suite, toujours un changement dans le plan. **≥ 25 % des plans à 2 personnages ou plus.** **3 couches de profondeur** sur la moitié des plans. Centre symétrique réservé à **la porte** (objet de la règle), en contre-plongée.
2. **Caméra par images clés absolues** (`cles: [{t, de, vers, fov}]`, easeInOutCubic, petit dépassement à l'arrivée), jamais fixe plus de 10 % du temps. ⟶ = transition par la caméra (≥ 13 dans la vidéo) ; ✂ = coupe sèche, axe changé ≥ 30° et échelle changée.
3. **Animation « bouncy »** : personne n'est immobile ; tout mouvement dépasse puis se pose (`ressortT`) ; un geste du corps entier par phrase ; sursaut puis tassement sur un cri ; marches et courses qui sautillent ; `vif` ≥ 1,5.
4. **Bouches** : la voix est presque toute du narrateur (Nino, hors champ) : bouche de Nino FERMÉE pendant la narration, mais son expression change dans le plan. Les répliques à l'écran ont `qui` branché et bouche synchro (`bouche60`) : garde lignes 10, 21, 31 ; Timo lignes 27, 32. Ouverture lisible (≈ 1/3 de la largeur), fermée dans les silences, jamais figée ouverte sur un cri.
5. **Gestes fins en mise en scène simple** : jamais d'insert de main ; une main sur un objet = plan taille avec main et visage ; un objet lu = objet posé ; bras à côté du visage, jamais devant ; aucun poing ni objet près d'une tête ; aucun objet du premier plan qui coupe un visage.
6. **Sous-titres** : bande libre en bas (y ≈ 1 250-1 450 sur 1 920) sur chaque plan : visages et objets lus dans les 2/3 hauts. `st` par plan.
7. **Logique** : de la ville on voit la prairie (froide, grise) et les gens qui disparaissent au 10ᵉ pas (net, en une image : ni fumée, ni sang, ni douleur) ; de dehors, la ville, son mur et les dalles n'existent pas ; porte fermée = rien ; porte entrouverte = la fente seule, la ville dedans. Ballons et oiseaux passent par-dessus le mur et s'effacent en plein ciel. Le ballon rouge = ballon de jeu (jamais de foot).
8. **Couleurs** : ville chaude et colorée ; dehors vu de la ville froid et gris ; après « Onze. », prairie belle et lumineuse (lune argent, étoiles, lucioles) ; souvenir doré ; visages toujours éclairés de face (`eclAC`), sans voile coloré. `flouFond` défini sur tous les plans (0 = net ; 5 en gros plan).

## Plans (t en s)

### S1 — Le monde (0,00 → 20,85) · Sethron
- **1A** 0,00-2,95 « Dans ce monde, personne n'est jamais revenu de dehors. » — **1ʳᵉ image** : plongée verticale de très haut (y ≈ 380) sur la ville ronde, colorée, bondée, serrée dans son mur, au milieu de la prairie vide et grise à perte de vue. Fins nuages qui passent sous la caméra (premier plan). La caméra **tombe** vers la ville (y 380 → 110) avec un léger roulis (8°) ; foule instanciée qui grouille dans les rues. ⟶ R1 : la chute continue jusqu'à 1B.
- **1B** 2,95-3,70 « Un mur. » — Contre-plongée du mur depuis le pied, côté ville : le mur remplit le cadre, créneaux, fanions accrochés, un garde qui passe sur le chemin de ronde ; caméra qui monte le long du mur. ✂
- **1C** 3,70-4,45 « Une porte. » — **Contre-plongée symétrique centrée sur la grande porte fermée** (rue dans l'axe), deux gardes minuscules de part et d'autre, deux passants flous qui traversent en amorce ; avancée lente. ✂
- **1D** 4,45-5,70 « Et dix pas. » — Du haut du mur, plongée sur les **dix dalles blanches** dans l'herbe grise ; travelling avant le long des dalles, de la 1ʳᵉ à la 10ᵉ, au-delà la prairie vide. ✂
- **2A** 5,70-7,35 « Huit. Neuf. Dix. » — Chemin de ronde, **foule en amorce** (dos et têtes floues au premier plan, 3 à 4 personnes), un homme dans l'herbe avance dalle après dalle, pied posé sur chaque mot (8 à 5,77, 9 à 6,31, 10 à 6,95) ; **au 10ᵉ pas il disparaît net** (une image). La foule sursaute (ressort). Avancée lente par-dessus les épaules.
- **2B** 7,35-9,15 (silence) — Contrechamp sur la foule du chemin de ronde de 3/4 face (4 à 6 personnes, 2 rangs) : visages choqués, une mère cache les yeux de son enfant contre elle, un vieux enlève son chapeau ; caméra qui recule. ✂
- **3A** 9,15-11,00 « Au dixième pas, tu disparais. » — Rez-de-chaussée, dans la ville, **cadre dans le cadre** : la grande porte ouverte encadre les dalles et la prairie grise ; la 10ᵉ dalle au centre ; avancée lente vers la porte ; les gardes de chaque côté se préparent.
- **3B** 11,00-12,90 « Alors on referme la porte. Vite. » — Plan large de 3/4 : deux gardes poussent les battants de tout leur poids (corps penchés, pieds qui glissent) ; **claquement sur « Vite » (12,06)** : secousse de caméra, poussière qui tombe, les gardes rebondissent. ⟶ R9 : panoramique filé vers la droite le long du mur, la coupe se cache dans le flou.
- **4A** 12,90-15,70 « Ici, les appartements « vue sur mur » sont les plus chers. » — Façade collée au mur, vue de côté dans l'étroit (le mur en amorce d'un côté) : le couple ravi ouvre ses volets sur « vue » (14,04) : des briques à 20 cm, ils respirent à fond, comblés ; pancarte d'agence avec un prix énorme. Caméra : légère montée.
- **5A** 15,70-17,10 « On a perdu quatre mille ballons. » — Une rue : un enfant lâche son ballon ; ⟶ R2 la caméra suit le ballon qui monte au-dessus des toits et du mur ; il **s'efface en plein ciel** juste après le mur ; en bas, tout le quartier lève la tête et soupire (épaules qui tombent).
- **5B** 17,10-18,55 « Et quand il y en a un qui retombe, » — Ciel au-dessus du mur : un ballon **apparaît en plein ciel** et tombe dans la ville ; contre-plongée, des gens s'écartent ; il rebondit sur les pavés. ✂
- **5C** 18,55-20,85 « on le brûle. Sans regarder. C'est la règle. » — Place du feu, plan large : un garde, une main sur les yeux, jette le ballon au feu (flamme qui monte sur « brûle ») ; les gens autour détournent la tête ; caméra latérale lente.

### S2 — Nino et Timo (20,85 → 35,17) · 7 Weeks
- **6A** 20,85-23,60 « Moi, c'est Nino. Le dernier ballon, c'était le mien. » — ⟶ R6 avancée express : la foule autour du feu (on discute, on rit) ; Nino au milieu, du corps entier au gros plan en 0,9 s, puis avancée lente : **le seul qui ne rit pas**, il regarde vers le mur ; sur « le mien », son visage se serre (triste). Voisins qui rient en amorce floue. Se termine sur ses yeux qui se ferment (R7).
- **7A** 23,60-26,60 « Mon grand frère est allé le chercher. J'ai compté ses pas. » — **Souvenir doré** (six ans plus tôt, heure dorée, bords adoucis) : porte ouverte, **Nino 6 ans de dos en amorce** au seuil, Timo 13 ans (bandana rouge) marche dans l'herbe sur les dalles, il compte à voix basse ; caméra basse derrière Nino.
- **7B** 26,60-27,90 (silence) — Timo de 3/4 face, plan taille, sur la 9ᵉ dalle : il se retourne et **sourit à Nino** (clin d'œil), un pas en arrière. ✂
- **7C** 27,90-29,13 (silence) — Par-dessus l'épaule de Nino 6 ans : 10ᵉ pas, **plus personne** ; les gardes ferment la porte, un battant traverse l'objectif (R9) → coupe cachée.
- **8A** 29,13-32,11 « Depuis, il a son nom sur le mur des disparus. » — Le mur des disparus, bougies ; travelling latéral le long des noms, qui finit sur Nino (12 ans) accroupi qui pose sa bougie sous « TIMO » (plan taille de profil, nom lisible au-dessus de sa tête, main basse sur la bougie, jamais devant le visage).
- **9A** 32,11-35,17 « Et puis, la semaine dernière, un ballon est retombé dans la cour. » — Cour pavée, caméra basse : un vieux ballon rouge tombe, **rebondit trois fois** (⟶ R2 la caméra le suit) et s'arrête contre la chaussure de Nino ; la caméra remonte jusqu'à son visage surpris (plan taille, contre-plongée légère).

### S3 — Le message (35,17 → 55,18)
- **10A** 35,17-37,28 Garde : « Au feu ! Personne ne regarde ! » — **Plan test n° 1.** Plan large : le garde arrive en courant, une main sur les yeux, bouche synchro, il manque de se cogner dans un étal (évite au dernier moment, sursaut) ; les gens de la cour se retournent face au mur (2 à 4 figurants) ; Nino en amorce, de 3/4 dos, ballon contre lui.
- **11A** 37,28-40,93 « Moi, j'ai regardé. Il y avait une étoile dessus. C'est moi qui l'avais dessinée. » — Nino dos à la foule (la foule tournée vers le mur au fond, couche 3), le ballon tenu contre la poitrine ; ⟶ R5 orbite de 30° qui découvre **l'étoile d'enfant à moitié effacée** face caméra (plan taille, ballon sous le menton mais visage dégagé).
- **12A** 40,93-43,43 « Et derrière, il y avait trois mots. L'écriture de mon frère. » — Gros plan de Nino de face, le ballon en bas du cadre : il le tourne vers lui (le dos du ballon vers lui, pas vers nous) ; **son visage change** (surpris → ému, larme qui monte). ✂
- **13A** 43,43-45,90 « « Compte jusqu'à onze. » » — **Insert** : très gros plan du ballon posé sur un muret, les trois mots au charbon, avancée lente. ✂
- **13B** 45,90-47,68 (silence) — Nino de dos dans le tiers bas, **la grande porte au loin dans le tiers haut** (plan de dos vers l'objet de la règle) ; il lève les yeux vers elle.
- **14A** 47,68-50,53 « Onze. Personne n'a jamais compté jusqu'à onze. » — Choix (pas de doigts lisibles sur une main R6) : **plongée totale** sur Nino à genoux dans la cour, qui trace à la craie dix traits sur les pavés ; il s'arrête à la place du onzième, la craie en l'air, perplexe (le 11ᵉ trait n'existe pas). Caméra qui tourne lentement au-dessus.
- **15A** 50,53-52,24 « Alors j'ai observé les oiseaux. » — Haut du mur, Nino assis sur un créneau de 3/4 dos, une nuée d'oiseaux passe au-dessus de la prairie grise. ✂
- **15B** 52,24-53,33 « Dehors, ils disparaissent aussi. » — Plan large depuis le mur, les dalles en bas : la nuée **s'efface d'un coup** au-dessus de la 10ᵉ dalle.
- **15C** 53,33-55,18 « Mais le soir, ils reviennent. » — ⟶ R10 même cadrage, la lumière passe au **crépuscule** dans le plan (fondu des préréglages sur 0,8 s) : la nuée **réapparaît au même endroit** et revient vers la ville ; Nino se lève d'un bond sur le créneau (ressort).

### S4 — La porte (55,18 → 77,03)
- **16A** 55,18-58,19 « Cette nuit-là, j'ai pris mon ballon, et je suis allé à la porte. » — Rue endormie de nuit : Nino court en sautillant, lanterne dans une main, ballon sous l'autre bras ; la caméra recule devant lui, lanternes et linge étendu en amorce qui défilent.
- **17A** 58,19-59,40 « Il y avait une pancarte. » — **Contre-plongée symétrique sur la porte immense de nuit**, Nino minuscule devant dans le tiers bas, lanterne levée. ✂
- **17B** 59,40-61,75 « « Ne pas ouvrir. Même un peu. » » — La pancarte clouée sur la porte, lisible, avancée lente, lumière de lanterne qui vacille ; sur « Même un peu » la caméra s'arrête net (petit dépassement).
- **18A** 61,75-63,31 « J'ai ouvert un peu. » — Plan large de 3/4 : Nino pousse le battant de tout son corps, une fente s'ouvre ; **l'air froid entre** : capuche et cheveux qui volent, flamme de la lanterne couchée, feuilles qui entrent.
- **19A** 63,31-64,90 « J'ai coincé le ballon dans la porte. » — Caméra basse de côté, plan taille : Nino accroupi pose le ballon au sol dans la fente (le ballon cale le battant), visage visible.
- **19B** 64,90-66,76 « Et j'ai marché. » — Depuis l'intérieur, derrière le ballon et la fente (amorce) : Nino sort, de dos, dans l'herbe bleue-grise sous la lune, vers les dalles.
- **20A** 66,76-69,25 « Un. Deux. Trois. » — Caméra basse qui l'accompagne de côté : ses pieds sur les dalles (1 à 66,84, 2 à 67,38, 3 à 67,92, 4 à 68,6), souffle visible, derrière lui le mur qui recule.
- **21A** 69,25-71,81 Garde : « Hé ! Petit ! Reviens ! » — Garde au premier plan de 3/4 en haut du mur, lanterne levée à côté de la tête (jamais devant), bouche synchro ; derrière lui **toutes les fenêtres de la ville s'allument** une à une. Pendant ce plan Nino fait les pas 5 à 7 (hors champ).
- **22A** 71,81-73,64 « Huit. Neuf. » — **Très gros plan des yeux de Nino** (pas 8 et 9 dans le rebond de la tête) ; il les **ferme serrés** sur « Neuf » (R7).
- **23A** 73,64-77,03 « Dix. » + 3 s — **Écran noir** (surimpression noire sur le plan 22A prolongé, jamais une scène vide), aucune musique, le vent seul.

### S5 — Onze (77,03 → 103,44)
- **24A** 77,03-77,90 « Onze. » — Très gros plan : ses yeux **se rouvrent**, la lumière revient (le noir se lève avec les paupières).
- **24B** 77,90-78,67 — Plan taille en légère plongée : il regarde ses mains ouvertes devant le ventre, bras bas : elles sont là. ✂
- **25A** 78,67-83,79 « J'étais toujours là. Je me suis retourné. Et c'est la ville qui avait disparu. » — **Un seul mouvement** : la caméra tourne autour de Nino (orbite de ~180°) pendant qu'il se retourne ; on découvre qu'il n'y a plus de mur, plus de toits, plus de lumières : la prairie, qui devient belle (lune argent, étoiles, herbe qui ondule, lucioles) ; au loin, une fine fente de lumière chaude.
- **26A** 83,79-86,40 « Il restait juste une porte entrouverte, au milieu de l'herbe. » — **L'IMAGE DE LA VIDÉO** : la porte seule debout dans la prairie de nuit, la lumière chaude de la ville par la fente, rai de lumière sur l'herbe ; Nino petit de dos à côté, dans le tiers bas ; avancée lente.
- **26B** 86,40-88,45 « Et mon ballon, dedans. » — Caméra basse près de la fente : le ballon qui la cale, la ville visible dedans (portail) ; léger glissement latéral.
- **27A** 88,45-89,50 Timo : « T'en as mis, du temps. » — Deux personnages étagés : Nino de 3/4 au premier plan, figé (yeux écarquillés, flou léger) ; derrière lui, net, **Timo 19 ans** (bandana délavé, habits rapiécés), un ballon et un charbon à la main, sourire en coin, bouche synchro.
- **27B** 89,50-91,24 (silence) — **Plan test n° 2.** Plan large de côté : Nino se retourne, court et **saute dans les bras de Timo**, qui le soulève et le fait tourner ; ⟶ R5 orbite autour de l'étreinte.
- **28A** 91,24-95,10 « Ils étaient tous là. Avec leurs enfants. Et les enfants de leurs enfants. » — ⟶ R8 recul et montée depuis l'étreinte : derrière Timo, **des centaines de lumières**, le village des disparus ; des gens se lèvent et s'approchent (foule de dehors, enfants devant).
- **29A** 95,10-97,03 « Quand on la ferme, la porte n'existe plus. » — Au village, près d'un feu, la vieille dame aux ballons, des enfants autour : elle écrit au charbon sur un ballon posé sur ses genoux (plan taille). ✂
- **29B** 97,03-99,43 « Alors ils nous lançaient des ballons. Quatre mille. » — Elle lance le ballon ; ⟶ R2 la caméra le suit dans le ciel étoilé ; il **disparaît en plein ciel** (une image) sur « Quatre mille ».
- **30A** 99,43-101,00 « Ça fait cent ans qu'ils nous écrivent. » — ⟶ R3 raccord d'objet : le même ballon, au même endroit de l'écran, **côté ville** (jour) : il apparaît en plein ciel au-dessus du mur et tombe.
- **30B** 101,00-102,00 « Et nous, » — Le garde, main sur les yeux, le jette au feu (plan large).
- **30C** 102,00-103,44 « on brûlait le courrier. » — Insert du ballon dans le feu : « ON EST VIVANTS » qui noircit.

### S6 — Fermez la porte (103,44 → 116,71) · Sethron
- **31A** 103,44-104,60 Garde : « Fermez la porte ! » — Côté ville, de nuit, à la porte : le garde crie (bouche synchro, sursaut), deux gardes courent vers le battant calé par le ballon.
- **31B** 104,60-105,50 — Côté dehors : la fente de lumière **rétrécit** (les gardes poussent de l'autre côté, invisibles), le ballon commence à s'écraser.
- **32 — La course** 105,50-114,68, **sans voix** : une seule simulation continue en temps absolu (positions de Nino, Timo, de la foule, `ouvert` de la porte, `ecrase` du ballon), les plans ne font que la filmer ; plans de 0,3 à 0,8 s ; la fente revient à chaque plan ou presque.
  - C1 105,50-106,20 large, caméra basse devant : les deux frères partent en courant, le village illuminé derrière.
  - C2 106,20-106,70 la fente de face, qui rétrécit (ballon `ecrase` 0,4).
  - C3 106,70-107,30 leurs pieds dans l'herbe, travelling bas.
  - C4 107,30-107,90 la foule du village qui court derrière eux, torches.
  - C5 107,90-108,50 la fente plus près (ballon 0,7), lumière qui vacille.
  - C6 108,50-109,10 Timo de 3/4 face en courant, mâchoire serrée.
  - C7 109,10-109,70 Nino en courant (plan taille), effort.
  - C8 109,70-110,20 **le ballon éclate** (lambeaux).
  - C9 110,20-110,80 la fente n'est plus qu'un fil ; les deux frères arrivent (large de côté).
  - C10 110,80-111,60 **Timo jette son épaule dans la fente** (plan taille), la porte recule un peu.
  - C11 111,60-112,30 Nino pousse à côté de lui (plan à deux).
  - C12 112,30-113,20 recul : dix personnes les rejoignent et poussent.
  - C13 113,20-114,68 grand recul en grue : cent personnes poussent, la fente s'élargit, la lumière grandit.
- **33A** 114,68-115,90 Timo : « Pousse ! » — Gros plan des deux frères qui poussent côte à côte (deux têtes, bouche synchro de Timo, cri).
- **33B** 115,90-116,71 — La porte cède : **grand flash de lumière chaude** plein cadre.

### S7 — Le retour, la pierre (116,71 → 128,64) · 7 Weeks
- **34A** 116,71-118,10 « Ce soir-là, pour la première fois, » — Côté ville, porte grande ouverte : Timo entre dans la ville, Nino à côté, la foule de la ville en amorce (lanternes).
- **34B** 118,10-119,40 « quelqu'un est revenu de dehors. » — La mère (plan taille) lâche sa bougie (qui tombe), mains vers la bouche… à côté du visage, jamais devant.
- **34C** 119,40-120,43 — Le garde, tête nue, son casque tenu contre la poitrine, regarde le ballon crevé à ses pieds (légère plongée).
- **35A** 120,43-124,47 « Et dehors, j'ai trouvé une grande pierre, avec les noms des disparus. J'ai cherché celui de mon frère. » — **Au matin**, prairie dorée : ⟶ R4 arc d'approche, de la pierre en large jusqu'à Nino en plan taille qui lit (sans doigt), bougies au pied.
- **36A** 124,47-126,90 « C'était le mien. » — « NINO » gravé, une bougie dessous (insert, avancée lente).
- **36B** 126,90-128,64 (silence) — **Très gros plan des yeux de Nino** (qui comprend).

### S8 — La fin (128,64 → 135,00) · Sethron
- **37A** 128,64-131,30 « Personne n'avait jamais laissé la porte ouverte. » — De dehors : la porte grande ouverte debout dans la prairie, la ville dedans ; des enfants des deux côtés (couleurs vives / habits rapiécés) passent et repassent ; ⟶ R1 inverse : recul et montée.
- **37B** 131,30-135,00 « Alors si un ballon tombe chez toi ce soir… lis ce qu'il y a derrière. » — Un enfant lance un ballon : il **vole vers la caméra**, tourne, remplit le cadre : on voit qu'il y a des mots (gribouillis illisibles) ; l'image coupe à 135,0 avant qu'on puisse lire. Pas de carton de fin.

## Récapitulatif chiffré
~70 plans. Tête seule : 12A, 22A, 24A, C6, 36B (5 ≈ 7 %). Très gros plans : 22A, 24A, 36B (+ 13A, 36A en insert). ≥ 2 personnages : 2A, 2B, 3B, 4A, 5A, 5C, 6A, 7A, 7C, 10A, 11A, 21A, 27A, 27B, 28A, 29A, 31A, C1, C4, C9, C11-C13, 33A, 34A, 37A… (> 25 %). Inserts : 13A, 17B, 26B, 30C, C8, 36A, 37B. Transitions par la caméra : 1A, 3B, 5A, 6A, 7C, 9A, 11A, 15C, 16A, 22A, 25A, 27B, 28A, 29B, 30A, C13, 35A, 37A (18).
