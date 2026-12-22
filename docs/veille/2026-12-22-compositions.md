# Veille du 22/12/2026 : compositions et transitions par la caméra

Demande de Sacha sur « Le Roi Démon » v4 : « on voit juste la tête du personnage principal zoomer, c'est tout », « les compositions sont trop simples », « les personnages sont trop statiques, leur bouche ne bouge même pas ». Il veut des compositions « intelligentes », des scènes reliées **par la caméra** (coupes permises, la caméra d'abord), des personnages qui bougent.

Complète `2026-12-21-moussa-camera-rythme.md` (rythme, sens des mouvements de caméra, flou, 60 i/s), sans le répéter.

**Matériel regardé** : Moussa « Le premier qui dégaine gagne » (316 k vues, 88 plans) et « Un héros sauve tout le monde… » (120 k, 105 plans), les deux seules vidéos de Moussa gardées en entier (`moussa-2026-12-21/anim/src/`) ; l'original de notre épisode (framethesis.studio, 84 s, 77 plans) ; notre `roi-demon-p1-v4.mp4` (97 s, 66 plans). Une image au milieu de chaque plan, puis des fenêtres de 4 à 8 images/s autour des coupes et des mouvements. Mouvements mesurés par `docs/veille/outils/camera.py`. Les types de plan sont classés à l'œil (± 5 points).

Planche : `2026-12-22-compositions.jpg` (13 compositions de référence, 2 plans à nous, 3 transitions décomposées).

## 1. Les chiffres

| | Moussa dégaine | Moussa héros | Original | **Nous v4** |
|---|---|---|---|---|
| Plans | 88 (141 s) | 105 (141 s) | 77 (84 s) | 66 (97 s) |
| **Tête seule** (gros plan ou très gros plan d'un seul visage) | ~25 % | ~10 % | ~18 % | **41 %**, et 8 plans sur les 10 derniers |
| **2 personnages ou plus dans le cadre** | ~28 % | ~43 % | ~20 % | **12 %** |
| Personnage **en action dans un plan large** | ~20 % | ~25 % | ~17 % | 9 % |
| **Inserts d'objets** | ~20 % | ~6 % | ~12 % | 6 % |
| **Amorce**, par-dessus l'épaule, plan de dos | ~14 % | ~12 % | ~8 % | 5 % |
| Caméra fixe (part du temps, mesurée) | 7 % (sur 12 vidéos) | | 51 % | **34 %** |
| **Gros mouvement de caméra** (≥ 40 % de zoom ou ≥ 15 % de panoramique sur un plan de 1,5 s ou plus) | **un toutes les 9,7 s** (177 sur les 12 vidéos) | | 0 | **3 en 97 s** (un toutes les 32 s) |

À retenir :
- **Moussa relie ses scènes par la caméra, l'original par la composition.** L'original n'a que des coupes et une caméra souvent fixe, mais chaque plan raconte quelque chose par le décor : l'ombre du démon derrière Kuro, la procession, l'épée en amorce devant les rangs. Nous n'avons ni l'un ni l'autre.
- Chez Moussa, **la coupe sèche reste majoritaire** (environ 85 % des changements de plan). Ce qui change, c'est qu'**un plan sur cinq à six est un vrai déplacement de caméra** qui change de sujet ou d'échelle, environ toutes les 10 s.
- Un gros plan de visage chez Moussa n'est presque jamais « une tête de face qui zoome » : le visage change dans le plan, un objet passe devant, ou la caméra tourne autour.

## 2. La grammaire de composition

### Types de plan (exemples dans la planche)

1. **Plan d'échelle en contre-plongée** : le héros minuscule en bas du cadre, la menace énorme en haut (héros 0,5 s : morceau de pont qui tombe ; dégaine 0,5 à 3 s : épée géante). En 9:16, la hauteur sert : objet dans le tiers haut, personnage dans le tiers bas.
2. **Foule en trois couches** : premier plan flou (bord de toit, parapluie), personnages au milieu, décor éclairé au fond (dégaine 4,0 s ; héros 91,75 s).
3. **De dos, le regard vers l'objet de la règle** : le héros de dos dans le tiers bas, l'objet (tour, épée) dans le tiers haut (dégaine 55,4 s). Un plan à la fois plan de dos, plan d'ensemble et rappel de la règle.
4. **Plan large de combat ou d'entraînement à deux** : les deux corps entiers, la caméra suit l'action (dégaine 46 à 48 s : le vieux maître fait tomber Moussa, la caméra bascule jusqu'au pont).
5. **Amorce** : un personnage flou ou un objet coupe un tiers du cadre (dégaine 102,3 s : l'adversaire en amorce, la lame qui trace un arc ; héros 127,8 s : comptoir et fleurs devant le restaurateur ; original 66,2 s : l'épée sacrée devant les rangs d'élèves).
6. **Deux personnages étagés en profondeur** : l'un en gros plan devant, l'autre net derrière (dégaine 105,9 s). C'est le champ-contrechamp en un seul plan.
7. **Cadre dans le cadre** : porte, fenêtre, cadre de tableau (héros 24,7 s : porte ; original 7,6 s : tableau du Roi Démon ; original 20,75 s : la fenêtre).
8. **Plongée totale** sur un terrain ou une place : les personnages deviennent des pions (héros 56,7 s).
9. **Le décor raconte** : l'ombre du démon qui grandit sur le mur derrière Kuro pendant qu'il parle à Lia (original 49 à 50,25 s ; aussi 0 à 4 s). Aucun mot à l'écran ne serait aussi clair.
10. **Inserts d'objets plantés** : goutte d'eau, fil rouge, bulletin, épée. Un sur cinq plans chez « dégaine ».
11. **Très gros plan** réservé aux moments de bascule : les yeux qui se ferment (dégaine 89 à 91 s), le masque qui se fend (111,75 s).
12. **Plan de dos final à deux** (dégaine 134,25 à 137 s) : la fin se regarde de dos, pas de face.

### Placement

- **Personnage rarement seul au centre et de face** : 3/4 face, décalé sur un tiers, avec quelque chose devant ou derrière. Le centre symétrique est réservé à l'objet de la règle (épée, tour, dôme), toujours en contre-plongée.
- **Trois couches de profondeur minimum** sur plus de la moitié des plans : premier plan (amorce, pluie, objet), sujet, fond flou et éclairé.
- **Lignes directrices** : allée centrale de la chapelle (original 4,2 s), rang d'élèves en diagonale (original 67,75 s), fil rouge qui descend les gradins (héros 87 s). Elles mènent l'œil au sujet ou au plan suivant.
- **Le regard prépare la coupe** : Kuro regarde par la fenêtre, puis la montagne (original 20,75 → 22,25 s). Un personnage qui regarde hors champ appelle le plan suivant.

## 3. Les transitions relevées

| Type | Moussa (2 vidéos) | Exemple précis |
|---|---|---|
| Coupe sèche, changement d'axe et d'échelle | ~85 % | partout |
| **Grue ou travelling le long de l'objet** | 2 | dégaine 0,5 → 3,25 s : de toute la tour jusqu'à la lame fendue puis à la base, en un plan ; repris à l'envers à la fin (137,25 → 139,75 s) |
| **Suivre un objet qui relie deux lieux** | 3 | héros 86,5 → 88,5 s : la pelote rouge tombe de la scène, la caméra la suit sur les gradins jusqu'au terrain ; 112,25 s : le long du fil et de ses nœuds |
| **Raccord d'objet à travers une coupe** | 3 | dégaine 42,25 → 43,5 s : la goutte arrêtée reste au même endroit de l'écran, du maître au héros ; héros 74,25 → 76,5 → 78 s : le fil au poignet, l'insert du fil, puis le recul |
| **Arc d'approche** (large → plan à deux) | 2 | dégaine 121 → 126 s : le bord de l'arène en large, travelling bas et latéral jusqu'aux deux personnages assis |
| **Orbite autour d'un personnage** | 2 | dégaine 41 → 43,25 s : la caméra tourne autour du maître qui se penche ; héros 73,5 s : autour de l'étreinte |
| **Avancée très rapide plein pied → gros plan** | 2 | dégaine 14 → 15 s : « Moi, c'est Moussa », du corps entier au visage en 1 s, puis avancée lente |
| **Recul qui révèle** | 4 | héros 91,75 → 93 s : du garçon à toute la tribune ; héros 78 → 80,5 s : du dos de la statue au stade ; dégaine 54,65 → 56,15 s : par-dessus l'épaule jusqu'à la tour |
| **Fermeture des yeux** | 1 | dégaine 89 → 91,25 s : avancée jusqu'aux paupières, les yeux se ferment, souvenir |
| **Révélation dans le même cadre** | 1 | dégaine 111,75 → 114 s : le masque se fend, les morceaux volent vers la caméra, le visage de Tamo apparaît |
| **Balayage dans le noir** (panoramique très rapide) | 1 | héros 93,25 → 93,5 s : balayage du stade sombre, la coupe se cache dedans |
| **Effacement dans le plan + panoramique** | 1 | héros 12,25 → 13,75 s : le héros s'efface en traits de crayon, la caméra glisse vers l'ami resté seul |
| **Lignes de vitesse / flash d'une image** | 3 à 12 par vidéo | dégaine 5,0 s et 110,75 s (lignes de vitesse), 20,6 s et 110,5 s (flash) |

L'original n'en a aucune : 77 coupes sèches, mais avec des personnages qui avancent vers la caméra (24,75 → 25,5 s : Kuro marche dans la rue des chiens, la caméra recule ; 51,5 → 52,5 s : le prêtre avance).

## 4. Les personnages dans le cadre

- **Ils traversent ou occupent le cadre** : marche vers la caméra (original 24,75 s, 51,5 s), chute et roulade (dégaine 47,5 s), envol du chapeau en gros plan (dégaine 84,4 s), sursaut de tout le corps sur un cri (dégaine 74,9 → 75,6 s « ENFANT ?! » : le buste part en avant puis revient), salut du buste (héros 127,7 s « Bonsoir »), étreinte de groupe qui se resserre (héros 3,5 → 5,5 s).
- **Les bouches** : quand le personnage parle dans le plan, la bouche bouge. Le héros qui se présente ouvre la bouche en rectangle sur « l'affronte » (dégaine 17,25 s) ; en gros plan, le sourire alterne 2 à 3 formes (fermé, entrouvert, grand ouvert) **4 à 6 fois par seconde** (héros 61,4 → 62,6 s). Amplitude modeste : la bouche ouverte fait environ un tiers de sa largeur en hauteur. Sur la narration hors champ, il n'y a pas de synchronisation : c'est l'expression qui change dans le plan (regard, « o », yeux qui se ferment).
- **Chez nous** (v4 94,9 → 96,3 s, Lia : « Haru… pourquoi… ») : bouche ouverte en « o » figée pendant 1,4 s, tête immobile.

## 5. Notre v4 à côté, plan par plan

| v4 | Ce qu'on a | Ce que font les références | À faire |
|---|---|---|---|
| 0 → 2 s | Haru au bureau, ombre du démon derrière : bonne idée, plan fixe | original 0 → 4 s : même idée, mais Kuro relève la tête, puis plongée de côté | garder l'ombre, faire bouger Haru et la caméra en grue d'un côté à l'autre |
| 2 → 3,5 s | gros plan d'Haru de face, « le Roi Démon renaît » | original 4,25 s : avancée dans l'allée de la chapelle (lignes directrices) | remplacer la tête par un décor qui raconte |
| 3,5 → 9 s | dôme fixe, silhouette du démon, yeux rouges : 3 coupes, 3 plans fixes | dégaine 0,5 → 3,25 s : un seul mouvement de grue le long de l'objet | recette 1 : descente du dôme jusqu'à l'épée, puis coupe sur le feu |
| 9,25 → 15 s | « Moi, c'est Haru » : tête de face, bouche fixe | dégaine 14 → 17,75 s : avancée du corps entier au visage en 1 s, bouche qui parle | recette 6 |
| 30 → 36 s | bulletin : deux inserts fixes coupés | héros 86,5 s : on suit l'objet qui tombe | recette 2 : le bulletin glisse de la main, la caméra le suit jusqu'au pupitre |
| 38 → 49 s | déjeuner avec Lia : 7 plans, presque tous une tête seule de face en alternance | original 36 → 41 s : plans à deux, cour large, sac du paladin en insert ; dégaine 105,9 s : deux personnages étagés | 2 à 3 plans à deux avec amorce, une orbite (recette 5) au lieu de l'alternance de têtes |
| 57 → 62 s | arrivée du prêtre : temple fixe, puis 3 têtes du prêtre de plus en plus serrées | original 50,5 → 52,5 s : procession entre les statues, le prêtre marche vers la caméra | recul de la caméra devant le prêtre qui avance, statues en amorce |
| 66 → 72 s | tête du prêtre / groupe figé de face / yeux du prêtre / tête de Lia / Haru en plan moyen | original 66 → 69 s : l'épée sacrée en amorce devant les rangs, le rang en diagonale, un élève sort du rang | l'épée en amorce, le rang en diagonale, quelqu'un qui bouge |
| 84 → 97 s | fin : 8 plans sur 10 sont une tête seule | dégaine 133 → 141 s : insert de l'objet planté, plan de dos à deux, recul sur l'objet de la règle | recette 8 + plan de dos ; le retournement se voit dans le décor (ombre, épée qui s'allume) |
| partout | caméra fixe 34 % du temps, 3 grands mouvements en 97 s | 7 % de fixe, un grand mouvement toutes les 10 s | au moins 9 transitions par la caméra sur 97 s |

## 6. Douze recettes de transition par la caméra (Three.js)

Durées à 60 i/s. Courbes : `easeInOutCubic` pour les déplacements, ressort léger (dépassement de 3 à 5 %) à l'arrivée. Avec le flou de mouvement (rendu à 120 i/s fondu), les passages rapides se lient seuls.

1. **Grue le long de l'objet de la règle** (dégaine 0,5 → 3,25 s). Caméra haute et lointaine, objet centré ; en 2,5 à 3,5 s, elle descend (y) et avance (z) ensemble ; la cible glisse du sommet à la base de l'objet (`lookAt` interpolé). Pluie ou particules entre la caméra et l'objet. Arrivée : la base et la foule entrent par le bas. Pour l'ouverture ; **à l'envers pour la fin** (recul et montée en 2,5 s, puis fondu au noir).
2. **Suivre l'objet qui relie deux lieux** (héros 86,5 → 88,5 s). Un objet tombe ou roule (bulletin, goutte, épée, morceau d'ombre) ; la cible de la caméra suit sa position avec retard (ressort, raideur ~8) ; la caméra bascule de 30 à 60° vers le bas en 2 à 2,5 s et se déplace avec lui. On arrive dans un autre lieu ou sur un autre personnage sans couper.
3. **Raccord d'objet par une coupe** (dégaine 42,25 → 43,5 s). Projeter l'objet à l'écran (`vector.project(camera)`) à la dernière image du plan A ; placer la caméra du plan B pour qu'il retombe au même point de l'écran (± 5 %). La coupe disparaît.
4. **Arc d'approche** (dégaine 121 → 126 s). Départ large, caméra basse (~0,6 m), à 8 à 12 m du duo ; en 4 à 5 s, travelling latéral et avancée sur un arc de 30 à 45° autour du point entre les deux personnages, jusqu'au plan à deux. Poteaux, lanternes ou élèves passent devant (parallaxe).
5. **Orbite sur la réplique** (dégaine 41 → 43,25 s). Rayon constant, 20 à 40° en 2 s, petite avancée de 5 à 10 %. Coupe vers celui qui écoute en gardant le même sens de rotation : le champ-contrechamp est porté par le mouvement.
6. **Avancée express sur la présentation** (dégaine 14 → 15 s). Du corps entier au gros plan en 0,8 à 1 s (sortie en douceur, léger dépassement), puis avancée lente à 2 à 4 % par seconde. La bouche parle pendant ce temps.
7. **Fermeture des yeux** (dégaine 89 → 91,25 s). Avancée jusqu'aux yeux en 1,5 à 2 s, les paupières se ferment (2 à 3 images), coupe sur le souvenir dans une autre lumière. Retour : les yeux se rouvrent sur le présent.
8. **Recul qui révèle** (héros 91,75 → 93 s ; dégaine 54,65 → 56,15 s). Départ sur un détail, une tête ou un dos ; recul et montée en 1,5 à 2 s (l'image passe de 1 à 2 à 3 fois plus large), sortie en douceur. Révèle la foule, l'objet de la règle ou la menace.
9. **Balayage par un premier plan** (héros 93,25 → 93,5 s). Panoramique très rapide (0,25 à 0,35 s, 60 à 90°) ou un pilier, un dos, un objet qui passe à 0,3 m de l'objectif et remplit le cadre pendant 2 à 4 images ; la coupe se cache dedans.
10. **Révélation dans le même cadre** (dégaine 111,75 → 114 s). Même cadrage, le sujet change : le masque se fend et ses morceaux volent vers la caméra, ou l'ombre du démon grandit derrière Haru (original 49 → 50,25 s). Caméra presque immobile, c'est le décor qui bouge.
11. **Coup de zoom avec lignes de vitesse ou flash** (dégaine 5,0 s, 110,5 → 110,75 s). Avancée de 20 à 40 % en 0,15 à 0,25 s, lignes radiales ou une image blanche, puis le plan suivant arrive déjà en mouvement. Sur les coups et les révélations, pas plus d'une fois toutes les 15 s.
12. **Transformation dans le plan et glissement** (héros 12,25 → 13,75 s). Un personnage se transforme ou s'efface (feu, ombre, crayon) pendant que la caméra glisse latéralement de 30 à 50 % de la largeur vers le personnage qui reste.

## 7. Règles pour nos épisodes

1. **Au plus 20 % de plans « tête seule »**, jamais deux de suite, et chacun avec un changement dans le plan (expression, objet qui passe, rotation).
2. **Au moins 25 % de plans avec 2 personnages ou plus dans le cadre** (amorce, étagés en profondeur, plan large).
3. **Une transition par la caméra toutes les 10 s** (environ 9 pour 97 s), prise dans les recettes ci-dessus ; la coupe sèche reste la règle entre deux.
4. **Trois couches de profondeur** sur la moitié des plans au moins ; centre symétrique réservé à l'objet de la règle.
5. **Un plan large par scène** où le personnage agit dans le décor (marche, chute, combat), en plus du plan qui situe.
6. **Inserts : 10 à 20 % des plans**, et l'objet planté revient par un raccord d'objet (recette 3) ou une poursuite (recette 2).
7. **Bouches** : quand un personnage parle dans le plan, 2 à 3 formes qui changent 4 à 6 fois par seconde ; sur un cri, tout le corps sursaute.
8. **Le décor raconte** : ombre, lumière, objet derrière le personnage disent la règle ou le retournement à la place d'une tête de plus.
9. **La fin se regarde de dos ou de loin** (plan de dos à deux, recul sur l'objet de la règle), pas sur une série de visages.
10. **Caméra fixe : moins de 10 % du temps.**
