# Veille du 21/12/2026 : Moussa City, caméra, rythme et image (12 vidéos récentes)

Demande de Sacha : analyser les vidéos récentes de **@cityofmoussa** (caméra, rythme, style visuel) pour améliorer notre style. Elle complète `2026-12-20-miko-moussa.md`, qui portait sur les thèmes et les intros.

**Méthode** : les 12 dernières vidéos (15 au 20/12, 1080 × 1920 à **60 i/s**) ont été téléchargées, transcrites et mesurées, puis supprimées. Nouvel outil `outils/camera.py` : découpage en plans (saut de l'histogramme couleur), mouvement de caméra de chaque plan (corrélation de phase, image entière et quarts), luminosité, flashs. Mêmes mesures sur 3 de nos épisodes récents (*La lame rouge* p1, *La flamme blanche* p6, *La corde* p2). Données : `moussa-2026-12-21/` (`camera/`, `plans/` = 3 images par plan, `accroches/` = les 3 premières secondes de chaque vidéo, `asr/`, `son/`, `stats.json`, `nous/`). Les mouvements de caméra sont mesurés automatiquement : ce sont des ordres de grandeur, vérifiés à l'œil sur 3 planches.

## Le compte au 21/12

79,6 k abonnés en 27 jours. Depuis le 15/12, presque uniquement des histoires de pouvoirs façon anime (« Dans ce monde… »), **toutes de 141 s** (une durée fixe : sans doute leur gabarit). Vues médianes des 12 : ~100 k.

| Date | Titre | Vues | Likes ‰ | Plans | Plan médian | Pauses/min | 1er plan |
|---|---|---|---|---|---|---|---|
| 15/12 | À tes 12 ans tu affrontes ton reflet | 230 k | 170 | 75 | 1,9 s | 8 | 2,9 s |
| 16/12 | Le premier qui dégaine gagne | **316 k** | 176 | 88 | 1,3 s | 7 | 0,3 s |
| 16/12 | On joue au volley avec une tempête | 38 k | 120 | 72 | 2,0 s | 10 | 3,4 s |
| 17/12 | Chaque ville flotte grâce à son héros | 14 k | 116 | 124 | **0,5 s** | 9 | **8,7 s** |
| 18/12 | (« vidéos pas ouf ») | 17 k | 128 | 47 | 2,5 s | 8 | 3,0 s |
| 18/12 | C'est ton ombre qui se bat | 39 k | 157 | 48 | 2,6 s | 9 | 3,0 s |
| 19/12 | À 12 ans, un pacte avec un démon | 115 k | 140 | 64 | 1,9 s | 6 | 0,6 s |
| 19/12 | Le comte change les gens en pierre | 54 k | 155 | 69 | 1,6 s | 8 | 1,5 s |
| 19/12 | Un feu brûle depuis 100 ans | 95 k | **224** | 84 | 1,3 s | 7 | 3,7 s |
| 19/12 | Un double de ninja vit 60 secondes | 197 k | 210 | 81 | 1,7 s | 9 | 1,2 s |
| 20/12 | Chacun naît avec une matière | 110 k | 113 | 105 | 1,2 s | 11 | 1,3 s |
| 20/12 | Un héros sauve tout le monde, personne ne se souvient | 120 k | 127 | 105 | 1,1 s | 10 | 0,7 s |

Les deux plus faibles sont celles que l'auteur appelle lui-même « pas ouf ». La pire (14 k) est la seule au montage frénétique (plan médian 0,5 s) et au premier plan très long (8,7 s sur un ciel). Douze vidéos ne suffisent pas pour en tirer une règle.

## 1. Le rythme : la voix respire, l'image et la musique prennent le relais

C'est **l'écart le plus net avec nous**.

| | Moussa (12 vidéos) | Nous (3 épisodes) |
|---|---|---|
| Débit à l'intérieur d'une phrase | 3,4 à 4,4 mots/s | 4,5 à 5,6 mots/s |
| Pauses de plus de 0,6 s | **6 à 11 par minute** | 0 à 4,5 par minute (0 sur *La lame rouge*) |
| Silences de voix de plus de 1,5 s | **4 à 12 par vidéo** | **0** |
| Part du temps où l'on parle | 44 à 64 % | 75 à 85 % |
| Musique dans les trous de voix | **au niveau de la voix** (écart −3 à +5 dB) | 14 à 21 dB sous la voix |
| Durée | 141 s | 70 à 90 s |

- Ils ne parlent pas plus lentement : ils parlent à peine moins vite, mais **s'arrêtent souvent**. Près de la moitié de la vidéo passe sans voix : un regard, une goutte qui tombe, une lame qui brille, un coup.
- **La musique remonte au niveau de la voix dans chaque trou**, puis redescend quand la voix revient. Elle est présente plus de 90 % du temps.
- Les silences tombent toujours aux mêmes endroits : après la règle du monde, juste avant et juste après le retournement, pendant le combat (une suite de plans sans un mot) et avant la dernière phrase.
- Bruitages : 3 à 8 chocs par minute, comme chez nous. **Flashs** (image blanche ou noire d'une ou deux images) : 6 à 26 par vidéo, sur les coups et les révélations.

## 2. La caméra

Mesuré sur 962 plans :

| Mouvement | Part du temps |
|---|---|
| Zoom avant / travelling avant | **48 %** |
| Zoom arrière | 17 % |
| Bascule haut/bas | 11 % |
| Panoramique | 9 % |
| Caméra secouée | 7 % |
| Fixe | **7 %** |

- **La caméra n'est presque jamais immobile.** Le mouvement de base est une avancée lente et continue vers le sujet (médiane ~4 % de l'image par seconde) ; un plan sur dix est un **coup de zoom** rapide (plus de 20 %/s) sur un mot fort ou un choc. Nos épisodes font pareil (56 à 63 % d'avancée) : ce point est déjà acquis.
- **Ce qui diffère, ce sont les cadrages** :
  - **Très gros plans** : un visage coupé au front et au menton, ou deux yeux qui remplissent l'écran, au moment où le personnage comprend.
  - **Inserts sur les objets de l'histoire** : la goutte de pluie arrêtée, la main sur la garde, l'éclair dans la lame. Un objet planté au début revient en insert à la fin (la goutte qui tombe enfin).
  - **Contre-plongée sur l'objet de la règle** (l'épée géante, la tour de feu, le portail), toujours centrée et symétrique.
  - **Champ-contrechamp en gros plan** pendant les affrontements : visage du héros, visage de l'adversaire, en alternance, chacun à son tour un peu plus serré.
  - Cadres penchés, plongées par-dessus l'épaule et vues de très près sur les mains pendant l'action.
- **Le visage joue pendant le plan** : dans un même plan, les yeux se ferment puis s'ouvrent, s'écarquillent ou se plissent. Le plan sert à montrer un changement d'expression, pas seulement une tête.
- **Effets de transition** : le héros qui s'efface en traits de crayon (« personne ne se souvient de moi »), une image d'encre noire et blanche façon manga au moment du coup décisif, des flashs blancs.

## 3. Le découpage

- Plan médian **1,5 s** (quartiles 0,6 / 1,5 / 2,5 s), comme chez nous (0,9 à 1,7 s). Pas besoin de couper plus vite.
- Le contraste est plus fort : **des rafales de plans de 0,3 à 0,8 s** pendant l'action, et **des plans de 3 à 9 s** sur l'ouverture, les moments d'émotion et les silences.
- **L'accroche** (`accroches/toutes.jpg`) : les 3 premières secondes montrent **l'objet de la règle, seul, centré, en lente avancée** : l'épée dans la tempête, la boule d'orage, le portail, la tour de feu, l'horloge. Le héros n'arrive qu'entre 3 et 13 s. **Aucun carton de titre** : seuls les sous-titres. Les deux plus vues ouvrent sur un décor immense en contre-plongée (épée sous la pluie, arches dans le désert).

## 4. Le style visuel

Planche de détail : `moussa-2026-12-21/details/detail-degaine.jpg`.

- **Les personnages** : corps R6 cubiques façon Roblox, tête-cube arrondie, **visages plats dessinés** (yeux en amande, blanc et iris brun, gros sourcils noirs, bouche ouverte en forme simple), avec un **contour noir fin** sur la tête, les vêtements et les objets (effet cel-shading). Cheveux en volume sculpté (boucles en relief), chapeaux et tenues de vrais modèles.
- **Une profondeur de champ très marquée** : sur presque tous les gros plans, le fond est flou (lanternes en bokeh, pluie floue). C'est ce qui donne le côté « film » malgré des personnages très simples.
- **Lumière douce, contraste modéré** : une lumière principale douce, un contour de lumière sur les bords des têtes, aucun noir bouché ni visage brûlé. Des particules partout (pluie, poussière, braises, étincelles) et un brouillard qui détache les plans.
- **Une couleur par vidéo** : nuit bleu-gris sous la pluie, orange du feu, rose du soir, désert doré. Saturation modérée, jamais de calque de couleur uniforme sur toute l'image.
- **Décors simples, mais grands** : peu d'objets, de grands volumes (arène, tour, pont), et le flou remplit le fond.
- **Sous-titres** : un mot à la fois, police ronde grasse blanche avec un contour sombre fin et une ombre douce, vers 60 % de la hauteur. Les mots clés sont en **jaune** (« seconde », « 12 »), les cris en **plus gros et en couleur** (« ENFANT ?! » en rouge, « QUOI ?! »). Presque aucun autre texte à l'écran.
- **La fin** : histoire complète, chute qui renvoie à l'objet du début (la goutte qui tombe enfin, l'épée seule), pas de « à suivre ».

## 5. Nos vidéos à côté (planche `nous/plans/lame-rouge-p1.jpg`)

- **Ce qui va déjà** : le découpage (plans de 1,5 s), l'avancée de caméra quasi permanente, les sous-titres mot à mot, les effets en code.
- **Ce qui manque** :
  1. **Les silences** : notre voix ne s'arrête jamais (0 pause sur *La lame rouge*). Le spectateur n'a jamais une seconde pour regarder un effet ou un visage.
  2. **La musique** est fixe, 14 à 21 dB sous la voix ; chez eux, elle monte dans chaque trou.
  3. **Les teintes plein cadre** : beaucoup de nos plans sont noyés dans un rouge ou un bleu uniformes, avec des noirs boueux ; chez eux, la couleur vient de la lumière et du décor, et les visages restent lisibles.
  4. **Peu de profondeur de champ et pas de contour noir** : le flou existe dans le kit (`Eclairage4.tsx`, réglage `flou`), mais nos fonds restent presque nets, et nos personnages se fondent dans le décor.
  5. **Beaucoup de texte** : titre de série, étiquettes (« BLEU · LES REMPARTS », « IL Y A 7 ANS »), carton « À suivre ». Chez eux, l'image explique seule. (Le texte par couleur de l'intro de *La lame rouge* a été validé par Sacha le 21/12 : à garder pour les règles à code couleur, mais à ne pas multiplier ailleurs.)
  6. **Peu de très gros plans et d'inserts d'objets** : nos gros plans s'arrêtent à la tête entière, et l'objet planté ne revient pas en insert.

## Ce qu'on peut changer (à valider par Sacha, une variable à la fois sur 5 à 10 vidéos)

1. **Le rythme de la voix, d'abord** (le plus simple et le plus gros écart). 6 à 10 pauses de plus de 0,6 s par minute et 4 à 8 silences de 1,5 à 3 s par vidéo, aux endroits ci-dessus. Chaque silence est rempli par l'image (regard, effet, coup) et, sur Anime Cube, par **la musique qui remonte au niveau de la voix** (abaissement automatique sous la voix au lieu d'un gain fixe). Sur Ville absurde (sans musique), ce sont les bruitages et l'ambiance qui remplissent. Les vidéos s'allongent mécaniquement de 20 à 40 %, ce qui nous rapproche des 2 min 15 du format gagnant (Miko ×12 en passant de 40 s à 2 min 15).
2. **L'image** : profondeur de champ franche sur tous les gros plans (réglage `flou` d'`Eclairage4` poussé, fond nettement flou), contour noir fin (passe de contours), particules d'ambiance, plus de calque de couleur plein cadre.
3. **La caméra** : dans chaque épisode, 3 à 5 très gros plans (yeux, mains), un insert de l'objet planté qui revient à la fin, une contre-plongée centrée sur l'objet de la règle, un champ-contrechamp de plus en plus serré dans chaque affrontement, un visage qui change d'expression dans le plan.
4. **L'accroche** : ouvrir sur l'objet de la règle (centré, en contre-plongée, en lente avancée) quand la première phrase parle de la règle, sans carton de titre ; mots clés des sous-titres en jaune, cris en plus gros.
5. **La fin** : une histoire complète par vidéo plus souvent (Sacha a décidé de faire les deux, séries et histoires en un épisode), avec la chute qui renvoie à l'objet du début.

Effet attendu : impossible à chiffrer à l'avance. À juger sur la rétention moyenne et les likes ‰ des 5 à 10 vidéos suivantes, comparés à la médiane de la chaîne (`stats_tiktok.py`).

## 6. La fluidité de l'animation (ajout du 21/12, question de Sacha : « elles sont extrêmement fluides »)

Mesures `outils/fluidite.py` (80 premières secondes ; planche `moussa-2026-12-21/anim/sequences.jpg`) :

| | Moussa (2 vidéos) | Nous (a30, a43) |
|---|---|---|
| Images par seconde | **60**, toutes différentes (aucune image répétée) | 30 |
| À-coups (vitesse qui saute d'une image à l'autre) | 0,4 à 0,6 % des images | 1,0 à 1,1 % |
| Flou de mouvement (corrélation vitesse / netteté) | **−0,12 à −0,27** : les images rapides sont floues, comme une vraie caméra | +0,08 à +0,50 : aucune |

- **La fluidité vient d'abord de la technique de rendu** : 60 vraies images par seconde (deux fois plus d'images intermédiaires que nous) et un flou de mouvement sur tout ce qui va vite (corps lancés, coups, caméra). C'est sans doute un rendu Blender ou équivalent avec flou de mouvement activé.
- **Puis, surtout, du jeu des personnages, qui bougent tout le temps et « rebondissent »** (corrigé le 21/12 après la remarque de Sacha ; une première lecture sur un seul plan au repos disait l'inverse, à tort). Relevé image par image à 60 i/s (`moussa-2026-12-21/anim/jeu-heros.jpg`, `jeu-degaine.jpg` : 0,8 s toutes les 10 s ; `bounce.jpg` : 5 gestes à 30 i/s utiles) :
  - **personne n'est jamais immobile**, même en gros plan pendant une phrase : la tête penche d'un côté puis de l'autre, le buste se balance, les épaules montent et descendent ; le visage change pendant le plan (regard qui part, bouche en « o », yeux qui s'écarquillent) ;
  - **tout mouvement dépasse puis se pose** (ressort) : le vieux maître qui se penche vers la caméra va trop loin puis revient ; la tête qui se tourne vers celui qui parle rebondit avant de s'arrêter ; sur un cri (« ENFANT ?! »), tout le corps sursaute puis se tasse ;
  - **un geste par phrase**, pris par le corps entier : bras levés qui pompent en rythme sur la fête (buste qui monte et descend avec), main portée au visage, bras croisés qui se balancent ;
  - **les marches sautillent** : la tête et le buste montent et descendent à chaque pas, les bras balancent large ;
  - **l'action va loin** : corps projetés qui tournent en l'air, arcs larges, anticipation, traînée lumineuse sur l'arme, flou de mouvement sur les images rapides.
  Chez nous, la couche vivante (`vie4`, ressorts `ressortT` d'`Anim4.ts`) existe mais avec trop peu d'amplitude et de dépassement : nos personnages restent presque figés entre deux gestes.
- **Chez nous** : animation calculée en fonction du temps, donc un rendu en 60 i/s est possible sans tout refaire (quelques « 30 » en dur à remplacer par la cadence) ; le flou de mouvement peut s'obtenir sans nouvelle dépendance en rendant à 120 i/s puis en mélangeant les images deux à deux (obturateur à 180°). Coût : a30 se rend en ~3 min à 30 i/s, donc ~6 min à 60 i/s et ~12 min avec le flou. **Essai fait (21/12)** sur a30, 38 → 44 s (`essais/style-roblox/out/t4/fluidite/` : `comparaison.mp4` côte à côte, `sequence.jpg`, entrée `src/index-fluidite.ts`) : à-coups 2,2 % (30 i/s) → 1,9 % (60 i/s) → **0,6 % (60 i/s + flou)**, corrélation de flou −0,27 → −0,49 ; même image à 40,0 s dans les trois versions. Coût mesuré ≈ 0,1 s par image : un épisode de 2 min ≈ 6 min à 30 i/s, 12 min à 60 i/s, 24 min à 120 i/s + flou. Méthode du flou : rendu à 120 i/s, `tmix=frames=2` puis garder une image sur deux en commençant par la paire (2k, 2k+1) (`framestep=2` décale les paires). À régler avant un épisode : les coupes calées sur le pas de 1/60 s (sinon une image mélange deux plans), la bouche (`en()` arrondie à 1/30 s) et le ressort des sous-titres calculés en temps, pas en images.

## 7. Comment il raconte (les 12 scripts, ajout du 21/12, question de Sacha)

Transcriptions complètes : `moussa-2026-12-21/asr/`. Toutes les vidéos durent 141 s, environ 330 mots, en phrases de 3 à 8 mots et beaucoup de lignes d'un seul mot (« Minuit. », « Cours. », « Encore. »).

### Un gabarit fixe, calé à la seconde (et sur la musique)

Les silences de voix de plus de 4 s tombent aux mêmes instants dans presque toutes les vidéos :

| Temps | Ce qui se passe |
|---|---|
| 0 à 15 s | La règle du monde (« Dans ce monde / ma ville / mon village, … ») en 2 à 4 phrases, puis « **Moi, c'est Moussa.** » et l'enjeu (« Et ce soir, c'est moi qui l'affronte. ») |
| 15 à 30 s | Le handicap : « **Le problème, c'est que** je suis le plus lent / le pire joueur / mon pouvoir est nul ». Le héros est toujours le plus faible. |
| 30 à 50 s | Le mentor : « **Le seul qui a accepté de m'entraîner, c'était le vieux X** » (aveugle, manchot, balayeur, marchand de thé), une leçon énigmatique (« Ne dégaine pas plus vite, rends la seconde plus longue. »), parfois un objet (carnet, goutte). |
| ~50 à 65 s | Premier silence de 5 à 12 s : entraînement ou première action en images. « Pendant des mois… Et un soir, pour la première fois, … » |
| 55 à 70 s | **L'indice planté**, un détail bizarre dit en passant : « Tamo ne venait jamais voir les duels. Il disait qu'il avait peur de l'orage. », « l'arbitre sifflait toujours avant que la balle touche le sol », « chaque soir, maman met une assiette de trop ». |
| 68 à 90 s | « **Le soir du duel, toute la ville était là.** » L'adversaire nargue en répliques courtes (« Cent ans que je gagne ? Et il m'envoie un enfant ? »), le héros perd d'abord (« Un point, deux points, cinq… »), puis se souvient de la leçon (« Alors j'ai fermé les yeux et j'ai pensé à la goutte. »). |
| **90 à 111 s** | **Le grand silence : ~20 s d'action sans narration**, ponctuées dans 5 des 6 dernières vidéos par **un seul mot à 103 s** (« Recule. », « Buvez. », « Merci. », « À mon tour. », « Minuit. ») et une exclamation de l'adversaire (« Impossible ! »). |
| **111 s** | La narration reprend pile ici dans 8 vidéos sur 12 : **le retournement** qui relit l'indice (le mentor était le champion ; l'arbitre réglait la gravité ; la ville flottait sur le dos de la bête ; le narrateur est l'ombre ; c'est le héros qui avait allumé le feu). |
| 111 à 135 s | Résolution émotionnelle et rappel de l'objet planté (« Et la goutte qu'il avait arrêtée est enfin tombée. »), souvent « **Ce soir-là, pour la première fois depuis N ans, …** ». |
| 135 à 141 s | Dernière ligne : une **question au spectateur** (« Et toi, si tu pouvais arrêter le temps, tu ferais quoi ? », « Et toi, t'as déjà sous-estimé quelqu'un ? ») ou une chute en un mot ou un chiffre (« Le mien. », « 413 »). |

C'est la structure du morceau de 141 s (« MONTAGEM SETHRON ») : intro sans basse sous la règle, premier drop vers 21 s sur le handicap, coupures vers 42 et 66 s sur les pivots, passage calme vers 88 à 99 s sous la leçon qui revient, dernier drop sous le combat muet, fin du morceau sur la dernière ligne. **Il écrit l'histoire sur la musique, pas l'inverse.**

### Les constantes

- **Un héros récurrent, Moussa, dans des mondes toujours différents** (comme un acteur) : il se présente à chaque vidéo. Le monde et les seconds rôles changent, le héros reste.
- **L'outsider** : le plus lent, le pire, le pouvoir nul, le démon porte-clés, le caoutchouc. Le pouvoir « nul » devient la clé.
- **Le vieux mentor marginal** avec un handicap et une phrase-énigme, souvent celui qui cache le secret.
- **Un indice planté au milieu, un retournement à 111 s qui le relit.** La règle du monde elle-même est retournée (« on croyait que… en fait… »).
- **Des chiffres précis** : 100 ans, 412 fois, 47 minutes, 23 h 59, cinq millions de minutes.
- **Des dialogues courts et joués** : l'adversaire nargue, la foule réagit (« C'est Moussa, ça ? »), cris (« Impossible ! », « Quoi ? Toi aussi ? »).
- **Une morale en maxime** : « Ce qui est dur finit par casser. Ce qui est mou se relève. », « Sans monstre, il n'y a plus de héros. »
- **Deux ouvertures sans « Dans ce monde »** parmi les plus récentes, en phrase choc à la 1ʳᵉ personne : « J'ai sauvé cette ville 412 fois. Personne ne le sait. » (120 k), « Le jour de ma naissance, on m'a laissé tomber. J'ai rebondi. » (110 k). La règle vient juste après.
- **Différence avec Miko** : Miko fait de l'horreur d'enfants (règle de mort, monstre), Moussa du shōnen émouvant (outsider, mentor, combat, sacrifice), avec un peu d'humour (« C'est un porte-clés, ton démon ! »).

### Pour nous

1. **Écrire sur un gabarit de 141 s calé sur la musique** : poser le morceau tel quel (sans le remonter) et placer les temps forts de l'histoire sur ses repères, en particulier le combat muet de 90 à 111 s et le retournement à 111 s. Le montage automatique (`montage_morceau.py`) reste pour les vidéos plus courtes.
2. **Garder nos ouvertures « Dans ce monde, … »** (règle de Sacha), mais essayer la phrase choc à la 1ʳᵉ personne juste avant la règle.
3. **Chaque script a son indice planté, son retournement qui le relit, et sa dernière ligne qui interpelle le spectateur.**
