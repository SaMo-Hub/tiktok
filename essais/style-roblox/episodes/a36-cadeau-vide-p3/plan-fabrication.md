# « Le cadeau vide » partie 3 — Minuit (a36) — plan de fabrication v1 (18/12/2026)

Partie 3 sur 3, **la fin** (pas de carton « À suivre »). **Script validé par Sacha** : `script.json` (23 lignes, 248 mots, ~65 s avec
×1,15 : **vérifie ≥ 61 s** après la voix ; si c'est trop court, allonge les silences prévus ci-dessous (minuit, le matin), jamais le
texte). Bible : `episodes/serie-cadeau-vide.md`. Références : `docs/episodes/a34-cadeau-vide.md`. **Reprendre les parties 1 et 2 comme
modèle** (`src/t4/CadeauVideP1.tsx`, `CadeauVideP2.tsx`, leurs plans : mêmes règles, même son, mêmes livrables et contraintes).
Nouveau fichier `src/t4/CadeauVideP3.tsx`, compositions `CadeauVideP3`, `RelectureCV3`. Sortie `out/t4/cv3/cadeau-vide-p3-v1.mp4`.
**Publication le 24/12 : prêt le 23/12 au soir.**

## Nouveau à fabriquer
- Lumière `ECL_CV.matin` pour `cvPlace` : matin de Noël, ciel rose et bleu pâle, soleil bas, neige fraîche qui scintille, fumées
  blanches, guirlandes éteintes.
- `ANSELME_VIEUX` (cheveux blancs retouchés en partie 1) à genoux, et la transition **Homme de suie → vieux monsieur** : l'Homme
  rétrécit par paliers (échelle 1,6 → 1,0), `SuieTombe` autour de lui, le manteau noir pâlit, puis coupe sur le vieux monsieur.
- Boîtes lancées : `BoiteRuban` qui vole en arc (rotation), attrapée / ouverte par Sam ; `FilPouvoir` en sens inverse (du manteau
  vers la boîte).
- Envol final : des centaines de boîtes qui montent par l'oculus du cadran puis tombent dans les cheminées de la ville, traînées or.
- `Etiquette` « Pour Anselme » (déjà dans `ObjetsCadeauVide`) en très gros plan lisible.

## Plans (≈ 55)

### Accroche (lignes 0-1)
- 0a — **image 0** : le dos du cadran à 23 h 50 dans l'oculus, puis bascule sur Sam debout dans l'atelier, la boîte vide dans les mains,
  la lettre et le bocal sur l'établi, la suie qui passe sous la porte. Texte à l'écran : « MINUIT MOINS DIX ».
- 0b « et l'Homme de suie derrière la porte » — gros plan de la porte, les yeux de braise dans la fente.
- 1a `L(1)` « Moi aussi, j'avais une lettre. Je n'ai jamais compris comment on remplit une boîte. » — à travers la fente, l'œil de
  braise ; voix basse, presque triste ; Gaspard derrière Sam, terrifié.

### Remplir (lignes 2-5)
- 2a « Moi non plus. Alors j'ai pensé à Pia. » — gros plan Sam qui ferme les yeux, mains sur la boîte.
- 3a « Pas à son étoile. À elle. » — souvenir chaud et doux (halo doré, vignette) : Pia qui lui fait le petit signe dans la file
  (partie 1, plan 6a).
- 3b « À sa main dans la mienne, sous le sapin. » — souvenir : les mains jointes sous le sapin (partie 1, plan 17a).
- 4a « Le fond de la boîte s'est allumé » — retour atelier : gros plan de la boîte, `fondLumiere` 0 → 1, l'inscription « À toi de
  remplir » brille un instant puis se fond dans la lumière ; lumière or sur le visage de Sam par en dessous (≤ 110, pas de brûlure).
- 5a « J'ai ouvert le bocal au-dessus » — Sam dévisse le bocal au-dessus de la boîte ; l'étoile tombe dedans.
- 5b « et elle est ressortie deux fois plus grande » — l'étoile jaillit de la boîte, deux fois plus grande, flash or, elle tourne
  autour de Sam (rappel de « deux fois plus fort » de la partie 1). Gaspard bouche bée.

### Le combat (lignes 6-12) — simulation continue en temps absolu dans l'atelier
- 6a « La porte a explosé » — la porte vole vers l'intérieur, nuage de suie, les bonshommes de suie s'engouffrent.
- 7a `L(7)` « Donne-moi ça ! » — l'Homme de suie entre en se baissant sous le linteau, immense, la main tendue vers la boîte.
- 8a `L(8)` « C'est quoi le plan ? » — Gaspard plaqué contre une étagère, parle vite.
- 9a « Je remplis. Toi, tu lances. » — gros plan Sam, déterminé, petit sourire.
- 10a « Gaspard me lançait les boîtes vides » — Gaspard attrape des boîtes sur les étagères et les lance en arc vers Sam (trois plans
  rapides de ~0,7 s).
- 10b « Moi, je les ouvrais vers lui » — Sam attrape une boîte en l'air et l'ouvre face à l'Homme de suie (bras tendus, boîte devant
  la poitrine, visage dégagé).
- 11a « une lumière quittait son manteau » — un filet de lumière sort du manteau ouvert et file dans la boîte.
- 11b « Vert. Bleu. Bleu. Or. » — quatre plans de ~0,5 s, chacun teinté de sa couleur : une boîte qui avale un filet vert, bleu, bleu, or.
- 11c « Les pouvoirs rentraient à la maison » — plan large : des dizaines de filets colorés quittent le manteau et rentrent dans des
  boîtes ouvertes qui flottent autour de Sam.
- 12a « Il rapetissait » — l'Homme de suie recule, plus petit à chaque plan (1,6 → 1,3 → 1,1), les bonshommes de suie s'effondrent en
  tas de cendre.
- 12b « La suie tombait de lui comme de la neige sale » — `SuieTombe` autour de lui, contre-jour or des boîtes.

### Anselme (lignes 13-17)
- 13a « Minuit moins une » — le cadran à 23 h 59 (`heure` 23,983).
- 13b « Il ne restait qu'un vieux monsieur. Avec un ruban blanc au poignet. » — `ANSELME_VIEUX` à genoux dans la cendre, petit et
  maigre, gros plan du poignet au ruban blanc.
- 14a `L(14)` « Cent ans… et personne ne m'a jamais rien offert. » — gros plan du vieux monsieur qui parle, yeux humides (`triste`),
  voix brisée.
- 15a « Il me restait une boîte. La mienne. » — Sam regarde sa boîte au ruban blanc, maintenant vide (l'étoile est partie vers Pia).
- 15b « Je n'avais plus rien à mettre dedans » — il la retourne, vide, comme en partie 1 (même cadrage que le plan 12a de la partie 1).
- 16a « Alors j'y ai mis ce qu'il n'avait jamais eu. Une étiquette. Avec son nom. » — Sam écrit au crayon sur une `Etiquette`, l'attache
  au ruban blanc, s'agenouille et tend la boîte au vieux monsieur.
- 17a « Pour Anselme. » — très gros plan de l'étiquette lisible, texte à l'écran « POUR ANSELME ». Puis le vieux monsieur tient la
  boîte contre lui, sourit en pleurant. Tenir 2 s.

### Minuit et le matin (lignes 18-22)
- 18a « Minuit. » — le cadran à minuit, la cloche (grand coup), silence d'une demi-seconde.
- 18b « Toutes les boîtes de l'atelier sont parties par les cheminées » — les boîtes s'envolent des étagères et sortent par l'oculus du
  cadran ; plan très large de la ville la nuit (`ECL_CV.minuit`) : des centaines de traînées or qui retombent dans chaque cheminée, les
  fumées redeviennent blanches, toutes les fenêtres s'allument en or. Tenir 2,5 s.
- 19a « Le matin de Noël » — `ECL_CV.matin` : la place au lever du soleil, neige fraîche, le sapin.
- 19b « toute la ville avait retrouvé ses pouvoirs » — trois inserts heureux : les ados de la cérémonie (vert, bleu, or) qui font
  briller leur pouvoir ; Gaspard qui fait un cristal de glace et le tend à Sam (réconciliation sans mot) ; Pia avec son étoile, plus
  grande qu'avant, qui court vers Sam.
- 19c « Et personne ne savait qui les avait posés » — Sam au bord de la place, mains dans les poches, sourire discret ; derrière lui,
  le vieux monsieur assis sur un banc, une tasse fumante, la boîte « Pour Anselme » sur les genoux.
- 20a « Sous le sapin, il y avait une boîte de plus. Ruban or. Pour ma mère. » — `MERE_SAM` en veste orange, la pelle à la main, trouve
  sous les branches une boîte au ruban or avec une étiquette « Pour maman » ; elle pose la pelle.
- 21a `L(21)` « Sam… c'est toi ? » — gros plan de la mère qui parle, la boîte ouverte, une lumière or sur son visage (douce, pas brûlée),
  les larmes aux yeux.
- 22a « Personne ne sait qui pose les cadeaux. » — contrechamp Sam, à quelques mètres, il sourit sans répondre.
- 22b « Moi, si. » — plan large final : la place au matin, la mère qui serre Sam, Pia et son étoile qui arrivent, la neige qui tombe,
  le sapin, l'horloge à 8 h. Dernière image tenue 1,5 s, **pas de carton « À suivre »** : seulement un petit « FIN » discret en bas si
  tu le juges utile (jamais sur un visage).

## Son
Comme les parties 1 et 2. Remplir : souffle chaud, carillon doux. Combat : porte qui explose, boîtes qui volent (froissement de papier),
« ding » à chaque pouvoir qui rentre (hauteur selon la couleur), suie qui tombe. Minuit : douze coups de cloche raccourcis (les trois
derniers bien nets), envol des boîtes (souffle qui monte), puis **silence de neige** au matin, oiseaux d'hiver, rires lointains. Fin :
rien après « Moi, si. » sauf le vent.
