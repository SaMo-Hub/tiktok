# « Le minuteur », parties 1 et 2 (v17 + v20, ville-absurde) — plan de fabrication (22/12/2026)

Scripts validés par Sacha le 22/12/2026, découpés en deux parties à sa demande :
`chaines/ville-absurde/scripts/19-minuteur-p1.md` (lignes 1-24) et `19b-minuteur-p2.md` (ligne 0 + lignes 25-48).
Adaptation fidèle de « The Countdown » de sunbloxshort (229 k likes). Texte de la voix : `script.json` de chaque atelier
(**mot pour mot**, ne rien changer) : `episodes/v17-minuteur-p1/` et `episodes/v20-minuteur-p2/`. Les deux parties partagent
personnages, décors et objets : on les construit une fois, puis deux fichiers d'épisode séparés.
Kit t4, 9:16, 1080×1920, 30 i/s. P1 ~90-95 s, coupe sèche sur « Pour moi. » ; P2 ~115-125 s, fin sur le lever de soleil.

**Référence à regarder vraiment avant de construire** : vidéo `../../docs/veille/ai-creative/videos/DhLScunBR3U.mp4`, planche
`../../docs/veille/ai-creative/planches/DhLScunBR3U.jpg`, coupes `../../docs/veille/ai-creative/coupes/DhLScunBR3U.json`
(93 coupes, une toutes les 1,9 s). On reprend ses temps forts visuels : le câlin avec le poignet en gros plan, la rue où chacun
a son minuteur, les gros plans du minuteur rouge qui racontent l'histoire, l'oreiller trempé, l'hôpital, la lumière dorée entre
les mains, le toit au lever du soleil. **Nos personnages ont leur propre look** (couleurs, coiffures, tenues ci-dessous) : on
ne copie ni Ethan ni Maya. **Notre niveau visuel doit dépasser l'original** (décors riches, lumière propre).

Gabarits : le plus récent `src/t4/MaisonHaute.tsx` (entrée `src/index-v19.tsx`, notes `docs/episodes/v19-maison-haute.md`),
`src/t4/FillePluie.tsx` (`docs/episodes/v16-fille-pluie.md` : pluie, deux lots en fichiers séparés) et `src/t4/MurEau.tsx`
(sous-titres, relecture). Avant de fabriquer une brique, chercher dans `../../bibliotheque/catalogue/` (lits, mobilier,
voitures, objets de fête…).

## Fichiers

- `src/t4/TroupeMinuteur.ts` (personnages), `FicheMinuteur.tsx` (fiches), `LieuMinuteur.tsx` (décors, repères `MN`),
  `ObjetsMinuteur.tsx` (minuteur de poignet, pancakes, cabane, photo du grand-père…), `MinuteurP1.tsx`, `MinuteurP2.tsx`.
- Entrées de rendu réduites : `src/index-v17.tsx` (P1 + relecture + fiches) et `src/index-v20.tsx` (P2 + relecture).
  **Ne pas éditer `src/index.ts`** (d'autres sessions y travaillent). Sorties : `out/t4/minuteur/`.
- Livraison : `../../chaines/ville-absurde/episodes/2026-12-25-minuteur-p1/` et `2026-12-26-minuteur-p2/` (dates
  provisoires) : `render.mp4`, `meta.json` sur le modèle de `2026-12-23-maison-haute-p1` (sans `publication`,
  `etiquette_ia: false`, `pret_a_publier: false`, `texte_tiktok` = légende du script, `couverture.jpg`).

## Règles (toutes viennent des retours de Sacha : `../../docs/retours-sacha.md`)

- **Voix** : `narr` = sacha (Hugo, 1ʳᵉ personne), `lila` = nina (émotions : « Hugo, t'es fâché contre moi ? » = `triste`,
  « T'es venu. » = `chuchote`). `vitesse_commune` 1,1. Vrais silences après les phrases qui frappent (« J'étais en train de la
  tuer. », « Pour moi. », « Quarante-neuf minutes. », « J'ai fermé les yeux. »). Transcrire chaque ligne (`mlx-whisper`) et
  reprendre une prise mal dite. Le texte se dit mot pour mot.
- **Pas de musique** (règle de la chaîne : Sacha met lui-même un son dans TikTok). Voix + bruitages sous la voix (`feuille.py`
  → `musique.json` → `outils/musique/compose.py` → `bruitages.mp3`, comme v19). **Le tic du minuteur** est le son de la série :
  un « bip » court et doux, à chaque gros plan du minuteur, qui accélère quand le minuteur accélère. Autres bruitages : rires
  de Lila **faits avec la voix nina** (prises « hi hi hi ! », jamais de rire synthétique ni edge-tts), cris du grand huit
  lointains (voix de Sacha superposées si nécessaire, sinon vent + cliquetis du wagon), poêle qui grésille (pancakes), porte qui
  claque et verrou, toc-toc à la porte, pluie et tonnerre (orage P2), pas qui courent dans les flaques, bip de moniteur
  d'hôpital, oiseaux du matin sur le toit, cri heureux de maman = rien (on l'entend seulement dans la voix d'Hugo).
- **Animation** : couche vivante partout (`PersoVif4` / `propsVif`), personne n'est jamais statique, un geste du corps entier
  par phrase. Caméra façon Moussa City : déjà en mouvement à la 1re image, avancée lente, coup de zoom sur les mots forts
  (« trois jours », « tuer », « tout donné »), **3 à 5 très gros plans** par partie (yeux d'Hugo, yeux de Lila), **inserts du
  minuteur** (c'est lui qui raconte l'histoire : au moins un toutes les 10 s), champ-contrechamp. Plans de 1,2 à 2,5 s, tenus
  3 à 4 s dans l'émotion (18, 24, 36-38, 44-48). Les gestes à deux (câlin, porter sur le dos, petits doigts, main dans la main,
  Lila endormie sur Hugo) : **contrôle chiffré des contacts** (mains sur l'autre par `repereMain4`, aucun corps qui traverse
  l'autre, le lit, la porte ou le sol).
- **Le minuteur à l'écran** : chiffres rouges lumineux, lisibles en un coup d'œil ; les valeurs suivent l'histoire (tableau
  plus bas) et **les secondes défilent vraiment** (1 par seconde au repos, plus vite quand le cœur s'emballe, en dégringolade
  quand Lila rit ou pleure). Format : `2 J 21:14:06` (jours, heures:minutes:secondes) ; `68 A 114 J` (ans et jours) ;
  `00:49:12` sous un jour.
- **Sous-titres** comme v19 (jamais sur un visage ni sous ~1 450 px ; tous les mots à la même taille). **Mots jaunes** :
  minuteur, câlin, trois jours, soixante-huit ans, donner, tout, tuer, pleuré, comprendre / compris, son cœur, la plus belle
  journée, quarante-neuf minutes, tout donné, soixante-dix ans, une minute, les miennes.
- **Première image = image choc** qui montre la règle sans le son (1a P1, 0a P2). Elle fait les likes.
- **Contrôles** (retour de Sacha répété 6 fois : « vérifier toutes les frames ») : `outils/sauts.py` à zéro suspect non
  expliqué (puis `triplets.py`), `outils/brulures.py`, `outils/controle_images.py` (aucune image noire ni en mosaïque),
  relecture dense (≥ 4 images/s) des plans à contact, contrôle chiffré des distances et contacts dans le code (sur le modèle de
  `outils/controle_maison_haute.sh`). Tolérance zéro : un contact mesuré se corrige, ou on simplifie la mise en scène. Coupe au
  début d'un mot, axe de caméra changé d'au moins 30° entre deux plans consécutifs sur un même sujet.
- **Machine** : avant chaque rendu ou synthèse, `bash ../../outils/nettoyer_chrome.sh`, puis `memory_pressure | tail -1` et
  `ps -eo command | grep -cE "remotion (render|still)"` : sous 25 % de mémoire libre ou 2 rendus vidéo 3D déjà lancés,
  attendre (`sleep 60`, jusqu'à 30 min) ; ne jamais arrêter le processus d'une autre session. Tout rendu par
  `../../outils/silence.sh`, long rendu en `--concurrency=1` et par morceaux (`--frames`). Aucune géométrie, matière, texture
  ni canevas créé pendant le rendu : tout en cache ; **le minuteur** = un seul canevas par instance, créé une fois, redessiné
  seulement quand l'affichage change, `texture.needsUpdate = true`.
- Avant chaque étape et avant tout rendu : relire `RETOURS.md` de l'atelier s'il existe.

## Références (avant l'animation ; fiches et vues regardées par la session principale)

### Personnages : `TroupeMinuteur.ts` (yeux neufs, un œil par personnage : voir `docs/personnages-t4.md` et `docs/kit-t4-visages.md`)

- **Hugo**, 13 ans (taille 1) : cheveux châtain foncé en bataille, mèche sur le front qui laisse voir les yeux ; œil doux
  aux iris noisette, sourcils un peu épais ; **sweat à capuche vert sapin** à cordons blancs, jean brut, baskets blanches.
  **Minuteur au poignet gauche.** Variante P2 : sweat trempé (plus sombre, cheveux collés) pour l'orage et l'hôpital, puis
  séché sur le toit.
- **Lila**, 7 ans (taille ~0,72) : **deux couettes hautes cuivre clair** tenues par des barrettes en étoile jaune, frange
  droite ; grands yeux ronds aux iris verts, joues roses ; **gilet jaune pâle sur une robe bleu ciel**, collants blancs,
  chaussures rouges. Variantes : **pyjama bleu nuit à étoiles jaunes** (nuit, chambre), **blouse d'hôpital blanche à pois
  bleus** (P2). Minuteur au poignet gauche, bracelet plus petit.
- **Maman**, ~40 ans : cheveux bruns en chignon bas avec mèches qui s'échappent, cernes légers ; **pull mauve**, pantalon
  gris ; voix aucune.
- **Le médecin** : homme ~55 ans, crâne dégarni, **lunettes rondes posées sur les yeux** (vérifier en gros plan), blouse
  blanche, stéthoscope, dossier à la main.
- **Le grand-père** (photo seulement, P1 ligne 6 ; peut revenir en souvenir P2 ligne 35) : cheveux blancs, **moustache sous le
  nez**, cardigan marron, grand sourire, minuteur au poignet.
- **Figurants** : passants de la rue (variés : âges, peaux, tenues), deux ados sur le grand huit, un couple timide au
  restaurant (jeunes adultes, chemise et robe), une infirmière. Tous ont leur minuteur.
- Fiche : grande planche commune (gros plans face, 3/4, profil de chaque personnage et de chaque variante + groupe en pied à
  l'échelle, Lila à côté d'Hugo) : la session principale la regarde avant toute animation (lunettes sur les yeux, moustache
  sous le nez, couettes et barrettes en place, rien qui traverse, minuteur bien au poignet).

### Objets : `ObjetsMinuteur.tsx`

- **Le minuteur de poignet** (l'objet de l'histoire, en insert très souvent) : bracelet noir mat épais, boîtier noir
  légèrement bombé aux coins arrondis, **écran à chiffres rouges lumineux de type 7 segments** (segments éteints visibles en
  rouge très sombre), petit halo rouge (matière `lumi()`), reflet de verre. Props : `valeur` (secondes restantes, nombre) ou
  `texte` imposé, `vitesse`. Rend `2 J 21:14:06`, `68 A 114 J`, `00:49:12` selon la valeur. Lisible en insert plein cadre
  et encore lisible au poignet en plan moyen (chiffres simplifiés à distance si besoin).
- Pancakes en forme d'animaux (lapin, ours) sur une assiette, sirop ; poêle.
- La photo du grand-père dans un cadre en bois (portrait rendu une fois dans une texture, en cache).
- Cabane en couvertures (draps tendus sur deux chaises, guirlande lumineuse, coussins), flacon de vernis rose, bol de glace.
- Verrou de porte (targette), oreiller trempé (taches plus sombres et brillantes), voiture de maman (catalogue ?), lit
  d'hôpital, moniteur cardiaque (courbe verte animée), perfusion.
- **La lumière dorée du don** : un ruban de lumière chaude qui coule de la paume d'Hugo vers celle de Lila (particules dorées
  qui glissent le long d'une courbe, halo doux, `Etincelles` de la bibliothèque si elles conviennent), jamais une lumière qui
  brûle les visages.

### Décors : `LieuMinuteur.tsx` (repères `MN`)

- **La maison** (cœur de l'histoire) : façade crème à volets bleus, **jardin** devant et derrière (pelouse, massif de fleurs,
  barrière blanche, balançoire, arbre), cuisine (plan de travail, poêle, fenêtre), **escalier** qui donne sur la cuisine,
  couloir de l'étage, **porte de la chambre d'Hugo** (porte en bois, targette), chambre d'Hugo (posters, lit, bureau), **chambre
  de Lila** (lit à couette étoilée, oreiller, veilleuse, peluches, rideaux), salon (canapé, la cabane en couvertures).
  Lumières : jour doux (pas orange), nuit bleue avec la lampe chaude de la cuisine, aube.
- **La rue** du quartier (maisons, arbres, réverbères, passants) ; **la fête foraine** (grand huit vu de loin et wagon de près) ;
  **un petit restaurant** (table à nappe, bougie) ; **le cabinet du médecin** (bureau, radiographie lumineuse, chaise).
- **L'hôpital** (P2) : chambre (lit, moniteur, fenêtre sur la nuit d'orage puis sur l'aube, rideau), **le toit** (rebord, mur
  contre lequel Hugo s'assoit, climatiseurs, plantes en pot, la ville en bas, **lever de soleil** rose et orange : c'est la
  seule lumière très orange de l'histoire, voulue), la route et les jardins sous **l'orage de nuit** (pluie `Pluie5`, éclairs
  violets, flaques).
- Le ciel étoilé du jardin (P2 ligne 28, 30) : nuit claire, mille étoiles, herbe bleutée.

### Valeurs du minuteur (cohérentes d'un plan à l'autre)

| Moment | Lila | Hugo |
|---|---|---|
| P1 1 (câlin, ouverture, « le premier jour ») | 2 J 21:14:06 → qui file | — |
| P1 8 (présentation) | 3 J (2 J 23:xx) | 68 A 114 J |
| P1 13-16 (pancakes, dos, câlin du soir) | 2 J 20:… → 2 J 13:39:35 | 68 A |
| P1 23-24 (lendemain matin) | 1 J 18:38:37 | 68 A |
| P2 0 et 26 | 1 J 18:38:37 | 68 A |
| P2 29 (belle journée) | dégringole de 1 J 09:34:11 | |
| P2 36 (hôpital) | 00:49:12 | 68 A 114 J |
| P2 39 | monte : 15 A 241 J → 70 A | |
| P2 40 | | 00:27:35 |
| P2 47 | | 00:01:00 |

## Partie 1 (`MinuteurP1.tsx`, atelier `v17-minuteur-p1`)

Numéros = lignes de `script.json`. Lettres = plans dans la ligne.

1. « Dans cette ville, chaque fois que ma petite sœur me faisait un câlin, son minuteur baissait. »
   1a **image choc** (tenue ~2,5 s) : salon au soleil, Lila (gilet jaune) saute au cou d'Hugo, lui à genoux, plan serré de 3/4 ;
   la caméra descend déjà vers le poignet de Lila posé sur l'épaule d'Hugo. 1b insert plein cadre du minuteur de Lila
   « 2 J 21:14:06 », les secondes qui filent trop vite (bip qui accélère).
2. 2a rue au soleil, plan large en travelling latéral : des passants, chacun son minuteur rouge au poignet. 2b insert d'un
   poignet de passant, « 41 A 12 J ».
3. 3a insert d'un minuteur qui accélère (chiffres qui dégringolent), coup de zoom.
4. 4a grand huit : le wagon plonge, deux ados hurlent, leurs minuteurs qui perdent quelques minutes (insert rapide 4b).
   4c restaurant : un couple timide, ils se regardent et rougissent, leurs deux minuteurs dégringolent (champ en plongée sur
   les deux poignets posés sur la nappe).
5. 5a deux mains qui se touchent (mains d'adultes), le fil de lumière dorée entre les deux minuteurs ; « tout. D'un seul
   coup » : le chiffre d'un minuteur tombe d'un bloc à zéro pendant que l'autre monte. Sobre, pas morbide.
6. 6a la photo du grand-père dans son cadre sur un buffet, travelling avant lent ; la main d'Hugo qui la redresse.
7. 7a Hugo face caméra dans le jardin (plan taille), il lève le poignet ; 7b insert « 68 A 114 J ».
8. 8a Lila qui rit dans le jardin, elle court après un papillon ou fait la roue ; 8b insert de son poignet « 3 J ».
9. 9a nuit, cuisine éclairée par la lampe : maman de dos, épaules qui tremblent ; 9b contrechamp depuis l'escalier : Hugo
   caché derrière les barreaux, en pyjama (sweat), visage triste (très gros plan des yeux possible).
10. 10a le cabinet du médecin : il ôte ses lunettes et secoue la tête ; 10b maman qui serre son sac, Lila assise à côté qui
    balance les jambes sans comprendre.
11. 11a Lila qui compare son poignet à celui d'Hugo, toute fière ; insert des deux poignets côte à côte (« 68 A » et « 2 J »),
    sa petite main qui tapote le grand minuteur.
12. 12a Hugo qui fronce les sourcils, très gros plan des yeux (coup de zoom).
13. 13a cuisine au matin, la poêle, Hugo retourne un pancake ; 13b l'assiette : un lapin et un ours ; 13c Lila pliée de rire à
    table, elle n'arrive plus à respirer.
14. 14a insert du minuteur de Lila qui dégringole (bip rapide), coup de zoom.
15. 15a jardin : Hugo porte Lila sur son dos, elle bras écartés comme un avion ; insert rapide du minuteur qui baisse.
16. 16a chambre de Lila, le soir, lampe de chevet : Lila en pyjama serre Hugo, « meilleur ami du monde entier » ; 16b
    insert : « 2 J 13:39:35 », la chute.
17. 17a Hugo seul dans sa chambre, assis sur le lit, il regarde ses mains (plongée).
18. 18a très gros plan du visage d'Hugo, vide (tenu ~2,5 s, silence après la phrase, caméra quasi immobile qui avance à peine).
19. 19a Hugo se lève de table quand Lila arrive avec l'assiette (« plus de pancakes ») ; 19b il se dégage quand elle veut monter
    sur son dos ; 19c la porte de sa chambre qui se ferme, la targette qu'il pousse (insert, son du verrou).
20. 20a couloir de nuit : Lila en pyjama derrière la porte, la main levée, toc-toc (2 coups).
21. 21a « Hugo, t'es fâché contre moi ? » : Lila de face, petite voix, joue contre la porte, peluche à la main.
22. 22a de l'autre côté : Hugo assis par terre, dos à la porte, genoux serrés, en larmes (plan large puis gros plan) ; on voit
    l'ombre des petits pieds de Lila sous la porte.
23. 23a matin, chambre de Lila : elle dort ; Hugo entre sur la pointe des pieds et soulève doucement son poignet ; 23b insert
    « 1 J 18:38:37 ».
24. 24a l'oreiller trempé (insert : taches brillantes) ; 24b le visage endormi de Lila, traces de larmes ; « Pour moi. » : gros
    plan d'Hugo qui comprend, **coupe sèche** sur le silence. Pas de carton.

## Partie 2 (`MinuteurP2.tsx`, atelier `v20-minuteur-p2`)

0. « Dans cette ville, chacun a un minuteur au poignet qui affiche le temps qu'il lui reste. Ma petite sœur Lila n'avait plus
   que deux jours. Et moi, je l'avais fait pleurer toute la nuit. »
   0a **image choc** (tenue ~2 s, caméra déjà en mouvement) : l'oreiller trempé, Lila endormie, son poignet au premier plan
   « 1 J 18:38:37 » qui file ; 0b rue : passants et minuteurs (plan neuf, autre axe que P1 2a) ; 0c Hugo au pied du lit de Lila.
25. 25a Hugo qui comprend : gros plan, la caméra tourne autour de lui ; 25b très gros plan des yeux.
26. 26a montage rapide : Lila qui rit (souvenir pancakes) / Lila qui pleure (oreiller), le minuteur qui chute dans les deux ;
    26b insert « 1 J 18:38:37 ».
27. 27a Hugo ouvre grand les rideaux de la chambre de Lila, le soleil entre, elle se réveille en plissant les yeux.
28. Montage (un plan par membre de phrase) : 28a pancakes animaux ; 28b la cabane en couvertures dans le salon, guirlande ;
    28c Lila qui vernit les ongles d'Hugo en rose (insert des ongles) ; 28d glace au dîner, nez barbouillé ; 28e allongés dans
    l'herbe du jardin la nuit, ils comptent les étoiles (Lila pointe le ciel).
29. 29a Lila qui rit aux éclats, le minuteur qui file au premier plan (« 1 J 09:34:11 » qui dégringole).
30. 30a insert des petits doigts crochetés ; 30b Lila endormie sur la poitrine d'Hugo dans l'herbe, ciel étoilé (tenu).
31. 31a matin : maman qui porte Lila inerte vers la voiture ; 31b la voiture qui part dans la nuit d'orage.
32. 32a Hugo qui court sous l'orage, éclairs violets, il traverse des jardins, saute une haie (course du corps entier, sweat
    trempé).
33. 33a la chambre d'hôpital, Lila minuscule dans le grand lit, le moniteur qui bipe ; Hugo trempé dans l'encadrement.
34. 34a « T'es venu. » : Lila, sourire fatigué (gros plan, voix chuchotée).
35. 35a la main d'Hugo qui prend celle de Lila (insert) ; 35b souvenir très court de la photo du grand-père.
36. 36a insert du poignet d'Hugo « 68 A 114 J », 36b insert du poignet de Lila « 00:49:12 », 36c les deux poignets côte à côte
    (tenu, silence).
37. 37a gros plan des deux mains serrées ; « tout donné » : coup de zoom.
38. 38a la lumière dorée qui coule de la main d'Hugo dans celle de Lila (plan tenu ~3 s, la lumière éclaire leurs visages
    par en dessous, sans les brûler).
39. 39a insert du minuteur de Lila qui monte : jours, années, « 15 A 241 J » puis « 70 A ».
40. 40a insert du poignet d'Hugo « 00:27:35 ».
41. 41a Hugo embrasse Lila endormie sur le front et sort ; 41b il tire sa manche sur son poignet dans le couloir.
42. 42a le toit : il pousse la porte, l'orage est fini, le ciel devient orange (plan large, la ville en bas).
43. 43a Hugo qui sourit, seul, contre le rebord (on n'entend pas maman : seulement la voix d'Hugo).
44. 44a Hugo assis contre le mur, le soleil qui se lève sur la ville (plan large tenu, contre-jour doux) ; 44b gros plan de son
    visage éclairé.
45. 45a gros plan apaisé, insert du minuteur qui file sans qu'il le regarde.
46. Images rêvées (fondu doux, lumière laiteuse) : 46a Lila à vélo ; 46b Lila ado au volant ; 46c Lila mariée ; 46d Lila
    vieille dame qui rit aux éclats (mêmes couettes cuivre, blanchies : fiches de ces trois âges à faire aussi).
47. 47a insert « 00:01:00 » ; 47b Hugo ferme les yeux (très gros plan, tenu, silence).
48. 48a le lever de soleil sur la ville ; 48b le toit vide, la lumière sur le mur (tenu jusqu'à la fin, fondu au noir très
    court ≤ 0,5 s).

Couvertures : P1 = le câlin avec le poignet de Lila en gros plan (image de 1a ou 1b, sans sous-titres) ; P2 = les deux poignets
côte à côte (36c, sans sous-titres).

## Déroulé

1. Références (fabricant) : fiches des personnages et variantes, vues des décors, minuteur à toutes ses valeurs, voix des deux
   parties (`voix_episode.py`), transcription de contrôle. **Retour à la session principale** avec les chemins des planches et
   de `voice.mp3` des deux ateliers.
2. P1 puis P2 (deux fichiers, deux lots), relectures intermédiaires par le `relecteur`, contrôles, rendu complet par morceaux,
   bruitages, couverture, livraison.
3. Notes de l'épisode dans `docs/episodes/v17-minuteur.md` (personnages, décors, repères, pièges) et une ligne de renvoi dans
   le CLAUDE.md de l'essai.
