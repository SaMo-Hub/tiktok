# « La corde de lettres », partie 1 (v09) — plan de fabrication (19/12/2026)

Script source (validé par Sacha, texte intouchable) : `chaines/ville-absurde/scripts/15-corde-lettres-p1.md`. Texte de la voix :
`script.json` de ce dossier (21 lignes, **à reprendre mot pour mot**). La partie 2 (`scripts/15b-corde-lettres-p2.md`) est déjà
écrite : ce qu'on sème ici doit lui servir (voir « Indices pour la partie 2 »).

Kit t4, 9:16, 1080 × 1920, 30 i/s, ~100 s + `CartonFin` 1 s. Gabarit : `src/t4/MurEau.tsx` / `MurEauP3.tsx` (même moule : plans
`{n, t, vue, lum, lieu, jeu}` datés par `L(ligne)` / `M(ligne, "mot")`, `Ac` avec couche vivante, sous-titres, relecture).
Nouveau code : composition `CordeP1` + `RelectureCordeP1` dans `src/t4/CordeP1.tsx`, décor `src/t4/LieuCorde.tsx`, troupe
`src/t4/TroupeCorde.ts`, objets `src/t4/ObjetsCorde.tsx`. **Ne rien changer au rendu des épisodes existants.**

## Règles

- **Voix** : Léo (`narr`) = `sacha`, Céleste = `nina` (émotions dans `script.json` : l. 11 `excitee`, l. 16 `peur`). `vitesse_commune`
  1,15, « Mille neuf cent soixante-six » affiché « 1966 ». Contrôle de chaque ligne au `mlx-whisper` ; refaire une prise ratée (mot
  avalé, « Céleste » mal dit, pas d'intonation de question sur « Tu m'entends, en bas ? », « Clac » mou).
- **Pas de musique** : voix + bruitages (`feuille.py` → `musique.json` → `outils/musique/compose.py`, comme v05) : vent et soleil
  calmes en haut (oiseaux légers), brouillard sourd en bas (corne de brume lointaine, pas étouffés), poulie qui grince, seau en fer,
  pluie de papier, « bonk » du colis, « toc » du croissant dur sur la tasse, « CLAC » sec des ciseaux, longue chute en sifflement,
  papier qui s'effondre en vagues, puis silence presque total sur les lignes 18-21 (juste le froissement de la feuille).
- **Animation** : couche vivante partout (`Ac`, humeur par plan), personne n'est jamais statique, caméra déjà en mouvement à la
  1re image, un plan par membre de phrase dans les énumérations (l. 3-5, 9, 17), plans tenus dans l'émotion (l. 8, 11, 18, 21).
- **Deux mondes, deux lumières** (le contraste fait l'histoire) : **en haut** soleil doré, ciel bleu franc, nuages blancs ombrés
  de lavande, couleurs pastel saturées (`ECL_REF.villeJour` ou mieux, plein soleil) ; **en bas** brouillard gris-bleu dense
  (visibilité ~15-20 unités), tout désaturé, réverbères allumés en plein jour (flaques de lumière chaude), le seul vrai jaune
  vient des lampes. Les visages restent lisibles dans le brouillard (règle « contre-jour » de la lumière v6 : jamais plus sombres
  que le fond).
- **Sous-titres** comme la v05. **Mots jaunes** : nuages, ciel, corde, seau, facteur, croissants, factures, Léo, Céleste, flaque,
  yaourt, papier, lettres, ascenseur, Payant, ciseaux, Clac, lettre d'amour, 1966, écriture, du maire.
- **Première image = carte postale qui montre la règle** (c'est elle qui a fait les likes du Mur d'eau) : nette, lisible, déjà
  belle à l'image 0.
- **Fin** : l. 21, image figée sur la signature, coupe sèche, ≤ 0,2 s de noir, puis `CartonFin` (1 s, textes visibles dès la 1re
  image) : « À SUIVRE… » / « PARTIE 1 » / « Pourquoi il a coupé sa propre corde ? », fond = dernière image sans sous-titres.

## Monde et décor : `LieuCorde.tsx` (`LIEUX.corde`, origine propre, loin des autres lieux)

Empilement vertical, tout filmable sous tous les angles (pas de bord du monde) :

- **La ville d'en haut** (sol de nuages à y ≈ +70 du sol d'en bas ; échelle libre, cartoon) : nuages blancs moelleux en grappes de
  sphères aplaties (dessus ensoleillé, dessous lavande-gris), petites maisons pastel (bleu ciel, jaune beurre, rose) à toits
  arrondis posées dessus, une **place au bord du nuage** : garde-corps en bois blanc, **potence en bois avec poulie** d'où part la
  corde, une **terrasse de café** (2 tables rondes, chaises, tasses), un **mât d'horloge** (aiguilles réglables, `heure`), la
  **mairie** d'en haut (fronton, drapeau) au fond. Ciel bleu dégradé, soleil, quelques nuages lointains plus hauts.
- **La couche de brouillard** entre les deux (épaisse, ~30 unités) : volume de brume en couches de quads face caméra ou plans
  superposés à bruit qui défile, dense comme « de la purée » ; vue d'en bas = plafond gris lumineux sans ciel ; vue d'en haut = mer
  de nuages qui se confond avec le sol de la ville d'en haut.
- **La ville d'en bas** : rue pavée et petite place, maisons hautes grises et bleu ardoise à volets, une **boulangerie** (vitrine
  chaude), réverbères allumés, flaques au sol (qui reflètent les lampes), boîtes aux lettres débordantes, linge qui ne sèche pas.
  **Au pied de la corde** : un petit socle en pierre avec un anneau, un banc, et un **fauteuil à bascule** avec une très vieille
  dame qui tricote (Mathilde, indice, voir plus bas).
- **La corde de lettres** (`CordeLettres`) : tresse épaisse (~0,35 de diamètre) de bandes de papier crème et jaunies, torsadée,
  texture avec des **lignes d'écriture penchée** à l'encre bleu passé et sépia, lisibles en gros plan comme « de l'écriture » (pas
  de mots lisibles) ; elle monte de l'anneau du bas à la poulie du haut. Props : `coupe` (hauteur de la coupure), `chute` 0…1
  (la corde coupée tombe en spirale et s'effondre en tas qui recouvrent toits, rues et passants).
- **Le seau** : seau en fer-blanc cabossé à anse, accroché à la corde par une boucle ; position le long de la corde réglable.

## Personnages (fiche en gros plan face, 3/4, profil avant toute animation, regardée par la session principale)

Troupe existante : `LEO`, `MAIRE` (`TroupeVille.ts`), `BOULANGER` sans bonnet (`TroupeLutins.ts`). Nouveaux :

- **Céleste** (~12 ans, fille du nuage, l'amie de Léo, héroïne récurrente de la série) : **peau brun doré** (#b97a52 environ),
  **deux longues tresses** noir-brun (elles font écho à la corde tressée) attachées par des rubans jaune soleil, une barrette en
  forme de petit soleil ; robe bleu ciel à col claudine blanc, gilet jaune beurre, collants blancs, chaussures vernies blanches.
  Iris bleu ciel lumineux. Œil propre (dérivé d'un œil existant de fille, jamais celui de Nina ni de la fille de la boule) ; visage
  rond, joyeux. Elle ne doit pas ressembler à Nina (cheveux sarcelle) ni à la fille de la boule (couettes châtain).
- **Mathilde** (très vieille dame d'en bas, ~78 ans, **indice** : seulement à l'arrière-plan dans cette partie, héroïne de la
  partie 2) : chignon blanc, petites lunettes rondes (sur les yeux !), châle gris-mauve sur une robe noire, mitaines, pantoufles ;
  assise dans un **fauteuil à bascule**, tricote avec deux aiguilles une **bande de papier** (pas de laine) ; une corbeille de
  feuilles pliées à ses pieds. Visage d'un figurant âgé recoloré si besoin (pas de nouveau visage dessiné), lunettes vérifiées en
  gros plan comme la règle l'exige.
- **Le facteur d'en haut** : figurant (sable ou ville) en uniforme bleu marine à liseré jaune, casquette, grosse sacoche en cuir
  débordante d'enveloppes.
- **Gens d'en haut** (café) : 3 figurants clairs et pastel (chapeaux de paille, lunettes de soleil sur le front) ; **gens d'en bas** :
  figurants en imperméables gris, écharpes, parapluies.
- **Le maire** tel quel (`MAIRE`, moustache guidon), avec en accessoires une **pile de factures**, puis des **ciseaux géants**
  (lames de ~1,4, anneaux rouges, tenus à deux mains devant lui, pointes vers l'extérieur).

## Objets (`ObjetsCorde.tsx`)

Enveloppes et colis (pluie d'enveloppes qui tournoient), croissant (doré, dur, sonne « toc »), tasses de café, pile de factures
(papier blanc, en-tête « MAIRIE », un montant), **dessin du ciel** (feuille, fond bleu au crayon, rond jaune, signature
« Céleste » en écriture d'enfant), **dessin du brouillard** (tout gris au crayon), **dessin des étoiles** (fond bleu nuit, étoiles
jaunes), **bocal** en verre avec une flaque (eau grise, petit reflet) et couvercle, **deux pots de yaourt** blancs reliés par un
fil rouge, **affiche** sur chevalet « ASCENSEUR — 10 € LE VOYAGE » (dessin d'une cabine), **ciseaux géants**, **lettre d'amour**
jaunie pliée en bande puis dépliée : en haut à droite « le 12 mai 1966 », début « Ma chère M., », lignes d'écriture penchée à
l'encre bleue, signature « Firmin » avec un grand paraphe ; **facture de la mairie** : en-tête imprimé « MAIRIE D'EN HAUT —
FACTURE », montant et mention écrits à la main **de la même écriture penchée**, signée « Le maire » + **le même paraphe
« Firmin »**. Écriture : police manuscrite système de macOS (ex. « Snell Roundhand » ou « Savoye LET ») dans une texture canvas,
la même pour la lettre et la facture.

## Plans (une ligne du script = un groupe de plans)

| L | Texte (début) | Plans |
|---|---|---|
| 1 | « Dans cette ville, la moitié des gens vit sur les nuages… » | **1a carte postale** (image 0 déjà parfaite) : vue en coupe verticale, caméra loin sur le côté, légère plongée nulle : en haut du cadre la ville d'en haut au soleil sur ses nuages, au milieu la bande de brouillard, en bas la ville grise aux réverbères allumés ; **une seule corde** de la poulie à la place du bas, le seau à mi-hauteur. Lente descente de la caméra (grue) du haut vers le bas pendant la phrase. 1b au mot « L'autre moitié » : plan dans la rue d'en bas, des passants en imper lèvent la tête vers un plafond gris (contre-plongée). |
| 2 | « Entre les deux, un brouillard épais comme de la purée… » | 2a dans le brouillard : un pigeon entre dans la brume et s'y plante, seule la queue dépasse, il gigote (gag « purée ») ; 2b au mot « corde » : la corde qui traverse la brume, caméra qui la longe vers le haut ; 2c au mot « seau » : le seau qui descend lentement, poulie qui grince ; 2d « Rien d'autre ne passe » : un ballon ou un avion en papier rebondit contre le dessous du brouillard. |
| 3 | « Le facteur d'en haut… sur la tête. » | 3a en haut, au garde-corps : le facteur vide sa sacoche par-dessus bord, à pleines brassées, l'air ravi ; 3b en bas : pluie d'enveloppes qui tournoient dans la brume ; 3c au mot « tête » : un passant reçoit un colis sur la tête, `choc`, il s'assoit par terre, étoiles (pas de sang, comique). |
| 4 | « Le boulanger d'en bas… c'est un biscuit. » | 4a en bas : le boulanger, fier, range des croissants dans le seau ; 4b au mot « durs » : en haut, un monsieur sort un croissant du seau, le tapote : « toc » ; 4c terrasse du café en haut : trois clients trempent leurs croissants durs dans leur café, croquent, `surpris` puis contents (« biscuit »). |
| 5 | « Et le maire habite en haut… Jamais rien d'autre. » | 5a en haut, le maire, petit sourire en coin (`moqueur`), remplit le seau d'une pile de factures ; 5b en bas : le seau arrive plein de factures, des habitants en imper soupirent (`malheureux`), l'un en tient trois. |
| 6 | « Moi, c'est Léo… Juste du gris. » | 6a Léo au pied de la corde, le nez en l'air (contre-plongée douce, gros plan buste), cheveux humides ; au fond, **flou, Mathilde tricote dans son fauteuil à bascule** (premier indice) ; 6b au mot « ciel » : subjectif vers le haut : la corde qui se perd dans le gris ; 6c « Juste du gris » : Léo souffle, hausse les épaules. |
| 7 | « Un jour, dans le seau… Signé : Céleste. » | 7a le seau qui arrive, Léo en sort une feuille ; 7b insert : le dessin du ciel (bleu, rond jaune) ; 7c au mot « Céleste » : gros plan de la signature d'enfant. |
| 8 | « Je lui ai renvoyé un dessin du brouillard… magnifique. » | 8a Léo met le dessin gris dans le seau, le seau remonte ; 8b **première apparition de Céleste**, en haut, au soleil, à la poulie : elle déplie le dessin gris, `surpris` puis émerveillée (`joie`), elle le serre contre elle. Plan tenu, lumière dorée, tresses qui bougent au vent. |
| 9 | « Depuis, le seau monte et descend… Elle n'en avait jamais vu. » | Montage rapide, une coupe par membre : 9a le seau qui monte dans le brouillard, 9b qui redescend, 9c insert : le dessin des étoiles ; 9d Léo à genoux qui recueille une flaque dans un bocal ; 9e Céleste, bocal levé au soleil, regarde la flaque dedans, bouche ouverte (`surpris`). |
| 10 | « Un jour, elle a envoyé un pot de yaourt… se parler. » | 10a le seau arrive avec un pot de yaourt, un fil rouge qui monte le long de la corde ; 10b Léo porte le pot à son oreille, sourit. |
| 11 | Céleste : « Tu m'entends, en bas ? Il fait beau, ici. Comme toujours. » | 11a gros plan Céleste au soleil, le pot à l'oreille (bras ouvert vers l'extérieur, le pot jamais devant le visage), heureuse ; 11b au mot « Comme toujours » : contrechamp Léo dans le gris, sourire un peu triste (`triste` léger), une goutte de brume sur la joue. |
| 12 | « La corde est bizarre… tressées ensemble. » | 12a gros plan de la tresse : papier, lignes d'écriture penchée ; 12b au mot « papier » : Léo la touche du doigt ; 12c au mot « Des centaines » : la caméra monte le long de la corde ; en bas du cadre au départ, Mathilde tricote, une bande de papier sur les genoux (deuxième indice, jamais commenté). |
| 13 | « Personne ne sait qui l'a faite… en tournant la tête. » | 13a plan large en bas : la corde qui monte dans le brouillard, Mathilde à son pied, minuscule, qui tricote ; 13b au mot « maire » : en haut, le maire passe devant la poulie en tournant ostensiblement la tête de l'autre côté, nez en l'air (`mepris`), il presse le pas — comique. |
| 14 | « Un matin, il a annoncé… Payant. » | 14a le maire devant l'affiche « ASCENSEUR — 10 € LE VOYAGE » sur chevalet, mégaphone (`Megaphone` de la bibliothèque) ; 14b au mot « Payant » : gros plan du maire, sourire satisfait, il se lisse la moustache. |
| 15 | « À midi, il est arrivé avec de grands ciseaux. » | 15a l'horloge d'en haut passe à midi ; 15b le maire avance vers le bord du nuage avec des ciseaux géants (contre-plongée, ombre). |
| 16 | Céleste : « Léo ! Il coupe la corde ! Attends, je t'envoie… » | 16a Céleste court vers le seau en serrant contre elle une petite boîte entourée d'un ruban (on ne saura pas ce que c'est), `peur` ; 16b en bas : Léo, pot à l'oreille, se fige (`choque`). |
| 17 | « Clac. La corde est tombée… sur toute la ville. » | 17a au mot « Clac » : insert, les lames se ferment sur la tresse, coupe nette, bout de papier qui s'effiloche (secousse) ; 17b la corde qui tombe en spirale dans le brouillard, le pot de yaourt de Céleste qui tombe avec ; 17c au mot « kilomètres » : en bas, des anneaux de corde de papier pleuvent sur les toits, la place, un réverbère, un passant enseveli jusqu'au cou. |
| 18 | « Plus de seau. Plus de Céleste. Juste le brouillard. » | 18a Léo seul au milieu des tas de papier, bras ballants, son pot de yaourt au bout d'un fil mou ; lent recul de la caméra ; plan tenu ~3 s, silence. |
| 19 | « J'ai ramassé un bout de la corde… 1966. » | 19a Léo ramasse un bout de tresse, la défait ; 19b insert : la feuille jaunie se déplie (« Ma chère M., ») ; 19c au mot « 1966 » : gros plan sur la date « le 12 mai 1966 ». |
| 20 | « Et l'écriture, je la connaissais… tous les mois. » | 20a Léo pose une facture de la mairie à côté de la lettre, sur un tas de papier ; 20b insert : les deux écritures côte à côte, même penché ; lent travelling avant. |
| 21 | « La lettre était signée… du maire. » | 21a gros plan de la signature « Firmin » et de son paraphe sur la lettre ; au mot « maire » : **image figée**, coupe sèche, ≤ 0,2 s de noir, carton. |
| — | carton | `CartonFin` : « À SUIVRE… » / « PARTIE 1 » / « Pourquoi il a coupé sa propre corde ? » ; fond = image figée de 21a sans sous-titres ; texte en haut-milieu. |

## Indices pour la partie 2 (à semer sans les commenter)

- Mathilde qui tricote du papier au pied de la corde (6a flou, 12c, 13a) : en partie 2, c'est elle qui a tressé la corde.
- « Ma chère M. » sur la lettre (19b) : M comme Mathilde.
- Le facteur qui lance le courrier par-dessus bord (3a) : le maire, jeune, lançait ses lettres pareil.
- La boîte à ruban de Céleste (16a) : mystère pour les commentaires (on peut la retrouver plus tard).

## Couverture

« La corde de papier qui monte dans le ciel, le seau au bout, Léo minuscule en bas » : un instant de 13a ou un plan dédié dans le
moule de 1a ; texte (ajouté dans l'appli) « LA CORDE EST EN LETTRES D'AMOUR ». Renseigner `couverture.image_s` dans `meta.json`.

## Sortie attendue

- Vidéo : `out/t4/corde/corde-p1-vN.mp4`, puis copie dans `chaines/ville-absurde/episodes/2026-12-<jj>-corde-p1/render.mp4`
  (date = jour de sortie prévue, à défaut le jour du rendu).
- `meta.json` sur le modèle de `chaines/ville-absurde/episodes/2026-12-19-mur-eau-p3/meta.json` (sans `publication`) : `titre`
  « La corde de lettres — partie 1 », `serie` « La corde de lettres », `texte_tiktok` = légende du script, `etiquette_ia` false,
  **`"pret_a_publier": false`**, `rappel` selon le créneau (soir = true), `note` avec le texte de couverture, `duree_s`.
- Planche de revue : une image par plan (`out/t4/corde/revue/`).
- Notes de l'épisode (modules nouveaux, repères du décor, pièges) dans `docs/episodes/v09-corde-p1.md`.
