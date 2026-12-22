# « La main vide » (a54) — Anime Cube, épisode unique, premier script au gabarit Moussa de 141 s (21/12/2026, **validé par Sacha le 21/12/2026**)

Idée n° 2 de `chaines/anime-cube/idees/modele-miko.md` (famille A, validée le 21/12). Règle de départ seulement : theoblox.fr, « voler le pouvoir du vaincu » (560 k). Histoire, personnages et chute à nous. Méthode : `docs/veille/2026-12-21-moussa-camera-rythme.md` § 7 (gabarit de 141 s calé sur la musique).

**Résumé pour Sacha** : dans ce monde, battre quelqu'un, c'est lui prendre son pouvoir. Eli, 15 ans, est né sans pouvoir ; son grand frère Nao n'a jamais perdu et porte 47 pouvoirs sous un bandage qui monte vers son cœur. Nao l'entraîne en secret (« personne ne surveille une main vide ») et note chaque soir des noms dans un carnet. Au Cercle, le tirage les met face à face ; Nao baisse sa garde, Eli le frappe. Comme Eli n'a pas de place pour les pouvoirs, les 47 rentrent chez leurs propriétaires : le carnet était la liste de ce qu'il fallait rendre. Fin : « Mon frère n'avait jamais perdu. Sauf une fois. Et toi, t'aurais rendu les tiens ? »

- **Durée : 141 s pile**, sur « MONTAGEM SETHRON (ALT VERSION SUPER SLOWED) » posé **tel quel depuis 0** (pas de remontage) : `outils/musique/montage_morceau.py monter episodes/a54-main-vide --tel-quel`. Les repères de temps ci-dessous viennent de la structure du morceau (`chaines/anime-cube/musique/montagem-sethron.json`) et des 12 vidéos de Moussa : le fabricant règle les pauses (3ᵉ champ de `script.json`) pour que chaque ligne marquée ⏱ démarre à ±0,3 s de son repère.
- Deux noms : **Eli** (narrateur, 1ʳᵉ personne) et **Nao** (grand frère). Nouveau héros (règle de la chaîne).
- Objets plantés : le **bandage** de Nao (monte vers le cœur), le **carnet** de 47 noms, la phrase « **personne ne surveille une main vide** » (dite deux fois).
- Rythme : ~330 mots, 6 à 11 pauses par minute, silences longs aux places du gabarit (entraînement 53-60 s, combat muet 90-111 s). Contrôle : `controle_rythme.py` doit dire RYTHME OK.

## Script

| # | Qui | Texte | Repère | Pause après | Image (et pendant le silence qui suit) |
|---|---|---|---|---|---|
| 0 | narr | Dans ce monde, si tu bats quelqu'un, tu lui prends son pouvoir. | ⏱ 0,0 | 0,6 | 1ʳᵉ image : contre-plongée centrée sur le Cercle de pierre vide (arène ronde, dalles gravées, 47 torches), lente avancée. Pas de titre. Puis un vainqueur aspire une lumière bleue de la poitrine d'un vaincu. |
| 1 | narr | Le perdant, lui, n'a plus rien. Pour toujours. | | 1,0 | Le vaincu à genoux regarde sa main éteinte (très gros plan des yeux qui se vident). |
| 2 | narr | Une fois par an, tous ceux qui ont quinze ans entrent dans le Cercle. Et ils se battent. | | 0,7 | Les ados alignés, la foule sur les gradins. |
| 3 | narr | Moi, c'est Eli. Et cette année, j'ai quinze ans. | ⏱ ~13 | 1,5 | Eli de face, gros plan, la tête qui penche ; silence : il regarde sa main ouverte, vide. |
| 4 | narr | Le problème, c'est que je suis né sans pouvoir. Le seul de toute la ville. | ⏱ 20,9 (1er drop) | 0,5 | Coup de zoom sur Eli ; autour de lui, chacun fait jaillir un petit pouvoir (flamme, glace, étincelles). |
| 5 | narr | Personne comme moi n'a jamais gagné un combat. | | 0,4 | Eli qui tombe dans la poussière à l'entraînement. |
| 6 | enfant (`nina`) | Hé, la case vide ! T'as rien à perdre, toi ! | | 0,8 | Une gamine moqueuse, champ-contrechamp avec Eli. |
| 7 | narr | Mon grand frère, Nao, lui, n'a jamais perdu. Quarante-sept combats. Quarante-sept pouvoirs. | | 0,6 | Nao en contre-plongée, calme, le bras droit bandé ; 47 lueurs de couleurs différentes sous le bandage. |
| 8 | narr | Le feu, la glace, la foudre… Il les garde tous dans son bras droit, sous un bandage. | | 0,8 | Inserts : le bandage, une lueur qui palpite dessous. |
| 9 | narr | Le seul qui a accepté de m'entraîner, c'était lui. | ⏱ ~42 (coupure du morceau) | 0,4 | Le toit la nuit, Nao tend un bâton à Eli. |
| 10 | Nao (`dorian`) | Ils regardent tous les pouvoirs. Personne ne surveille une main vide. | | 1,2 | Gros plan de Nao qui sourit à moitié ; insert de la main vide d'Eli qui se ferme. |
| 11 | narr | Pendant un an, chaque nuit, sur le toit. | ⏱ ~51 | **6,0** | **Silence : montage d'entraînement** (Eli tombe, se relève, la lune tourne, les saisons passent ; Nao para tout d'une seule main). |
| 12 | narr | Et un soir, pour la première fois, je l'ai touché. | ⏱ ~60 | 1,0 | Le poing d'Eli effleure la joue de Nao ; Nao rit, surpris (expression qui change dans le plan). |
| 13 | narr | Il y avait juste un truc bizarre. | ⏱ ~64 (coupure du morceau) | 0,4 | Eli, réveillé la nuit, regarde vers la chambre de Nao. |
| 14 | narr | Chaque soir, Nao écrivait un nom dans un vieux carnet. Quarante-sept noms. Ceux qu'il avait battus. | | 0,6 | Nao à la bougie, insert du carnet : une colonne de noms, un trait à côté de chacun. |
| 15 | narr | Et son bandage remontait vers son cœur. Un peu plus chaque mois. | | 1,5 | Insert : veines sombres qui dépassent du bandage vers l'épaule ; Nao tousse, cache son bras. |
| 16 | narr | Le jour du Cercle, toute la ville était là. | ⏱ ~76 | 0,4 | Plan large du Cercle plein, contre-plongée symétrique. |
| 17 | narr | Et le tirage a donné le pire combat possible. Eli contre Nao. | | 0,8 | Deux plaques de pierre qui s'allument côte à côte ; très gros plan des yeux d'Eli. |
| 18 | homme (`come`) | Le frère sans pouvoir ? Ça va durer trois secondes ! | | 0,4 | Un costaud dans la foule, la foule qui rit (rires = voix de Sacha). |
| 19 | narr | Une seconde. Deux. J'étais déjà par terre. | | 0,6 | Nao à peine bouge, Eli est projeté (sursaut puis tassement). |
| 20 | Nao (`dorian`) | Relève-toi. Main vide. | | 0,5 | Champ-contrechamp serré Nao / Eli au sol. |
| 21 | narr | Alors j'ai fermé le poing. Et j'ai attendu qu'il ne regarde plus ma main. | ⏱ fin vers 90 | — | Le poing d'Eli qui se ferme (insert), Eli qui se relève. |
| — | (silence) | **Combat muet, 90 → 111 s** | 90 → 111 | | Nao lance ses pouvoirs l'un après l'autre (feu, glace, foudre, vent…), Eli esquive, tombe, se relève ; à **99,3 s** (dernier drop) mur de feu que Nao ouvre lui-même en deux ; Eli court dans la brèche. |
| 22 | Nao (`dorian`) | Maintenant. | ⏱ **103** | — | Nao baisse sa garde et regarde Eli dans les yeux (très gros plan des deux). Puis la main vide d'Eli frappe la poitrine de Nao : flash blanc, ralenti, Nao tombe en arrière ; 47 lumières jaillissent du bandage et montent en spirale. La foule se tait. |
| 23 | narr | Nao est tombé. Et ses quarante-sept pouvoirs sont sortis de son bras. | ⏱ **111** | 0,5 | Les lumières tournent au-dessus d'Eli, hésitent devant sa poitrine. |
| 24 | narr | Mais moi, je n'avais pas de place pour les prendre. | | 0,6 | Elles le traversent sans s'arrêter. |
| 25 | narr | Alors ils sont rentrés chez eux. Quarante-sept lumières, dans quarante-sept poitrines. | | 1,2 | Les lumières plongent dans la foule : des visages qui s'illuminent, une vieille dame qui pleure, la gamine de la ligne 6 dont la main se rallume ; le bandage de Nao tombe, son bras est guéri. |
| 26 | narr | Le carnet, c'était une liste de choses à rendre. | | 0,4 | Insert du carnet : tous les noms barrés. |
| 27 | narr | Ils le dévoraient. Il attendait juste quelqu'un qui ne pouvait rien prendre. | | 0,5 | Nao au sol, qui sourit à Eli. |
| 28 | Nao (`dorian`) | Tu vois ? Personne ne surveille une main vide. | | 0,4 | Gros plan de Nao, la main d'Eli qui l'aide à se relever. |
| 29 | narr | Mon frère n'avait jamais perdu. Sauf une fois. Et toi, t'aurais rendu les tiens ? | ⏱ ~136,8 (fin du morceau) → 141 | — | Les deux frères assis au bord du Cercle vide, de dos ; dernière image : la main vide d'Eli posée sur le carnet fermé. |

Mots clés (sous-titres jaunes) : « pouvoir », « quinze ans », « sans pouvoir », « quarante-sept », « main vide », « carnet », « Maintenant ». Cris (plus gros) : ligne 6, ligne 18.

## Voix

`narr` = `sacha` (vitesse 1,05) ; Nao = `dorian` (jeune, posé, un peu voilé ; même référence dans toute la vidéo) ; la gamine = `nina` ; l'homme de la foule = `come` ; rires de la foule = clone de Sacha (règle). « Nao » se prononce « Na-o » : à vérifier à l'écoute (`prononcer` si besoin).

## Publication

- Couverture : « IL AVAIT 47 POUVOIRS… ET IL A PERDU ».
- Légende : « Dans ce monde, si tu bats quelqu'un, tu lui prends son pouvoir… 👊 Et toi, t'aurais rendu les tiens ? #danscemonde #anime #animation #histoire »
- Commentaires visés : le carnet (ceux qui l'avaient vu venir), « Maintenant. », la gamine qui retrouve son pouvoir, la question finale.
