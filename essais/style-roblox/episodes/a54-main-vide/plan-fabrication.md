# « La main vide » (a54) — plan de fabrication v1 (22/12/2026)

Chaîne Anime Cube, épisode unique, **premier épisode au gabarit Moussa de 141 s**. Script validé : `script.md` (ne change ni l'histoire
ni les répliques). Voix faite et validée : `voice.mp3` (141,0 s, RYTHME OK), `lignes.json`, `mots.json`, `bouche.json`
(voix : narr = sacha, nao = dorian, gamine = nina, homme = come). Musique faite : `musique.wav` (`musique_a54.py`, variante A validée
par Sacha : Sethron 0 → 13,0 s, arrêt net sur « Moi, c'est Eli » ; 7 Weeks 13 → 76,28 avec deux silences sous « Le seul qui a accepté… »
et « Il y avait juste un truc bizarre » ; Sethron 76,28 → 111 (Cercle, calme 88,19-99,29, **dernier drop 99,29** sous le combat) ;
7 Weeks 111 → 136,8 ; fin de Sethron). Ne pas retoucher voix ni musique.

9:16, 1080 × 1920, **composition à 120 i/s, sortie 60 i/s avec flou de mouvement**. Sortie : `out/t4/main-vide/main-vide-v1.mp4`.

## Références (à lire avant de coder)
- Personnages : `docs/episodes/a54-main-vide.md` § Personnages, `out/t4/main-vide/fiche.jpg`, `fiche-visages.jpg` (`src/t4/TroupeMainVide.ts`,
  `AccessoiresMainVide.tsx` : `BandageNao`).
- Décors et objets : même doc § Décors et objets, `out/t4/main-vide/decors.jpg` (`src/t4/LieuxMainVide.tsx` : `LIEUX_MV`, `MV`, `ECL_MV` ;
  `src/t4/ObjetsMainVide.tsx` : `Carnet`, `Lumieres47`, `PlaquesTirage`).
- Modèle d'épisode au style Moussa, 120 i/s : le Roi Démon (`src/index-a52.tsx` et ses fichiers, `episodes/a52-roi-demon/plan-fabrication.md`),
  `src/t4/Fluide60.ts` (`bouche60`, `caler60`/`cale60`), `src/index-fluidite.ts` + `DeuxiemeVieP3Fluide.tsx`, `outils/rendu60_flou.sh`,
  `src/t4/SousTitresAC.tsx`, `src/t4/StyleAC.ts`, `Anim4.ts` (`ressortT`, `cles`, `chevaucher`, `vie4`, lancers, `sautEsquive`, `roulade`,
  `reception`, `encaisse`, `tombeGenoux`, `coupLame`), `PersoVif4`, `FX5.tsx` (`Feu5` mur, `Glace5`, `Foudre5`, `Air5`, `Poussiere5`,
  `Anneau5`, `Etincelles5`), `FXDeuxiemeVie.tsx` (`Sprites`).
- **Combat en simulation continue** : modèle `CombatTerre` / `CombatEau` de `src/t4/Tournoi.tsx` et `FoudreSim.ts` (a25) : positions et
  poses fonction du temps absolu, plans qui ne font que filmer.
- Animation de Moussa : `../../docs/veille/moussa-2026-12-21/anim/bounce.jpg`, `jeu-heros.jpg`, `jeu-degaine.jpg` ; duel de référence :
  `../../docs/veille/moussa-2026-12-21/plans/7719894150568627495.jpg`.
- Retours : `../../docs/retours-sacha.md` § 1, § 2 et § 9 Anime Cube ; `RETOURS.md` de ce dossier s'il existe (relire avant chaque étape).

## Règles de cet épisode (toutes obligatoires)
1. **Temps en secondes** : `fps={120}`, tout lit `useVideoConfig().fps`, jamais de 30 en dur ; débuts de plans par `caler60` ; bouches par
   `bouche60(bouche.json, t)` (locuteurs `narr`, `nao`, `gamine`, `homme` ; Eli est le narrateur : **sa bouche ne bouge pas** quand le
   narrateur parle, sauf s'il est à l'écran et que c'est voulu — ici jamais). Entrée réduite `src/index-a54.tsx` (rien dans `src/index.ts`),
   composition `MainVide` (141 s) et `RelectureMainVide` (mêmes options que les relectures précédentes : `liste`, `pas`, `sansTexte`, `repere`).
2. **Caméra Moussa** : la caméra avance dans TOUS les plans (≈ 4 % de l'image / s) ; **coup de zoom** rapide (0,15-0,25 s, ressort) sur les
   mots marqués ⚡ ; aucun plan fixe ; deux plans consécutifs sur un même sujet changent d'axe d'au moins 30° ; champ-contrechamp de plus en
   plus serré Eli / Nao ; plans de 0,3 à 0,8 s dans l'action, de 3 à 9 s dans les silences.
3. **Animation bouncy** : personne n'est jamais immobile, même en très gros plan (tête qui penche d'un côté puis de l'autre, buste qui se
   balance, visage qui change dans le plan) ; `vif` ≥ 1,5 ; tout geste par `ressortT` avec dépassement z ≈ 0,35-0,45 puis pose ; un geste du
   corps entier par phrase ; quand Eli est projeté : sursaut (0,1 s) puis tassement ; marches qui sautillent ; foule qui réagit.
   **Avant de tout fabriquer** : rendre seuls les plans 13 (Eli tombe à l'entraînement) et 46 (le costaud crie et rit), planche à 30 i/s
   comparée à `bounce.jpg`, me la renvoyer.
4. **Personnages** en `styleAC` + `formeRD` (déjà dans la troupe) ; **lumière `eclAC` via `ECL_MV.<lieu>` sur chaque plan, `flouFond` défini
   sur TOUS les plans** (5 gros plan, 3 plan moyen, 0 plan large ou insert sur fond utile) ; visages éclairés de face, jamais brûlés.
5. **Sous-titres** : `SousTitresAC` rendus **à part**, 60 i/s, fond transparent, posés APRÈS le flou. `motsCles` : `["pouvoir", "quinze ans",
   "sans pouvoir", /[Qq]uarante-sept/, "main vide", "carnet", "Maintenant"]` ; `cris` : ligne 7 (gamine) et ligne 20 (homme). Jamais sur un
   visage ni sous ~1 450 px ; aucun autre texte (les noms du carnet et des plaques sont des objets du décor) ; pas de carton titre ni de fin.
6. **Pas de plan de moins de 0,3 s ; coupe au début d'un mot** (temps de `mots.json` ci-dessous) ; flashs blancs de 1-2 images (60 i/s) sur
   les plans 2, 60, 65 et 73.
7. **Logique** : Nao lance TOUS ses pouvoirs depuis le bras droit bandé (le bandage s'allume de la couleur du pouvoir à chaque lancer) ; il
   pare l'entraînement de la seule main gauche, bras droit derrière le dos ; les lumières sortent du bandage, jamais de la poitrine.
8. **Contrôles avant de me rendre quoi que ce soit** : `outils/sauts.py` (zéro suspect non expliqué, puis `triplets.py`), `outils/controle_images.py`
   (aucune image noire / NaN), `brulures.py` (visages), contrôle des distances corps / corps et corps / décor (modèle `outils/controle_corde2.sh`
   + `ESPION4`), planche à 4 images/s sur les plans à plusieurs personnages et sur tout le combat (84,9 → 111).

## Lieux et temps
- Cercle **de jour** (plans 1-8, 41-89), avec foule ; **Cercle vide** en fin d'après-midi dorée pour 88-89 (`foule: false`).
- Abords du Cercle / cour d'entraînement de jour (9-16).
- Nao présenté de jour au bord du Cercle (17-22).
- Toit **la nuit** (23-34) ; chambre de Nao à la bougie (35-40).

## Plans (t = début en s ; ⚡ = coup de zoom ; TGP = très gros plan ; silences en **gras**)

| n | t | fin | Phrase / silence | Image |
|---|---|---|---|---|
| 1 | 0,00 | 1,20 | « Dans ce monde, » | **Contre-plongée centrée et symétrique** depuis le centre de la piste : le ciel cerclé par les gradins vides et les 47 torches, lente avancée/rotation. Image choc, pas de titre. |
| 2 | 1,20 | 2,03 | « si tu bats quelqu'un, » | Le vainqueur frappe, le vaincu tombe à genoux (plan moyen de 3/4, foule floue). Flash blanc 1 image sur l'impact. |
| 3 | 2,03 | 3,96 | « tu lui prends son ⚡pouvoir. » + pause | Le vainqueur tend la paume vers la poitrine du vaincu : une lumière bleu glace en sort et file dans sa main (profils, la lumière éclaire les deux visages). |
| 4 | 3,96 | 5,70 | « Le perdant, lui, n'a plus rien. » | Le vaincu à genoux regarde sa main : une dernière étincelle bleue meurt dans sa paume. |
| 5 | 5,70 | 7,74 | « Pour toujours. » + **silence** | **TGP n° 1** : les yeux du vaincu plein cadre, le reflet bleu qui s'éteint, une larme. |
| 6 | 7,74 | 9,61 | « Une fois par an, tous ceux qui ont ⚡quinze ans » | Travelling latéral le long du rang d'ados au bord de la piste, chacun fait vivre un petit pouvoir dans sa main. |
| 7 | 9,61 | 10,83 | « entrent dans le Cercle. » | Plongée large : le rang entre sur la piste, gradins pleins, la foule se lève (vague). |
| 8a | 10,83 | 11,55 | « Et ils se battent. » | Rafale : feu contre glace (deux ados). |
| 8b | 11,55 | 12,30 | | Rafale : un ado projeté par une rafale de foudre. |
| 8c | 12,30 | 13,06 | **silence** | Rafale : un vainqueur lève le poing, la foule hurle (Sethron s'arrête à 13,0). |
| 9 | 13,06 | 14,77 | « Moi, c'est ⚡Eli. » | Eli, gros plan de face aux abords du Cercle, tête qui penche, petit sourire décidé. |
| 10a | 14,77 | 16,30 | « Et cette année, j'ai quinze ans. » | Eli plan poitrine de 3/4 : il ouvre la main devant lui et la regarde. |
| 10b | 16,30 | 18,15 | **silence** | Insert : sa main ouverte, vide ; les doigts se ferment à moitié. |
| 11 | 18,15 | 20,14 | « Le problème, c'est que je suis né ⚡sans pouvoir. » | Eli plan moyen dans un groupe d'ados : autour de lui chacun fait jaillir un petit pouvoir (flamme, glace, étincelles), lui rien. |
| 12 | 20,14 | 21,80 | « Le seul de toute la ville. » | Plongée large sur la cour : toutes les mains brillent de couleurs, Eli au centre, seul sans lumière. |
| 13 | 21,80 | 23,77 | « Personne comme moi n'a jamais gagné un combat. » | Cour d'entraînement : Eli tombe dans la poussière (sursaut puis tassement, `Poussiere5`). |
| 14 | 23,77 | 25,08 | (gamine) « Hé, la case vide ! » | La gamine, gros plan, poing sur la hanche, moqueuse. |
| 15 | 25,08 | 25,92 | (gamine) « T'as rien à perdre, » | Contrechamp plus serré : Eli au sol relève la tête. |
| 16 | 25,92 | 27,74 | (gamine) « toi ! » + pause | La gamine plus serrée, cri (sursaut puis tassement) ; à la fin du plan elle jette un œil à sa propre main éteinte et la cache (indice). |
| 17 | 27,74 | 29,92 | « Mon grand frère, ⚡Nao, lui, n'a jamais perdu. » | Nao en contre-plongée sur le muret du Cercle, calme, veste au vent, bras droit bandé. |
| 18 | 29,92 | 30,84 | « Quarante-sept combats. » | Rafale : Nao bat un adversaire d'un seul geste, sans même le regarder. |
| 19 | 30,84 | 33,42 | « Quarante-sept pouvoirs. » + pause | Le bras bandé : la caméra remonte le long des bandes, 47 lueurs de couleurs qui palpitent dessous. |
| 20a | 33,42 | 34,00 | « Le feu, » | Insert macro : lueur orange sous les bandes. |
| 20b | 34,00 | 34,45 | « la glace, » | Insert : lueur cyan. |
| 20c | 34,45 | 35,09 | « la foudre… » | Insert : lueur violette qui crépite. |
| 21 | 35,09 | 37,16 | « Il les garde tous dans son bras droit, » | Nao plan poitrine, il resserre le bandage, regard au loin. |
| 22 | 37,16 | 39,42 | « sous un bandage. » + pause | Insert : le bandage, une lueur qui palpite ; Nao serre le poing. |
| 23a | 39,42 | 40,88 | « Le seul qui a accepté de m'entraîner, » | Toit la nuit, plan large, lune : Nao tend un bâton à Eli. |
| 23b | 40,88 | 42,17 | « c'était lui. » | Eli attrape le bâton (plan à deux plus serré). |
| 24 | 42,17 | 44,26 | (Nao) « Ils regardent tous les pouvoirs. » | Gros plan Nao, demi-sourire, regard vers la ville en contrebas. |
| 25 | 44,26 | 45,70 | (Nao) « Personne ne surveille une ⚡main vide. » | Plan à deux : Nao désigne du menton la main d'Eli. |
| 26 | 45,70 | 48,18 | **silence** | Insert : la main vide d'Eli qui se ferme lentement. |
| 27 | 48,18 | 49,68 | « Pendant un an, chaque nuit, sur le toit. » | Plan large du toit : Eli attaque, Nao pare de la main gauche, le bras droit derrière le dos. |
| 28 | 49,68 | 52,00 | **silence (entraînement)** | Eli tombe, se relève ; Nao pare d'une main. |
| 29 | 52,00 | 54,40 | **silence** | Le temps passe : la lune traverse le ciel au-dessus du toit, deux silhouettes qui s'entraînent. |
| 30 | 54,40 | 56,80 | **silence** | Hiver : neige sur le toit, souffle visible, Eli frappe, tombe dans la neige. |
| 31 | 56,80 | 59,20 | **silence** | Eli plus rapide : il esquive le bâton de Nao (feuilles qui volent). |
| 32 | 59,20 | 61,55 | **silence** | Gros plan Eli essoufflé : fatigue puis détermination (expression qui change dans le plan). |
| 33 | 61,55 | 63,17 | « Et un soir, pour la première fois, » | Eli lance le poing (léger ralenti). |
| 34 | 63,17 | 65,52 | « je l'ai touché. » + pause | Plan serré de profil : le poing effleure la joue de Nao ; Nao surpris puis rit (expression qui change), Eli stupéfait. |
| 35 | 65,52 | 68,03 | « Il y avait juste un truc bizarre. » (silence de la musique) | Nuit : Eli dans le couloir regarde la porte entrouverte de la chambre de Nao, filet de lumière de bougie. |
| 36 | 68,03 | 69,88 | « Chaque soir, Nao écrivait un nom dans un vieux » | Par l'entrebâillement : Nao à sa table, à la bougie, écrit. |
| 37 | 69,88 | 71,34 | « ⚡carnet. Quarante-sept noms. » | Insert : le carnet, une colonne de noms, la plume trace le dernier. |
| 38 | 71,34 | 72,77 | « Ceux qu'il avait battus. » | Insert serré : le doigt de Nao glisse le long des noms. |
| 39 | 72,77 | 74,69 | « Et son bandage remontait vers son cœur. » | Insert : veines sombres qui dépassent du bandage et montent vers le cou (`veines` 0,55 → 0,75 pendant le plan). |
| 40 | 74,69 | 76,34 | « Un peu plus chaque mois. » | Nao tousse, se plie, cache son bras sous la veste ; la flamme de la bougie vacille. |
| 41 | 76,34 | 78,41 | « Le jour du ⚡Cercle, toute la ville était là. » | **Contre-plongée centrée et symétrique** sur le Cercle plein (même axe que le plan 1), 47 torches allumées, Sethron revient. |
| 42a | 78,41 | 79,68 | « Et le tirage a donné le pire » | Les deux plaques de pierre : « ELI » s'allume. |
| 42b | 79,68 | 80,65 | « combat possible. » | Plus serré : « NAO » s'allume à côté. |
| 43 | 80,65 | 81,23 | « Eli » | **TGP n° 2** : les yeux d'Eli plein cadre qui s'écarquillent. |
| 44 | 81,23 | 82,20 | « contre Nao. » | Nao de l'autre côté de la piste, calme, regard sur Eli. |
| 45 | 82,20 | 83,06 | (homme) « Le frère sans pouvoir ? » | Le costaud dans la foule pointe la piste. |
| 46 | 83,06 | 84,08 | (homme) « Ça va durer trois secondes ! » | Le costaud plus serré, cri (sursaut puis tassement) qui finit en éclat de rire. |
| 47 | 84,08 | 84,90 | **rires de la foule** | Les gradins de face qui rient (rires = clone de la voix de Sacha). |
| 48 | 84,90 | 85,93 | « Une seconde. » | Début du combat (simulation continue) : Eli s'élance, Nao ne bouge presque pas. |
| 49 | 85,93 | 86,60 | « Deux. » | Nao pivote et l'effleure. |
| 50a | 86,60 | 87,22 | « J'étais déjà » | Eli projeté, le corps tourne en l'air. |
| 50b | 87,22 | 88,12 | « par terre. » | Eli au sol : sursaut puis tassement, poussière. |
| 51 | 88,12 | 89,06 | (Nao) « Relève-toi. » | Nao en contre-plongée vu depuis Eli au sol. |
| 52 | 89,06 | 90,12 | (Nao) « Main vide. » | Eli au sol, plus serré, relève la tête. |
| 53 | 90,12 | 90,78 | « Alors j'ai fermé » | Eli se relève. |
| 54 | 90,78 | 91,35 | « le poing. » | Insert : le poing d'Eli qui se ferme. |
| 55 | 91,35 | 92,76 | « Et j'ai attendu qu'il ne regarde plus ma main. » | Eli en garde, plan moyen, regard dans les yeux de Nao, main ouverte basse. |
| 56 | 92,76 | 93,60 | **combat muet** | Nao lance une boule de feu depuis son bras bandé (le bandage s'allume orange), plan large de 3/4. |
| 57 | 93,60 | 94,20 | | Eli roule sous le feu (plan bas). |
| 58 | 94,20 | 94,90 | | Glace : gerbe de pics qui jaillit du sol vers Eli. |
| 59 | 94,90 | 95,50 | | Eli saute par-dessus les pics (contre-plongée). |
| 60 | 95,50 | 96,20 | | Foudre : l'éclair frappe devant Eli, flash, il est projeté. |
| 61 | 96,20 | 97,20 | | Eli tombe, roule, se relève (poussière, sursaut puis tassement). |
| 62 | 97,20 | 97,90 | | Vent : Nao balaie de la main, rafale qui fait glisser Eli en arrière sur les dalles. |
| 63 | 97,90 | 98,60 | | Gros plan Nao : les veines montent, il grimace une fraction de seconde. |
| 64 | 98,60 | 99,29 | | Eli repart en courant, de dos, Nao au fond. |
| 65 | 99,29 | 100,40 | **dernier drop** | Nao lève le bras : mur de feu entre eux (`Feu5` mur), plan large, flash. |
| 66 | 100,40 | 101,30 | | Eli court droit vers le mur sans ralentir (face). |
| 67 | 101,30 | 102,20 | | Nao ouvre lui-même le mur en deux d'un geste (le feu s'écarte). |
| 68 | 102,20 | 103,05 | | Eli court dans la brèche, flammes de chaque côté (contre-plongée). |
| 69 | 103,05 | 103,75 | (Nao) « ⚡Maintenant. » | Gros plan Nao (bouche visible) : il baisse sa garde, bras qui s'ouvrent. |
| 70 | 103,75 | 104,35 | | **TGP n° 3** : les yeux d'Eli. |
| 71 | 104,35 | 104,95 | | **TGP n° 4** : les yeux de Nao, calmes, doux. |
| 72 | 104,95 | 105,60 | | Insert : la main vide d'Eli, ouverte, frappe la poitrine de Nao ; flash blanc à l'impact. |
| 73 | 105,60 | 108,00 | | Ralenti : Nao tombe en arrière (plan large de profil), 47 lumières jaillissent du bandage. |
| 74 | 108,00 | 111,06 | **la foule se tait** | Les 47 lumières montent en spirale au-dessus de la piste (plan large en contre-plongée) ; gradins immobiles. |
| 75 | 111,06 | 112,77 | « Nao est tombé. » | Plongée : Nao au sol, Eli debout au-dessus, essoufflé. |
| 76 | 112,77 | 115,87 | « Et ses ⚡quarante-sept pouvoirs sont sortis de son bras. » | Les lumières tournent au-dessus d'Eli (plan moyen en contre-plongée). |
| 77 | 115,87 | 119,16 | « Mais moi, je n'avais pas de place pour les prendre. » + pause | Gros plan Eli : les lumières hésitent devant sa poitrine, puis le traversent sans s'arrêter (Eli surpris, expression qui change). |
| 78 | 119,16 | 120,54 | « Alors ils sont rentrés chez eux. » | Plan large : les lumières plongent vers les gradins. |
| 79 | 120,54 | 121,61 | « ⚡Quarante-sept lumières, » | Une lumière entre dans la poitrine de la vieille dame : elle pleure, sourit. |
| 80 | 121,61 | 122,76 | « dans quarante-sept poitrines. » | Plusieurs visages de la foule qui s'illuminent (un plan, plusieurs personnes). |
| 81a | 122,76 | 124,10 | **silence** | La gamine : sa main se rallume (`lueurMain`), elle la regarde, larmes de joie. |
| 81b | 124,10 | 125,50 | **silence** | Le bandage de Nao se défait et tombe (`tombe`) : bras sain. |
| 82 | 125,50 | 127,10 | « Le ⚡carnet, c'était une liste de choses à rendre. » | Insert : le carnet tombé ouvert sur les dalles, les noms se barrent un à un (`barres` 0 → 1). |
| 83 | 127,10 | 129,93 | (pause) « Ils le dévoraient. » | Gros plan Nao au sol, les veines se retirent de son cou, il sourit faiblement à Eli. |
| 84 | 129,93 | 132,00 | « Il attendait juste quelqu'un qui ne pouvait rien prendre. » | Eli à genoux près de Nao (plan à deux) : il comprend (expression qui change). |
| 85 | 132,00 | 134,23 | (pause) (Nao) « Tu vois ? » | Gros plan Nao qui sourit. |
| 86 | 134,23 | 137,11 | (Nao) « Personne ne surveille une ⚡main vide. » | Eli tend la main ; Nao la prend et se relève (plan à deux). |
| 87 | 137,11 | 139,44 | « Mon frère n'avait jamais perdu. Sauf une fois. » | Les deux frères assis au bord du Cercle vide, de dos, lumière dorée de fin de journée. |
| 88 | 139,44 | 141,00 | « Et toi, t'aurais rendu les tiens ? » | Dernière image : la main vide d'Eli posée sur le carnet fermé (insert). Coupe nette à 141,0. |

## Combat (84,90 → 111,06) : une seule simulation
`CombatMV.ts` (comme `FoudreSim.ts`) : positions d'Eli et de Nao sur la piste (départ face à face à ~8 d'écart), poses = une suite de
clés en temps absolu (`cles`, `ressortT`, gestes `lancerFeu`, `lancerEau`/glace, `lancerFoudre`, `lancerAir` du bras droit de Nao, `sautEsquive`,
`roulade`, `reception`, `encaisse`), effets nés de la main (`repereMain4(propsVif(...))`) ou du sol, bandage allumé de la couleur du pouvoir
lancé ; mur de feu à 99,29 (naissance sur le drop), ouverture par Nao à ~101,3 ; garde baissée à 103,05 ; coup de paume à ~105,3 ;
chute au ralenti (vitesse 0,35) de 105,6 à 108 ; `Lumieres47` de 105,6 à 125. Chaque plan de 48 à 81 ne fait que filmer cette simulation.

## Son
- Bruitages (`feuille.py`, modèle a52/a30 + `outils/musique/bruitages.py`), à 0,6 : coup et chute (2), aspiration de pouvoir (3), étincelle
  qui meurt (4), pouvoirs des ados (6, 11-12), coups (8), chute dans la poussière (13), bâton (27-31), vent et neige (29-30), plume (36-37),
  toux (40), clameur de la foule (41), pierre qui s'allume (42), **rires de la foule = clone de Sacha** (« Ha ha ha ! » en plusieurs prises
  et hauteurs superposées, 46-47 ; jamais de rires synthétiques), combat : feu, glace, foudre, vent, impacts, chutes (48-68), grondement du
  mur de feu (65-68), coup de paume + souffle (72), lumières qui montent (73-80), foule qui se tait puis murmure de joie (74-81), tissu (81b),
  pages (82).
- Mix : `amix` voix + bruitages 0,6 + `musique.wav`, puis `loudnorm -14`, durée exacte 141,0 s.

## Rendu
1. Relecture (30 i/s suffit pour les planches) : 3 instants par plan → relecteur, puis 4 images/s sur le combat.
2. Rendu final : `FRAMES=a-b CONC=1 bash outils/rendu60_flou.sh src/index-a54.tsx MainVide out/t4/main-vide/image60.mp4` par tranches
   (mémoire : `--concurrency=1`, mesurer avec `top -l 1 -o mem -n 5 -stats pid,command,mem`), sous-titres à part à 60 i/s transparents,
   superposition, son → `out/t4/main-vide/main-vide-v1.mp4`.
