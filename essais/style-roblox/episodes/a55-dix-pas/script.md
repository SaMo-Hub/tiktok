# « Dix pas » (a55) : Anime Cube, épisode unique (script du 22/12/2026, **validé par Sacha le 22/12/2026**)

Idée n° 3 de `chaines/anime-cube/idees/modele-miko.md` (famille C). Moteur repris de goopie.yt, « In this town, no one has ever stepped outside » (`docs/veille/2026-12-22-goopie-escalier.md`) : un danger simple et visible que tout le monde croit, puis l'envie de vérifier. Le mur, le frère, les ballons et la chute sont à nous. Intro validée par Sacha le 22/12.

**Résumé** : une ville ronde dans un mur. Dehors, au dixième pas, on disparaît, et on referme vite la porte. Le grand frère de Nino est sorti chercher son ballon : il a disparu. Six ans après, le ballon retombe, avec son écriture : « Compte jusqu'à onze ». Nino sort la nuit, cale la porte avec le ballon et compte. À onze, il est toujours là : c'est la ville qui a disparu. Dehors, tous les disparus vivent et écrivent sur des ballons, que la ville brûle sans les lire. Pour eux, les disparus, c'est nous.

- **Noms** : Nino (12 ans, narrateur), Timo (son frère, 13 ans dans le souvenir, 19 ans aujourd'hui). « Sami » a été écarté : c'est le meilleur ami de Léo dans Ville absurde.
- **Plantés → payés** : dix pas → onze ; « on referme vite » → la porte calée ; ballons brûlés sans regarder → le courrier ; mur des disparus → la pierre où Nino lit son propre nom ; ballon rouge à étoile → message, cale, dernière image.
- **Durée estimée** : ~145 s, 342 mots, voix ~66 % du temps (calcul à 3,9 mots/s ; les vrais repères viendront de la voix, contrôle `controle_rythme.py`).
- **Logique à ne pas casser** : la ville, son mur et les dix dalles sont invisibles de dehors ; porte fermée = plus rien ; porte ouverte = une fente visible. Ce qui passe par-dessus (ballons, oiseaux) traverse dans les deux sens. Le ballon est un ballon de jeu rouge, jamais un ballon de foot (pas de sport).

## Script

| # | Qui | Texte | Début estimé (s) | Pause après (s) | Image (et pendant le silence qui suit) |
|---|---|---|---|---|---|
| 0 | narr | Dans ce monde, personne n'est jamais revenu de dehors. | ~0,3 | 0,6 | **1ʳᵉ image** : plongée verticale sur une ville ronde, colorée, bondée, serrée dans son mur ; tout autour, une prairie vide à perte de vue. La caméra tombe vers la ville. |
| 1 | narr | Un mur. Une porte. Et dix pas. | ~3,2 | 0,7 | Un plan par mot : le mur en contre-plongée ; la grande porte ; dix dalles blanches dans l'herbe, comptées. |
| 2 | narr | Huit. Neuf. Dix. | ~6,1 | 1,8 | Vu du haut du mur, la foule en amorce : un homme avance dans l'herbe, dalle après dalle. Silence : au dixième pas, il disparaît net. La foule sursaute. |
| 3 | narr | Au dixième pas, tu disparais. Alors on referme la porte. Vite. | ~9,2 | 0,5 | Deux gardes poussent la porte de tout leur poids ; elle claque (la caméra tremble). |
| 4 | narr | Ici, les appartements « vue sur mur » sont les plus chers. | ~12,9 | 0,4 | Un couple ravi ouvre ses volets : des briques à vingt centimètres. |
| 5 | narr | On a perdu quatre mille ballons. Et quand il y en a un qui retombe, on le brûle. Sans regarder. C'est la règle. | ~15,9 | 0,5 | Un ballon passe par-dessus le mur, tout le quartier soupire ; puis un ballon retombe, un garde le jette au feu en se cachant les yeux. |
| 6 | narr | Moi, c'est Nino. Le dernier ballon, c'était le mien. | ~22,9 | 0,7 | Nino de face, gros plan : le seul qui ne rit pas. **Fin de Sethron ici**, la musique calme prend le relais. |
| 7 | narr | Mon grand frère est allé le chercher. J'ai compté ses pas. | ~26,2 | 3,0 | Six ans plus tôt, lumière dorée : Timo, 13 ans, marche dans l'herbe. Silence : au neuvième pas il se retourne et sourit à Nino ; dixième pas, plus personne. La porte se ferme. |
| 8 | narr | Depuis, il a son nom sur le mur des disparus. | ~32,2 | 1,0 | Un mur couvert de noms gravés et de bougies ; Nino, 12 ans, pose la sienne sous « TIMO ». |
| 9 | narr | Et puis, la semaine dernière, un ballon est retombé dans la cour. | ~35,8 | 0,4 | Un vieux ballon rouge rebondit trois fois et s'arrête contre la chaussure de Nino. |
| 10 | garde (`come`) | Au feu ! Personne ne regarde ! | ~39,2 | 0,6 | Le garde arrive en courant, une main sur les yeux, se cogne presque. Les gens se retournent face au mur. |
| 11 | narr | Moi, j'ai regardé. Il y avait une étoile dessus. C'est moi qui l'avais dessinée. | ~41,3 | 0,6 | Nino, dos à la foule, le ballon contre lui : une étoile d'enfant, à moitié effacée. |
| 12 | narr | Et derrière, il y avait trois mots. L'écriture de mon frère. | ~46,0 | 1,1 | Il tourne le ballon vers lui ; on voit d'abord son visage qui change, pas les mots. |
| 13 | narr | « Compte jusqu'à onze. » | ~50,1 | 2,0 | Très gros plan du ballon posé : les trois mots écrits au charbon. Silence : Nino lève les yeux vers la porte. |
| 14 | narr | Onze. Personne n'a jamais compté jusqu'à onze. | ~52,9 | 0,6 | Il compte sur ses doigts, il lui en manque un. |
| 15 | narr | Alors j'ai observé les oiseaux. Dehors, ils disparaissent aussi. Mais le soir, ils reviennent. | ~55,5 | 0,6 | Du haut du mur : une nuée s'efface d'un coup au-dessus de la dixième dalle ; au crépuscule, elle réapparaît au même endroit. |
| 16 | narr | Cette nuit-là, j'ai pris mon ballon, et je suis allé à la porte. | ~60,1 | 0,5 | Nino file dans la rue endormie, une lanterne, le ballon sous le bras. |
| 17 | narr | Il y avait une pancarte. « Ne pas ouvrir. Même un peu. » | ~64,2 | 0,8 | La pancarte sur la porte immense ; Nino minuscule devant. |
| 18 | narr | J'ai ouvert un peu. | ~68,3 | 0,8 | Il pousse, de l'air froid entre, ses cheveux volent. |
| 19 | narr | J'ai coincé le ballon dans la porte. Et j'ai marché. | ~70,1 | 1,2 | Le ballon posé au sol cale la porte. Nino sort, de dos, l'herbe bleue sous la lune. |
| 20 | narr | Un. Deux. Trois. | ~74,1 | 1,0 | Ses pieds sur les dalles, son souffle ; derrière lui, le mur recule. |
| 21 | garde (`come`) | Hé ! Petit ! Reviens ! | ~76,3 | 0,5 | Le garde en haut du mur, la lanterne levée ; toutes les fenêtres s'allument. |
| 22 | narr | Huit. Neuf. | ~78,0 | 0,9 | Les yeux de Nino, il les ferme. |
| 23 | narr | Dix. | ~79,6 | 3,0 | Écran noir, musique coupée. Rien. Juste le vent. |
| 24 | narr | Onze. | ~82,9 | 1,2 | Il rouvre les yeux : la lumière revient. Il regarde ses mains : elles sont là. |
| 25 | narr | J'étais toujours là. Je me suis retourné. Et c'est la ville qui avait disparu. | ~84,4 | 1,8 | La caméra tourne autour de lui : plus de mur, plus de toits, plus de lumières. La prairie. |
| 26 | narr | Il restait juste une porte entrouverte, au milieu de l'herbe. Et mon ballon, dedans. | ~90,2 | 1,0 | **L'image de la vidéo** : une fente de porte debout toute seule dans la prairie, la lumière chaude de la ville qui en sort, le ballon rouge qui la cale. |
| 27 | Timo (`dorian`) | T'en as mis, du temps. | ~95,0 | 1,8 | Nino se fige. Derrière lui, Timo, 19 ans, un ballon et un charbon à la main. Silence : Nino lui saute dans les bras. |
| 28 | narr | Ils étaient tous là. Avec leurs enfants. Et les enfants de leurs enfants. | ~98,1 | 0,6 | Derrière Timo, des centaines de lumières : tout un village, des gens qui se lèvent. |
| 29 | narr | Quand on la ferme, la porte n'existe plus. Alors ils nous lançaient des ballons. Quatre mille. | ~102,4 | 0,5 | Une vieille dame écrit sur un ballon, le lance ; il disparaît en plein ciel. |
| 30 | narr | Ça fait cent ans qu'ils nous écrivent. Et nous, on brûlait le courrier. | ~107,5 | 1,0 | Côté ville : le même ballon retombe, le garde le jette au feu. « ON EST VIVANTS » noircit. |
| 31 | garde (`come`) | Fermez la porte ! | ~112,0 | 0,3 | La fente de lumière rétrécit : les gardes poussent, de l'autre côté. **Sethron repart.** |
| 32 | — | **Silence : la course, 10 s** | ~113,1 | 10,0 | Nino et Timo courent, tout le village derrière eux. Le ballon s'écrase, se déforme, éclate. La fente n'est plus qu'un fil. Timo jette son épaule dedans ; Nino pousse à côté de lui ; puis dix personnes, puis cent. |
| 33 | Timo (`dorian`) | Pousse ! | ~123,1 | 1,2 | Gros plan des deux frères qui poussent côte à côte. La porte cède : grand flash de lumière chaude. |
| 34 | narr | Ce soir-là, pour la première fois, quelqu'un est revenu de dehors. | ~124,6 | 1,0 | Timo entre dans la ville. Une mère lâche sa bougie. Le garde regarde le ballon crevé, retire son casque. |
| 35 | narr | Et dehors, j'ai trouvé une grande pierre, avec les noms des disparus. J'ai cherché celui de mon frère. | ~128,6 | 1,4 | Au matin, dans la prairie : une pierre couverte de noms et de bougies, la jumelle du mur de la ville. Le doigt de Nino n'apparaît pas : plan taille, il lit. |
| 36 | narr | C'était le mien. | ~134,9 | 2,0 | « NINO », avec une bougie dessous. Très gros plan de ses yeux. |
| 37 | narr | Personne n'avait jamais laissé la porte ouverte. Alors si un ballon tombe chez toi ce soir… lis ce qu'il y a derrière. | ~137,7 | 1,2 | La porte grande ouverte, des enfants des deux côtés. Un ballon vole vers la caméra, tourne : on voit qu'il y a des mots, l'image coupe avant qu'on puisse les lire. |

**Mots clés (jaune)** : « dix pas », « disparais », « brûle », « onze », « disparu », « porte », « le mien ». **Cris (plus gros)** : lignes 10, 21, 31, 33.

## Musique

Sethron sur la règle du monde (lignes 0 à 5), coupée sur « Moi, c'est Nino » ; « 7 Weeks & 3 Days » ensuite ; silence total sur « Dix. » ; Sethron repart sur « Fermez la porte ! » jusqu'à « Pousse ! » ; calme sur la pierre ; Sethron sur la dernière ligne.

## Publication

- Couverture : « AU 10ᵉ PAS, TU DISPARAIS ».
- Légende : « Dans ce monde, personne n'est jamais revenu de dehors… 🎈 Toi, tu aurais compté jusqu'à onze ? #danscemonde #anime #animation #histoire »
- Commentaires visés : ce qui est écrit sur le dernier ballon, « on brûlait le courrier », le prénom sur la pierre.
