# « La corde de lettres », partie 2 (fin) (v12) — plan de fabrication (20/12/2026)

Script source (validé par Sacha, texte intouchable) : `chaines/ville-absurde/scripts/15b-corde-lettres-p2.md`. Texte de la voix :
`script.json` de ce dossier (20 lignes, **mot pour mot**, déjà écrit). Sortie : mardi 22/12 à 17 h (brouillon-rappel, pas de musique).

Kit t4, 9:16, 1080 × 1920, 30 i/s, ~90 s + `CartonFin` 1 s. **Gabarit : la partie 1**, tout est à reprendre : `src/t4/CordeP1.tsx`
(plans `{n, t, vue, ecl, lieu, sujet, rayon, jeu}` datés par `L()` / `M()`, `Ac`, sous-titres, `AFF`, `JAUNE`, relecture, IK des mains
`tendre` / `Tient` / `Tient2`, `Pigeon`, `AvionPapier`, `Lampe`, `BoutCorde`…), entrée réduite `src/index-corde.tsx`, décor
`LieuCorde.tsx` (`LIEUX.corde`, `CORDE`, `ECL_CORDE`, `CordeLettres`, `Seau`, `TasCorde`, `geoCorde`), troupe `TroupeCorde.ts`
(`CELESTE`, `MATHILDE`, `MathildeAuFauteuil`, `figurantHaut`, `figurantBas`, `yeuxNaturels`), objets `ObjetsCorde.tsx`
(`LettreAmour`, `FactureMairie`, `ecrire`, `paraphe`, `PotYaourt`, `FilYaourt`…). Notes et pièges : `docs/episodes/v09-corde-p1.md`
(à lire en entier avant de commencer). Nouveau code : `src/t4/CordeP2.tsx` (compositions `CordeP2`, `RelectureCordeP2`), entrée
`src/index-corde2.tsx`, ajouts **additifs** aux fichiers de la p1 ou nouveaux fichiers (`ObjetsCorde2.tsx`, `TroupeCorde2.ts`,
`BureauMaire.tsx`…). **Ne rien changer au rendu de `CordeP1` ni des autres épisodes.** `public/ep/v12-corde-p2` = lien vers ce dossier.

## Règles

- **Voix** : Léo (`narr`) = `sacha`, Céleste = `nina` (l. 14 `excitee`), Mathilde = `mere` (l. 6 `tendre`), `vitesse_commune` 1,15
  (déjà dans `script.json`). Sonie de Mathilde et de Céleste calée sur le narrateur (`niveau_db` 0, à retoucher à l'écoute : la mère
  est presque chuchotée). Contrôle de chaque ligne au `mlx-whisper` ; refaire une prise ratée (mot avalé, « Mathilde » mal dit, pas
  d'intonation de question sur « C'est toi ? » et « Il y a quoi au bout ? », « Enfin. » plat). Pauses allongées seulement là où
  l'image doit respirer (après l. 8, 16, 18) : **l'histoire finie, on s'arrête**, pas de temps mort ajouté.
- **Pas de musique** : voix + bruitages (`feuille.py` → `musique.json` → `outils/musique/compose.py`, section « silence », comme la
  p1) : vent et carillons calmes en haut, brouillard sourd en bas, papier (froissé, plié, tressé), plume / stylo qui gratte, poulie qui
  grince, seau en fer, ballons (frottements de caoutchouc, un « pouic »), réverbères qui bourdonnent la nuit. Presque rien sur
  16d et 18 (juste le papier qui tremble, le stylo). **Aucun rire, aucun sanglot synthétique.**
- **Animation** : couche vivante partout, personne n'est jamais statique, caméra déjà en mouvement à la 1re image, un plan par membre de
  phrase dans les énumérations (l. 3, 11, 16), plans tenus dans l'émotion (l. 6, 16d, 18). Relecture **dense** de chaque image (règle
  de la session) : corps qui se traversent, mains qui flottent ou traversent un objet tenu, bras qui sautent d'un plan à l'autre,
  objets du bon côté pour celui qui les tient, lunettes sur les yeux, moustache sous le nez.
- **Deux mondes, deux lumières** comme la p1 (`ECL_CORDE.haut` / `.bas` / `.carte` / `.dedans`), visages jamais plus sombres que le fond.
- **Flash-back en sépia** (l. 3, 7) : un traitement d'image propre aux plans de 1966 (désaturé, teinte sépia, vignette, léger grain qui
  bouge, contraste adouci), appliqué en post-traitement (étalonnage `Eclairage4` ou filtre sur le calque du canevas). Passage
  sépia → couleur **progressif** en 4a (retour sur Léo) et en 7d (fondu des mains jeunes aux mains vieilles).
- **Sous-titres** comme la p1. Nombres affichés en chiffres (`AFF`) : « dix-huit ans » → 18 ans, « Six cents » → 600, « soixante ans »
  → 60 ans, « trois cents » → 300, « cent ballons » → 100 ballons, « six cent unième » → 601ᵉ. **Mots jaunes** : nuages, brouillard,
  corde, lettres, d'amour, 18, 600, répondu, croyait, Mathilde, lancées, tressées, chemin, 60, réponse, regardée, 300, boulanger,
  baguette, Maman, maths, Papi, 100, ballons, Céleste, Léo, première, moustache, seau, 601ᵉ, Enfin, yaourt, factures, écrit.
- **Première image = carte postale qui redit la règle** (nette, déjà belle à l'image 0).
- **Fin** : l. 20, image figée sur le maire qui écrit (2e corde visible par la fenêtre), coupe sèche, ≤ 0,2 s de noir, puis
  `CartonFin` 1 s, textes visibles dès la 1re image : `suite: "FIN"`, `partie: null`, `titre: "Et toi, tu enverrais quoi dans le seau ?"`,
  fond = image figée de 20b sans sous-titres, texte en haut-milieu, jamais sur le visage du maire.

## Ce qui change dans le monde depuis la fin de la p1

- La corde est **coupée** : en haut, un bout effiloché de ~3 pend sous la poulie et se balance (`coupe` 74 comme 17b de la p1) ; en bas,
  la corde tombée est en tas sur la place, les toits, autour du socle (`chute` 1, `TasCorde`, `AnneauxCorde` posés).
- **La nouvelle corde** (l. 10 à 19) : même tresse (`CordeLettres` / `geoCorde`), mais **plus bariolée** : aux bandes jaunies du maire se
  mêlent des feuilles blanches, quadrillées (cahier d'écolier), roses, bleu pâle, un dessin d'enfant, l'emballage de la boulangerie
  (toute la ville a écrit). Prop (ex. `neuve`) qui change la texture, sans toucher à l'ancienne. Une **grappe de cent ballons** de
  couleurs vives (seule vraie couleur dans le gris) attachée au bout (l. 12-14).
- **Le seau** revient en l. 17 : rependu à la nouvelle corde, qui repasse sur la poulie.

## Personnages (fiche en gros plan face, 3/4, profil **avant toute animation**, regardée par la session principale)

Existants, tels quels : `LEO` (tenue de la p1, en bas), `CELESTE`, `MATHILDE` / `MathildeAuFauteuil`, `MAIRE` (`TroupeVille.ts`),
`BOULANGER` sans bonnet (`TroupeLutins.ts`, comme la p1), `MAMAN` (`TroupeLutins.ts`, tenue d'extérieur avec écharpe : elle vit en bas),
`PAPI` (`TroupeVille.ts`), `figurantBas`, `figurantHaut`. **Nouvelles variantes** (une seule grande fiche avec tous, plus Léo / Céleste
/ maire / Mathilde pour l'échelle) :

- **Le maire à 18 ans (1966)** (`MAIRE_JEUNE`) : même visage que `MAIRE` mais **sans moustache**, sans rides ni bedaine, cheveux
  épais châtain foncé (raie sur le côté, un épi), chemise blanche manches retroussées, bretelles, pantalon à pinces ; taille d'un jeune
  homme (≈ `MAIRE`). Doit se reconnaître comme le maire jeune (même nez, mêmes sourcils, même iris). Jamais vu qu'en sépia.
- **Mathilde à 18 ans (1966)** (`MATHILDE_JEUNE`) : même visage que `MATHILDE` (tête `tete-corde7-1`), **sans lunettes**, cheveux
  châtain foncé en **chignon bas** (même coiffure `chignonTire`, autre teinte : la même femme), robe grise simple à col blanc, gilet
  de laine, peau sans rides ; taille ≈ 0,95. Vue en sépia seulement.
- **Papi qui écrit** : expression de concentration, **la langue tirée au coin de la bouche** (si aucune expression ne l'a : petit bout
  de langue rose posé sur le visage, côté gauche, vérifié face, 3/4 et profil).
- **Le maire qui pleure** (l. 16) : `triste` avec larmes, **moustache trempée** : gouttes qui perlent au bout de la moustache et tombent
  (accessoire), gros plan face et 3/4.

## Objets (`ObjetsCorde2.tsx`, réutiliser `ecrire` / `paraphe` de `ObjetsCorde.tsx`)

- **La toute première lettre du maire** (l. 15) : même papier jauni et même écriture que `LettreAmour`, date « le 2 mars 1966 »,
  « Ma chère M., », lignes illisibles, « Firmin » + paraphe ; **en dessous, une ligne d'une autre écriture** (ronde, droite, encre noire,
  bien lisible) : « Je t'ai répondu. Regarde la corde. — M. ». Pliée et nouée au bout de la corde par une ficelle.
- **La 601ᵉ lettre** (l. 17) : papier blanc neuf, même écriture du maire, en haut à droite « n° 601 », début « **Ma chère Mathilde,** »
  (le nom en entier, écho au « M. » de la p1), lignes, « Firmin » + paraphe. Dans une enveloppe crème.
- **« Enfin. »** (l. 18) : une feuille où Mathilde écrit (écriture ronde de la ligne du dessous) **« Enfin. »** en grand, au stylo.
- **Grappe de cent ballons** (`Ballons`, brique générique → `bibliotheque/three/objets/`, entrée au catalogue) : ballons de baudruche
  vifs (rouge, jaune, bleu, vert, rose, orange), reflets, nœud, ficelles qui convergent vers un point ; légère flottaison décalée.
- **Mètre ruban de couturière** (l. 10) : ruban jaune souple gradué, boîtier rond ; déroulable (`long`), le bout qui pendouille.
- **Baguette** (l. 11, boulanger) : baguette dorée à grignes ; **lettres des habitants** : feuilles de cahier, papier rose avec un cœur
  et un « π » (maman), papier en grosses lettres tremblées « CHÈRE… » (papi), crayons / stylos tenus.
- **Bureau du maire** : bureau en bois, fauteuil, lampe, encrier et plume / stylo, **pile de lettres** écrites, **corbeille** (poubelle
  en métal) qui déborde de factures froissées, un tampon « PAYANT » abandonné.
- **Pots de yaourt** : `PotYaourt` / `FilYaourt` de la bibliothèque, le fil rouge le long de la nouvelle corde.

## Décor (ajouts à `LIEUX.corde`, additifs)

- **Bureau du maire** dans la mairie d'en haut (`CORDE.mairie`) : pièce intérieure pastel au soleil (murs crème à lambris bleu ciel,
  parquet, portrait officiel du maire, drapeau), **une grande fenêtre** derrière le bureau qui donne sur le ciel et les toits de la
  ville des nuages. **Par la fenêtre (porte vers une saison 2, l'image seulement)** : une **deuxième corde** qui descend d'un nuage
  plus haut, très haut **au-dessus** de la ville des nuages, tresse de papier **bleu pâle / argent à écriture dorée** (autre auteur),
  un **seau** pendu à son bout juste au-dessus des toits lointains, qui se balance doucement. Lisible à la taille d'un téléphone sur
  l'image figée : la corde occupe au moins la moitié de la hauteur de la fenêtre, le seau se voit, rien ne la cache, elle n'est pas
  derrière la tête du maire. On peut construire la pièce ailleurs et peindre / rendre la vue, ou la poser dans le vrai monde : au choix,
  pourvu que la vue par la fenêtre soit cohérente avec la ville d'en haut.
- **Nuit en bas** (l. 12a) : la place d'en bas de nuit (brouillard bleu-gris foncé, réverbères en flaques chaudes, fenêtres allumées),
  préréglage `ECL_CORDE.basNuit` ; **matin gris** (12b-c) = `ECL_CORDE.bas`.
- **Soir en haut** (19a) : soleil bas doré-rose sur la mer de nuages, préréglage `ECL_CORDE.hautSoir`.

## Plans (une ligne du script = un groupe de plans ; `M(l, "mot")` = coupe sur le mot)

| L | Texte (début) | Plans |
|---|---|---|
| 1 | « Dans cette ville, la moitié vit sur les nuages… dans le brouillard. » | **1a carte postale** (image 0 déjà parfaite), dans le moule de 1a de la p1 (`vue: "carte"`, cadrage resserré `de [0, 54, 122] vers [0, 38, 0] fov 42` à ajuster) : la ville d'en haut au soleil, la bande de brouillard, la ville grise aux réverbères **jonchée de tas de corde** (`chute` 1) ; **pas de corde entre les deux**, seul le **bout coupé** pend sous la poulie et se balance (épaissi en vue carte comme le seau de la p1, lisible : ≥ 100 px de long à l'écran). Lente poussée de la caméra vers le bout coupé. |
| 1 | « Et le maire venait de couper la seule corde. » | **1b** au mot « maire » : **l'image choc** : en haut, le bout de corde effiloché qui pend sous la poulie, au-dessus du vide (mer de nuages dessous, ciel bleu dessus), il tourne lentement ; caméra au bord du nuage, légère contre-plongée. 1c au mot « couper » : les ciseaux géants abandonnés par terre au bord du nuage, des brins de papier autour (insert court). |
| 2 | « Une corde tressée avec ses propres lettres d'amour. » | 2a en bas : Léo au milieu des tas de papier (moule de 18a de la p1), la lettre de 1966 dans une main, la facture dans l'autre, il regarde les deux, puis lève les yeux vers le brouillard (`triste` → `determine`). |
| 3 | « Il les avait écrites à dix-huit ans, là-haut. » | **Sépia (1966).** 3a en haut, terrasse du café : le maire à 18 ans écrit une lettre (plume, langue entre les dents, amoureux), cadrage 3/4 face. |
| 3 | « Il les lançait par-dessus bord, pour une fille d'en bas. » | 3b au mot « lançait » : au garde-corps, il lance la lettre pliée par-dessus bord (anticipation, lancer, suivi), elle tournoie et plonge dans la mer de nuages ; 3c au mot « fille » : **en bas, dans le brouillard (sépia)**, Mathilde à 18 ans attrape la lettre qui tombe, lève les yeux vers le gris (visage de 3/4, lisible). |
| 3 | « Six cents lettres. Elle n'a jamais répondu. » | 3d au mot « Six » : pluie de lettres pliées qui tombent dans le brouillard (sépia), plus nombreuses à chaque seconde ; 3e au mot « jamais » : le maire jeune accoudé au garde-corps au coucher du soleil (sépia), la main vide, il attend, `triste`. |
| 4 | « Du moins, c'est ce qu'il croyait. » | 4a **retour couleur progressif** (≈ 0,8 s) sur Léo, en bas, un sourcil levé, petit sourire en coin (`moqueur` léger), il tourne les yeux vers sa gauche (vers Mathilde, hors champ). |
| 5 | « En bas, il y a une très vieille dame… Madame Mathilde. » | 5a plan large en bas : le socle de la corde, la corde tombée en spirale autour, et **Mathilde dans son fauteuil à bascule** qui tricote sa bande de papier, corbeille à ses pieds (`MathildeAuFauteuil` en `CORDE.fauteuil`) ; lente avancée ; 5b au mot « Madame » : plus près, elle lève les yeux par-dessus ses lunettes, vers Léo (vers la caméra), les aiguilles s'arrêtent. |
| 6 | Mathilde : « Il les a lancées. Moi, je les ai tressées. » | 6a **gros plan de Mathilde** (caméra à ~10, fov 32, de 3/4 face), voix `mere` tendre, bouche qui parle, petit sourire, regard doux ; au mot « tressées », elle lève sa bande de papier tressé (sous le menton, jamais devant le visage). Plan tenu. |
| 7 | « Elle ne pouvait pas monter. » | **Sépia.** 7a en bas, 1966 : Mathilde à 18 ans au pied du socle, une pile de lettres dans les bras, regarde le plafond gris, impuissante ; personne ne peut monter. |
| 7 | « Alors elle a tressé ses lettres, une par une, pour lui faire un chemin. » | 7b insert sépia : ses mains jeunes (manches de la robe grise) tressent trois bandes de lettres ; 7c au mot « chemin » : la corde, encore courte, qui s'élève du socle vers le brouillard (contre-plongée, elle monte en grandissant). |
| 7 | « Pendant soixante ans. » | 7d **même cadrage que 7b**, fondus enchaînés : les mains jeunes (sépia) → mains aux mitaines tricotées du châle gris-mauve (couleur), la tresse qui file entre elles. La couleur revient sur « soixante ». |
| 8 | « La corde, c'était sa réponse. » | 8a souvenir (couleur, avant la coupure) : la corde entière qui monte du brouillard jusqu'à la poulie au soleil (vue d'en haut, caméra qui la suit du dessous de la mer de nuages jusqu'à la poulie, lumière dorée), sans seau. |
| 8 | « Et lui ne l'avait jamais regardée. » | 8b au mot « lui » : reprise du gag de la p1 (13b) : le maire passe devant la poulie en tournant ostensiblement la tête de l'autre côté, nez en l'air, pressant le pas. Plan court. |
| 9 | « Il fallait qu'il le sache. » | 9a Léo en contre-plongée regarde le brouillard, déterminé (`determine`), la lettre serrée contre lui. |
| 9 | « Mais sans corde, rien ne monte. » | 9b au mot « rien » : Léo lance un avion en papier (`AvionPapier`) vers le haut ; il monte, cale, et retombe en piqué sur sa tête (petit `choc`, comique). |
| 10 | « Alors on a refait la corde. Avec ses lettres à lui. » | 10a Mathilde (fauteuil) et Léo (assis sur le banc à côté) tressent ensemble, chacun tenant une bande, la nouvelle corde enroulée entre eux ; au mot « lettres » : Léo tire une bande jaunie du tas de l'ancienne corde. |
| 10 | « Il manquait trois cents mètres. » | 10b au mot « manquait » : gag du **mètre ruban** : Léo, debout sur le socle, tend le mètre ruban jaune vers le haut au bout de la nouvelle corde (courte, ~5) ; caméra qui monte : le ruban s'arrête et pendouille, le brouillard est encore très loin au-dessus. |
| 11 | « Toute la ville d'en bas s'est mise à écrire. » | 11a plan large de la place d'en bas : des figurants en imper écrivent partout (sur le banc, sous les réverbères, sur le dos d'un autre, à une fenêtre), feuilles qui passent de main en main vers la corbeille de Mathilde ; mouvement de grue. |
| 11 | « Le boulanger, une lettre à sa baguette. » | 11b au mot « boulanger » : devant sa vitrine chaude, le boulanger écrit, ému, une baguette posée debout devant lui comme un portrait ; il s'essuie une larme. |
| 11 | « Maman, à son prof de maths. » | 11c au mot « Maman » : maman écrit, rêveuse, les joues roses (`rougeurs`), un petit cœur et un « π » sur sa feuille rose ; elle cache la feuille quand elle sent qu'on la regarde. |
| 11 | « Papi, la première lettre de sa vie. » | 11d au mot « Papi » : papi écrit en tirant la langue, une lettre énorme et tremblée, il appuie si fort que le crayon casse (fin du plan). |
| 12 | « On a tressé toute la nuit. » | 12a **nuit** en bas : sous les réverbères, Léo, Mathilde et des habitants tressent en rond, la nouvelle corde bariolée s'enroule en un gros tas qui grandit ; caméra en plongée qui tourne lentement. |
| 12 | « Au matin, on a accroché le bout à cent ballons. » | 12b au mot « matin » : matin gris, Léo noue le bout de la corde à la grappe de **cent ballons** de couleurs vives (seule vraie couleur), Mathilde regarde depuis son fauteuil ; 12c au mot « ballons » : la grappe s'élève et tire la corde vers le brouillard (contre-plongée, la corde se déroule du tas), les ballons s'enfoncent dans le gris. |
| 13 | « En haut, quelqu'un l'a attrapée. » | 13a en haut, au soleil : les ballons surgissent de la mer de nuages à côté du balcon de la poulie (`CORDE.balcon`), la corde dessous ; 13b au mot « attrapée » : insert, une main (manche bleu ciel, poignet de gilet jaune : Céleste) saisit la corde au ras du nuage. |
| 14 | Céleste : « Léo ! C'est toi ? Il y a quoi au bout ? » | 14a Céleste au balcon, la corde dans les deux mains, les ballons au-dessus d'elle, penchée vers le bas, `excitee` (yeux grands ouverts, sourire), tresses qui bougent ; plan tenu, cadrage 3/4 face (`CORDE.celeste`, lacet pour que la corde ne passe pas devant son visage). |
| 15 | « Au bout, il y avait la toute première lettre du maire. » | 15a Céleste détache une lettre pliée et ficelée au bout de la corde, la déplie. |
| 15 | « Et en dessous, une ligne de Mathilde. » | 15b insert, lent travelling vers le bas : la lettre jaunie (« le 2 mars 1966 », « Ma chère M., », « Firmin » + paraphe), puis au mot « dessous » **la ligne de Mathilde**, lisible : « Je t'ai répondu. Regarde la corde. — M. » (hors de la zone des sous-titres). |
| 16 | « Céleste l'a portée au maire. Il l'a lue. » | 16a Céleste court sur la place d'en haut, la lettre levée, vers le maire devant la mairie ; 16b au mot « lue » : le maire lit (3/4 face), son visage passe de l'agacement (`mepris`) à la stupeur (`surpris`). |
| 16 | « Il s'est assis par terre. » | 16c au mot « assis » : il se laisse tomber assis sur le sol de nuage (petit nuage de poussière blanche), les jambes en avant, Céleste à côté qui se penche. |
| 16 | « Et il a pleuré dans sa grosse moustache. » | 16d au mot « pleuré » : **gros plan** du maire assis, la lettre qui tremble dans ses mains (sous le menton), `triste` avec larmes, **la moustache trempée qui goutte** ; plan tenu ~2,5 s. **Couverture** (`couverture.image_s` sur une image de 16d). |
| 17 | « Le lendemain, le seau est redescendu. » | 17a dans le brouillard (`vue: "dedans"`, moule 2b de la p1) : le seau descend le long de la nouvelle corde bariolée, la poulie grince ; 17b en bas, il arrive au pied de la corde, devant le fauteuil. |
| 17 | « Dedans, une lettre du maire pour Mathilde. La six cent unième. » | 17c Léo tend l'enveloppe à Mathilde, elle l'ouvre ; 17d au mot « six » : insert de la lettre, « n° 601 » en haut à droite, « Ma chère Mathilde, » ; lent travelling. |
| 18 | « Elle a répondu en un mot : « Enfin. » » | 18a Mathilde écrit, appliquée, sur la feuille posée sur sa corbeille ; 18b au mot « Enfin » : **le mot en gros**, au stylo, écriture ronde de Mathilde, l'encre encore brillante ; plan tenu ~1,5 s, silence. |
| 19 | « Depuis, ils se parlent tous les soirs. » | 19a **soir en haut** : le maire assis au balcon, le pot de yaourt à l'oreille, sourire tendre, le fil rouge qui descend le long de la nouvelle corde dans la mer de nuages rosée (bras côté opposé à la caméra, le pot jamais devant l'œil). |
| 19 | « Avec mon pot de yaourt. » | 19b au mot « Avec » : en bas, soir, sous un réverbère : Mathilde dans son fauteuil, l'autre pot à l'oreille, elle rit doucement (`joie`) ; Léo assis à côté, menton dans les mains, qui les écoute. |
| 20 | « Et le maire a arrêté d'envoyer des factures. Il dit qu'il n'a plus le temps. » | 20a au bureau : la corbeille déborde de factures froissées ; le maire y jette une dernière facture sans la regarder (boulette, rebond). |
| 20 | « Il écrit. » | 20b au mot « Il » (la 2e phrase) ou « écrit » : le maire à son bureau, de 3/4 face, écrit avec application, une pile de lettres à côté, sourire ; **derrière lui, par la fenêtre, la deuxième corde qui descend du ciel au-dessus de la ville des nuages, avec un seau** (voir Décor). Léger travelling avant. Au dernier mot : **image figée**, coupe sèche, ≤ 0,2 s de noir, carton. |
| — | carton | `CartonFin` : `suite: "FIN"`, `partie: null`, `titre: "Et toi, tu enverrais quoi dans le seau ?"` ; fond = 20b figée sans sous-titres. |

## Ordre de travail (s'arrêter et rendre compte aux étapes marquées ⏸)

1. Relire `RETOURS.md` de ce dossier s'il existe. Voix (`voix_episode.py`, PATH avec `/opt/homebrew/bin`), contrôle whisper, minutage
   (`narration-virale` : `scripts/minutage.py`). Débuts de lignes notés.
2. Fiches : personnages (variantes ci-dessus + échelle), objets (`FicheObjetsCorde2`), décor (bureau + fenêtre + 2e corde, nuit en bas,
   soir en haut, carte postale 1a, 1b) → `fiches/personnages.jpg`, `objets.jpg`, `decor.jpg`, `carte-postale.jpg`. ⏸ **Renvoyer les
   chemins et attendre l'accord de la session principale avant d'animer.**
3. Plans (`CordeP2.tsx`), bruitages, rendu, relecture `RelectureCordeP2` (3 instants par plan) → planche(s) dans
   `out/t4/corde2/revue/`. ⏸ Renvoyer les chemins des planches et la liste des écarts au plan.
4. Corrections renvoyées par la session principale, rendu final, contrôle image par image (images noires ou en bande : sous charge,
   comparer à ses voisines), carton assemblé par ffmpeg (sans re-rendre l'épisode), `out/t4/corde2/corde-p2-vN.mp4`.
5. Livrable : `chaines/ville-absurde/episodes/2026-12-22-corde-p2/render.mp4` + `meta.json` (modèle :
   `chaines/ville-absurde/episodes/2026-12-19-corde-p1/meta.json`) : `titre` « La corde de lettres — partie 2 (fin) », `serie`
   « La corde de lettres », `texte_tiktok` = « Partie 2 (fin) ☁️ 600 lettres, 60 ans, une seule réponse… Et toi, à qui tu écrirais ? 👇
   #histoire #animation #roblox #partie2 », `pret_a_publier` false, `etiquette_ia` false, `rappel` true, `couverture.image_s` (16d),
   `note` (texte de couverture à ajouter dans l'appli : « IL A ATTENDU 60 ANS SA RÉPONSE » ; sortie prévue mardi 22/12 à 17 h),
   `duree_s`. Notes de l'épisode (modules nouveaux, repères, pièges) dans `docs/episodes/v12-corde-p2.md`.

**Machine** : jamais plus de 2-3 rendus 3D à la fois sur le Mac : avant chaque rendu, `ps -eo command | grep "remotion render" | grep -v grep`
; si deux rendus d'autres sessions tournent déjà, attendre. Rendus en `--concurrency=1`. Commandes longues via `outils/silence.sh`.
Pas de `npm install`.
