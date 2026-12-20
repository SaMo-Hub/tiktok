# « La minute grise », partie 1 (v07, ville-absurde) — plan de fabrication (19/12/2026)

Script validé par Sacha : `chaines/ville-absurde/scripts/13-minute-grise-p1.md`. Texte de la voix : `script.json` de ce dossier
(28 lignes, **mot pour mot**, ne rien changer). Kit t4, 9:16, 1080×1920, 30 i/s, durée visée ~100-105 s + carton de 1 s.
Gabarit le plus proche : `src/t4/MurEau.tsx` (p1) et `src/t4/MurEauP3.tsx` (même moule, même troupe `TroupeVille.ts`, mêmes
sous-titres, même `CartonFin`). Code de l'épisode : `src/t4/MinuteGrise.tsx`, compositions `MinuteGrise` et `RelectureMinuteGrise`,
dans une **entrée de rendu réduite `src/index-v07.tsx`** (les autres sessions éditent `src/index.ts` en même temps).

## Règles

- **Voix** : `narr` = sacha (Léo), `lune` = nina, `mamie` = mere, `vitesse_commune` 1,15, chaque réplique de personnage calée sur
  le niveau du narrateur (`par_ligne`). Émotions : ligne 9 `curieuse`, ligne 23 `inquiete`, ligne 28 `tendre`. Papi ne parle pas.
- **Pas de musique** : voix + bruitages seulement (`feuille.py` → `musique.json` → `outils/musique/compose.py` → `bruitages.mp3`).
  Aucun rire synthétique (s'il en faut un : voix de Sacha, règle du CLAUDE.md racine ; mieux : pas de rire audible).
- **Animation** : couche vivante partout (`PersoVif4`/`propsVif`, humeur par plan), personne n'est jamais statique, caméra déjà en
  mouvement à la 1re image, un plan par membre de phrase dans les énumérations, on tient dans l'émotion (lignes 10, 12, 19, 21, 27-28).
  En gros plan : aucun bras, mèche ni faisceau de lampe devant le visage ; bras tendu = celui du côté opposé à la caméra.
- **Sous-titres** comme `MurEau` ; **mots jaunes** : le jour, la nuit, ligne, tu t'endors, minute grise, Lune, rosée, papi, Bonjour, Léo.
- **Première image = carte postale** qui montre la règle sans le son (c'est elle qui a fait les likes du « Mur d'eau »).
- **Fin** : image figée sur 28a juste après « Bonjour, Léo. » (~0,4 s), coupe sèche, ≤ 0,2 s de noir, puis `CartonFin` 1 s
  (texte visible dès la 1re image) : « À SUIVRE… » / « PARTIE 1 » / « C'EST QUI, D'APRÈS TOI ? », fond = 28a figée sans sous-titres,
  texte en haut, jamais sur le visage.
- **Contrôles** (retour de Sacha du 19/12 : « vérifier toutes les frames ») : relecture dense (3-4 images/s) de tout plan à plusieurs
  personnages ou à contact (pierre et bocal attrapés, papi dans la soupe, main sur la porte, papi allongé), contrôle chiffré dans le
  code (distances entre racines ≥ 2,4 × taille, mains sur l'objet par `repereMain4`), `outils/brulures.py` (visages), et
  `controle_images.py` sur le rendu complet (images noires ou en mosaïque).
- Avant chaque étape et avant tout rendu : relire `RETOURS.md` de ce dossier s'il existe.

## Références (faites sur Opus avant l'animation, fiches vérifiées par la session principale)

### Décor : `src/t4/LieuMinuteGrise.tsx` (`LIEUX.minuteGrise`, repères `MG`)

- **La ville du « Mur d'eau » comme base** (même architecture de pisé, places, auvents, mêmes matières) mais **les deux côtés
  construits en ville habitée** (pas de mur d'eau, pas de coraux) : la **ligne** est le plan x = 0 local. Côté jour x < 0, côté nuit
  x > 0. Une **rue court pile sur la ligne** (le long de z), la ligne au milieu de la chaussée : bande de laiton fine incrustée dans
  les pavés, qui accroche le soleil d'un côté et la lune de l'autre. Pots de fleurs et jardinières aux fenêtres des deux côtés.
- **Jour / nuit dans la même image** : patch global des matières (comme `EauGlobale` : `onBeforeCompile` chaîné, uniformes communs)
  qui passe en nuit tout ce qui est à x > 0 (bord net, ~0,05 de fondu) : clair de lune bleu, ombres profondes, fenêtres et réverbères
  allumés (émissifs non touchés), **rosée qui brille sur les toits et les fleurs du seul côté nuit**. Ciel en dôme coupé selon la
  direction (jour bleu à gauche, nuit étoilée + lune à droite), coupure nette vue d'en haut. Les personnages côté nuit gardent un
  visage lisible (règle lumière v6 : jamais nettement plus sombre que le fond).
- **Minute grise** : prop `gris` 0…1 : le ciel au-dessus de la ligne vire au gris rosé, les deux côtés convergent vers une même
  lumière d'aube grise et douce (le jour s'éteint un peu, la nuit s'éclaire), les réverbères restent allumés.
- **La tour** posée à cheval sur la ligne, au bout de la rue (sur une petite place) : tour carrée en pierre, horloge face à la rue
  (la ligne coupe le cadran en deux), aiguilles pilotées (`heure`), deux **trous de remontage dorés** sur le cadran : un soleil gravé
  (moitié jour), une lune gravée (moitié nuit) ; une porte de chaque côté (porte jour sur la face x < 0, porte nuit sur la face x > 0) ;
  **tout en haut côté nuit, une fenêtre allumée** (lampe chaude derrière). Cloche (bruitage).
- **Intérieur de la tour** : un escalier droit le long de chaque mur (escalier du jour, escalier de la nuit), fentes de lumière ;
  **salle du haut** : dos du cadran (lumière qui le traverse), mécanisme d'horloge (roues dentées, balancier, les deux serrures
  vues de derrière), la ligne continue sur le plancher, moitié éclairée par une fenêtre au soleil, moitié par une fenêtre à la lune.
- **Intérieurs de la maison de Léo et papi** (côté jour, soleil qui entre partout) : cuisine (table, bol de soupe, frigo à aimants,
  buffet avec un cadre photo, départ d'escalier), salon (fauteuil de papi, téléphone, fenêtres aux **volets en béton**), chambre de
  Léo (volets en béton fermés, un trait de soleil sur les bords, lit). Réutiliser ce qui existe (`Piece`, `lutSalon`, `MontagneDedans`)
  si ça colle, sans décor de Noël voyant.
- Contrôle : composition `TestMinuteGrise` (une vue par plan clé ci-dessous, `--props='{"nom":…}'` ou `{"vue":{…}}`), planche
  `out/t4/minute/decor-*.jpg`. Vues obligatoires : `carte` (1a), `rue-axe` (1b), `ligne-sol` (2a), `deux-ligne` (21a : Léo et Lune
  face à face de chaque côté, la tour derrière, sans minute grise puis avec), `tour-large`, `cadran`, `serrure-soleil`, `serrure-lune`,
  `fenetre-haut`, `tour-escalier`, `tour-haut`, `cuisine`, `salon`, `chambre`, `gris` (6b).

### Personnages et variantes : `src/t4/TroupeMinuteGrise.ts` (+ tenues, accessoires)

- **Lune** (nouvelle, ~12 ans, vit côté nuit) : visage nouveau par la chaîne des têtes (copie de la tête fig1 + œil reconstruit par
  `outils/yeux2`, un œil jamais utilisé par Nina, la petite fille de la boule ni un héros d'Anime Cube), peau claire, iris argent
  lavande, cheveux noir bleuté avec reflets argent (deux couettes basses ou carré court, **rien qui ressemble à Nina**),
  **pyjama bleu nuit à étoiles jaunes** (habit `mesure`), chaussons, **lampe frontale** (`LampeFrontale` d'`AccessoiresHiver`,
  faisceau qui ne brûle pas son propre visage).
- **Mamie de la fenêtre** (variante de `MAMIE` de `TroupeLutins.ts`, même tête œil 28) : cheveux **gris argent** (pas blancs) en
  chignon bas, avec **une mèche blanche** bien visible sur le devant à gauche, longue robe bleu nuit et châle, `LanterneMain`.
- **Maman à la mèche** (variante de `MAMAN_MAISON`) : la **même mèche blanche** au même endroit (indice : on doit faire le lien
  en voyant les deux).
- **Papi à la clé** (variante de `PAPI`) : **grosse clé dorée gravée d'un soleil** au bout d'un cordon, sur la poitrine, bien
  visible ; **chaussons** (pantoufles) ; expressions endormi (`endormi`, bouche entrouverte).
- **Maire** (`MAIRE`) avec une fiche de paie dans chaque main ; **enfant au masque de nuit** (figurant + masque) ; **monsieur au
  chapeau** (figurant qui s'effondre) ; figurants des deux côtés (`figurantVille(g, "sable")`).
- Animaux : **pigeon** cubique (marche, s'endort pattes en l'air) et **coq** cubique (muret, bec ouvert, toile d'araignée entre bec
  et crête).
- Objets : `ClefSoleil` (aussi tenue en main, 26b), `PierreChaude` (lueur orangée douce + chaleur qui ondule), `BocalLucioles`
  (`Bocal` d'`ObjetsCadeauVide` + lucioles qui volent et clignent, lumière douce), `Chausson` mouillé (gouttes qui brillent),
  `FichePaie`, `BolSoupe`, `CadrePhoto` (dos visible), `Telephone`. Génériques → `bibliotheque/three/objets/` (voir son README).
- Contrôle : fiche **en gros plan** de chaque nouveau personnage et variante (face, 3/4, 3/4, profil) + une fiche en pied de groupe
  (Léo, Lune, papi, maman, mamie, maire à la même échelle), entrée réduite `src/index-v07-fiche.tsx`, planches dans
  `episodes/v07-minute-grise-p1/fiches/`.

## Plans (une ligne du script = un groupe de plans ; les coupes se calent sur les mots avec `M(ligne, "mot")`)

Lumière : `jour` = côté jour plein soleil ; `nuit` = côté nuit ; `gris` = minute grise (ciel gris rosé, `gris` 1) ; `ligne` = les
deux dans la même image (patch jour/nuit).

| L | Texte (début) | Plans |
|---|---|---|
| 1 | « Dans cette ville, une moitié vit le jour… Pour toujours. » | **1a CARTE POSTALE** (dès l'image 0, caméra qui descend et avance lentement) : plan aérien haut, la ville coupée net par la ligne ; à gauche plein soleil ciel bleu, à droite nuit étoilée, grosse lune en haut à droite, fenêtres allumées, rosée qui scintille sur les toits côté nuit ; la rue court pile sur la ligne jusqu'à la tour. Lisible sans le son, belle, symétrique. 1b sur « Pour toujours » : au ras de la rue, axe de la ligne, moitié soleil / moitié nuit, la tour au fond, travelling avant. |
| 2 | « Entre les deux, une ligne… Sur place. » | 2a « une ligne » : très bas sur la bande de laiton, la caméra glisse le long ; pavés dorés à gauche, bleus et perlés de rosée à droite. 2b « Si tu la passes, tu t'endors » : un pigeon trottine, passe la ligne, s'endort et bascule pattes en l'air (petit rebond). 2c « Sur place » : un monsieur au chapeau pose un pied sur la ligne et s'effondre d'un bloc en ronflant, chapeau qui roule (caméra basse, il tombe côté nuit). |
| 3 | « Côté jour, personne n'a jamais vu une étoile… volets en béton. » | 3a côté jour, soleil au zénith : façade pastel, deux grosses dalles de béton grises se ferment sur les fenêtres (« volets en béton », claquement lourd, poussière). 3b intérieur noir : un enfant dort avec un masque de nuit, un trait de soleil sur le bord des volets, il se retourne. |
| 4 | « Côté nuit, les coqs… quarante ans. » | 4a côté nuit, lune derrière : un coq sur un muret, il gonfle le poitrail, ouvre le bec… rien ne sort. 4b gros plan sur « quarante ans » : toile d'araignée entre son bec et sa crête, il cligne lentement, blasé. |
| 5 | « Et le maire dort pile sur la ligne… Deux salaires. » | 5a plongée verticale qui tourne lentement : le maire allongé en travers de la ligne (perpendiculaire), moitié au soleil, moitié dans la nuit, il dort. 5b sur « Deux salaires » : plus près, une fiche de paie dans chaque main, il sourit en dormant (yeux fermés, joues). |
| 6 | « Une seule fois par jour, à six heures… des deux côtés. » | 6a « à six heures » : le cadran de la tour, la grande aiguille saute sur 12 (6 h 00), un coup de cloche. 6b « la minute grise » : plan large de la rue, `gris` monte 0 → 1 : le ciel au-dessus de la ligne vire au gris rosé, les deux côtés convergent. 6c « Le ciel hésite » : contre-plongée sur le ciel, soleil et lune tous deux pâles. 6d « Et tout le monde est réveillé, des deux côtés » : fenêtres qui s'ouvrent des deux côtés de la rue, des gens se penchent et se font signe (3-4 par côté, `encourager`/saluts), le maire se redresse assis sur la ligne en bâillant. |
| 7 | « Moi, c'est Léo… je l'ai vue. » | 7a lumière `gris` : Léo au bord de la ligne côté jour, les mains dans les poches, 3/4 face, travelling avant doux. 7b sur « que je l'ai vue » : gros plan de Léo, regard au-delà de la ligne, `surpris` qui fond en petit sourire. |
| 8 | « De l'autre côté de la ligne… lampe frontale. » | 8a contrechamp par-dessus l'épaule de Léo : Lune côté nuit, à un pas de la ligne, la lampe frontale braquée vers Léo (faisceau visible dans l'air gris, halo doux, pas d'aplat blanc). 8b « pyjama à étoiles » : plan en pied de Lune qui se balance sur ses talons ; « lampe frontale » : elle tapote sa lampe, qui clignote. |
| 9 | Lune : « Tu dors jamais, toi ? » | 9a gros plan de Lune, `curieuse` (tête penchée ≤ 5°), le faisceau tourné hors champ, `parle`. |
| 10 | « Elle s'appelait Lune… le soleil. » | 10a profil symétrique depuis la ligne (comme le 35a du « Mur d'eau ») : Léo à gauche, Lune à droite, la ligne verticale au milieu de l'image, **grande trotteuse en surimpression** (cadran 2D translucide qui tourne, discret, hors des visages). 10b « ce que ça fait, le soleil » : Lune tend la main jusqu'au bord de la ligne sans la passer (bras côté opposé à la caméra), regard émerveillé vers le côté de Léo. |
| 11 | « Le lendemain, je lui ai lancé une pierre chaude… toute la minute. » | 11a Léo lance (anticipation, lancer de tout le corps) une pierre qui rougeoie doucement. 11b insert : la pierre en l'air passe la ligne (les objets ne dorment pas), chaleur qui ondule. 11c Lune l'attrape à deux mains et la garde contre sa joue, yeux fermés (`joie`), lueur chaude sur la joue ; plan tenu. |
| 12 | Lune : « Demain, je t'apporte la nuit. » | 12a plan rapproché de Lune qui sourit, la pierre dans les deux mains devant la poitrine. |
| 13 | « Elle m'a lancé un bocal. Dedans, des lucioles. » | 13a le bocal en l'air au-dessus de la ligne, lucioles qui brillent dedans. 13b Léo l'attrape contre lui (`surpris` puis `sourire`). 13c « des lucioles » : chambre de Léo, volets en béton fermés, noir ; le bocal sur la table de nuit éclaire la pièce de petites lumières qui bougent au plafond, Léo allongé qui les regarde. Plan tenu, doux. |
| 14 | « Depuis, chaque matin… elle compte les mots. » | Montage de trois matins (lumière `gris`, angles différents) : 14a ils se parlent et rient (sans son de rire) ; 14b « Je compte les secondes » : Léo regarde la trotteuse (surimpression), tape du pied ; 14c « Elle, elle compte les mots » : Lune parle très vite en comptant sur ses doigts, Léo amusé. |
| 15 | « Papi, lui, s'endort partout… Debout. » | Comique, coupes sur les mots. 15a cuisine au soleil : papi bâille à table, la clé dorée au soleil gravé sur sa poitrine accroche la lumière (**indice**). 15b « Dans sa soupe » : il pique du nez dans son bol (éclaboussure), ronfle. 15c « Dans l'escalier » : endormi assis sur une marche. 15d « Debout » : endormi debout contre le frigo, un aimant tombe. |
| 16 | « Et ses chaussons sont toujours mouillés… c'est l'âge. » | 16a gros plan des chaussons sur le carrelage au soleil, gouttes de rosée qui brillent, une goutte tombe (**indice**). 16b « Il dit que c'est l'âge » : papi hausse les épaules, sourire innocent. |
| 17 | « Mamie, je ne l'ai jamais connue… petite. » | 17a le buffet : un cadre photo face contre le meuble ; la main de papi le redresse (on ne voit jamais la photo, elle reste tournée vers lui), le repose face contre le meuble. 17b papi `triste` se détourne ; au fond, maman passe, **mèche blanche** visible (**indice**). |
| 18 | « Au milieu de la ligne, il y a une vieille tour… qui la remonte. » | 18a plan large en grue : la tour à cheval sur la ligne, moitié soleil, moitié nuit. 18b « Une horloge, deux serrures » : le cadran coupé en deux par la ligne. 18c « Un soleil d'un côté » : gros plan de la serrure au soleil gravé (dorée, au soleil). 18d « une lune de l'autre » : gros plan de la serrure à la lune (clair de lune, rosée). 18e « Personne ne sait qui la remonte » : contre-plongée lente sur la tour. |
| 19 | « Et tout en haut, côté nuit… Tous les matins. » | 19a contre-plongée sur la fenêtre allumée tout en haut côté nuit. 19b plus près : la vieille dame à la fenêtre, lampe chaude derrière, visage à moitié dans l'ombre, **mèche blanche** lisible, elle regarde vers le côté jour. 19c « Tous les matins » : Léo côté jour, en bas, lève les yeux vers elle. |
| 20 | « Hier, papi n'est pas rentré dîner. Ni dormir. » | 20a salon au soleil : maman au téléphone, `inquiete`, mèche blanche visible, l'assiette de papi intacte sur la table. 20b « Ni dormir » : le fauteuil vide de papi, volets en béton, traits de soleil ; lent travelling avant. |
| 21 | « Ce matin, à six heures, j'étais à la ligne. Lune aussi. » | 21a **plan de couverture** : grue haute dans l'axe de la rue, ville coupée en deux, Léo (côté soleil) et Lune (côté nuit) minuscules face à face de part et d'autre de la ligne, la tour derrière ; la caméra descend vers eux. 21b « Lune aussi » : profil serré des deux, la tour au fond. |
| 22 | « Six heures. Rien… L'horloge n'a pas sonné. » | 22a « Six heures » : le cadran, l'aiguille sur 6 h 00. 22b « Rien. Pas de minute grise » : plan large, le ciel ne bouge pas (soleil d'un côté, nuit de l'autre), silence. 22c « L'horloge n'a pas sonné » : l'aiguille passe à 6 h 01, sans cloche ; Léo et Lune se regardent, inquiets. |
| 23 | Lune : « Chez moi, on dit que c'est un vieux monsieur… du jour. » | 23a Lune `inquiete`, elle tourne sa lampe vers la tour (faisceau qui part loin de la caméra). 23b « Un vieux monsieur du jour » : gros plan de Léo qui comprend (`choque`), il lève les yeux vers la tour. |
| 24 | « Un vieux monsieur du jour. Je suis entré dans la tour. » | 24a Léo court vers la tour côté jour (course), Lune le suit des yeux depuis la ligne. 24b il pousse la porte du jour (grincement), noir à l'intérieur. |
| 25 | « Dans l'escalier, il y avait un chausson… Mouillé de rosée. » | 25a escalier du jour, fentes de lumière, Léo monte vite. 25b gros plan : le chausson sur une marche, gouttes de rosée qui brillent (le même qu'en 16a). 25c Léo `choque` → `determine`, il monte plus vite. |
| 26 | « Tout en haut, papi dormait… Sa clé dans la main. » | 26a salle du haut : rouages qui tournent à peine, lumière du cadran, papi endormi allongé en travers de la ligne (moitié au soleil de la fenêtre jour, moitié à la lune), Léo entre dans le cadre côté jour. 26b gros plan : la main ouverte de papi, la clé dorée au soleil dans la paume. |
| 27 | « Et par l'escalier de la nuit… depuis toujours. » | 27a l'escalier de la nuit : une lueur de lanterne qui monte sur les murs, puis la vieille dame arrive sur les dernières marches. 27b par-dessus l'épaule de Léo : elle s'arrête de l'autre côté de papi, le regarde (`tendre`), mèche blanche. 27c Léo figé, `surpris`. |
| 28 | Mamie : « Bonjour, Léo. » | 28a gros plan de la vieille dame, petit sourire `tendre`, lanterne chaude sous le visage (sans le brûler), `parle`. Image figée ~0,4 s après la réplique, coupe sèche → `CartonFin`. |

## Son (bruitages, pas de musique)

Ambiance jour (oiseaux légers) quand on est côté jour, nuit (grillons) côté nuit, les deux mêlés sur les plans de ligne ; pigeon
(battements, petit choc), ronflements (2c, 5, 15, 26), claquement lourd des volets en béton, coq qui ne chante pas (souffle ridicule),
coup de cloche (6a seulement), nappe douce et montante de la minute grise (6b), fenêtres qui s'ouvrent, sifflement de la pierre,
attrapes, tintement du bocal, éclaboussure de soupe, aimant qui tombe, tic-tac de l'horloge (18, 22, 26), silence net en 22b-22c,
grincement de porte (24b), pas dans l'escalier, lanterne qui grince (27a), puis silence sur « Bonjour, Léo ».

## Couverture et livrable

- Couverture : 21a (ville coupée en deux, Léo et Lune minuscules de chaque côté) ; texte à ajouter dans l'appli : « UNE MINUTE PAR
  JOUR POUR SE VOIR ». `couverture.image_s` dans le `meta.json`.
- Vidéo `out/t4/minute/minute-grise-p1-vN.mp4`, copiée dans `chaines/ville-absurde/episodes/2026-12-19-minute-grise-p1/render.mp4`.
- `meta.json` sur le modèle de `chaines/ville-absurde/episodes/2026-12-19-mur-eau-p3/meta.json` (sans `publication`) : `titre`
  « La minute grise — partie 1 », `serie` « La minute grise », `texte_tiktok` = légende du script, `etiquette_ia` false,
  **`pret_a_publier` false**, `note` avec le texte de couverture, `duree_s`.
- Notes de l'épisode (modules nouveaux, pièges) : `docs/episodes/v07-minute-grise.md`.
