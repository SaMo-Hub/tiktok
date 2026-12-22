# « Machin » (a56) : Anime Cube, premier script écrit sur le modèle de « 7 serrures » (22/12/2026, **REFUSÉ par Sacha le 22/12/2026, ne pas fabriquer**)

Famille A. Part de l'idée validée n° 7 (« Le dernier croyant » : on existe tant que quelqu'un croit en nous) (qui reste validée, puisque ce script est refusé). Méthode : `docs/veille/2026-12-22-moussa-7-serrures.md`. L'histoire, les personnages et les jeux de mots sont à nous.

**Résumé** : chacun porte son nom sur une plaque, et plus on le dit, plus on grandit. Personne ne retient celui d'Anatole : il est grand comme une allumette et tout le monde l'appelle Machin. Magnus oblige la ville à ne dire que son nom à lui ; il devient plus haut que les immeubles et tous les autres rapetissent. Anatole arrête alors de corriger les gens et écrit MACHIN sur sa plaque : un nom que tout le monde dit sans faire exprès. Il devient géant, et c'est Magnus lui-même qui l'achève de grandir. Le soir, dans le silence, il entend enfin d'où vient la voix qui dit son nom chaque nuit : de sa poche. Sa mère n'avait pas disparu, elle était devenue trop petite, parce que tout le monde l'appelait « maman ».

## Pourquoi il tient (les quatre questions)

| Question | Réponse |
|---|---|
| La règle se dessine-t-elle ? | Oui : on dit un nom, quelqu'un grandit. Compris sans le son. |
| Le méchant sort-il de la règle ? | Oui : il interdit tous les noms sauf le sien. |
| Le défaut du héros devient-il son arme ? | Oui : « Machin », le mot qui l'humilie, est celui que tout le monde dit. |
| L'intro revient-elle dans le final ? | Oui : la chanteuse, le boulanger et l'homme de la fontaine gagnent le combat, chacun avec son gag. |

- **Planté → payé** : « Passe-moi le machin, Machin » (le mot sert à tout) → dix mille fois par jour ; « tombé dans la fontaine » → il tombe sur Magnus ; « tu disparais » → « on devient juste trop petit » ; l'écharpe dans la poche → sa mère ; « Bonne nuit, Anatole » → deux fois.
- **Commentaire visé** : le prénom de sa mère. Simple, tendre, et tout le monde a une réponse. Second effet : « machin » se dit partout, donc on pense à la vidéo.
- **Noms** : Anatole (narrateur, 13 ans), Magnus, Nadia. Stella n'est qu'écrite.
- **Durée estimée** : ~134 s, 313 mots, voix 58 % du temps, 8,9 pauses de plus de 0,6 s par minute, 13 silences de 1,5 s ou plus (calcul à 4,1 mots/s ; les vrais repères viendront de la voix, contrôle `controle_rythme.py`).
- **Logique à ne pas casser** : seul compte le nom **écrit sur la plaque** ; dit exprès ou pas, il fait grandir. « Maman » n'est pas son nom, donc ne compte pas. La voix du soir suffit à garder Anatole en vie, pas à le faire grandir.

## Script

| # | Qui | Texte | Début (s) | Pause (s) | Image (et pendant le silence qui suit) | Raccord d'entrée |
|---|---|---|---|---|---|---|
| 0 | narr | Dans ce monde, chacun porte son nom. | ~0 | 0,4 | **1ʳᵉ image** : une plaque de laiton remplit l'écran, seule, centrée ; un pinceau finit le mot STELLA. | — |
| 1 | narr | Et plus on le dit, plus tu grandis. | ~2 | 0,5 | On recule d'un coup : la plaque est sur la poitrine d'une femme. La rue entière crie son nom, elle dépasse les toits. | 1 traverser l'objet |
| 2 | narr | Elle, elle chante. | ~5 | 0,3 | Stella, trois étages de haut, chante entre les immeubles ; les volets claquent au rythme. | coupe sur le mot |
| 3 | narr | Lui, il fait le pain. | ~6 | 0,3 | Même rue, même cadre : le boulanger, deux étages, livre les baguettes par les fenêtres. | 5 même place |
| 4 | narr | Lui, il est tombé dans la fontaine. Une fois. Devant tout le monde. | ~7 | 1,0 | Même cadre : le plus grand de tous, cinq étages, trempé, se cache le visage dans les mains. | 5 même place |
| 5 | narr | Et quand plus personne ne dit ton nom… tu disparais. | ~12 | 1,6 | Un vieil homme sur un banc rapetisse dans son manteau. Silence : le chapeau tombe, vide. | 6 le chapeau tombe → il tombe sur un rebord de fenêtre |
| 6 | narr | Moi, c'est Anatole. | ~16 | 0,5 | Le bord du chapeau s'écarte : derrière, une boîte d'allumettes ouverte. Un garçon grand comme une allumette s'y réveille. | 3 le premier plan découvre |
| 7 | boulanger (`grandpere`) | T'es qui, déjà ? | ~17 | 0,3 | Un œil géant à la fenêtre. | coupe sèche |
| 8 | Anatole (`sacha`) | Anatole. | ~18 | 0,4 | Tout petit, il montre sa plaque, très fier. | 4 le regard |
| 9 | boulanger (`grandpere`) | OK, Machin. | ~19 | 0,9 | Le boulanger s'en va. Silence : Anatole baisse la main. | — |
| 10 | narr | Personne ne le retient. Du coup, je peins les noms des autres. Les petites lettres, c'est moi. | ~21 | 0,4 | Il peint une plaque trois fois plus large que lui, suspendu à un fil. | 7 on recule : la plaque devient immense |
| 11 | chanteuse (`directrice`) | Passe-moi le machin, Machin. | ~25 | 0,6 | Elle montre le pinceau sans le regarder, lui non plus. Il le porte à bout de bras, plus grand que lui. **Indice** : le même mot sert pour l'objet et pour lui. | 4 le geste continue |
| 12 | narr | Ma mère a disparu quand j'avais six ans. | ~27 | 1,6 | Un dé à coudre vide, une minuscule écharpe pliée dessus. Il la glisse dans sa poche. | 5 même place, la nuit |
| 13 | narr | Pourtant, chaque soir, quelqu'un dit mon nom. | ~31 | 0,5 | Il est couché, la bougie s'éteint. | 8 la nuit tombe dans le plan |
| 14 | voix (`mere`) | Bonne nuit, Anatole. | ~34 | 1,8 | Noir. Ses deux yeux s'ouvrent. Silence : il regarde partout, personne. | — |
| 15 | narr | J'ai jamais trouvé qui. | ~36 | 0,5 | La boîte d'allumettes, vue de très haut, seule sur le rebord. | 7 recul lent |
| 16 | narr | Et puis Magnus a eu une idée. | ~38 | 0,5 | Une ombre passe sur la boîte, puis sur la rue. Une chaussure se pose sur la place. | 3 l'ombre cache tout |
| 17 | Magnus (`ombre`) | À midi, vous direz tous mon nom. Et aucun autre. | ~40 | 0,6 | La caméra monte : chaussures, manteau, plaques volées, visage au-dessus des toits. | 7 on remonte |
| 18 | foule (clones de `sacha`) | Magnus. Magnus. Magnus. | ~43 | 0,5 | À chaque « Magnus », il gagne dix étages et la rue perd une couleur. Au troisième, il cache le soleil. | 8 le monde change sans coupe |
| 19 | narr | Au bout d'une semaine, il cachait le soleil. | ~44 | 1,5 | Midi. L'ombre avance sur la ville et s'arrête sur la boîte d'allumettes. | 8 la lumière s'en va dans le plan |
| 20 | narr | Il a pris toutes les plaques. En trois jours, la ville tenait dans une boîte à chaussures. | ~48 | 0,6 | Trois saisies, trois plans : Stella, le boulanger, l'homme de la fontaine, et chaque fois la plaque arrachée remplit l'écran. Puis la boîte à chaussures : tout le monde dedans. | 2 la plaque sert de volet |
| 21 | narr | Moi, ça m'a pas changé grand-chose. | ~53 | 0,5 | Anatole, même taille qu'avant, mange une miette. | coupe sèche |
| 22 | narr | Alors je suis allé le voir. | ~55 | 3,5 | **Silence, l'ascension** : le lacet, l'ourlet, la chaîne de montre. | 4 le geste continue, trois fois |
| 23 | narr | Quarante-deux boutons. Je les ai comptés. | ~60 | 2,2 | Un bouton après l'autre, comme des marches. Silence : il arrive sur l'épaule, essoufflé, la ville minuscule derrière lui. | 7 la caméra monte plus vite que lui |
| 24 | Magnus (`ombre`) | T'es qui, toi ? | ~64 | 0,5 | L'œil de Magnus remplit l'écran ; Anatole se reflète dedans. | 6 forme sur forme |
| 25 | Anatole (`sacha`) | Anatole ! | ~65 | 0,5 | Il crie, il tend sa plaque. | champ-contrechamp |
| 26 | Magnus (`ombre`) | Connais pas. | ~66 | 2,0 | Une pichenette. **Image d'impact.** Il tombe. Silence. | — |
| 27 | narr | Toute ma vie, j'ai corrigé les gens. Moi, c'est Anatole. Pas Machin. | ~69 | 0,6 | Chute au ralenti, dos au vide ; les toits montent vers lui. | 4 la chute continue |
| 28 | narr | Et là… j'ai arrêté. | ~73 | 2,2 | Son visage se calme. Insert : sa main barre ANATOLE et écrit, sur le laiton : MACHIN. | 7 la caméra descend sur la plaque |
| 29 | narr | Un nom que tout le monde dit. Dix mille fois par jour. Sans faire exprès. | ~76 | 0,5 | Il atterrit à plat ventre dans la boîte à chaussures. Personne ne bouge. | 4 la chute finit |
| 30 | boulanger (`grandpere`) | Il fait quoi, machin ? | ~81 | 0,6 | Il prend dix centimètres. Tout le monde se tait. | coupe sur le mot |
| 31 | chanteuse (`directrice`) | C'est quoi, ce machin ? | ~82 | 0,5 | Encore. La boîte se déchire. | coupe sur le mot |
| 32 | homme de la fontaine (`come`) | Vas-y, Machin ! | ~84 | 0,5 | Il est grand comme un homme, il court. | 4 il court |
| 33 | Magnus (`ombre`) | Qu'est-ce que c'est que ce MACHIN ?! | ~85 | 0,3 | Le pied de Magnus s'écrase sur lui. Et s'arrête. Magnus comprend ce qu'il vient de dire. | 3 la semelle cache tout |
| 34 | — | **(silence)** | ~88 | 11,0 | **Le combat, 11 s sans un mot, une idée par plan** : deux mains soulèvent la semelle ; il se redresse au-dessus des toits ; Magnus lance ses plaques comme des lames ; Machin les attrape et les renvoie à leurs propriétaires ; Stella regrandit et chante, les vitres et le monocle éclatent ; le boulanger bloque un poing avec une baguette ; Magnus vacille ; l'homme de la fontaine regrandit, glisse… **et lui tombe dessus. Devant tout le monde.** | 4 et 6, ~0,6 s par plan |
| 35 | Magnus (`ombre`, tout petit) | Dites mon nom ! | ~99 | 0,5 | La poussière retombe. Les couleurs reviennent. Au fond du chapeau, une voix de moustique. | 8 les couleurs reviennent |
| 36 | boulanger (`grandpere`) | C'était qui, déjà ? | ~100 | 1,6 | Tout le monde hausse les épaules. | coupe sèche |
| 37 | narr | Ce soir-là, la ville s'est tue. | ~102 | 0,9 | Nuit. Machin, assis entre les immeubles, les genoux contre les toits. Il regarde sa plaque. | 8 la nuit tombe dans le plan |
| 38 | voix (`mere`) | Bonne nuit, Anatole. | ~105 | 2,4 | Il se fige. Silence : il baisse les yeux. | — |
| 39 | narr | Ça venait de ma poche. | ~108 | 2,0 | Deux doigts géants sortent l'écharpe pliée. Dessus, une femme grande comme un grain de riz. | 7 très lente avancée |
| 40 | narr | On ne disparaît pas. On devient juste trop petit pour qu'on nous voie. | ~112 | 0,6 | Sur son doigt, elle lui fait signe. | 5 même place, plus près |
| 41 | narr | Et chaque soir, elle disait mon nom. C'est pour ça que j'étais encore là. | ~116 | 0,6 | Trois nuits en trois images : la bougie, la poche, une lueur minuscule. | 5 même cadre, trois nuits |
| 42 | narr | Tout le monde l'appelait maman. Plus personne ne disait son nom. | ~120 | 1,2 | Souvenir doré : lui à six ans, « Maman ! Maman ! », et elle qui rapetisse en souriant. | 6 forme sur forme : les mains |
| 43 | Anatole (`sacha`) | Nadia. | ~124 | 1,4 | Elle prend dix centimètres. Il gratte MACHIN : dessous, ANATOLE. | — |
| 44 | Nadia (`mere`) | Anatole. | ~126 | 3,0 | Ils se répondent sans qu'on les entende, elle grandit, il redescend, jusqu'à la même taille. Il lui saute dans les bras. | 4 le geste continue |
| 45 | narr | Et la tienne, elle s'appelle comment ? | ~130 | 1,0 | Une plaque vide, en laiton, seule, centrée. | 1 on entre dans la plaque |
| 46 | narr | Dis-le. Elle va grandir. | ~132 | 0,9 | Le pinceau s'approche. **Coupe sur la première image : la vidéo boucle.** | boucle |

Les numéros de raccord renvoient aux huit types de la veille. **Cris** : lignes 25, 32, 33.

## Couleur par acte

| Acte | Lignes | Palette |
|---|---|---|
| La ville des noms | 0 à 11 | façades vives et douces, soleil chaud, laiton |
| La nuit d'Anatole | 12 à 15 | bleu nuit, une bougie |
| La loi de Magnus | 16 à 33 | gris-vert, vidée ; seuls le laiton et l'écharpe rouge restent chauds |
| Le combat | 34 | les couleurs reviennent avec chaque plaque rendue |
| La poche | 37 à 44 | bleu nuit et or |
| La fin | 45 et 46 | le laiton de la première image |

## Musique

Sethron sur la règle (0 à 5) ; calme de 6 à 15 ; Sethron de Magnus à la pichenette ; presque rien pendant la chute ; départ sur « Qu'est-ce que c'est que ce MACHIN ?! » et combat ; silence total sur « Bonne nuit, Anatole » ; calme jusqu'à la fin.

## Publication

- Couverture : « PERSONNE NE RETIENT MON NOM ».
- Légende : « Dans ce monde, plus on dit ton nom, plus tu grandis. Moi, on m'appelle Machin… 🏷️ Et ta mère, elle s'appelle comment ? #danscemonde #anime #animation #histoire »

## À trancher par Sacha

1. Le nom du héros : Anatole, ou un autre prénom qu'on oublie facilement.
2. La fin : sa mère (proposée), ou un méchant plus grand que Magnus pour lancer une partie 2, comme Moussa.
