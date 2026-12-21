# Les briques du personnage

Pour chaque brique : ce qu'on relève, comment on construit, ce qui a déjà raté. Les exemples chiffrés viennent des copies passées ; ils ne remplacent pas la mesure sur la nouvelle référence.

## Sommaire
1. Œil de base
2. Sourcils
3. Bouche
4. Visage assemblé (J1)
5. Forme de tête
6. Cheveux
7. Tête complète
8. Corps
9. Tenue
10. Personnage complet (J2)
11. Jeu : expressions, parole, corps
12. Cas particuliers : monstres, personnages connus, matières vivantes

## 1. Œil de base

**Relever** sur 3 à 5 gros plans alignés (gabarit visage 1024) : centre, largeur, hauteur, inclinaison ; tracé du bord haut (points tous les 10-20 px) ; épaisseur et forme de la masse de cils (crochets, pointes, bout effilé) ; trait bas (présent, épaisseur, longueur) ; iris (diamètre, couleur, dégradé, anneaux) ; pupille ; reflets (nombre, forme, place, taille) ; couleur de la sclère (Toro : blanc à 100 %) ; pli de paupière.

**Construire** : un seul œil dessiné (gauche de l'écran), l'autre en miroir. Courbes de Bézier en coordonnées absolues, une forme par calque nommé, empilés : `blanc`, `iris` (+ `pupille`, `reflets`, découpés par l'ouverture), `trait_bas`, `masse_cils_haut`, `pli_paupiere`. L'iris est découpé par l'ouverture **prolongée de quelques px sous la masse de cils** (sinon liseré clair entre cils et iris). Deux calques qui se touchent se chevauchent de 1 à 2 unités (sinon couture blanche au rendu). Les expressions de l'œil sont des **paramètres** appliqués au même dessin : `ferme`, `monte`, `pente`, `courbe`, `haut_echy`, `rot`, `ech`, `iris`… (moteur de référence : `essais/style-toro/outils/visages.py`, données `persos.py`). Fermé au-delà de ~0,98 : blanc et iris cachés.

**Déjà raté** :
- changer la couleur de l'iris quand c'est la forme qui ne va pas (« c'est la forme que je voulais que tu changes ») ;
- yeux trop gros, trop montants, « œil de chat » ;
- œil arc ou fermé trop fin : tout œil non ovale doit rester grand et épais ;
- vectorisation automatique ou tracés Figma automatiques (50 à 140 formes sans nom) : impossibles à animer, « vraiment pas pro » ;
- dans les styles de la maison (t4), redessiner un œil au lieu de piocher dans les yeux de Sacha (Figma `loAcY3DZUYs2mJtGTDMLci`, page « EYES ») : un œil par personnage, il ne change que si le personnage change d'état.

## 2. Sourcils

**Relever** : forme (arc, droit, effilé), épaisseur au centre et aux bouts, distance à l'œil, pente pour chaque expression. Souvent cachés par la frange dans la référence : écrire la place supposée.
**Construire** : une forme par sourcil, paramètres `dy`, `pente`, `courbe` par expression. L'air méchant vient du sourcil incliné, pas d'un œil redessiné.
**Déjà raté** : sourcils trop épais ou à la place supposée sans le dire.

## 3. Bouche

**Relever** : position verticale en % de la tête (Toro : ~73,5 %), largeur, épaisseur du trait, toutes les formes vues (neutre, sourire, ouverte, cri, moue, dents, croc). Si les personnages parlent : quelles formes reviennent et à quelle cadence (Toro : une bouche toutes les 2-3 images).
**Construire** : un jeu de bouches en calques ; une bouche qui s'ouvre est le même dessin qui se transforme (sourire → gueule), **jamais deux bouches visibles ensemble**. Pour la version publiée, des bouches à nous dans le même esprit (pas de décalque de celles de la référence).
**Déjà raté** : bouche épaisse dans un style à traits fins ; deux bouches superposées pendant une ouverture ; fausse parole sur un personnage muet.

## 4. Visage assemblé → J1

Yeux + sourcils + bouche (+ marques : joues rosées, grain de beauté, taches) sur la peau en aplat, au gabarit 1024. On ne règle **que** les positions et échelles, en % de la tête. Comparer avec `comparer.py` (superposition et contours) pour chaque expression.

**Déjà raté** : « les yeux sont trop haut » (Toro : centre des yeux remis à ~48 % de la hauteur de tête) ; trop de traits (nez, joues, hachures) quand la référence n'en a pas ; tête en aplat trop large qui fait paraître les yeux trop petits.

**J1** : une planche de tous les visages (expressions principales), référence | nous | superposition.

## 5. Forme de tête

**Relever** la silhouette (super-ellipse, cube arrondi, poire, haricot…), les rapports largeur/hauteur, la couleur de peau mesurée sur plusieurs plans. Sur une tête 3D, savoir où va le visage : sur la tête cylindrique t4, les yeux restent sur 25-75 % du flanc avant, et leur hauteur se mesure sur la texture, pas en théorie.
**Déjà raté** : tête « trop propre » ou à facettes quand la référence est lisse mais pas parfaite ; têtes beiges quand la référence les veut blanches ; une seule teinte de peau pour tout le monde (figurants : plusieurs teintes ; principaux : la teinte de la maison).

## 6. Cheveux

**Relever** sous 4 angles : silhouette (contour superposé), nombre de mèches visibles, forme des pointes, direction de chaque grande mèche, épaisseur de la frange, volume sur les côtés, raie, couleur et ombre propre.
**Construire** à partir d'un épi placé en arrière du sommet ; mèches en rubans larges à la racine et pointus au bout, pointes déviées, qui partent dans des directions variées ; volume sur les côtés ; frange qui dégage les sourcils. En 2D : une forme par mèche, empilées. En 3D : mèches posées sur un ellipsoïde ; bords crénelés par masque pour un style pixel. Un blond reste jaune sous la lumière, jamais blanc.
**Déjà raté** : « bananes » (bouts arrondis), « cornes » (pointes horizontales), raie centrale en étoile (« tout part du milieu, ce n'est pas naturel »), « giga front », frange en barre, cheveux qui manquent de volume.

## 7. Tête complète

Visage + forme + cheveux, gros plans sous 3 angles au moins (face, 3/4, profil). C'est ici que se voient : frange qui coupe les sourcils, lunettes au-dessus des yeux, moustache qui ressort en « bec » au lieu d'être entre nez et bouche, barbe pas enracinée sous la bouche, bonnet ou oreilles décalés, capuche ou casque doublés ou traversés par les cheveux (une capuche est une seule pièce qui passe au-dessus des cheveux). La fiche en pied ne montre pas ces défauts : seul le gros plan les montre.

## 8. Corps

Si le style est proche d'un format déjà validé par la maison (cubique façon Roblox : `Perso4` t4, cotes R6 — tête 1,2, torse 2 × 2 × 1, bras et jambes 1 × 2 × 1), **garder ce corps** et ne changer que les textures ; demander avant de toucher au format. Sinon, relever les proportions en têtes de haut et construire : Blender par script pour un corps organique continu (étalon pixel : vrai low poly à facettes, 20 os, poids par distance), pièces SVG articulées pour de la 2D.
Rig : torsion de la taille ≤ 10° (20° pour un coup), pli ≤ 25° ; une inclinaison du corps entier passe par la racine.
**Déjà raté** : VRoid (« grave moche »), personnages en pièces rigides (« pas de qualité »), corps et costume refaits dans Blender pour un style cubique (« vraiment horrible »), pieds en relief au lieu de bottes peintes, échelle du perso contre le décor.

## 9. Tenue

**Relever** chaque pièce sur plusieurs gros plans (la couleur d'une tenue se juge sur 3 à 5 éclairages) : coupe, longueur, col, poches, boutons, motifs, bord, ce qui est en volume et ce qui est peint, ombres peintes ou non.
**Construire de l'intérieur vers l'extérieur** : peau, haut, bas, chaussures, puis pièces extérieures (col, écharpe, cape, mantelet, épaulières), puis accessoires. Chaque pièce est un composant réutilisable. Cravate, col, galons, liserés, boucles se **peignent sur la texture** ; les pièces extérieures épousent le cou et les épaules (jamais posées dessus) ; les épaulières suivent le bras. Ombres et saleté peintes seulement si la référence en a (Toromation oui, style t4 non : « enlève les ombres chelou »).
**Déjà raté** : cravate en 3D, épaulettes en deux rectangles (« la tenue de Milo est horrible »), col « très mal incrusté », crasse excessive, blocs collés au lieu de vrais vêtements, héros en haillons (« pourquoi il ressemble toujours à un SDF ? » : tenue soignée, la pauvreté se dit par l'histoire), uniforme confondu avec une tenue de combat (une tenue par rôle), logo ou marque.

## 10. Personnage complet → J2

Fiche : face, 3/4, profil, dos, gros plan du visage, pose d'action (bras levés, jambe avancée : rien ne doit traverser), d'abord en lumière neutre de studio pour juger le dessin, puis en lumière de scène à côté de la référence. Vérifier que les autres personnages déjà faits n'ont pas bougé (rendu identique au pixel).
**J2** : une seule grande fiche avec tous les nouveaux personnages ensemble, la référence à côté. Jamais un par un.

## 11. Jeu : expressions, parole, corps

- Toutes les expressions de la référence, par paramètres sur les briques gelées.
- Parole : lèvres pilotées par l'énergie de la voix, cadence relevée sur la référence ; répliques importantes en gros plan face caméra.
- Clignement (Toro : 3 images), changement d'expression en coupe sèche ou fondu selon la référence.
- Le corps entier joue en permanence : respiration, poids, tête, réactions ; un geste = anticipation, action de tout le corps, impact, suivi. « C'est que leurs bras qui bougent » est un retour répété quatre fois.
- En gros plan, aucun bras ni mèche devant le visage.

## 12. Cas particuliers

- **Monstre ou ombre** : yeux et bouche posés sur la tête et qui en suivent la forme (cachés quand la tête est cachée, proportions d'un visage), jamais un calque plat qui flotte devant (« ultra moche, dans un overlay »).
- **Personnage connu** (super-héros…) : côte à côte avec une vraie image du personnage avant d'animer ; forme exacte des yeux du masque, motifs du costume, rien d'inventé (pas de noir sur des joues qui n'en ont pas).
- **Matière vivante** (feu, eau, énergie) : effets en volume animés autour du corps, jamais une texture plate peinte (« vraiment nulle, très plate »).
