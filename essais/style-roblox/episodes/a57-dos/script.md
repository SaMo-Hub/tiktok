# « Le dos » (a57) : Anime Cube, écrit sur le modèle de « 7 serrures » (22/12/2026, **validé par Sacha le 22/12/2026**)

Famille A. Écrit après le refus de « Machin » (a56). Méthode : `docs/veille/2026-12-22-moussa-7-serrures.md`. Monde, personnages et retournements à nous. Histoire complète, avec une dernière phrase qui ouvre une partie 2.

**Résumé** : chacun naît avec un gardien géant dans le dos. Celui de Naël lui tourne le dos depuis douze ans, et toute l'école se moque. Le Dresseur vole les gardiens en les fixant trois secondes dans les yeux. Il veut celui de Naël. Pendant l'attaque, Naël fait enfin le tour de son géant et découvre son visage couvert de cicatrices : il ne lui tournait pas le dos, il se battait contre ce qui vient de derrière. Le Dresseur le prend et lui ordonne de se retourner. Plus personne ne regarde derrière. La nuit arrive.

## Pourquoi il tient

| Question | Réponse |
|---|---|
| La règle se dessine-t-elle ? | Oui : un géant derrière chaque personne. |
| Le méchant sort-il de la règle ? | Oui : il prend les gardiens par les yeux. |
| Le défaut du héros devient-il son arme ? | Oui : son gardien est le seul qui regarde du bon côté. |
| L'intro revient-elle dans le final ? | Oui : le chevalier, le golem et le canard servent chacun dans le combat. |

- **Quatre révélations** : le visage couvert de cicatrices ; il se battait depuis douze ans ; ce qu'il y avait derrière ; il regarde maintenant en haut.
- **Planté → payé** : « contre quoi, plus personne ne le sait » → la nuit ; les volés qui regardent derrière eux → la nuit ; **la classe qui se retourne pour l'humilier → la ville entière qui se retourne pour se battre** ; le gâteau refusé → le gâteau mangé ; les lunettes du canard → perdues, puis de retour au combat.
- **Commentaire visé** : « il regarde quoi, en haut ? » et « moi, mon gardien serait… ».
- **Noms** : un seul, Naël (narrateur, 12 ans). Le méchant s'appelle le Dresseur.
- **Durée estimée** : ~124 s, 274 mots, voix 57 % du temps, 10,1 pauses de plus de 0,6 s par minute, 13 silences de 1,5 s ou plus (calcul à 4,1 mots/s ; à contrôler avec `controle_rythme.py`).
- **Logique à ne pas casser** : un gardien est attaché au dos et tourne avec sa personne, donc Naël ne peut faire le tour que quand les autres l'immobilisent. Personne d'autre n'a vu le visage : la capuche le cache. Le Dresseur n'a pas de gardien à lui. Le Dresseur disparu, chaque gardien revient à sa personne.

## Script

| # | Qui | Texte | Début (s) | Pause (s) | Image (et pendant le silence qui suit) | Raccord d'entrée |
|---|---|---|---|---|---|---|
| 0 | narr | Dans ce monde, chacun naît avec un gardien dans le dos. | ~0 | 0,5 | **1ʳᵉ image** : on tombe du ciel vers une ville en terrasses. Derrière chaque habitant se dresse un géant qui le suit pas à pas. | boucle avec la dernière image |
| 1 | narr | Elle, un chevalier de feu. | ~3 | 0,3 | Une fille traverse le pont ; derrière elle, une armure en flammes, haute de trois étages. | coupe sur le mot |
| 2 | narr | Lui, un golem. | ~5 | 0,3 | Même pont, même cadre : un garçon, et une montagne de pierre qui marche sur la pointe des pieds. | 5 même place |
| 3 | narr | Lui… un canard. | ~6 | 0,9 | Même cadre : un homme très digne, en costume. Derrière lui, un canard géant. | 5 même place |
| 4 | narr | Contre quoi ils nous gardent ? Ça, plus personne ne le sait. | ~8 | 1,5 | Une vieille fresque : des gardiens alignés. Le bas du mur est effacé. | 7 la caméra descend, et il manque la fin |
| 5 | narr | Moi, c'est Naël. Et le mien me tourne le dos. | ~12 | 1,3 | Naël sourit à la caméra. Derrière lui, un dos immense sous une cape à capuche. Silence : Naël se retourne, le dos ne bouge pas. | 3 un passant s'écarte et découvre Naël |
| 6 | narr | Si je tourne, il tourne. Je n'ai jamais vu son visage. | ~16 | 0,5 | Naël court en rond, de plus en plus vite ; le dos tourne avec lui. Il tombe. | 4 le geste continue |
| 7 | narr | Je lui ai raconté des blagues. Je lui ai fait un gâteau. Rien. | ~19 | 0,9 | Un petit gâteau posé derrière le géant. La bougie s'éteint toute seule. | 5 même place, trois essais |
| 8 | narr | À l'école, quand j'arrive, toute la classe se retourne. | ~23 | 1,6 | Vingt élèves et vingt gardiens lui tournent le dos d'un seul mouvement. Ils rient. Silence sur Naël. | 4 le geste continue |
| 9 | narr | Et il y a une règle. Ne regarde jamais un gardien dans les yeux. Trois secondes, et il est à toi. | ~28 | 0,4 | Deux yeux de feu remplissent l'écran, un chiffre y brûle : 3, 2, 1. | 1 on entre dans l'œil |
| 10 | narr | Alors on leur met des lunettes. | ~33 | 0,9 | Le canard géant, en lunettes de soleil, très sûr de lui. | 6 l'œil rond → le verre rond |
| 11 | narr | Et puis le Dresseur est arrivé. | ~35 | 1,8 | La foule s'écarte. Un homme maigre, sans gardien, pose sa canne et enlève ses lunettes. | 3 la foule cache, puis découvre |
| 12 | le Dresseur (`ombre`) | Un. Deux. Trois. À moi. | ~39 | 0,5 | Très gros plan : son œil, l'œil du chevalier. Au « trois », les flammes passent du orange au blanc. | champ-contrechamp |
| 13 | le Dresseur (`ombre`) | Deux. Trois. | ~42 | 0,5 | Le golem se retourne contre son garçon. | même cadre, plus serré |
| 14 | le Dresseur (`ombre`) | Trois. | ~43 | 0,9 | Les lunettes du canard glissent. Trop tard. | même cadre, encore plus serré |
| 15 | narr | Ceux à qui il les prenait faisaient tous la même chose. Ils regardaient derrière eux. | ~44 | 1,9 | La fille, le garçon, l'homme en costume : l'un après l'autre, ils se retournent en frissonnant. Il n'y a rien. | 5 même place, trois visages |
| 16 | narr | Et il est venu pour le mien. | ~50 | 0,6 | La rue vide, sans couleurs. Naël, tout petit, devant son dos immense. | 8 les couleurs s'en vont dans le plan |
| 17 | le Dresseur (`ombre`) | Retourne-le. | ~52 | 0,4 | Contre-plongée sur le Dresseur, trois géants derrière lui. | coupe sèche |
| 18 | Naël (`sacha`) | Il veut pas. | ~53 | 0,4 | Gros plan : Naël a peur, mais il ne recule pas. | champ-contrechamp |
| 19 | le Dresseur (`ombre`) | Alors, cassez-le. | ~54 | 4,5 | **Silence, l'attaque** : l'épée de feu, le poing de pierre, le coup de bec. Une **image d'impact**. Fumée. Le dos est toujours là, entre eux et Naël. | 4 chaque coup finit dans le plan suivant |
| 20 | narr | Il a tout pris. Dans le dos. Sans se retourner. | ~60 | 1,0 | La cape brûle et tombe. Le golem et le chevalier l'attrapent et l'immobilisent. | 6 la fumée s'ouvre sur la cape |
| 21 | narr | Ils le tenaient. Pour une fois, il ne pouvait plus tourner. Alors, j'ai fait le tour. | ~63 | 3,0 | **Silence** : Naël passe sous le bras du géant. La caméra tourne avec lui, très lentement, sans couper. | 7 la caméra découvre |
| 22 | narr | Devant, il était couvert de cicatrices. | ~70 | 2,2 | Le visage, enfin : jeune, épuisé, les yeux grands ouverts. Cent marques de griffes sur l'armure. Il ne regarde pas Naël : il fixe quelque chose, loin derrière. | — |
| 23 | narr | Il ne me tournait pas le dos. Il se battait. Depuis douze ans. | ~74 | 1,6 | Le berceau de Naël, la nuit : le même géant, de dos, repousse le noir à mains nues. Naël à six ans, puis à dix : même place, même combat. | 5 même cadre, trois âges |
| 24 | le Dresseur (`ombre`) | Un. Deux. Trois. À moi. | ~79 | 0,4 | Le Dresseur a pris la place de Naël, le visage collé à celui du géant. | 3 sa main écarte Naël |
| 25 | Naël (`sacha`) | Non ! Il surveille derrière ! | ~82 | 0,3 | Naël crie, retenu par le golem. | champ-contrechamp |
| 26 | le Dresseur (`ombre`) | Retourne-toi. | ~83 | 3,2 | Le géant obéit. Il se tourne, et pour la première fois, il voit Naël. **Silence** : une larme. Derrière le Dresseur, dans le noir, un œil s'ouvre. Puis cent. | 4 le geste continue |
| 27 | narr | Et plus personne ne regardait derrière. | ~87 | 2,0 | Le noir passe comme une vague. Il ne reste que la canne, qui roule sur les pavés. | 6 la vague noire remplit l'écran |
| 28 | narr | Les gardiens étaient libres. Mais ils regardaient tous du mauvais côté. | ~90 | 0,4 | Toute la ville face au soleil. Dans leur dos, la nuit se lève, avec ses cent yeux. | 7 grand recul |
| 29 | Naël (`sacha`) | RETOURNEZ-VOUS ! | ~93 | 0,8 | Naël hurle, debout sur l'épaule de son géant. | coupe sur le cri |
| 30 | narr | Et toute la ville m'a tourné le dos. C'était la plus belle chose que j'aie jamais vue. | ~95 | 0,4 | Le même mouvement que la classe au début : la fille, le garçon, l'homme au canard, puis des centaines de géants, d'un seul coup, face au noir. | 5 même cadre que l'école |
| 31 | — | **(silence)** | ~100 | 11,0 | **Le combat, 11 s sans un mot, une idée par plan** : la nuit s'abat ; le golem la retient à bout de bras ; le chevalier allume son épée, on voit enfin les griffes ; une griffe file vers la fille, son géant la rattrape ; le canard charge en criant, ses lunettes sur le bec ; la nuit recule ; elle ouvre une gueule plus grande que la ville ; Naël et son géant, dos à dos, sautent dedans ; noir ; un trait de lumière la fend en deux. | 4 et 6, ~0,6 s par plan |
| 32 | narr | Au matin, il s'est assis. Et il m'a regardé. | ~111 | 2,4 | Le soleil revient. Le géant, trop grand, plié en deux sur les marches. Naël lui tend le gâteau. Il le mange avec la bougie. | 8 le jour se lève dans le plan |
| 33 | narr | Depuis, tous les gardiens surveillent derrière. | ~116 | 0,6 | La ville vit normalement ; tous les géants marchent à reculons. | 7 recul |
| 34 | narr | Sauf le mien. | ~118 | 1,4 | Naël mange sa part, s'arrête, lève les yeux vers son géant. | — |
| 35 | narr | Depuis ce matin… il regarde en haut. | ~120 | 2,2 | Le visage du géant, la tête levée, les yeux grands ouverts. La caméra monte vers le ciel, vide. **Coupe sur la première image : on tombe du ciel, comme si quelque chose arrivait. La vidéo boucle.** | 1 on entre dans le ciel |

Les numéros de raccord renvoient aux huit types de la veille. **Cris** : lignes 25 et 29.

## Couleur par acte

| Acte | Lignes | Palette |
|---|---|---|
| La ville des gardiens | 0 à 10 | ville claire en terrasses, soleil chaud, un gardien = une couleur |
| Le Dresseur | 11 à 19 | tout pâlit ; les gardiens volés deviennent blancs |
| Le tour du géant | 20 à 26 | presque noir, une seule lumière chaude sur le visage |
| La nuit et le combat | 27 à 31 | bleu noir ; le feu, la pierre dorée et le jaune du canard éclairent |
| Le matin | 32 à 35 | les couleurs du début, plus dorées |

## Musique

Sethron sur la règle (0 à 4) ; calme de 5 à 10 ; Sethron du Dresseur à l'attaque ; presque rien pendant le tour du géant ; coupée net sur « Retourne-toi » ; départ sur « RETOURNEZ-VOUS ! » et combat ; calme au matin ; une seule note sur « il regarde en haut ».

## À fabriquer

Quatre gardiens (chevalier de feu, golem, canard, le géant de Naël avec son visage), Naël, le Dresseur, la ville en terrasses, la nuit aux cent yeux. Les trois géants humains partent du corps t4 agrandi, avec d'autres matières ; le canard est le seul corps neuf.

## Publication

- Couverture : « MON GARDIEN ME TOURNE LE DOS ».
- Légende : « Dans ce monde, chacun naît avec un gardien dans le dos. Le mien ne s'est jamais retourné… Et toi, ce serait quoi, ton gardien ? #danscemonde #anime #animation #histoire »
