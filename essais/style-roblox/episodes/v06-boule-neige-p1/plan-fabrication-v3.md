# « La boule à neige », épisode unique (v3) — plan de fabrication (18/12/2026)

Remplace la fin de la v2 (cliffhanger « Vous êtes vivants ? », jugé faible par Sacha). Script validé :
`chaines/ville-absurde/scripts/11-boule-neige.md` (30 lignes, ~100 s, Léo seul en voix). **Publication dimanche 20/12/2026 à 17 h**
(brouillon-rappel, sans musique). Kit t4, 9:16, 30 i/s, mêmes règles que `plan-fabrication.md` (lisibilité de la boule, `vif`,
sous-titres, mots jaunes, caméra en mouvement, bruitages, −14 LUFS).

## Ce qu'on garde de la v2 (déjà rendu, `src/t4/BouleP1.tsx`)

Lignes 1 à 12 et 15 du nouveau script = lignes 0, 2 à 12 et 17 de la v2, avec les plans corrigés (ouverture centrée, main qui
secoue, fumée, soupe, boulanger). **Supprimés** : la ligne « Il neige trois cent soixante-cinq jours… été » (et ses plans 1a/1b),
« Restait un problème… même sous nos pieds » (orbite autour de la boule), « Pour la première fois, quelque chose était sorti »,
« Le lendemain, on a attendu. Rien. » (Biscotte qui dort), et tout ce qui suit l'ancienne ligne 20 (feuille « Vous êtes vivants ? »,
carton « À SUIVRE »). Le compteur « J-4 » disparaît (plus de compte à rebours).
**Voix à refaire** : ligne 13 (« Tout en haut de la boule, il y a une fissure. Grande comme une boîte aux lettres. »), ligne 14
(« Le vingt décembre, à dix-huit heures, la lettre dans les dents, j'ai volé. »), ligne 16 (« Le lendemain soir, personne n'a
secoué la boule. Pour la première fois de l'histoire. »), puis les lignes 17 à 30, toutes nouvelles. Les autres prises restent.

## Nouveaux éléments de référence (agent Opus, avant les scènes)

- **La petite fille** (propriétaire de la boule, jamais nommée à l'oral) : 8 ans, personnage t4 de la même famille que la troupe
  (tête arrondie, visage expressif dessiné), **pyjama bleu ciel à étoiles jaunes** (celui de la manche de la main, `MainEnfant`),
  deux couettes, **une dent de devant en moins** (lisible au sourire). Vue à l'échelle du salon (géante par rapport à la ville) :
  son œil collé au verre, son sourire derrière la boule, elle en entier dans le salon. Sa main doit rester cohérente avec
  `MainEnfant` (même manche), même si la main est plus réaliste que le corps.
- **Le Père Noël** : t4, manteau rouge à fourrure blanche, barbe blanche épaisse, lunettes rondes, joues rouges, bottes noires.
  Deux échelles : géant dans le salon (visage derrière le verre, lit la lettre minuscule, sourit), et à l'échelle de la ville
  (descend de son traîneau sur la place, distribue). Effet « rapetisse » : claquement de doigts, pluie d'étincelles dorées.
- **Traîneau et rennes** à l'échelle de la ville (petits, lisibles), qui plongent par la fissure et descendent en spirale.
- **Cadeaux** : trois plaques de **charbon en forme de pages** (le maire noirci), **une croquette** de chien normale de dehors,
  donc plus grande que la mairie, posée sur la place, **une écharpe** emballée (maman), **une ceinture** dans une boîte (Léo).
- **Le salon la nuit de Noël** : la boule posée au pied du sapin géant, un verre de lait et une assiette de biscuits à côté
  (géants), la cheminée avec un nuage de suie et deux bottes noires qui descendent.
- **Feuille de la fille** : feuille à carreaux, écriture d'enfant au feutre : « Le 24, je vous mets sous le sapin. » (lisible à
  l'envers de dedans, à l'endroit de dehors, comme `FeuilleVivants`).
- **Tube de colle** (main de la fille), **guirlande minuscule** autour de la fissure pour le dernier plan.

Chercher d'abord dans `bibliotheque/catalogue/` (règle de l'espace) : Père Noël, traîneau, rennes, cadeaux ou bottes y sont peut-être.

## Plans des lignes nouvelles ou modifiées

| Ligne | Plans |
|---|---|
| 13 « Tout en haut… fissure… boîte aux lettres » | la caméra monte vers le sommet, gros plan de la fissure (plans 14a-14c de la v2, sans la vue d'en haut à cible). |
| 14 « Le 20 décembre, 18 h, la lettre dans les dents, j'ai volé » | Léo sur la place, la lettre dans la bouche, bras en croix ; la main secoue ; Léo s'élève (plans 15a, 16a, 16b de la v2, resserrés). |
| 15 « J'ai poussé la lettre… Elle est passée. » | v2 (17a, 17b). |
| 16 « Le lendemain soir, personne n'a secoué… » | tout le monde ceinturé, l'horloge 18 h 00 → 18 h 02, rien ne bouge (v2 20a). |
| 17 « À minuit, une lumière… un œil énorme » | 17a la lampe du salon s'allume (v2 21a, sans les volets) ; 17b de dedans : un œil d'enfant géant se colle contre le verre, la ville minuscule devant. |
| 18 « Puis un sourire. Avec une dent en moins. » | 18a le visage recule : sourire géant derrière le verre, la dent qui manque bien visible ; les habitants bouche bée. |
| 19 « Une petite fille. C'était sa boule… pour qu'on ait de la neige. » | 19a dehors : la fille en entier dans le salon, notre lettre minuscule entre deux doigts ; 19b elle secoue la boule doucement, avec deux doigts ; dedans, une neige calme et belle. |
| 20 « Elle a écrit, en énorme : “Le 24…” » | 20a de dedans, la feuille plaquée contre le verre, à l'envers ; 20b de dehors, à l'endroit, la fille qui tient la feuille. |
| 21 « Le 24, à minuit, des bottes… cheminée » | 21a la boule au pied du sapin géant, lait et biscuits à côté, guirlandes ; 21b la cheminée : nuage de suie, deux bottes noires qui touchent les braises. |
| 22 « Le Père Noël s'est penché… les trois pages du maire. » | 22a de dedans : son visage géant derrière le verre, lunettes, barbe ; 22b il lit la lettre minuscule avec une loupe, tourne la 3ᵉ page, soupire (la ville minuscule en bas). |
| 23 « Puis il a regardé la fissure. Et il a souri. » | 23a gros plan de la fissure, son œil derrière ; 23b son sourire sous la barbe. |
| 24 « Un Père Noël, ça passe… les toutes petites. » | 24a il claque des doigts, étincelles, il rapetisse ; 24b le traîneau minuscule plonge par la fissure ; 24c il descend en spirale au-dessus de la place, toute la ville lève la tête et crie de joie. |
| 25 « Le maire… trois pages. En charbon. » | 25a le maire ouvre son cadeau : trois pages en charbon, nuage noir, le maire tout noir (gag). |
| 26 « Biscotte, une croquette… plus grande que la mairie. » | 26a la croquette posée sur la place, plus haute que la mairie ; Biscotte fou de joie, la queue qui tourne. |
| 27 « Maman, une écharpe. La première de sa vie. » | 27a maman serre l'écharpe contre elle, larmes de joie ; Léo bouche bée à côté. |
| 28 « Et moi, une ceinture… jamais mise. » | 28a Léo déballe la ceinture, blasé ; 28b il la jette par-dessus son épaule, Biscotte la rattrape. |
| 29 « En partant, la petite fille voulait recoller la fissure. » | 29a dehors : le Père Noël (grand de nouveau) dans le salon, la fille avec un tube de colle devant la boule. |
| 30 « Il a dit : “Non. Laisse-la. Comme ça, je pourrai revenir.” » | 30a il pose la main sur la tête de la fille, clin d'œil ; 30b dernier plan, de dedans : la fissure avec une guirlande minuscule autour, la neige qui tombe doucement ; tenir 1,5 s après la voix, puis noir. Pas de carton « À SUIVRE ». |

Mots jaunes : boule à neige, dix-huit heures, Père Noël, lettre, fissure, dent en moins, toutes petites, revenir.

## Bruitages en plus

Interrupteur et lampe à minuit, « oh ! » de la foule, papier contre le verre, suie qui tombe et bottes sur les braises, rire grave
du Père Noël (sans paroles), pages qu'on tourne, soupir, claquement de doigts et grelots, traîneau qui file (grelots), foule en
fête, « pouf » de charbon, aboiement joyeux, papier cadeau déchiré, ceinture qui claque, neige douce à la fin.

## Sortie

Nouveau dossier `chaines/ville-absurde/episodes/2026-12-20-boule-neige/` (`render.mp4` + `meta.json`) : `titre` « La boule à
neige », `serie` absent, `pret_a_publier` false, `etiquette_ia` false, `publier_avant` « 2026-12-24 », `texte_tiktok` = légende du
script, couverture : Léo collé au verre avec la lettre dans les dents, texte « LE PÈRE NOËL N'EST JAMAIS VENU ». Ensuite, supprimer
l'ancien dossier `2026-12-20-boule-neige-p1/` (jamais publié). Planche finale : `fiches/relecture-finale-v3-*.jpg`.
