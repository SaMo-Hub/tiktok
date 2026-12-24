# « Le poids des morts » (a64 à a69) : bible visuelle (24/12/2026, à valider)

Demande de Sacha : fiches des personnages, décors et lumière, **inspirés de Soul Eater**. Histoire : `episodes/serie-poids-des-morts.md`.

## 1. Ce qu'on prend à Soul Eater, ce qu'on laisse
| On prend (la grammaire) | On laisse (sa signature) |
|---|---|
| Ville gothique de travers, rien n'est droit | La lune et le soleil qui rient, tout visage dans le ciel |
| Silhouettes asymétriques, lisibles en ombre chinoise | La faux, les armes qui ont un œil ou un visage, les armes qui redeviennent humaines |
| Horreur joueuse : inquiétant et drôle à la fois | Les crânes, le masque de la Mort, l'école, les cravates d'uniforme scolaire |
| Peu de couleurs par plan : un sombre, un clair, un accent | Le duo manteau noir et couettes, les cheveux blancs en pics couchés, les rayures symétriques |
| Ombres franches, découpées, colorées | Les âmes en boules bleues à petite queue |

**Nos trois signes à nous**
1. **Un ciel sans étoiles.** Les morts sont coincés en bas. Chaque arme brisée devient une étoile : ciel vide à l'épisode 1, ciel plein à la dernière image de l'épisode 6. Jamais d'étoile à l'écran avant l'épisode 2.
2. **Le rouge = Akio.** Son écharpe est le seul rouge de toute la série. Ni sang, ni toit, ni lumière rouge.
3. **Le cuivre et le vert-de-gris.** Riku est cuivre neuf ; Naomi, la même couleur vieillie. Ils portent le même deuil.

## 2. Style de rendu
**Référence complète et à jour : `docs/style-fusion.md`** (iris de chacun compris ; elle remplace les couleurs et tailles d'yeux des fiches ci-dessous).
Style **fusion** de L'Ordre de Yomi, validé par Sacha : corps `F0` / `FINE` / `G` de `YomiTroupe.tsx`, proportions Roblox (grosse tête, corps trapu), contour noir, yeux de la banque (`bibliotheque/three/yeux/`), tissus d'un seul tenant avec plis. Ce qui change : la lumière et la palette (§ 5), les coiffures, les tenues et les décors, tous nouveaux.
**Décisions de Sacha du 24/12 au soir** : proportions **plus humaines**, celles de « Le dos » (`FORME` de `Silhouette.tsx`), à la place du corps trapu ; **yeux de tous à 90-100 % de la taille de ceux de Riku**, même famille de forme (cela remplace les « yeux fins, étroits, petits » des fiches ci-dessous) ; le style de rendu final sera choisi plus tard. Personnages et décors jugés « très stylé », « très très bien ».
Règles de Sacha à tenir : peu de traits (ni nez, ni rides, ni cernes), blanc de l'œil pur, cheveux en mèches qui partent d'un épi, aucune saleté ni ombre peinte, col et cape qui épousent les épaules, personne n'a l'air d'un sans-abri, une coupe, une forme d'œil et un iris différents pour chacun.

## 3. Les personnages

### Riku, 16 ans, le héros (voix `sacha`)
- **Silhouette** : petit, un triangle posé sur la pointe : énorme hache en diagonale dans le dos, épaules trop larges, jambes fines.
- **Cheveux** : cuivre vif, en bataille, tous soufflés du même côté ; une grosse mèche barre le front sans cacher les sourcils. **Yeux** : grands, ronds, gris clair, francs. Sourcils épais.
- **Tenue** : la veste d'officier d'Akio, trop grande, propre et bien coupée : prune très sombre, doublure moutarde qu'on voit au col et au revers ; manche droite retroussée jusqu'au coude, manche gauche qui couvre la moitié de la main. Harnais de cuir en travers du torse (il tient la hache). Pantalon noir, bottes montantes à boucles.
- **Détail signature** : bandes claires autour des deux paumes (il porte à deux mains).
- **Jeu** : sourire de travers, tout le corps part avec la hache. Mines : fier, effort, choc, tendre.

### Akio, la hache
- **Silhouette** : plus haute que Riku. Une seule lame, immense, en forme d'aile ouverte ; talon court en face ; manche légèrement courbe. **Aucun œil, aucun visage.**
- **Matière** : acier sombre bleuté, tranchant clair ; un filet de cuivre court dans la lame comme une veine, il s'éclaire quand Akio retient un coup. Entailles visibles sur le fil. « AKIO » gravé près du manche.
- **Signature** : l'écharpe rouge nouée en haut du manche, deux longs pans qui réagissent avant la lame.

### Akio vivant, 20 ans (ép. 3 et 6, voix `dorian`)
- Grand, dos large. Même cuivre que Riku, cheveux plus longs, noués bas sur la nuque. Yeux rieurs, mi-clos, même gris. Veste prune à sa taille, écharpe rouge.
- **Akio monstre** (ép. 3) : moitié droite prise par des plaques et des lames, comme des plumes de métal ; moitié gauche intacte, l'écharpe intacte, l'œil gauche humain.
- **Akio de lumière** (ép. 6) : silhouette or pâle, un peu transparente ; l'écharpe garde son rouge.

### Naomi, 28 ans, l'inconnue (voix `romy`)
- **Silhouette** : une longue ligne verticale, coupée par un marteau de forge porté en travers du dos.
- **Cheveux** : noir bleuté, coupés court au couteau d'un côté, longs jusqu'à la mâchoire de l'autre. **Yeux** : fins, vert-de-gris clair, calmes. Sourcils fins.
- **Tenue** : long manteau ivoire asymétrique, un pan court, un pan jusqu'à la cheville, bas noirci en dents irrégulières ; col montant ; dessous vert-de-gris sombre ; ceinture d'outils.
- **Signature** : un seul long gant noir, à droite ; une bague de cuivre à une chaîne, au cou.
- **Le métal, épisode par épisode** : doigts (1), coude (2), épaule (3), moitié du torse (4), tout sauf la moitié du visage (5 et 6). Plaques vert-de-gris qui se chevauchent, nettes, en volume.

### La capitaine Ibuki, 45 ans (voix `directrice`)
- **Silhouette** : droite, larges épaules, cape courte sur un seul côté.
- **Cheveux** : gris acier, tirés en arrière, une mèche blanche. **Yeux** : étroits, ambre foncé, sévères, qui s'adoucissent pour Riku.
- **Tenue** : uniforme prune de la garde, impeccable, plastron moutarde sourd, gants blancs.
- **Signature** : un **fourreau vide** à la hanche ; elle n'a jamais voulu porter un mort. Après l'épisode 1, le petit couteau du héros y pend.
- **Son arme** (ép. 4) : longue épée blanche, droite, sans ornement, « IBUKI ».

### Le général Kuze, 70 ans (voix `grandpere`)
- **Silhouette** : un bloc, le plus large de tous ; tête ronde, petits yeux ; il se penche toujours vers les gens, comme un grand-père.
- **Cheveux** : blancs, courts, favoris qui rejoignent une grosse moustache. **Yeux** : petits, bleu très pâle, plissés, vraiment gentils. Il ne fait jamais une tête de méchant : c'est ça qui fait peur.
- **Tenue** : long manteau blanc d'os, boutons noirs, fourrure noire au col ; des dizaines de **plaques de soldats** cousues en rangs sur la poitrine, un prénom sur chacune.
- **Signature** : une canne qu'il n'utilise pas ; il tapote l'épaule des gens.
- **Le monstre aux dix mille bras** (ép. 4 et 5) : plus haut que les clochers ; un manteau de milliers d'armes qui s'ouvre comme des ailes ; au milieu, sa petite tête souriante, inchangée.

### Le monstre aux sept bras (ép. 1, voix `ombre`)
- **Avant** (affiche) : héros à la mâchoire carrée, cape moutarde, sourire immense, pouce levé.
- **Monstre** : trois fois Riku. Bossu, tordu, plaques de métal noir ; sept bras tous différents, plantés de travers, un par arme : bouclier, lance, deux sabres, fléau, arc, marteau. Lambeau de cape moutarde. Visage de métal lisse, fendu, avec **un seul œil humain**, triste.

### La petite fille au bouclier, 8 ans (voix `nina`)
- Minuscule, deux chignons noirs, frange droite, yeux immenses noisette, robe moutarde, grosses bottes. Elle traîne un bouclier deux fois plus grand qu'elle, « HARU » (son père). Elle revient aux épisodes 1, 2 et 5.

### Soldats et habitants
- Garde : veste prune courte, col moutarde, casquette molle qui penche. Habitants : tons sourds (olive, brique passée, bleu ardoise), peaux variées ; chacun a un crochet à la porte avec l'arme de quelqu'un.

## 4. La ville : L'Enclume
**Décors et lumières validés par Sacha le 24/12/2026** (« magnifiques ») : les sept lieux de `out/t4/poids/planche-univers.jpg` et `planche-lumiere.jpg`, ciel en spirales compris. Ne plus changer leur dessin ni leurs couleurs. Code : `src/t4/PoidsVille.tsx`, `PoidsKit.tsx`, `PoidsBriques.tsx`, compositions `src/index-a64-decor.tsx`. À compléter à la fabrication, sans changer le style : habitants aux fenêtres (ép. 5), forme des morts qui montent au ciel (ép. 6).
Une ville-forge perchée sur un rocher en forme d'enclume, au-dessus d'une mer de brume. On y fabriquait des cloches ; depuis, on n'y garde que des armes.
- **Architecture** : maisons hautes et étroites qui penchent les unes vers les autres, toits pointus tordus comme des chapeaux, cheminées en zigzag, escaliers qui tournent dans le vide, fenêtres ogivales jamais alignées, ponts en arc. Murs bleu ardoise, toits prune, joints clairs.
- **À chaque porte, un crochet et une arme**, avec un prénom et parfois une bougie : une ville entière qui vit avec ses morts.
- **Dans l'air** : cendre claire qui tombe lentement, braises. Jamais de neige (c'est Yomi).
- **Le ciel** : grand croissant de lune fin, très bas, posé de travers, ébréché comme une vieille lame. Sans visage. Aucune étoile.

| Lieu | Épisodes | Ce qu'on y voit | Lumière |
|---|---|---|---|
| **La place de l'Enclume** | 1, 2, 5, 6 | Pavés en losanges, enclume géante au centre, façades en cercle, l'affiche du héros, au fond l'Arsenal | Nuit prune ; fenêtres moutarde ; lune froide derrière les personnages |
| **Les toits** | 1, 5 | Pentes folles, cheminées, mer de brume, la ville entière | Contre-jour de lune, braises qui montent |
| **L'école** | 2 | Cour étroite, mur dessiné à la craie, préau tordu, marelle | Fin de jour, ciel moutarde, longues ombres prune |
| **Le couloir** | 3 (souvenir) | Couloir trop long, parquet, porte entrouverte, petites chaussures et grandes bottes côte à côte | Une seule lampe ambre au fond ; la silhouette s'y découpe |
| **L'Arsenal** | 3, 4 | Dedans, une nef immense : dix mille armes pendues à l'envers comme des chauves-souris, passerelles, un prénom sous chacune | Vert-de-gris très sombre, un rayon ivoire qui tombe de la rosace |
| **La ville en guerre** | 5 | Le géant derrière les clochers, toutes les fenêtres qui s'ouvrent | Ciel orange brûlé, contre-jours, braises |
| **La nuit des étoiles** | 6 | La même place, vide et calme, les crochets nus | Bleu profond, or pâle des morts, puis des milliers d'étoiles |

## 5. La lumière
- **Trois valeurs par plan** : un sombre (prune), un clair (ivoire ou moutarde), un accent. Le rouge n'est là que si Akio est là.
- **Ombres découpées, colorées en prune, jamais noires** ; les ombres portées sont longues et obliques, elles dessinent le sol.
- **Contre-jour partout, visage toujours lisible** : un liseré froid derrière, une lumière douce devant. Jamais de visage brûlé ni plus sombre que le fond.
- **Un épisode, une couleur** : 1 prune et moutarde · 2 moutarde du soir · 3 ambre et noir · 4 vert-de-gris · 5 orange brûlé · 6 bleu nuit et or.
- **L'effet d'une arme brisée** : la lame se fend le long de sa veine de cuivre, une lumière or pâle en sort en ruban, monte tout droit et s'accroche au ciel, petite et fixe.

## 6. Livrables de la première planche
Code : `src/t4/PoidsPersos.tsx`, `PoidsArmes.tsx`, `PoidsVille.tsx`, `PoidsPlanche.tsx` ; images : `out/t4/poids/`.
