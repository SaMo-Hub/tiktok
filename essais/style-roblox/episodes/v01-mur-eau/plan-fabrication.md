# « Le mur d'eau », partie 1 (v01) — plan de fabrication (16/12/2026)

Chaîne : `chaines/ville-absurde/` (script source : `chaines/ville-absurde/scripts/08-vague.md`). Premier épisode de la chaîne :
qualité maximale, validation de Sacha avant publication. Kit **t4** (qualité « The Black Orb »). 9:16, 1080×1920, 30 i/s, ~90 s.
Voix : narrateur seul (`narr` = voix de Sacha, `vitesse_commune` 1,15). Nina ne parle jamais (elle écrit avec des bulles).
Musique : composée (`outils/musique/compose.py`), douce et merveilleuse, qui monte vers minuit, **coupée net sur « Trois »**.

## Direction artistique

Une seule ville coupée en deux par une frontière droite : à gauche **côté sable**, à droite **côté eau**. Le spectateur doit
comprendre la règle sur la première image.

- **Côté sable** : village du désert en pisé ocre et terre cuite, toits plats, arches, auvents de toile rayée, jarres, palmiers
  secs, dunes au loin. Lumière de fin d'après-midi dorée, ombres longues et nettes, ciel bleu saturé. Poussière dans l'air.
  Lieux : la rue le long du mur, la place avec la fontaine à sec, l'école (rentrée), la maison de Léo et de papi, une dune
  qui domine le mur (cachette du maire).
- **Côté eau** : la même ville en miroir, mais sous l'eau : maisons couvertes de corail et d'anémones, rues pavées où ondulent
  des algues, bancs de poissons qui passent dans les rues, lampadaires-méduses, rayons de lumière qui tombent de la surface
  (caustiques sur le sol), bulles qui montent. Dominante bleu-turquoise. Les habitants marchent normalement, cheveux et vêtements
  qui flottent un peu.
- **Le mur** : une paroi d'eau verticale parfaitement nette, plus haute que les nuages, surface qui ondule et reflète le désert,
  poissons visibles dedans. À son pied, un **socle de vieille pierre** (soubassement ancien, couvert de coquillages) : c'est là
  qu'est **gravé le cœur** (deux initiales effacées + « 1526 »). Panneau rouge « NE PAS TOUCHER ». Plus tard : barrières en bois,
  un gardien avec une lanterne.
- **Nuit (minuit)** : bleu nuit, la lune vue à travers l'eau (déformée, qui ondule), la lanterne du gardien, Léo éclairé par
  le reflet bleu du mur. Nina éclairée par en dessous par des méduses.

## Personnages (nouveaux, propres à la chaîne : ne pas réutiliser Milo, Côme, Naïa…)

- **Léo**, 12 ans, côté sable : cheveux bruns en bataille, peau dorée, tunique légère couleur sable à manches courtes, foulard
  rouge, sandales, cartable en cuir. Expressif, un peu maladroit.
- **Nina**, 12 ans, côté eau : longs cheveux turquoise qui **flottent en permanence** comme des algues (mouvement lent), peau
  claire nacrée, tunique corail et bleu, petits coquillages dans les cheveux. Très expressive (rire, tristesse, peur).
- **Papi** (sable) : barbe blanche, chèche, canne, doigt levé.
- **Le maire** (sable) : ventru, moustache, écharpe rouge, chapeau, jumelles.
- **La mère de Nina** (eau) : cheveux turquoise attachés, robe bleu sombre, visage inquiet.
- **Le gardien** (sable) : casque, lance, lanterne.
- **Figurants** : gens du sable (tons ocre), gens de l'eau (tons bleus), **pompiers sous-marins** (casque rouge, tuyau), un **homard** rouge.

Un œil par personnage, une silhouette reconnaissable de loin (recette : `docs/personnages-t4.md`).

## Plans (v2 du script, 36 lignes : indices de `lignes.json`, dates calées sur `lignes.json` / `mots.json`)

Rythme t4 : un plan par membre de phrase, caméra toujours en mouvement dès la 1re image, aucun plan qui s'installe ; on tient
plus longtemps seulement dans l'émotion (lignes 17-20, 26-35). Répliques = gros plan du personnage qui parle, visage vers la caméra,
bouche sur sa propre voix (`parle`), jamais sur la voix off. **Quand Nina parle, des petites bulles sortent de sa bouche.**

| Ligne | Plans |
|---|---|
| 0 « une moitié vit sous l'eau. L'autre, dans le sable. » | 0a grue qui descend sur la ville coupée en deux (vue 1a du décor) ; 0b travelling le long de la frontière (1b). |
| 1 « un mur d'eau… plus haut que les nuages… ne jamais le toucher » | 1a contre-plongée qui monte le long du mur, raie et poissons (2a) ; 1b panneau « NE PAS TOUCHER » (2b). |
| 2 « l'océan s'écroule… dit papi » | 2a insert imaginaire : le mur qui s'abat sur la ville (1,5 s, désaturé, vague `Eau5` géante) ; 2b papi, doigt levé (3b). |
| 3 « Côté sable… on gratte » | 3a fontaine à sec, ciel sans nuage ; 3b Léo sous la douche de sable, il se gratte (4b). |
| 4 « Côté eau… peur du vent » | 4a famille qui déjeune sous l'eau, bulles (5a) ; 4b elle regarde la surface avec terreur, un enfant se cache. |
| 5 « pompiers… homards » | 5a caserne : trois pompiers arrosent le homard blasé (6a). |
| 6 « Moi, c'est Léo… je l'ai vue » | 6a Léo marche le long du mur avec son cartable ; 6b il s'arrête net, gros plan. |
| 7 « De l'autre côté… algues… me regardait » | 7a Nina à travers le mur, cheveux qui flottent (8a) ; 7b gros plan de Nina ; 7c Léo, bouche ouverte (8c). |
| 8 « on ne s'entend pas… sable… bulles. Nina. » | 8a Léo crie, rien ne passe ; 8b il écrit SALUT dans le sable (tracé progressif `k`) ; 8c bulles « NINA ». |
| 9 « signe de la suivre… vieux rochers » | 9a Nina fait signe, ils marchent chacun de son côté du mur ; 9b plan large : la cachette au bout de la ville. |
| 10 « Là, le mur est plus fin. Et on s'entend. » | 10a cachette de jour, ils s'assoient de chaque côté (cachette-jour). |
| 11 Nina « Tu m'entends ? » | 11a gros plan Nina, bulles qui sortent de sa bouche ; 11b réaction de Léo (yeux grands ouverts, sourire). |
| 12 « Sa voix faisait des bulles. » | 12a insert : les bulles de sa voix traversent le mur et éclatent devant Léo. |
| 13 « tous les jours, à seize heures » | 13a-13c trois jours (lumière qui change), horloge à 16 h. |
| 14 Nina « C'est quoi, le soleil ? » | 14a gros plan Nina, curieuse. |
| 15 Léo « Imagine un bain chaud… dans le ciel. » | 15a gros plan Léo, il montre le ciel. |
| 16 « Elle a ri. Des bulles partout. » | 16a Nina rit, nuage de bulles. |
| 17 Nina « Et toi… tu as la main chaude ? » | 17a gros plan Nina, plus douce ; tenir. |
| 18 « Je ne savais pas… tenu la main. » | 18a Léo regarde sa main, plan lent. |
| 19 « cœur gravé… 1526 » | 19a gros plan du cœur « A + M / 1526 » (14a) ; 19b les deux assis, le cœur entre eux. |
| 20 « Quelqu'un s'est déjà parlé ici. Avant nous. » | 20a lent travelling sur le cœur, puis sur leurs deux visages. |
| 21 « quelqu'un nous avait vus. Le maire. » | 21a le maire derrière la dune avec ses jumelles (15a). |
| 22 « barrières… affiche : Demain matin, on bouche le passage. Pour toujours. » | 22a barrières et gardien devant les rochers (16a) ; 22b gros plan de l'affiche, texte lisible. |
| 23 « mère de Nina… terrifiée » | 23a la mère tire Nina par le bras ; 23b gros plan de la mère : elle regarde le cœur, puis Léo. |
| 24 Nina « Ce soir. Minuit. » | 24a Nina, emmenée, se retourne et le dit en chuchotant. |
| 25 « À minuit… barrières… Elle était là. » | 25a nuit, Léo se glisse sous les barrières, le gardien dort ; 25b Nina l'attend, éclairée par des méduses (cachette-nuit, 19b). |
| 26 Nina « Demain, on ne se verra plus jamais. » | 26a gros plan Nina de nuit, triste. **Visage lisible : pas violacé** (débouchage de face). |
| 27 Nina « Mais avant… je veux savoir. Si ta main est chaude. » | 27a gros plan Nina, elle relève les yeux. |
| 28 « Elle a levé sa main… un centimètre. » | 28a sa main monte vers le mur ; 28b les deux de profil, mains levées. |
| 29 « Papi… le maire… sa mère » | 29a papi qui dort mal ; 29b le maire, fenêtre allumée ; 29c la mère, réveillée, regarde vers le mur. |
| 30 Léo « T'es sûre ? On n'a pas le droit… » | 30a gros plan Léo, inquiet. |
| 31 Nina « Je sais. T'as pas envie ? » | 31a gros plan Nina. |
| 32 Léo « … Si. » | 32a gros plan Léo, petit sourire. |
| 33 Nina « Alors ensemble. Un… » | 33a les deux mains face à face, l'eau entre elles. |
| 34 Léo « Deux… » | 34a les mains approchent, gros plan des yeux de chacun. |
| 35 Nina + Léo « Trois. » | 35a doigts à un millimètre de l'eau, la surface frémit ; image figée puis noir sec. Le « Trois. » de Léo (prise du cache `narr`) est superposé à celui de Nina. |
| fin | carton `CartonFin` : « À SUIVRE… / PARTIE 1 / Il se passe quoi, d'après toi ? » (2,5 s). |

## Son
Musique composée (`outils/musique/compose.py`, feuille propre à l'épisode) : douce et merveilleuse (cloches, harpe, pads), plus
légère et comique sur les gags (lignes 3-5), tendre dans la cachette, tension qui monte à partir de la ligne 21, presque rien à minuit,
pulsation sur le compte à rebours, **coupée net sur « Trois »** (silence sur le noir), courte note sur le carton. Bruitages : sous l'eau
étouffé côté eau, vent et sable côté sable, bulles, tracé du bâton, grondement du mur au moment du contact. Musique ≈ 21 LU sous la
voix, sortie à -14 LUFS.

## Couverture
Les deux mains face à face, séparées par le mur d'eau ; texte « INTERDIT DE TOUCHER LE MUR » en haut-milieu.
