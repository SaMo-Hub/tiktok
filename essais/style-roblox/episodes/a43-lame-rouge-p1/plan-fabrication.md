# « La lame rouge » partie 1 (a43) — plan de fabrication v1 (20/12/2026)

Série « La lame rouge » (chaîne Anime Cube), partie 1 sur 6, **première vidéo de la série** (vise le plus haut niveau).
Script validé par Sacha le 20/12 : `script.json` (29 lignes). Bible, arc et images clés : `episodes/serie-lame-rouge.md`.
9:16, 1080×1920, 30 i/s. Sortie `out/t4/lr1/lame-rouge-p1-v1.mp4`. **Publication : mercredi 23/12 à 17 h** ; prêt le 22/12 au soir au plus tard.

## Références déjà fabriquées (à lire en entier avant de coder)
- Personnages : `docs/personnages-t4.md` § 10 (`src/t4/TroupeLameRouge.ts` : `YUNA`, `YUNA_NUIT`, `YUNA_ENFANT`, `FORGERON`,
  `FORGERON_DORE`, `DARIUS`, `DIRECTEUR`, `eleveSabre(g)`, `gardeEcole(g)`, `gardeRempart(g)`, `chevalierOr(g)`), planches
  `out/t4/lame-rouge/fiche.jpg` et `fiche-visages.jpg`.
- Décors et sabre : `docs/episodes/a43-lame-rouge.md` (`LIEUX.lrCour`, `lrForge`, `lrChambre` + souvenir, `ECL_LR`, repères `LR`,
  caméras sûres ; `SabreAme`, `FourreauSabre`, `ChocLames`), planches `out/t4/lame-rouge/decors.jpg` et `sabre.jpg`.

### Points d'API relevés par la session principale (à respecter)
- **Sabres : `SabreAme` partout** (`src/t4/SabreAme.tsx` : `couleur`, `allume`, `tremble` + `tire`, `peinture`, `ecaille`, `casse` +
  `casseAge` + `MoitieSabre`, `chiffon`, `chant`, `lumiere` ≤ 18 près d'un visage, `garniture` yuna | darius | eleve ; prises :
  deux mains `brasD [52,-12,38,0,0]` angle 18 + `priseDeuxMains(propsVif(p), …)`, dressée `brasD [34,30,80,-4,0]` angle 0 roule 90,
  levée `brasD [165,18,12]` ; image choc = sabre posé à plat sur les cuisses, réglage dans la doc). Le `Sabre` provisoire de
  `AccessoiresLameRouge.tsx` ne sert plus ; **ne jamais importer les deux `FourreauSabre` dans un même fichier** (prendre
  `FourreauHanche` de SabreAme ou celui déjà porté par les tenues, pas les deux). `ChocLames` pour les chocs, `OndeSon`
  (bibliothèque) pour le chant de la lame, `Enclume dore`, `PotPeinture`, `Pinceau` (bibliothèque `three/objets/Forge.tsx`).
- **Visages dans le rouge** : sur les planches de contrôle, les visages en `courRouge` / `chambreRouge` / `tremble` sortent rouge
  sombre. Règle v6 : un visage reste lisible (yeux, bouche) — `face` (débouchage frontal) et `forcePerso` par plan si besoin ;
  vérifier sur la relecture.
- **Forgeron** : ses expressions passent par les sourcils 3D (`sourcils: exprA(piste, t)` en plus de `expr`) ; `forgeron({pale})`
  pour 10b ; `FORGERON_DORE` pour 13c. Directeur : `MAIN_AU_COL` (`brasD [80,-20,150,50]`) pour 27b, filmé de face ou de 3/4.
- **Ruelle (8a)** : pas de décor dédié ; prendre `lrCour` en `courNuit` le long d'une galerie, ou `LIEUX.village` de nuit.
- **Caméras** : chambre z ≤ 3,6 ; forge x ±8,5 et z −4…7,5 hors hotte ; cour à plus de 7 du pin, dans un cercle d'élèves à moins de 5
  du centre ou y ≥ 7,5.
- **Voix faite** (20/12, 87,3 s) : `voice.mp3`, `voix.wav`, `lignes.json`, `mots.json`, `bouche.json`, `words.json` sont dans le
  dossier ; ne pas la régénérer.

## Modèle à suivre
Même structure que `src/t4/CadeauVideP1.tsx` / `DeuxiemeVieP1.tsx` : plans `{n, t, lieu, vue, jeu}` datés par `L(ligne,k)` /
`M(ligne,mot,k,n)` sur `lignes.json`/`mots.json`, caméra `suivi`, `CartonFin`. Nouveau fichier `src/t4/LameRougeP1.tsx`, compositions
`LameRougeP1` et `RelectureLR1` (mêmes options que `RelectureCV1`), **dans une entrée à part** `src/index-lame-rouge.tsx` (les épisodes
d'autres sessions changent en ce moment). Sons : `episodes/a34-cadeau-vide-p1/feuille.py` comme modèle.

## Voix
`script.json` a déjà `voix_commune` : narr = `sacha`, yuna = `nina` (émotions chuchote, peur), darius = `come`, grandpere = `grandpere`
(nouvelle voix, 20/12), directeur = `ombre`. `voice.mp3`, `lignes.json`, `mots.json`, `bouche.json` sont faits par la session
principale ; ne les régénère pas sans me le dire. Locuteurs → personnages pour `parle` : yuna → Yuna, darius → Darius,
grandpere → le forgeron, directeur → le directeur. Bouche fermée quand on n'entend pas le personnage.

## Règles de mise en scène (non négociables)
Personne n'est jamais statique (`PersoVif4`, humeur par plan) ; tout geste = anticipation / action du corps entier / impact / suivi ;
caméra déjà en mouvement à la 1re image ; un plan par membre de phrase dans l'action (~1 s), ~0,5-0,7 s sur l'échelle des couleurs,
2-3 s dans l'émotion ; **une couleur dominante franche par plan, celle des lames** (bleu froid, or chaud, rouge néon ; braises orange
dans la forge ; bleu nuit dans la chambre avant que la lame s'allume) ; gros plan à ~10 unités fov 32 ; aucun bras, sabre ni mèche
devant un visage en gros plan ; répliques en gros plan, visage vers la caméra ; aucun visage brûlé (lumière d'une lame ≤ 18 et
à plus d'une unité du visage ; `brulures.py`) ; logique des objets : un sabre se tient par la poignée, tranchant vers l'adversaire,
jamais à travers un corps. Texte à l'écran (en plus des sous-titres) : gros, en haut, hors visage.

## Plans (≈ 65 ; les temps viennent de la voix)

### Accroche (lignes 0-2) — la lame rouge dans le noir
- 0a `M(0,"Dans")` — **image 0 = image choc** : chambre de Yuna, nuit bleue, Yuna (`YUNA_NUIT`) assise au bord du lit, le sabre en
  travers des genoux ; la lame est **déjà rouge sur sa moitié** à la 1re image et finit de s'allumer jusqu'à la pointe (`allume`
  0,5 → 1 en 0,6 s) ; son visage éclairé en rouge par en dessous, yeux écarquillés (`peur`). Caméra qui avance lentement, 3/4 face.
  Texte à l'écran : « MA LAME EST ROUGE » pendant toute la ligne 0.
- 0b « prend la couleur de ton âme » — gros plan de la lame : la lumière rouge qui pulse le long du fil, reflets sur la garde.
- 1a `L(1)` « J'avais huit ans… » — souvenir désaturé (grain, vignette) : couloir de la maison des parents la nuit, porte entrouverte,
  **ombre d'une lame rouge qui se lève sur le mur** ; `YUNA_ENFANT` cachée derrière l'encadrement, mains sur la bouche. Jamais de
  corps ni de sang.
- 1b « …tué mes parents » — la lumière rouge envahit le couloir, flash, l'enfant ferme les yeux (`ferme`).
- 2a `L(2)` « Cette nuit, j'ai eu quinze ans… » — retour chambre, gros plan Yuna, elle parle (`parle`), la lame rouge contre elle.
- 2b « Et ma lame est devenue rouge. » — elle tente de la cacher sous la couverture : la lumière rouge passe à travers le tissu (gag
  visuel inquiétant). Plan large en plongée.

### L'échelle (lignes 3-6) — trois couleurs, un plan franc chacune
- 3a « Bleu : » — remparts de nuit : `gardeRempart` × 3 en ligne, leurs lames bleues s'allument une à une ; tout le plan bleu froid.
  Texte : « BLEU · LES REMPARTS ».
- 3b « tu gardes les remparts » — un garde bleu fait sa ronde sur le chemin de ronde, la ville en contrebas.
- 4a « Or : » — salle du trône dorée : deux `chevalierOr` lèvent leurs lames d'or devant le trône (un roi assis flou au fond,
  figurant à couronne). Texte : « OR · LE ROI ». Tout le plan or chaud.
- 4b « tu sers le roi » — les chevaliers mettent genou à terre, lames en salut.
- 5a « Rouge : la couleur des assassins. » — cour de l'école, crépuscule : un élève (`eleveSabre`) dont la lame est rouge ; les autres
  reculent. Texte : « ROUGE · ASSASSIN ». Dominante rouge.
- 5b « On t'enferme. » — deux `gardeEcole` le saisissent par les bras (prise en 3 images) et l'entraînent.
- 5c « Et personne ne te revoit. » — la grille de fer se referme sur le passage voûté, noir derrière ; sa lame rouge s'éteint au sol.
- 6a « Et chaque fois qu'on arrête un rouge » — même scène, plan large : les gardes emmènent l'élève.
- 6b « c'est le directeur de l'école qui vient le chercher. Lui-même. » — **l'indice** : derrière les gardes, le `DIRECTEUR` au pied de
  la grille, gants blancs, col montant, sourire immobile ; caméra qui glisse lentement vers lui ; tenir ~1,5 s. Il regarde la lame rouge
  qui s'éteint au sol, pas l'élève.

### La forge (lignes 7-13)
- 7a « La cérémonie, c'était le lendemain matin. » — la cour vide de nuit, l'estrade, les bannières qui bougent ; une lanterne.
- 7b « Devant toute l'école. » — insert : les rangs de bancs/marques au sol de la cérémonie, ou une affiche « CÉRÉMONIE DES LAMES » ;
  sinon la cour en plongée.
- 8a « Yuna a couru à la forge. » — Yuna (`YUNA_NUIT` + cape ou couverture sur les épaules) court dans une ruelle, sabre enveloppé
  dans un chiffon qui brille rouge à travers.
- 8b « Chez son grand-père. Le forgeron aveugle. » — la forge de nuit, braises ; le `FORGERON` de dos qui bat le fer, puis se tourne
  vers la porte (bandeau sur les yeux), il a entendu.
- 9a « Il ne voit rien. » — gros plan du forgeron, bandeau, sourcils qui bougent, il tend l'oreille.
- 9b « Mais il reconnaît chaque lame de la ville au son. » — insert : sa main tapote du doigt des lames sur le râtelier, ondes de son
  visibles (anneaux discrets) ; il hoche la tête à chaque son.
- 10a « Il a fait chanter la sienne. Une seule fois. » — il tient la lame de Yuna (rouge, enveloppée à moitié), la fait tinter d'une
  pichenette ; gros plan de son oreille ; une onde rouge part de la lame.
- 10b « Et il est devenu tout pâle. » — gros plan du forgeron, sourcils qui se lèvent puis retombent, bouche entrouverte ; Yuna floue
  derrière, inquiète.
- 11a `L(11)` « Ce chant… je l'ai déjà entendu. » — gros plan du forgeron qui parle, voix basse, braises derrière.
- 11b « La nuit où tes parents sont morts. » — contrechamp Yuna, gros plan, yeux qui s'ouvrent (`choque`), lumière rouge de la lame
  sur sa joue. 1,5 s.
- 12a « Il n'a rien dit d'autre. » — le forgeron se détourne, pose la lame sur l'enclume.
- 12b « Il a passé la nuit à recouvrir la lame d'or. » — montage accéléré : pinceau, pot d'or, la lame qui se couvre (`peinture`
  0 → 1), la bougie qui raccourcit ; Yuna endormie sur un tabouret contre le mur.
- 13a « Un aveugle qui peint à l'or. » — aube bleue par la fenêtre ; la lame dorée posée, parfaite.
- 13b « Il y en avait sur la lame. Sur l'enclume. » — panoramique : l'enclume dorée (`dore` 1), des coulures d'or par terre.
- 13c « Et sur ses sourcils. » — le forgeron (`FORGERON_DORE`) se tourne vers la caméra, fier, **sourcils dorés** ; il les fronce
  fièrement. Gag : tenir 1,2 s, petite étincelle « ting » sur un sourcil.

### La cérémonie (lignes 14-17)
- 14a « Le matin, dans la cour de l'école » — plan large en grue, matin doré : la cour, les élèves (`eleveSabre`) en deux rangs face à
  l'estrade, le directeur sur l'estrade ; bannières.
- 14b « les lames s'allumaient une à une. » — travelling le long du rang : les élèves tirent leurs sabres.
- 14c « Bleu. » — un élève, lame bleue qui s'allume, flash bleu sur son visage (0,5 s).
- 14d « Bleu. » — une élève, lame bleue (0,5 s), autre cadrage.
- 14e « Or. » — un élève, lame d'or, la foule murmure (0,5 s).
- 15a « Darius. Le fils du directeur. » — `DARIUS` s'avance, menton levé ; derrière, flou, le directeur sur l'estrade.
- 15b « Lame d'or, évidemment. » — Darius tire sa lame d'or d'un geste ample (anticipation, sortie, pose) et la fait tourner ; regard
  méprisant vers Yuna.
- 16a « Puis Yuna a tiré la sienne. » — `YUNA` (uniforme) dans le rang, la main sur la poignée, inspire ; gros plan de la main.
- 16b « Or. » — elle tire : lame **peinte en or**, un peu trop brillante ; la cour s'exclame (contrechamp de 3 élèves surpris).
- 17a `L(17)` « De l'or ? Chez la fille du forgeron ? » — gros plan Darius qui parle, rictus.
- 17b « Prouve-le. » — il pointe sa lame vers elle (bras côté opposé à la caméra, pointe hors du visage de Yuna).

### Le duel (lignes 18-23)
- 18a « Il a attaqué. » — Darius bondit (anticipation, élan), les élèves s'écartent en cercle (aire du duel).
- 18b « Devant tout le monde. » — plan large en plongée : le cercle d'élèves, les deux lames d'or au centre ; le directeur sur l'estrade
  se penche en avant.
- 19a « Premier coup : elle a paré. » — choc de lames (`ChocLames` or), Yuna recule d'un pas, tient.
- 19b « Sept ans de marteau, ça fait des bras. » — insert : bras de Yuna tendus, bandage de l'avant-bras ; ou souvenir éclair : Yuna
  petite qui frappe l'enclume (facultatif). Puis Darius surpris.
- 20a « Deuxième coup : » — second choc, plus fort, étincelles.
- 20b « un éclat d'or est tombé de sa lame. » — gros plan au ralenti : un morceau de peinture d'or se détache (`ecaille` 0,15), dessous
  une **fente rouge** qui luit. Yuna l'a vu (yeux qui s'écarquillent).
- 21a « Troisième coup : » — Yuna frappe la première, de toutes ses forces (tout le corps), cri muet.
- 21b « la lame de Darius s'est brisée en deux. » — la lame d'or de Darius casse net (`casse`), la moitié vole en tournoyant et se
  plante dans le sol ; Darius tombe sur les fesses.
- 22a « Et toute la peinture est tombée avec. » — gros plan de la lame de Yuna : la peinture d'or s'écaille d'un coup (`ecaille`
  0,15 → 1 en 0,8 s), paillettes d'or qui tombent.
- 23a « Rouge. » — **la cour entière vire au rouge** (`ECL_LR.courRouge`, k 0 → 1 en 0,3 s, flash) : Yuna au centre, lame rouge levée,
  contre-plongée. Texte à l'écran : « ROUGE ».
- 23b « Devant toute l'école. » — plan large en grue : tous les élèves reculent d'un pas ensemble, lames basses ; tout baigne dans le rouge.

### Le directeur (lignes 24-28)
- 24a `L(24)` « Une rouge ! C'est une assassin ! » — Darius au sol, sa demi-lame à la main, crie (gros plan, `horreur`/`colere`), il
  recule en se traînant.
- 25a « Le directeur est descendu de l'estrade. » — le directeur descend les marches lentement, gants blancs ; les gardes le suivent.
- 25b « Lui-même. Comme à chaque fois. » — plan bas sur ses chaussures qui touchent les dalles rouges ; les élèves s'écartent.
- 26a « Et la lame de Yuna s'est mise à trembler. » — gros plan de la lame qui vibre (`tremble` 0 → 1), Yuna surprise la retient à
  deux mains.
- 26b « Elle ne tirait pas vers Darius. » — la pointe passe devant Darius sans s'arrêter (Darius tremble).
- 26c « Elle tirait vers lui. » — la pointe se tourne d'elle-même vers le directeur (`tire` = direction du directeur), Yuna entraînée
  d'un pas.
- 27a « Il s'est arrêté à trois pas. » — plan à deux de profil : Yuna, la lame tendue, le directeur à trois pas.
- 27b « Il ne regardait pas Yuna. Il regardait sa lame. » — gros plan du directeur : ses yeux descendent sur la lame ; **sa main gantée
  monte à son col** et le serre. Indice, sans insister.
- 28a `L(28)` « Je connais cette lame. » — très gros plan (≥ 10 unités, fov 30) du directeur qui parle, sourire immobile, la lumière
  rouge sur une moitié du visage, le col boutonné.
- → NOIR sec sur la fin de « lame » (surimpression noire ≤ 0,2 s), puis `CartonFin` 1 s : « À SUIVRE… / PARTIE 2 / LA NUIT ROUGE »
  posé sur une image fixe sans sous-titres de 28a (jamais sur le visage : en haut).

## Son (bruitages seuls : la chaîne publie en « rappel », Sacha ajoute la musique dans TikTok)
Feuille sur le modèle de `a34-cadeau-vide-p1/feuille.py` (`outils/musique/compose.py`). Ambiances : nuit (vent, grillons lointains)
dans la chambre ; braises qui crépitent et soufflet dans la forge ; matin (oiseaux, foule d'élèves qui murmure) dans la cour. Lames :
allumage = souffle montant + note tenue (grave pour rouge, claire pour bleu, cloche pour or) ; « chant » de la lame chez le forgeron =
une note métallique longue qui résonne ; chocs de lames secs et brillants ; casse = claquement sec + métal qui tournoie ; paillettes
d'or = petits tintements ; virage au rouge = grondement grave + battement sourd ; tremblement = vibration aiguë ; grille de prison =
fer qui claque. Silence net de 0,3 s avant « Je connais cette lame ». **Aucun rire** (règle : un rire = voix de Sacha). Voix toujours
dominante (bruitages ×0,45 par défaut).

## Livrables et contrôles (à me renvoyer)
1. Relecture intermédiaire : `RelectureLR1`, 3 instants par plan → planches `out/t4/lr1/relecture-*.jpg` ; `brulures.py`,
   `controle_images.py`, `planche_rythme.py` sur le rendu. Corrige toi-même ce qui ne va pas avant de me rendre.
2. Rendu `out/t4/lr1/lame-rouge-p1-v1.mp4` (avec carton), `loudnorm` −14 LUFS, durée ≥ 61 s.
3. Une planche finale « une image par plan » `out/t4/lr1/planche-finale-v1.jpg` (c'est moi qui la regarde).
Renvoie : chemins, durée, nombre de plans, écarts au plan et doutes. Pas de code ni de journaux.
**Contraintes** : d'autres sessions rendent en même temps (Doomsday, Le Système) : `--concurrency=1`, jamais de `npm install`,
aucun fichier d'une autre série modifié (ajouts additifs seulement dans les fichiers communs). Supprime les rendus intermédiaires et
vide `$TMPDIR/remotion-webpack-bundle-*` après chaque rendu ; sous 8 Go libres, arrête-toi et préviens-moi.

---

# v5 (21/12/2026) — nouvelle intro (lignes 0 à 5), retour de Sacha

Retour : « même l'intro de la vidéo sur Yuna, je trouve que l'intro est pas ultra claire » (la lame devient rouge à 6 s, on apprend
à 13 s que rouge = assassin). Règle : moule de Miko à la lettre (règle → code expliqué → héroïne → retournement vers 15 s).
`script.json` : lignes 1 à 5 remplacées (29 lignes, numérotation inchangée ; v4 sauvegardée dans `v4/`). Narrateur seul, 3ᵉ personne.

| ligne | texte |
| --- | --- |
| 0 | Dans ce monde, à quinze ans, ton sabre prend la couleur de ton âme. (inchangée) |
| 1 | Bleu : tu gardes les remparts. |
| 2 | Or : tu sers le roi. |
| 3 | Rouge : tu es un assassin. On t'enferme, et personne ne te revoit. |
| 4 | Yuna, elle, a vu une lame rouge tuer ses parents. Elle avait huit ans. |
| 5 | Cette nuit, elle a eu quinze ans… et sa lame est devenue rouge. |
| 6 → 28 | inchangées (« Et chaque fois qu'on arrête un rouge… ») |

## Plans de l'intro (remplacent 0a à 5c ; 6a et la suite gardent leur mise en scène, recalées sur la nouvelle voix)
- **0a** `t 0` — image choc : la lame rouge seule, **grande, en diagonale à travers l'image** (cadrage de l'ancien 0b), dans la nuit
  bleue de la chambre ; déjà rouge à moitié à l'image 0, s'allume jusqu'à la pointe (0,5 → 1 en 0,6 s), lumière qui pulse le long du
  fil. Elle occupe la moitié haute / le centre, **jamais sous les sous-titres**. Caméra déjà en mouvement. Texte : « LA LAME ROUGE »
  en haut (remplace « MA LAME EST ROUGE », 1ʳᵉ personne).
- **0b** « prend la couleur de ton âme » — trois sabres dressés côte à côte dans le noir, qui s'allument l'un après l'autre : bleu,
  or, rouge (annonce le code). ~1,2 s.
- **1a** « Bleu : » / **1b** « tu gardes les remparts » — ancien 3a / 3b (gardes des remparts, lames bleues). Texte « BLEU · LES REMPARTS ».
- **2a** « Or : » / **2b** « tu sers le roi » — ancien 4a / 4b (chevaliers d'or devant le trône). Texte « OR · LE ROI ».
- **3a** « Rouge : tu es un assassin. » — ancien 5a (l'élève à la lame rouge, les autres reculent). Texte « ROUGE · ASSASSIN ».
- **3b** « On t'enferme, » — ancien 5b (deux gardes l'entraînent).
- **3c** « et personne ne te revoit. » — **une cellule** : on filme à travers les barreaux de la grille (barreaux au premier plan),
  l'élève derrière, dans le noir ; la grille claque et se ferme ; sa lame rouge posée au sol s'éteint. Lisible en 0,5 s : barreaux +
  prisonnier.
- **4a** « Yuna, elle, » — souvenir désaturé (ancien 1a) : Yuna enfant cachée derrière l'encadrement, mains sur la bouche.
  Texte « IL Y A 7 ANS ».
- **4b** « a vu une lame rouge » — ancien 1b : l'ombre d'une lame rouge qui se lève derrière la cloison de papier.
- **4c** « tuer ses parents. » — ancien 1c : la lumière rouge envahit, flash, l'enfant ferme les yeux.
- **4d** « Elle avait huit ans. » — gros plan de l'enfant, yeux fermés puis qui s'ouvrent, larme ; lumière rouge qui retombe.
- **5a** « Cette nuit, elle a eu quinze ans… » — retour chambre, nuit bleue : Yuna (`YUNA_NUIT`) assise au bord du lit, le sabre
  **encore éteint** (acier) en travers des genoux, gros plan 3/4, elle le regarde, inspire.
- **5b** « et sa lame est devenue rouge. » — **BLOQUANT corrigé** : plus de couverture ni de plaque devant elle. Caméra reculée et
  décalée : la lame **de profil au premier plan** (bas du cadre, au-dessus des sous-titres ou à côté d'eux), qui rougit de la garde
  à la pointe (`allume` 0 → 1 sur « rouge ») ; **le visage dégagé au-dessus**, lisible (débouchage `face`/`forcePerso`), expression
  neutre → choque/peur. Tenir ~1,5 s.
- Puis **6a** (inchangé) : retour dans la cour, les gardes emmènent l'élève, etc.
