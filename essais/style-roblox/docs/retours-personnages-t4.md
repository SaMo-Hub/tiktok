# Retours de Sacha sur les personnages t4 (Milo, Côme)

Source : deux journaux de conversation du 15/12/2026 (session 562a33d7, puis sa suite e7b2e47e), de la demande d'analyse de « The Black Orb » à la validation de l'uniforme de Milo. Heures de Paris. Objectif : créer les prochains personnages seuls, en une passe, sans refaire ces essais. Les décisions sont reprises en section 2, la méthode en section 3.

Légende : VALIDÉ (Sacha l'a dit), REJETÉ (Sacha l'a refusé ou corrigé), ESSAI (étape intermédiaire), ERREUR (malentendu ou erreur de l'assistant).

## 1. Retours chronologiques

### Cadre de départ

- 15/12 08h29 — « analyse tout, détail, détail, détail… recrée un truc similaire, presque copier, en français, de la même qualité… tu sais le nombre d'essais qu'il faut, pas besoin de me demander mon avis ». Réponse : analyse de 4 épisodes (~330 images), kit `t4`, épisode « La lanterne noire » en 3 tours de corrections. ESSAI (jugé « pas au niveau »).
- 15/12 09h44 (message adressé par erreur) — « les jambes dépassent des pieds ». Pieds en relief ajoutés puis retirés (« je parlais pas à toi »). ERREUR. Les bottes restent peintes sur le bloc de jambe, comme dans la référence.

### Premier cadrage : qualité générale, textures, yeux

- 10h02 — « c'est pas encore ça au niveau des yeux, de la lumière, des cheveux, des tenues… si tu dois aller sur Blender, fais-le, je veux que ce soit ultra premium ». Réponse : yeux, cheveux, lumière, tenues refaits en Three.js. REJETÉ (insuffisant).
- 10h10 — « les textures que tu crées sont plates, les yeux, les vêtements, tout est plat ». L'assistant comprend « relief 3D » et lance des galons et boutons modélisés. ERREUR.
- 10h12 — « non c'est pas ce que je voulais dire ». Rien n'était modifié, rendu arrêté.
- 10h13 — « les textures sont plates (les yeux n'ont pas de vie, les vêtements sont trop simples), j'ai besoin de couleur, de caractère ; pour le moment crée 1 ou 2 persos de référence, après on fera les autres ». Réponse : deux personnages, Milo et Côme, avec yeux « vivants » et tenues plus riches. ESSAI.
- 10h32 — fournit 7 images de référence d'yeux : « on va commencer par les yeux, teste en plusieurs pour voir lequel est le meilleur ». Réponse : 6 styles d'iris (vivant, cristal, motif, galaxie…). REJETÉ.
- 10h36 — « c'est la forme que je voulais que tu changes, là tu as changé juste la pupille ». Réponse : planche de 6 formes d'œil (amande, ronde, tranchante, tombante, manga, mi-close) avec le même iris. ESSAI (la forme est le sujet, pas l'iris).
- 10h39 / 10h40 — image d'un visage : « essaie de faire un visage comme ça, sans tous les détails, mais la forme des yeux, du nez et de la bouche ». Réponse : yeux très grands et ronds, nez en encoche, bouche en sourire de chat. ESSAI.
- 10h41 — « remets tous les yeux ensemble mais moins gros » puis « récupère un visage de la vidéo originale pour comparer ». Réponse : planche des 4 visages de la vidéo contre 8 essais (yeux réduits de ~18 %). On constate que les yeux de la vidéo sont plus larges et plus plats que les nôtres.

### Tête et corps Roblox

- 10h48 — « déjà la forme de notre tête n'est pas bonne, elle ne ressemble pas assez à une tête de personnage Roblox, et oui essaie de coller à la vidéo ». REJETÉ (forme de tête).
- 10h49 — « la tête est un peu plus haute et manque de border radius, et il est trop propre, le border radius ». Réponse : tête plus haute que large, grand rayon mou. REJETÉ (arrondi trop parfait).
- 10h49 — « c'est mieux ce que tu as fait ». Étape intermédiaire.
- 10h50 — « là le border radius est trop puissant ». Réponse : côtés droits, coins plus serrés.
- 10h52 — « réduis un peu » puis « la tête est un peu trop haute aussi ». Réponse : arrondi réduit d'un cran, tête abaissée d'environ 7 %.
- 11h05 — fournit `roblox-r6.glb` : « voici la forme d'un corps Roblox ». Réponse : cotes relevées dans Blender (tête 1,2 × 1,2, congé de 0,3 ; torse 2 × 2 × 1 ; bras et jambes 1 × 2 × 1 ; chanfrein ~0,065). Notre tête et notre corps sont recalés dessus. VALIDÉ par construction (c'est son modèle).
- 11h08 — « maintenant on a le même corps ; je veux le corps Roblox (face, côté, etc.) en comparaison avec le nôtre (face, côté, etc.) ; tu peux enlever vêtements et coupe pour l'instant ». Réponse : planche de 4 vues (face, trois quarts, profil, dos), proportions identiques.
- 11h10 — « on rendrait la tête moins smooth comme le Roblox de base ? ». Réponse : arrondi en 4 bandes à facettes. Puis 11h11 — « remets comme avant ». REJETÉ (facettes), arrondi lisse conservé.

### Visage façon anime (référence n° 3)

- 11h12 — 4 images de référence : « fais la même tête que le méchant de Demon Slayer, le #3 ». Réponse : visage de Côme refait (yeux anguleux, iris rouge, sourcils épais). REJETÉ.
- 11h13 — « tu vois bien que c'est pas pareil ». Constats : yeux et sourcils deux fois trop gros, nez et joues roses en trop, peau orangée par la lumière, cadrage plus serré.
- 11h15 — « pourquoi les yeux ils montent comme ça ? ». Cause : coin externe relevé (« œil de chat ») plus expression de colère. Dans la référence l'œil est quasi horizontal, c'est le sourcil incliné qui donne l'air méchant. REJETÉ puis corrigé.
- 11h17 — « là tu penses que c'est bien ; arrête de créer des textures ultra simplistes, si tu as besoin de créer des images vectorielles avec plus de points pour arriver au résultat final, fais-le ». Réponse : visage redessiné « à l'encre » (traits à épaisseur variable, courbes à ~50 points, iris en couches). Puis coupure de quota à 11h20, reprise à 13h10.

### Visage dessiné dans Figma (voie retenue)

- 13h28 — « là il y a trop de traits sur le visage, je veux vraiment comme ça [image] ; et la forme des yeux n'est pas encore parfaite, tu peux d'abord le faire sur Figma, ou je te passe un asset des yeux ? ». Réponse : visage épuré (yeux, sourcils, un pli, bouche). REJETÉ (trop de traits, forme d'œil approximative).
- 13h33 — lien Figma avec l'œil de Sacha : « voici les assets ». Réponse : œil de 39 tracés exporté en SVG et posé sur Côme. ESSAI.
- 13h37 — « exporte-moi le visage sur Figma, donc tête plus yeux ». Réponse : cadre « Tête Côme » 600 × 600 (tête, deux yeux, bouche) dans son Figma.
- 13h42 — « je voudrais que tu reconstruises l'œil, il est très mal construit : une frame pour la pupille, une autre pour le fond, cils, etc., après avoir reconstruit le SVG de la bonne manière… 2 yeux SVG ». Réponse : œil original rangé en 10 calques nommés. REJETÉ (la construction n'est pas bonne).
- 13h48 — « le premier tu l'as toujours pas bien construit : je veux une frame pupille avec iris (le truc noir), le fond rouge, la lumière blanche, puis la forme blanche toute seule ; actuellement ce sont des formes automatiquement vectorisées donc il y a des trous, si je veux déplacer la pupille je ne peux pas ». Réponse : blanc d'un seul tenant, iris et pupille en bloc complet, déplaçable sans trou (testé à ±60 px).
- 14h05 — « je veux que la tête soit comme ça » (lien Figma 470-163 + image). Réponse : sa tête modifiée exportée et projetée sur la tête 3D (cylindre).
- 14h07 — « il faut juste créer un sourcil ». Réponse : sourcils ajoutés dans Figma (barre noire épaisse côté nez, effilée vers la tempe, liseré gris).
- 14h13 — « oui c'est bon pour le moment ; garde cet œil en composant pour le réutiliser après ; maintenant je voudrais que tu mettes à jour les 2 persos ». VALIDÉ (œil de Côme). Tête de Milo créée dans Figma (mêmes yeux en vert, sourcils bruns).
- 14h15 — « pourquoi tu n'utilises pas le MCP de Figma ? ». Il était bloqué dans les réglages de la racine (contexte allégé). Rebranché plus tard, voir 15h30.
- 14h20 — « augmente l'épaisseur de la bouche ». Réponse : trait de 3 à 7 dans Figma, bouts arrondis, sur les deux têtes. Plus tard, la comparaison à la vidéo (14h22) montre que la bouche de la référence reste beaucoup plus fine.
- 14h22 — « compare nos têtes et celle de la vidéo de base ». Écarts relevés : cheveux, œil de Milo trop proche de celui de Côme (même œil féroce recoloré), trait trop lourd, bouche trop marquée, visage qui remplit toute la tête, lumière.
- 14h24 — 6 images d'yeux : « crée des variantes de l'œil, plus féminin, jeune garçon, etc. » et « est-ce que tu as compris ce qui n'allait pas dans les anciens yeux et pourquoi ils sont mieux maintenant ? ». Réponse : synthèse (voir section 2) puis 6 variantes dans Figma (féminin doux, féminin froid, jeune garçon, héros doux, blasé, fillette). Puis 14h26 — « utilise le MCP de Figma ». REJETÉ ensuite (voir 14h31).
- 14h31 — « dans la comparaison enlève la référence Demon Slayer et rajoute plusieurs persos de la vidéo de réf ». Réponse : planche avec 4 persos de The Black Orb. Constat : leurs yeux sont petits et calmes, leurs sourcils fins et loin de l'œil, leur bouche tient en trois petits traits.
- 14h31 — « [image] c'est pas la même qualité, améliore la forme des yeux, c'est pas ça, je veux vraiment des yeux animés ». REJETÉ (variantes dessinées par l'assistant).
- 14h32 — « inspire-toi des yeux de la réf, exporte seulement leurs yeux pour les voir en détail, c'est que du vecto eux aussi ».
- 14h35 — 2 images : « essaie de refaire la même chose, je veux presque une copie conforme des yeux ». Réponse : six copies tracées à la main en vectoriel, puis décalque couleur par couleur.
- 14h47 — « tu regardes le travail que tu fais, c'est vraiment de mauvaise qualité ». REJETÉ (copies à la main, courbes approximatives, iris raides).
- 14h52 — « il faut que tu crées un œil ; c'est bien de t'inspirer mais il faut bien le construire : cils, pupille, iris séparés, fond de l'œil ; il faut réfléchir comme un vrai illustrateur ». REJETÉ.
- 14h53 — « ses yeux sont vraiment simples quand tu les regardes ; pour le moment fais que les yeux de la réf vidéo : un grand cil, une pupille, un fond et des contours en bas ». Consigne de construction retenue.
- 14h54 — « après avoir fini ça, j'ai créé plusieurs yeux différents (25) dans Figma, on va utiliser ceux-là ». VALIDÉ (c'est la source des yeux finaux). Choix initial de l'assistant : œil 02 (rouge) pour Côme, 06 (vert) pour Milo.
- 14h58 — « les yeux sont du mauvais côté ». Cause : le calque en mise en page automatique de Figma range les enfants dans l'ordre des calques et ignore les positions. Corrigé en réordonnant (miroir en premier).
- 15h28 — [image] « voici les têtes avec quelques yeux ; toute la collection est dans le composant ; refais-moi juste les persos avec les bons yeux, car là ils ne sont pas bons » (cadre Frame 15, 498:14858). Réponse : Côme = première tête aux yeux rouges de la ligne du haut (4e en partant de la gauche), Milo = yeux verts. À prendre telles quelles, exportées depuis Figma.
- 15h30 — « utilise le MCP de Figma, c'est plus rapide et fait pour ça » puis « les prochaines fois utilise le MCP ». Débloqué dans les réglages, noté dans la mémoire et le `CLAUDE.md`.
- 15h30 — « ok c'est pas mal » (têtes et yeux). VALIDÉ. Passage aux cheveux.
- 15h52 — « les yeux de Côme et Milo sont au même emplacement en y ? » (non : Milo avait été remonté seul). Puis « remonte les yeux de Côme et la bouche des 2 ». Réponse : yeux de Côme remontés de 7 % de la hauteur de tête pour s'aligner sur Milo, bouches remontées de 5 %. VALIDÉ implicitement (on passe aux vêtements).

### Cheveux

- 15h30 — « on passe aux cheveux, compare les cheveux de nos persos avec la réf de base ». Constats : mèches lisses, arrondies, brillantes, en grands rubans larges à la racine et effilés ; peu de mèches (8 à 12) ; une ou deux pointes sur le front qui dégagent les sourcils ; volume proche de la tête ; couleurs saturées. Les nôtres : mates, à facettes, nombreuses, courtes, frange en barre.
- 15h32 — « milo c'est lequel ? » (confusion de la planche, clarifiée).
- 15h32 — « fais les cheveux blonds sur Côme ; la coupe de Milo est plutôt ok, juste remonte un peu les yeux » (yeux de Milo). La coupe de Milo est VALIDÉE ; Côme passe en blond crème, d'après le rival blond de la vidéo.
- 15h37 — « il y a quand même des problèmes dans la coupe : déjà les ombres que tu as faites sont beaucoup trop marquées (j'avais bien aimé ce que je voulais faire mais c'est trop marqué) ; la coupe n'est pas assez proportionnelle ; et remonte un peu le plus léger » (probable : « le plus léger » = légèrement). Réponse : blond moins jaune, ombrage lissé, stries atténuées. REJETÉ en partie.
- 15h40 — « la couleur est un problème mais la forme aussi… là on dirait des bananes ; il n'y a pas ce côté mèche piquante à la fin ; même les mèches du haut qui partent on dirait des cornes, c'est très bizarre ». Réponse : rubans fins pointus. REJETÉ (bananes, cornes).
- 15h41 — « c'est encore pire ce que tu es en train de faire ; essaie de tout le temps regarder ce que tu fais ; tout part du milieu, ce n'est pas naturel ; il faut que ce soit en mode animé, les cheveux d'un personnage d'animé, piquants, qui partent un peu dans tous les sens, fluides, naturels ». Cause : toutes les mèches partaient d'un point central du crâne (raie au milieu, étoile). Réponse : construction depuis un épi placé en arrière du sommet, chaque mèche passe par-dessus la tête et finit en pointe dans sa propre direction ; contrôle sous 4 angles (face, trois quarts, profil, dos). REJETÉ puis ESSAI.
- 15h44 — « un peu mieux mais ça manque de volume ». Réponse : mèches plus décollées du crâne, couche intermédiaire.
- 15h45 — « ça fait une coupe super haute et un giga front ». Réponse : volume repoussé sur les côtés et vers l'avant, frange plus basse.
- 15h47 — « ok ». VALIDÉ (coupe de Côme).
- 15h48 — « non, fais les choses qui restent » : trois retouches proposées par l'assistant (dessus un peu trop régulier, peau visible à la nuque de dos, épi presque invisible). Faites ; la sous-couche de nuque débordait ensuite sur la droite de la tête (corrigé après 16h12).

### Vêtements, Côme

- 15h54 — « maintenant on passe au vêtement ». Comparaison de tenues : références sourdes et profondes (brun terne, vert mousse, noir bleuté avec un seul accent rouge, bleu roi à liseré or), peu de détails, matière avec léger dégradé d'usure ; les nôtres vives, chargées, motifs plats.
- 15h57 — « le point le plus important, c'est les modélisations extérieures du vêtement ; la texture est plutôt ok, mais par exemple le collier qui les relie, l'écharpe, le col qui ressort, est très mal incrusté dans la tenue ; comparé à eux, même la cape du rival est mieux modélisée et plus naturelle ». REJETÉ (pièces rapportées). Réponse : col, écharpe, étole remodelés pour épouser cou et épaules ; contrôle sous 4 angles.
- 16h12 — « ok c'est mieux, essaie de faire la tenue en mode rivale pour voir ». Côme habillé en rival (col montant noir à liseré rouge, plaques sombres, étole de fourrure brune, boules dorées, brandebourg).
- 16h12 — « il y a un truc chelou sur la droite de la tête de Côme ». C'était la sous-couche de nuque. Corrigé.
- 16h19 — « go faire un perso par perso avec leur comparaison dans la vidéo ; quand t'as fini présente-moi un seul perso avec sa réf ». Méthode retenue (voir section 3).
- 16h24 — « le col a un problème : sur la droite il faudrait qu'il soit un peu devant ; les textures sont trop détaillées ; et les ombres, les mains sont chelou : c'est la lumière ou la texture ? ». Cause : ombre d'usure peinte appliquée à toute la texture de manche, mains comprises. Texture allégée, col avancé.
- 16h25 — « enlève les ombres chelou directement mises sur les textures, et le col mets-le encore un peu plus devant ». Plus aucune ombre peinte dans les textures ; seule la lumière ombre. VALIDÉ comme règle.
- 16h31 — « la ceinture est mal designée, remets la texture de carreaux, et je voudrais que le col soit un peu plus bas ». Ceinture noire à liserés or, brandebourgs, carreaux rétablis.
- 16h32 — « la boucle de la ceinture doit être plus grosse, comme une vraie ». Boucle d'or en relief, cadre épais, ardillon, fond rouge.
- Côme est ensuite considéré comme calé (la session ne revient plus dessus et ses rendus restent « identiques à l'octet près »).

### Vêtements, Milo

- 16h33 — « maintenant on passe à Milo ; Milo devient un mage, après il doit avoir sa tenue de combat, non ? » Deux tenues prévues : départ (paysan) et combat.
- 16h36 — « la sienne a plus de texture » (la tunique du héros de la vidéo). Réponse : laine suédée, trame fine, plis.
- 16h38 — « rajoute de la crasse, etc. ». Réponse : taches de terre, traînées, bas effiloché.
- 16h46 — « c'est trop ». Crasse divisée par 2 à 3 et teintée en brun chaud.
- 16h47 — « remets comme avant sans la crasse, et fais la tenue de combat/mage ». REJETÉ (crasse).
- 16h48 — « dans la vidéo originale il a une tenue de mage comme tout le monde, non ? il est censé être dans une école ». Correction de fond : l'uniforme de l'académie, pas une tenue de mage de combat. La tenue de combat est mise de côté (`MILO_COMBAT`).
- 16h53 — « la tenue de Milo est horrible : les épaulettes sont juste 2 rectangles sur le torse, les couleurs ne sont pas assez saturées (comme Chrome, mais ça on verra avec la lumière), ça manque de détails ». REJETÉ. Réponse : demi-pèlerines épaisses qui coiffent l'épaule, plus de saturation, aiguillettes, broche, broderies.
- 17h01 — « la couleur n'est pas très belle et prends d'autres photos de réf pour le voir dans d'autres poses ». Les quatre épisodes sont téléchargés (yt-dlp, Chrome ne répondait plus) et 12 gros plans de l'uniforme sont extraits. Constat : l'uniforme est indigo profond tirant sur le violet, pas bleu roi électrique.
- 17h12 — « le mantelet doit être coupé au milieu et faire place à la cravate ». Puis 17h13 — « on doit avoir de l'espace dans le mantelet de Milo pour la cravate ». Fente en V.
- 17h16 — « tu as trop de contexte, tu fais n'importe quoi, lance un sous-agent pour le faire, c'est simple, refaire juste la même tenue ». Travail délégué à un sous-agent avec les gros plans.
- 17h26 — « c'est quoi cette cravate de fou ». REJETÉ (jabot 3D).
- 17h27 — « il faut que tu décomposes le personnage en plusieurs fois, que tu regardes ce qui est quoi : le mantelet, la cravate… c'était presque pareil pour Côme ; récupère la même cravate ; normalement chaque pièce de vêtement que tu fais devrait être un composant réutilisable ». Règle de fabrication retenue.
- 17h30 — « de base la cravate n'est pas censée être un objet en 3D, c'est censée être juste sur la texture du perso, comme sur Côme ». Puis 17h36 — « j'ai dit que la cravate ne devait pas être en 3D mais directement sur la texture du corps ». Le col blanc et la cravate d'or sont peints sur le torse avec la même fonction que Côme ; ne restent en relief que les deux grosses perles.
- 17h39 — « le mantelet n'est pas bon : on voit le contour jaune qui n'est pas parfaitement sur le bleu ; dessine le jaune sur la texture du bleu ; et ce n'est pas la bonne forme, regarde là où tu es ; et le col n'est pas encore bon ». Galon jaune peint sur la texture du mantelet.
- 17h55 — « OK c'est bien mieux ; juste il faut que le bleu soit le même sur tout le vêtement, et le liseré jaune ne va pas sur tout le col, sinon c'est très très très bien ». VALIDÉ (à 2 réglages près : un seul bleu, liseré qui fait tout le tour du col).
- 18h00 — « la cape est un peu bizarre, et la boucle de la ceinture un peu petite, sinon c'est parfait ». Cape refaite (sous le mantelet, largeur du dos, doublure plus foncée), boucle ×1,9. VALIDÉ.
- 18h01 — « c'est bien, il manque juste le collier qui relie les 2 boules ». Chaînette dorée en arc entre les deux perles. État final : uniforme de Milo VALIDÉ.

### Demandes de forme et de livraison (tous les essais)

- 14h20 — « fais comme avant et envoie les liens, là je ne peux pas les ouvrir » : toujours donner le chemin absolu complet des images (liens `file://` et chemin en clair).
- Cadrage de présentation : une planche avec la référence de la vidéo à gauche et notre rendu à droite, un seul personnage à la fois.

## 2. Règles qu'on en tire

### Principes généraux

- La référence est la vidéo, jamais l'idée qu'on s'en fait : « essaie de coller à la vidéo ». Toujours extraire des images de la vidéo sous plusieurs poses, pas une seule (le premier cliché « smiling » a trompé sur la couleur de l'uniforme).
- « Plat » veut dire : l'œil ou le vêtement manque de dessin, de caractère et de couleur. Il ne demande pas de volume 3D. Ne pas modéliser du relief en réponse à « plat ».
- Les textures « ultra simplistes » sont refusées : si le résultat l'exige, passer à des vecteurs plus riches (plus de points, plusieurs couches), pas à des formes géométriques.
- Chaque pièce de vêtement est un composant réutilisable et paramétré, partagé entre les personnages (cravate, écusson, brandebourgs, ceinture large, basque, losanges et bandes de manche).
- Décomposer le personnage en pièces (tête, yeux, cheveux, col, mantelet, cravate, ceinture, cape…), les régler une par une, et regarder le résultat à chaque fois.
- Peu de pièces rapportées en 3D, beaucoup de dessin sur la texture : les galons, cravates, cols de chemise et liserés se peignent sur le tissu qu'ils bordent, ils ne flottent jamais.
- Pas d'ombres, d'usure ou de saleté peintes dans les textures : la lumière de la scène fait les ombres.

### Tête et corps

- Corps et tête strictement aux cotes Roblox R6 relevées sur le `.glb` de Sacha : tête 1,2 × 1,2, congé de 0,3, torse 2 × 2 × 1, bras et jambes 1 × 2 × 1, chanfrein ~0,065. Pas d'invention de proportions.
- Arrondi de la tête : lisse (les facettes ont été rejetées), mais jamais « trop puissant » ni « trop propre » : côtés droits, coins serrés. La tête ne doit pas être trop haute.
- Pas de pieds en relief : les bottes sont peintes sur le bloc de jambe, comme dans la référence.

### Yeux et visage

- La forme et la silhouette de l'œil font le caractère, pas l'iris. Changer l'iris seul ne répond jamais à une demande de variante.
- Construction d'un œil, comme un illustrateur : grand cil (masse noire de la paupière du haut, épaisse, effilée, avec une aile au coin externe), blanc d'un seul tenant, iris à fente coupé par la paupière, pupille, reflets, fond, contour du bas. Chaque couche est une forme pleine, nommée et déplaçable, sans trou : l'iris et la pupille doivent bouger sans découvrir de vide.
- Yeux relativement petits, calmes, quasi horizontaux, laissant de la peau autour. Le caractère « méchant » vient du sourcil incliné et de la paupière, pas d'un œil relevé. Yeux trop gros ou trop montants rejetés.
- Peu de traits sur le visage : yeux, sourcils, un pli de paupière, bouche. Pas de nez, de joues, de poches ni de hachures. Bouche en trait fin, pas une barre épaisse.
- Sourcils fins ou bien dessinés (barre épaisse côté nez, effilée vers la tempe), jamais collés à l'œil en bloc.
- Chaque personnage doit avoir son propre regard : Milo ne doit pas ressembler à Côme avec un autre iris. Placer les yeux et la bouche de façon cohérente entre personnages (même hauteur d'yeux).
- Les visages se dessinent dans Figma (Sacha a fourni et dessiné les yeux lui-même, 25 yeux dans un composant), puis sont projetés sur la tête cylindrique. Ne pas redessiner les yeux de l'assistant : Sacha préfère ceux qu'il fournit.
- Limite connue : un visage image est figé (ni clignement ni expression). Une image par expression ou des calques séparés sont à prévoir.

### Cheveux

- Style anime : mèches en rubans fins, larges à la racine, effilés jusqu'à une pointe aiguë, qui partent dans tous les sens, fluides et naturelles. Jamais de « bananes », de cornes ni de boudins à bout arrondi.
- Construction : toutes les mèches naissent d'un épi placé en arrière du sommet, passent par-dessus la tête en arc, et finissent chacune en pointe dans sa propre direction (pas de raie centrale ni d'étoile).
- Volume : pousser sur les côtés et vers l'avant plutôt que vers le haut ; un dessus trop haut donne un « giga front ». Peu de grosses mèches lisibles plutôt que beaucoup de petites.
- Frange : une ou deux pointes qui dégagent les sourcils, jamais une barre horizontale qui les écrase (défaut de Milo noté à 14h22).
- Couleur : saturée et lumineuse mais pas trop jaune ; ombrage doux, pas de stries ni d'ombres trop marquées ; rien de visible à la nuque de dos ; pas de sous-couche qui déborde.
- Vérifier sous quatre angles (face, trois quarts, profil, dos).

### Corps et tenues

- Tenues sourdes et profondes (brun, vert mousse, noir bleuté, indigo), avec un accent de couleur par tenue, pas du vif saturé « jouet ». Mais le bleu de l'uniforme demande de la saturation et un seul ton sur toute la tenue.
- Peu de détails mais bien placés, qui se lisent de loin (écusson, losanges de manche, aiguillettes) ; pas de frises de triangles ni de cinq pièces.
- Matière : tissu avec grain fin et trame ; Milo paysan : laine suédée avec des plis ; la crasse seulement très légère, en brun terreux, vers le bas. Sacha l'a trouvée excessive en premier jet puis l'a retirée.
- Les pièces extérieures qui dépassent (col, écharpe, étole, mantelet, cape) comptent plus que la texture : elles doivent épouser cou et épaules, pas être posées dessus. Un col qui monte trop cache le visage de profil ; une écharpe ne couvre pas la bouche.
- Épaulières ou demi-pèlerines : de vraies pièces épaisses qui coiffent l'épaule, accrochées au bras (elles suivent quand le bras bouge), jamais deux rectangles sur le torse.
- Cravate, col de chemise, galon : peints sur la texture du torse ou du mantelet. Le galon jaune suit exactement le bord du mantelet. Le mantelet est coupé au milieu avec une vraie ouverture pour la cravate.
- Boucle de ceinture : une vraie boucle assez grosse, lisible. Elle est peinte pour Milo, en relief pour Côme.
- Un personnage a une tenue par rôle de l'histoire : Côme en rival, Milo en paysan au départ, en uniforme d'académie dans l'école, avec la tenue de combat gardée en réserve.
- Mains : la texture de la manche ne doit pas assombrir la main.

### Couleurs et lumière

- La couleur d'une tenue se juge sur plusieurs gros plans de la vidéo, pas sur un seul (indigo, pas bleu roi).
- Lumière de studio neutre pour juger un personnage, puis lumière de scène (chaude et dorée) pour juger l'ensemble. Peau claire, pas orangée.

## 3. Méthode et temps perdu

### Ce qui a fini par marcher

1. Comparaison plan par plan à la référence, un personnage à la fois : planche « vidéo à gauche, notre rendu au centre (face), à droite (trois quarts) », en présentant un seul personnage avec sa référence.
2. Plusieurs poses de référence : extraire de la vidéo (yt-dlp sur les reels, puis classement des images par part de pixels de la couleur voulue) 4 à 12 gros plans de face, trois quarts, profil, dos.
3. Contrôle sous quatre angles (face, trois quarts, profil, dos) à chaque modification, avant de montrer quoi que ce soit.
4. Dessiner les visages dans Figma, avec le MCP Figma (rapide, fait pour ça), les yeux fournis par Sacha en composants à calques nommés. Export en PNG, projection sur le cylindre de la tête. Piège : noms de fichiers versionnés pour contourner le cache d'images de Remotion.
5. Décomposer le personnage en pièces réutilisables et les confier à un sous-agent Sonnet avec les gros plans de référence et une consigne précise, quand le contexte de la session principale devient trop lourd (Sacha l'a demandé à 17h16). Vérifier que les autres personnages ne bougent pas (rendus identiques à l'octet près).
6. Corrections par petits pas, une pièce à la fois, avec la liste des écarts restants dite franchement.

### Étapes qui ont fait perdre du temps

- Prendre « plat » pour « il manque du relief » (10h10) : une modélisation 3D inutile, arrêtée avant d'aboutir.
- Changer l'iris au lieu de la forme de l'œil (10h32 à 10h36), puis des yeux trop gros, trop relevés (œil de chat + colère), des nez et des joues en trop (10h39 à 11h15).
- Redessiner soi-même les yeux de Sacha en vectoriel : formes géométriques, vectorisation automatique pleine de trous, copies à la main de mauvaise qualité, plusieurs allers-retours de 13h28 à 14h53. Ce qui a débloqué : que Sacha dessine lui-même les yeux dans Figma.
- Reconstruire l'œil (13h42 à 13h48) avant de comprendre l'exigence : couches séparées, pupille et iris déplaçables, forme blanche seule.
- Les yeux « du mauvais côté » (14h58) : mise en page automatique de Figma qui ignore les positions et ordonne par calque.
- Accumuler des mauvaises tentatives de cheveux (bananes, cornes, raie au milieu, dessus trop haut) de 15h32 à 15h47 : le principe « épi arrière + mèches en arc + pointes » aurait évité trois essais.
- Figma par Chrome : téléchargements bloqués, export par le presse-papiers, Chrome qui ne répond plus ; le MCP Figma était bloqué dans les réglages « pour économiser du contexte ».
- Mauvaise lecture de la tenue de Milo (tenue de mage de combat au lieu de l'uniforme de l'académie) ; première référence unique de l'uniforme (mauvaise couleur) ; crasse en trop ; épaulettes en rectangles.
- La cravate faite en 3D (jabot) alors que sur Côme elle était peinte sur la texture, alors qu'il aurait suffi de réutiliser la fonction déjà écrite pour Côme (17h26 à 17h36).
- Un contexte trop chargé dans la session principale (17h16) : l'assistant « fait n'importe quoi ». À éviter en déléguant plus tôt.
- Quotas atteints en cours de route (11h20, 14h39) : prévoir des étapes qui se reprennent sans perte.

### Recette pour le prochain personnage, en une passe

1. Rassembler 4 à 12 gros plans du personnage de référence dans la vidéo (visages, cheveux, tenue, dos et profil).
2. Corps et tête aux cotes R6 de Sacha, bottes peintes.
3. Visage : Sacha fournit ou valide l'œil (composant Figma à calques) ; sourcils fins, bouche fine ; yeux et bouche à la même hauteur que les autres personnages ; un œil distinct par caractère.
4. Cheveux : épi en arrière du sommet, mèches en rubans fins pointus, peu de grosses mèches, volume sur les côtés, frange qui dégage les sourcils ; contrôle 4 angles.
5. Tenue : décomposer en pièces, réutiliser les composants (cravate, écusson, brandebourgs, ceinture, basque, losanges, bandes de manche), peindre galons et cravates sur la texture, modéliser en 3D seulement le col, la cape, l'étole, les épaulières accrochées au bras. Couleur relevée sur plusieurs images. Pas d'ombre peinte.
6. Présenter une planche « référence / notre rendu » par personnage, avec les chemins absolus des images.
