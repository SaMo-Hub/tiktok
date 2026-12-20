# « Le pont d'une seule fois » partie 2 / fin (v11, 20/12/2026) : références

Données : `episodes/v11-pont-p2/` (`script.json` 18 lignes, plan `plan-fabrication.md`, revues `revue/`). Code : `src/t4/PontP2.tsx` (compositions `PontP2` 77,4 s dont carton de 1 s, `RelecturePontP2`), `TroupePontP2.ts`, `TenuesPontP2.ts`, `AccessoiresPontP2.tsx`, `DecorPontP2.tsx`, `FichePontP2.tsx` ; entrée réduite `src/index-pont.tsx`. Suite directe de `v08-pont-p1.md` (même lieu, mêmes repères `PONT`).

## Personnages (`TroupePontP2.ts`)
- `PAPA` : alias `fig3` de `TETES_FIGURANTS` (`aliasVisage`), iris ambre comme Léo, cheveux bruns, oreilles décollées (`OreillesDecollees`), chemisette bleue à cerises. `PAPA_12` : même tête, marinière, pieds nus ; `PANIER` de cerises.
- `MAMAN_12` : tête `MAMAN`, corps d'enfant 0,97, bonnet moutarde au ras des sourcils (`bas: 0.15`), `Couettes` (mèches arrondies aux tempes et à la nuque, deux couettes). `MAMAN_18` : cheveux longs, manteau sapin, `EcharpeEntiere`. `MAMIE_HIVER` / `MAMIE_45` : `MAMIE` de TroupeLutins, manteau prune, lunettes validées, bonnet gris / bleu nuit.
- Écharpe nouée de maman et mamie : `EcharpeNouee` (tour autour des deux nuques, nœud, deux bouts brûlés), composant `Couple` de `PontP2.tsx` (`d`, `roule`, `etreinte` = bras derrière les dos, `quatre` = insert aux quatre mains).

## Décors (`DecorPontP2.tsx`, props `p2` de `LieuPont`)
`pontBancal` 0…1 (planches, porte de garage, luge, ficelle), `pontsVille` 0…1 (dizaines de ponts ; baguettes du boulanger, péage du maire), `pontCarton` (carton rayé, `yCarton(x)`), `fenetreLeo` (`FENETRE_LEO`), `champLou` + `trou` (rangs de fleurs, trou net de 0,55), `vieuxPont` + `vieuxZ` (vieux pont de pierre qui ne touche aucune rive ; sans brume : les plans blancs coupaient le pont), `eteLoin`, `degage [x, z, r]` (retire les sapins), `sansLanternes` (cache aussi la flaque fumante : souvenirs et 8a).

## Commandes
Bundle `remotion bundle src/index-pont.tsx --out-dir=out/t4/pont2/bundle` ; relecture `python3 outils/relecture_pont_p2.py <jpg> <plans|tous> 0.25,0.8 --w 230 --par 2` ; rendu `PAR=1 TOTAL=2323 VER=1 bash outils/assembler_pont_p2.sh rendre` puis `mixer` ; fond du carton = still `RelecturePontP2 {"pas":1,"t0":999,"sansTexte":true}`.

## Pièges
- Une caméra écrite à l'aveugle rate : regarder un still par plan. En 9:16 la fov est verticale ; deux sujets à 10 d'écart demandent ~20 à 28 de recul, donc visages petits (3a, 3b).
- Regard vers +z : l'écran-droite est +x ; regard vers −z : écran-droite est −x. Vers +x : +z à droite.
- Un visage de profil strict est caché par les cheveux (maman) : 3/4 (lacet −50 à −70) pour la montrer.
- `lacet` 0 regarde +z ; `droite = (−cos θ, sin θ)` pour le lacet θ ; main gauche (`cote` 1) côté gauche du personnage.
- Bras : écarter positif = vers l'extérieur des deux côtés ; coude plie l'avant-bras vers l'avant, donc en face il pointe vers la caméra (blocs) : préférer le 3/4 ou le profil. Bras « derrière les dos » : `[-52, 0, 0]`.
- Deux torses à 1,4 d'écart se traversent : bras cachés, ou `d` plus grand pour un insert.
- Le tronc d'un palmier ou une flaque/vapeur sprite devant la caméra ruine un plan : déplacer la caméra de quelques unités.
- Les objets posés sur un ruban/panneau tourné de ±90° : le signe de `z` local s'inverse (bandes noires de 5d).
- Sépia : les braises orange disparaissent, les pousser en blanc chaud (couleur > 1, `toneMapped` faux).

## Retrait de 16a (v2, 20/12/2026)
Le plan 16a (insert du nœud, `Couple … quatre`) est supprimé : les mains en blocs beiges plats ressemblaient à des carrés de censure. 16b commence à l'instant de l'ancien 16a (`L(15) - 0.05`) et garde sa fin ; le nœud et les bouts brûlés se lisent en 16b. Le mode `quatre` de `Couple` reste dans le code, inutilisé.

## v3 (20/12/2026) : tremblements, corps qui se traversent, fenêtre, ponts dans les têtes
Retours de Sacha sur la v2 (`episodes/v11-pont-p2/RETOURS.md`) traités **par la mesure**, sur toutes les images.

**Cause du tremblement (« elle change de tête très rapidement », 7a et après le souvenir)** : dans `argsAc`, le jeu de parties de la
couche vivante était choisi par un **seuil** : bras levé à plus de 50° → `VIF.souffle` (ni cou, ni regards), sinon tout le corps. Quand l'IK
des mains (maman qui tient l'écharpe en 2a/7a, mamie au parapet en 5b/6a, maman qui lève le bras en 6b, le boulanger en 13b) donnait une
épaule autour de 50°, le seuil basculait d'une image à l'autre : la tête perdait puis retrouvait sa couche (regard, cou, respiration) →
saut de 50 à 200 px par paquets de 2-3 images, aller-retour (mesure v2 : 9 bascules en 2,3 s sur 7a, 14 sur 6a, 11 sur 5b, aux mêmes
instants que les sauts trouvés dans la vidéo). Causes secondaires mesurées : humeur de la couche changée 0,05 s après une coupe (6a, 9a, 10a,
15a, 17a : la vitesse et la posture de la couche sautaient), IK arrêtée sur un seuil d'erreur puis relancée, `pose("rire")` en |sin| à 5 Hz
(rebond pointu tous les 0,2 s : 4a, 4b, 12b), course `pose("courir")` en créneau et hauteur du pont bancal en marches (12a, 12c), saccades de
regard de ±45° en gros plan (11b, 14b), bascule course → étreinte en une image (15c).
**Correction (`PontP2.tsx`)** : `poidsAc` / `finalAc` = couche vivante à poids **continus** (0…1 par partie, fonctions lissées de la pose ;
la tête garde toujours sa couche ; les bras tenus par l'IK n'en ont jamais), même fonction pour le rendu et l'IK ; `humeurPlan` = humeur
constante dans un plan ; `tendre` = Gauss-Newton à nombre d'itérations fixe, sans seuil ; `rireDoux`, `courirDoux`, `REGARDS` 0,45 ;
`yBanc` adouci ; 15c mélange les poses en continu jusqu'à celle de 16b ; 18b : IK toujours appliquée (la main part du repos).

**Contrôle chiffré** : `bash outils/controle_pont_p2.sh [--plans …] [--detail]` (sans rendu, ~15 s, toutes les images) : position à
l'écran de chaque tête (`out/t4/pont2/ctrl/tetes.json`), sauts de tête (2e différence du nez), bascules de poids de la couche, sauts d'angle,
**ponts dans la tête** (bord d'un pont projeté qui passe dans le disque d'une tête), distance minimale entre corps (`outils/volumes_t4.ts` :
tête en capsule, torse en deux boîtes orientées, bras et jambes en capsules, d'après `squelette4` de Perso4) et entre corps et décor
(alcôve de la fenêtre, tablier et parapets), contacts voulus mesurés (main sur l'épaule en 8a, joues en 16b-16c, coudes sur l'appui).
`outils/design_pont_p2.sh` cherche les réglages de l'étreinte. Vidéo : `../../outils/python/.venv/bin/python outils/sauts_tetes.py <mp4>
<tetes.json>` (différence et corrélation de phase dans une fenêtre autour de chaque tête, hors coupes ; pics isolés et allers-retours).
Planches denses : `/usr/bin/python3 outils/planche_dense_pont_p2.py <mp4> <dossier> <plans|tous> --fps 4`.

**Mises en scène refaites** : 8a sur la berge (le tablier entre les parapets est trop étroit pour deux corps côte à côte), maman un pas
derrière Léo à sa gauche, main droite posée sur son épaule gauche (IK sur le squelette de Léo) ; 8b-9b : `ALCOVE` (`DecorPontP2.tsx`) =
avancée creuse devant la façade, vraie fenêtre de 4,3 × 3,2, appui, volets, rideaux, chambre peinte au fond ; Léo derrière l'appui, avant-bras
posés dessus (`leoAlcove`, corps placé une fois par plan pour poser les coudes ; 8b accoudé, tête basse, au lieu du « menton dans les mains » :
une IK des paumes sous le menton repliait les bras à l'horizontale), 9b il se redresse en poussant sur l'appui (paumes fixes) ;
15c-16c : `coupleActeurs` (`COUPLE` : maman à droite, mamie à gauche 0,4 devant, centres à 3,0, tournées de 25° l'une vers l'autre,
penchées de 22° à la taille, têtes inclinées de 28° : avec des torses R6 de 2 de large, c'est le prix des joues au contact ; bras intérieurs
croisés derrière les dos) et `EcharpeNoueeCous` (le tour suit les deux cous réels, rayon 0,86, posé sur les épaules) ; l'étreinte a lieu au bout du carton (x −20, plus de pieds
dans le carton) ; caméras relevées ou baissées pour que les ponts passent au-dessus ou au-dessous des têtes (3a, 3b, 10a, 10e, 10f, 12a,
12c, 12d, 14a, 15c, 16c relevées ; 13b en contre-plongée, le ciel derrière la tête ; 16b en légère plongée, az −7) ; 6a filmé de 3/4 face (le bras ne cache plus le visage) ; 18b recadré (tête
coupée) ; 1a écartés (mains mêlées).
Piège : un bras qui pend d'un torse penché en avant de `b`° part en arrière de `b`° (la flexion de la taille tourne aussi l'épaule) : pour
un bras vertical, `lever` = + b.
**Mesures v3** (`out/t4/pont2/ctrl/` : `rapport-v2.txt` / `rapport-v3.txt` sans rendu, `sauts-v2.txt` / `sauts-v3.txt` sur les vidéos) :
pics isolés autour des têtes 147 → 34 (restent : apparitions de sous-titres et fondu blanc dans les fenêtres, clignements, gestes voulus —
salut de 3a, lancer de 3b, demi-tour de 17a ; 7a 126 px → 0, 6a 86 → 0, 6b 97 → 0, 5b 17 pics → 0, 13b, 4a, 4b → 0) ; bascules de la
couche vivante 64 → 0 sur les têtes ; corps qui se traversent 269 images → 0 (au plus près : 8a 0,18, 16b 0,02, 16c 0,07, 15c 0,06) ;
contacts : main de maman sur l'épaule de Léo −0,05…+0,06, joues −0,01…+0,05, écharpe / têtes +0,01…+0,06, Léo / appui −0,05…−0,01 ;
ponts dans une tête à l'écran : 19 couples plan-tête → 0. Rendu `PAR=1 TOTAL=2323 VER=3 bash outils/assembler_pont_p2.sh rendre` puis
`mixer` (fond du carton et couverture refaits : stills `RelecturePontP2 {"pas":1,"t0":999|63.37,"sansTexte":true}`). Revues :
`episodes/v11-pont-p2/revue/finale-v3/`, `revue/dense-v3/`.
**v4 (20/12/2026)** : 8c (contrechamp depuis la fenêtre) refait. En v3, la caméra [38,5 ; 3,4 ; 72] était dans l'alcôve et regardait vers −z, droit
dans sa paroi : un mur plat. Caméra dans l'embrasure, devant l'ouverture ([36,3 ; 3,8 ; 74], vers [2,5 ; 5,4 ; 2], fov 24), parasols retirés de
ce plan ; un tronc de palmier coupait le cadre selon la visée (contrôlé à 4 images/s). 8b, 9a, 9b : caméras hors de l'alcôve, rien ne bouche.
Seul le morceau 2 (images 800-1199) re-rendu. Piège : une caméra « depuis la fenêtre » se pose devant l'ouverture, jamais dans le volume
de l'avancée (ses parois sont à ±2,8 de l'axe, la vue vers le pont part à 60° de la normale).
