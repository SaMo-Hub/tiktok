# « La fille qui arrête la pluie » (v16, ville-absurde, épisode unique) — plan de fabrication (22/12/2026)

Script validé par Sacha le 22/12/2026 : `chaines/ville-absurde/scripts/18-fille-pluie.md` (adaptation fidèle de « The Rain
Never Stops », legend_rbxx, 92 k likes). Texte de la voix : `script.json` de ce dossier (36 lignes, **mot pour mot**, ne rien
changer, ne jamais insérer de ligne). Kit t4, 9:16, 1080×1920, 30 i/s. **Voix faite et vérifiée** (`voice.mp3`, `lignes.json`,
`mots.json`, `bouche.json`, `words.json` ; vitesse 1,05 ; transcription Whisper conforme ; prise de la ligne 28 refaite car
« Le » avalé) : la scène dure **~130,2 s** (dernier mot fini à 129,65 s), **fin sur une
coupe sèche** à la fin du dernier mot (« bleu »), pas de carton.
Voix : `narr` = sacha (narrateur à la 2ᵉ personne ; il dit aussi les répliques de Malo, lignes 15, 24, 26, 34, 36), `sora` =
nina (émotions `chuchote`, `triste`, `inquiete`), `nao` = come.

**Sacha a demandé que tout se fasse d'une traite** (pas de validation intermédiaire) : la session principale regarde elle-même
les fiches et la planche finale. L'autonomie ne dispense d'aucun contrôle (retours de Sacha § 1).

## Référence visuelle (à regarder avant de construire)

`reference/plans-1.jpg` et `reference/plans-2.jpg` (une image au milieu de chacun des 47 plans de l'original, numérotés avec
leur instant), images seules dans `reference/images/fNN.jpg` ; vidéo `../../../../docs/veille/ai-creative/videos/DhG3nkaRlf_.mp4`.
Ce qui fait l'original : ville moderne sous une pluie constante, lumière grise et bleutée, gouttes partout, **taches de couleur
franche** (ciré jaune, portail rouge, bateau orange, cœurs rouges) sur un fond désaturé ; beaucoup d'inserts d'objets (affiches,
sac qui dégouline, flaque, caleçon, site, téléphone, calendrier) ; la fin passe d'un coup au **ciel bleu immense et blanc**.
On reprend ces temps forts, **rien du film « Les Enfants du temps »** (ni nom, ni image, ni plan copié). On ne copie pas non plus
les personnages de l'original : Malo, Sora et Nao sont à nous (pas de « Legend » écrit sur le sweat, pas de peignoir blanc pour
Nao).

## Règles (toutes viennent de `docs/retours-sacha.md`)

- **Première image = image choc** (1a) : Sora en ciré jaune sous une averse battante, mains jointes devant la poitrine, yeux
  fermés, **un trou rond de ciel bleu juste au-dessus d'elle** (le soleil tombe en colonne sur elle, la pluie s'arrête dans la
  colonne et continue tout autour). Elle doit se lire en 0,5 s sans le son. La première phrase commence par « Dans cette ville ».
- **Personne n'est jamais statique** : `PersoVif4`/`propsVif` partout (respiration, poids, regards), un geste du corps entier par
  phrase, expression qui change dans le plan sur les moments forts. Pluie, linge, eau, reflets et lumières de la ville bougent
  dans chaque plan (décor qui vit seul).
- **Caméra** (Moussa City + « Sun and Night », retours § 2) : déjà en mouvement à la 1re image, avancée lente partout (zoom
  avant 10 à 35 % sur un plan long, ou zoom arrière qui révèle) ; coup de zoom rapide sur les mots forts (« disparu »,
  « gratuitement », « caleçon », « à travers », « déborde », « disparaîtrai », « trouvée », « plonges ») ; **3 à 5 très gros plans**
  (yeux de Malo 15a, yeux de Sora 16a, yeux de Malo qui se ferment 27b, yeux de Malo 31b) ; **inserts de l'objet de l'histoire** :
  la flaque (6a, 31a — elle revient à la fin), le caleçon (7b), le site (11a), les mains (13a, 18b) ; **contre-plongée centrée et
  symétrique** sur le petit portail rouge (5b, 30a) ; champ-contrechamp de plus en plus serré dans les dialogues (14-16, 23-26,
  33-36) ; plans tenus 3 à 6 s sur 1a, 17 (montage), 21b, 27b, 28a, 32b, 36b ; ~1,2-2,5 s ailleurs. Jamais trois gros plans de
  suite sur la même tête. Axe de caméra changé d'au moins 30° entre deux plans consécutifs sur un même sujet ; coupe au début
  d'un mot ; aucun plan de moins de 1,2 s hors inserts d'action.
- **L'image dit la même chose que la voix, au même moment, dans le même plan** ; chaque personnage nommé est à l'image quand la
  voix le nomme (Sora l. 4, Nao l. 8, Malo l. 19).
- **Gestes fins en mise en scène simple** (leçon du Roi Démon) : pas d'objet passé de main en main, pas de personnage qui
  arrive contre un autre, mains qui se tiennent = deux mains posées l'une sur l'autre sur un appui (banquette, coussin), filmées
  en plan serré **avec les visages dans le cadre** quand c'est possible ; tête de Sora posée « sur » l'épaule = penchée vers
  l'épaule avec un écart mesuré (aucune pénétration). Une main qui traverse l'eau (18b) est un cas voulu : la main de Malo entre
  dans la main d'eau de Sora (transparente) et en ressort mouillée.
- **Sora en eau** (lignes 18-28) : un personnage fait de matière vivante a des effets **en volume et animés** (jamais une texture
  plate) : parties d'eau transparentes bleutées avec réfraction ou caustiques qui bougent, liseré clair, gouttes qui perlent et
  tombent, petites ondes. Base possible : option `fantome` de `Perso4` (`k`, `long`, `cotes`, `corps`) + gouttes `GoutteChute` de
  la bibliothèque. Progression : 18-19 la main droite seulement (jusqu'au poignet) ; 23-25 les deux mains, avant-bras, bout des
  mèches et une joue ; 27 presque tout le bras, le bas du ciré qui se trouble. Le visage reste lisible (yeux, bouche nets).
- **Lumière** : ville sous la pluie = gris-bleu lumineux, jamais noir (visages lisibles, débouchage frontal) ; nuit du train =
  intérieur chaud (néons blancs chauds), dehors bleu nuit avec lumières de la ville qui défilent ; soleil = blanc chaud et ciel
  bleu, **jamais orange** ; au-dessus des nuages = bleu franc, nuages blancs, soleil haut. Aucun visage brûlé (`brulures.py`) ;
  une source ponctuelle à moins de 2-3 unités d'une tête la brûle.
- **Sous-titres** comme `MurEau` / `MaisonHaute` (ville-absurde, pas `SousTitresAC`) : jamais sur un visage ni sous ~1 450 px
  (1300-1380 px en général, plus haut quand un visage est bas dans l'image), tous les mots à la même taille, coupés aux fins de
  phrase. **Mots jaunes** : pluie, disparu, amoureux, Sora, douze euros (affiché « 12 € »), laverie, Gratuitement, portail rouge,
  ciel bleu, caleçon, Nao, loyer, site, cinq euros (« 5 € »), gelés, onze, à travers, eau, Malo, déborde, soleil, disparaîtrai,
  applaudissements, trouvée, flaque, nuages, ramener, pleuvoir. Le texte des répliques entre guillemets en blanc comme le reste.
- **Son** : pas de musique (règle de la chaîne : Sacha ajoute un son dans TikTok). Voix + bruitages sous la voix (`feuille.py` →
  `musique.json` → `outils/musique/compose.py` → `bruitages.mp3`, gabarit `episodes/v19-maison-haute-p1/feuille.py`). Pluie
  continue (forte dehors, étouffée dedans, tambour sur les vitres du train), machines de la laverie, tonnerre lointain rare,
  bruit du train (roulement, annonce sonore « ding » à chaque arrêt sur 13, porte), oiseaux et silence quand le soleil sort
  (7, 17, 28), **applaudissements** (28 : foule qui applaudit au loin ; des applaudissements, pas des rires — s'il en faut une
  voix, clone de la voix de Sacha), clapotis et goutte qui tombe (18, 28), « plouf » + souffle de vent en altitude (32), vent
  doux là-haut (33-36), **coupe sèche du son avec l'image** à la fin. Tout rire = clone de la voix de Sacha (aucun prévu).
- **Contrôles avant de montrer** (tolérance zéro) : `outils/sauts.py` à zéro suspect non expliqué (+ `triplets.py` sur les
  forts), `outils/brulures.py`, `outils/controle_images.py` (aucune image noire ni mosaïque), relecture dense ≥ 4 images/s des
  plans à contact ou à plusieurs (4b, 5a, 9b, 10a, 12a, 12b, 13a, 18a, 18b, 22a, 27a, 36a), contrôle chiffré dans le code des
  distances entre corps, entre corps et décor (banquette, canapé, comptoir, rambarde), mains par `repereMain4`.
- **Mémoire et rendus** (règle de Sacha) : avant chaque rendu ou synthèse, `bash ../../outils/nettoyer_chrome.sh`, puis
  `memory_pressure | tail -1` et `ps -eo command | grep -cE "remotion (render|still)"` : **si la mémoire libre est sous 25 % ou
  s'il y a déjà 2 rendus sur le Mac, attendre** (`sleep 60` en boucle jusqu'à 30 min) ; ne jamais arrêter un processus d'une
  autre session. Tout rendu par `../../outils/silence.sh`, `--concurrency=1`, long rendu par morceaux (`--frames`) ; jamais de
  `new …Geometry/Material/Texture` ni de canevas dans le corps d'un rendu ou dans le JSX (tout en cache) ; foules, gouttes et
  fenêtres en `InstancedMesh`. Pendant le premier long rendu, mesurer une fois `top -l 1 -o mem -n 5 -stats pid,command,mem`.
- **Fichiers** : n'éditer ni `src/index.ts` ni les fichiers d'autres épisodes ; entrées réduites `src/index-v16-fiche.tsx`,
  `src/index-v16-decor.tsx`, `src/index-v16.tsx`. Ajouts aux modules communs (`Perso4`, `Eclairage4`…) seulement **additifs**
  (rendu inchangé sans la nouvelle option). Une brique générique utile ailleurs (pluie en rideaux, nuages, train, machine à
  laver…) va dans `../../bibliotheque/three/` avec son commentaire `@brique` (chercher d'abord dans
  `../../bibliotheque/catalogue/index.md` : `NuagesVolume`, `LingeFil`, `Herbe`, `GoutteChute`, `Eclaboussure`, `Piscine`,
  `GuirlandeLumineuse`, `FaisceauLampe`, `Telephone`…). Sorties : `out/t4/fillePluie/`.
- Avant chaque étape et avant tout rendu : relire `RETOURS.md` de ce dossier s'il existe.

## Références (étape 1)

### Personnages : `src/t4/TroupeFillePluie.ts` (+ `TenuesFillePluie.ts`, `AccessoiresFillePluie.tsx`)

Tous sur le corps `Perso4` habituel, style ville-absurde (comme Léo, Nina, Sami : **pas** `styleAC`). Un œil par personnage pris
parmi les yeux de Sacha (`docs/kit-t4-visages.md`), jamais un œil déjà porté par un personnage de la chaîne (Léo 15, Nina 26/20,
papi 14, Sami 161…). Yeux nouveaux rangés à part (`yeuxFillePluie.json`, comme `yeuxMaisonHaute.json`) : `yeux5.json` intact.

- **Malo** (16 ans, fugueur, celui qu'on appelle « tu ») : sweat à capuche **gris anthracite**, capuche relevée (une seule pièce
  qui couvre la tête et passe au-dessus des cheveux, jamais un double bord ni des cheveux qui la traversent), cordons blancs, une
  petite pièce cousue en forme de nuage blanc sur la poitrine (sa signature, aucun texte) ; cheveux noirs en mèches qui sortent
  de la capuche sur le front et les tempes **sans couvrir les yeux** ; jean bleu foncé, baskets blanches peintes ; sac à dos bleu
  marine (porté sur 3, posé ensuite). Peau claire chaude. Œil calme, un peu fatigué (paupière lourde). Variante `MALO_SANS_SAC`.
  Il rougit (rougeurs vectorielles) sur 7c, 15a.
- **Sora** (16 ans) : **ciré jaune vif** (jaune d'or, pas citron) à capuche **baissée** dans le dos, grosses coutures, boutons
  pression, poignets et ourlet **blancs** ; pantalon bleu marine ; bottes de pluie peintes jaune ; cheveux **bleu nuit-violet**
  mi-longs, frange légère qui dégage les sourcils, deux mèches devant les oreilles ; **barrette en soleil** jaune au-dessus de
  l'oreille gauche (son signe). Œil doux et grand (comme une héroïne tendre, différent de Nina). Pose signature `prier` : mains
  jointes devant la poitrine (sous le menton, jamais devant le visage), tête un peu baissée, yeux fermés (`calme` ou `ferme`).
  **Variantes eau** `soraEau(k)` (voir Règles : k 0 = normale, 0,3 = main droite, 0,6 = deux mains + avant-bras + bouts de
  mèches + une joue, 0,85 = bras entiers et bas du ciré), toujours le visage lisible. Variante `SORA_PRAIRIE` = la même, cheveux
  qui flottent un peu au vent (pas d'eau : là-haut elle est entière).
- **Nao** (11 ans, petit frère) : **lunettes rondes** (sur les yeux, vérifier face / 3/4 / profil), cheveux bleu nuit en
  bataille (même famille que Sora), **gilet vert sapin** sur un t-shirt blanc, short beige, chaussettes hautes ; poses
  `brasCroises` (8a), exaspéré (9a), crie mains en porte-voix (29a), à genoux (30a). Taille ~0,85.
- **Figurants** : mamie au linge (cheveux blancs en chignon, gilet lilas, tablier), papa (imper beige trempé) et **fillette du
  bateau** (ciré rouge, bottes), **sauveteur** (gilet orange à bandes, casque jaune), mariés (robe blanche et voile ; costume
  bleu), invités et passants à parapluies (`figurantPluie(g)` : imper, parapluie ouvert, couleurs sourdes + un accent), voisins
  qui applaudissent (28b), enfants de kermesse.
- **Fiche** (`FicheFillePluie`, entrée `src/index-v16-fiche.tsx`) : gros plans de la tête de **chaque** personnage et variante
  (face, 3/4 gauche, 3/4 droite, profil) + groupe en pied (Malo, Sora, Sora eau 0,6, Nao, mamie, papa, fillette, sauveteur) en
  lumière de scène grise de pluie et en lumière dorée. Planche → `episodes/v16-fille-pluie/fiches/` (`gros-plans.jpg`,
  `groupe.jpg`, `sora-eau.jpg` : les 4 états d'eau côte à côte, de près, animés sur 3 instants pour voir que l'eau bouge).

### Décors : `src/t4/LieuFillePluie.tsx` (repères `FP`, lumières `ECL_FP`, registre `LIEUX_FP`), effets `FXFillePluie.tsx`

Une même ville moderne (immeubles de 4 à 8 étages enduits clairs et briques, balcons, climatiseurs, enseignes simples en
français, câbles électriques entre les toits, petits commerces, réverbères), vue sous la pluie. Une zone construite à la fois
(prop `zone`) pour la mémoire.

- `rue` : rue étroite sous la pluie (pavés luisants, **flaques qui reflètent** les enseignes, caniveau qui coule, passants à
  parapluies qui marchent), **mur d'affiches « DISPARUE »** (affiches papier collées, mouillées, coins décollés : photo d'une
  fille en prière, mains jointes, sous le titre rouge « DISPARUE », et le nom de la ville en bas : LONDRES, NEW YORK, PARIS,
  LE CAIRE, TOKYO ; les visages des photos sont des têtes t4 de figurantes rendues en vignette (en cache) ou dessinées en code,
  jamais une image importée).
- `laverie` : façade vitrée embuée, intérieur carrelé blanc et vert d'eau, **rangée de machines à laver** à hublot (tambours qui
  tournent, linge qui roule), sèche-linge, bancs, comptoir de bois où se tient Sora, néon chaud ; pluie derrière la vitrine.
- `toit` : toit d'immeuble (dalles grises, acrotère et rambarde, cage d'escalier avec porte), **fil à linge** (`LingeFil` :
  habits de Malo — sweat gris, t-shirts, chaussettes, et le **caleçon blanc à cœurs rouges**), **petit portail rouge** (deux
  poteaux et deux traverses, ~1,6 × taille de Sora, laqué rouge vermillon, socles noirs, petite corde tressée), et **la flaque**
  juste en dessous, entourée de pots de fleurs (géraniums, hortensias) ; château d'eau, antennes, ville tout autour sous la
  pluie, ciel gris-noir bas.
- `salon` : petit salon d'appartement (canapé bleu-vert à deux places, coussins, plaid, table basse, lampe, **horloge murale**,
  étagère à livres et vases, tapis), **grande fenêtre** sur la ville avec pluie qui ruisselle sur la vitre ; un **calendrier**
  au mur (« JUILLET » puis jours barrés en 21a). Versions `nuit` (lampe chaude), `inondation` (dehors : rue sous l'eau) et
  `matin` (soleil qui entre en rayons francs, poussière dorée).
- `train` : intérieur de rame de nuit (banquettes longitudinales bleu marine, barres et poignées qui se balancent,
  plafonniers, plan de ligne lumineux au-dessus des portes avec une lumière qui avance de station en station, annonce
  d'écran « PROCHAIN ARRÊT »), fenêtres où **défilent** les lumières de la ville et les quais (gouttes en biais sur la vitre).
- `inondee` : la ville inondée (eau brune-grise jusqu'au premier étage, rideaux de pluie, reflets, voitures dont dépasse le
  toit, panneaux à moitié sous l'eau, courant avec débris qui flottent), **bateau de secours orange** pneumatique avec moteur,
  sauveteur ; balcon d'un premier étage d'où le papa descend la fillette.
- `ciel` : au-dessus des nuages (`NuagesVolume` en plusieurs couches, ciel bleu franc qui fonce vers le haut, soleil), la ville
  et son fleuve **tout en bas** par une trouée ; **îlot de prairie** flottant sur les nuages (herbe `Herbe` qui ondule, fleurs
  blanches, bord en terre et en mousse) où se tient Sora.
- **Montage de l'été** (17) : trois vignettes de soleil sur la même ville : **mariage** devant une mairie (couple sous une pluie
  de pétales, invités, parapluies fermés), **kermesse** de cour d'école (stands, fanions, ballons), **mamie** sur son balcon,
  ravie devant son linge au soleil.
- **Triptyque des villes** (25b) : trois bandes verticales côte à côte, chacune une rue ensoleillée avec une silhouette
  reconnaissable au fond (tour à horloge, gratte-ciels, tour en treillis), un petit portail rouge et une flaque vide.
- **Effets** (`FXFillePluie.tsx`) : `PluieForte` (traits fins en biais, plusieurs plans de profondeur, rideaux plus denses au
  loin, gouttes qui frappent la caméra en gros plan, éclaboussures au sol ; base `Pluie5`, `Eclabousses5`, `Flaques`) ;
  `TrouCiel` (ouverture ronde dans la couche de nuages noirs, bord de nuage éclairé, ciel bleu et soleil dedans, `k` 0…1 =
  ouverture) ; `RayonSoleil` (colonne de lumière visible, poussière dorée, la pluie s'arrête dedans, une vraie lumière blanc
  chaud qui éclaire ce qu'elle touche) ; `FlaqueCiel` (la flaque magique : surface d'eau qui montre **un autre ciel**, bleu à
  nuages blancs, avec ondes de pluie par-dessus ; mode `prairie` = on y voit Sora debout, seule, dans un champ d'herbe sous ce
  ciel : vue d'une seconde scène rendue en texture une fois par image avec la caméra symétrique, ou portail par stencil ; elle
  doit marcher en plongée verticale et de 3/4) ; `GouttesVitre` (gouttes qui coulent sur une vitre, pour le train et le salon) ;
  gouttes qui perlent d'une main d'eau.
- **Banc** `TestFillePluie` (entrée `src/index-v16-decor.tsx`, `--props='{"nom":…}'`) : au moins 2 vues par lieu, proches des
  plans ci-dessous, + effets (trou de ciel ouvert, rayon sur le caleçon, flaque ciel en plongée, flaque prairie, Sora eau dans
  le train) → planche `episodes/v16-fille-pluie/fiches/decors.jpg` (+ `effets.jpg`). Comparer à `reference/plans-*.jpg`.

## Plans (étape 2)

Code `src/t4/FillePluie.tsx` (squelette : horloge `L(i)`/`M(ligne,"mot")`, sous-titres, assemblage, compositions `FillePluie`
et `RelectureFillePluie`, entrée `src/index-v16.tsx`) ; plans du lot A (lignes 1-17) dans `src/t4/FillePluieA.tsx`, du lot B
(lignes 18-36) dans `src/t4/FillePluieB.tsx` : deux fabricants ne touchent jamais le même fichier. Format de plan : `{n, t,
vue, lum, lieu, jeu}` comme `MaisonHaute.tsx`. Ligne = numéro du script (1 à 36). « 1/3 » = fraction de la ligne.

### Lot A — lignes 1 à 17

| Plan | Ligne / mots | Décor | Image (personnages, poses, expressions) | Caméra | Lumière, texte |
|---|---|---|---|---|---|
| 1a | 1, « Dans cette ville… monde » | toit | **Image choc** : Sora en pied, de face, mains jointes (`prier`), yeux fermés, cheveux et ciré ruisselants ; au-dessus d'elle le **trou de ciel bleu** ouvert, colonne de soleil sur elle, pluie qui s'arrête dans la colonne ; portail rouge flou derrière elle. Elle respire, un pan du ciré bouge au vent. | Contre-plongée légère, cadre plein pied + trou de ciel en haut ; lent recul (zoom arrière ~15 %) | Gris-bleu autour, soleil blanc chaud sur elle (visage non brûlé). |
| 1b | 1, « il y a une fille… pluie » | toit (grand) | Le même instant vu de loin et de haut : la ville entière sous les nuages noirs, une seule **tache de soleil** ronde sur un toit, où se tient Sora (petite). | Plongée haute, recul lent qui révèle la ville | |
| 2a | 2, « Mais elles ont toutes disparu. » | rue | **Mur d'affiches DISPARUE** (LONDRES, NEW YORK, PARIS au centre), papier mouillé, gouttes qui coulent, un passant à parapluie passe devant (flou). | Travelling latéral le long du mur + coup de zoom sur « disparu » | « disparu » jaune |
| 2b | 2, « Toutes, sauf une. » | toit | Sora (plan taille, 3/4) ouvre les yeux et lève la tête vers le ciel qui s'ouvre. | Avancée lente | |
| 2c | 2, « Et tu es amoureux d'elle. » | toit | Malo (capuche, de 3/4 dos puis on voit son profil) la regarde, à quelques mètres, sous la pluie ; il rougit légèrement. Sora floue au fond dans son rayon. | Par-dessus l'épaule de Malo, mise au point qui passe de Sora à Malo | « amoureux » jaune |
| 3a | 3, « Il y a trois mois… jusqu'ici » | rue | Malo arrive dans la rue de nuit-gris, capuche, sac à dos qui dégouline, épaules rentrées ; passants à parapluies. | Plan large, il marche vers la caméra qui recule | Texte en haut : « 3 MOIS PLUS TÔT » (même style que les repères des autres épisodes, ~1,5 s) |
| 3b | 3, « avec douze euros » | rue | Main de Malo ouverte devant sa poitrine (plan taille, visage en haut du cadre) : un billet de 10 € et une pièce de 2 €, mouillés. | Plongée sur la main, léger zoom | « 12 € » jaune |
| 3c | 3, « et un sac plein de vêtements mouillés » | rue | Insert du sac à dos bleu qui ruisselle, une manche de sweat qui dépasse et goutte. | Gros plan, glissement vers le bas | |
| 4a | 4, « Dans une laverie… » | laverie | Malo entre (porte vitrée qui s'ouvre, buée), rangée de machines qui tournent. | Plan large depuis le fond de la laverie | « laverie » jaune |
| 4b | 4, « une fille qui s'appelle Sora… sécher. » | laverie | Sora derrière le comptoir (ciré jaune ouvert sur un pull), sourire, elle montre la machine du menton ; Malo de 3/4 dos face au comptoir (distance ≥ comptoir). | Champ sur Sora par-dessus l'épaule de Malo | « Sora » jaune |
| 4c | 4, « Gratuitement. » | laverie | Hublot d'une machine : le sweat gris de Malo qui tourne ; puis Malo étonné (expression qui change). | Insert hublot, coup de zoom | « Gratuitement » jaune |
| 5a | 5, « Sur le toit, elle a étendu tes habits » | toit | Sora pose les habits sur le fil (pince à linge), Malo à côté tient le panier, pluie fine. | Plan moyen latéral, avancée lente | |
| 5b | 5, « à côté d'un petit portail rouge » | toit | Le **petit portail rouge**, la flaque dessous, fleurs autour, le linge à côté. | **Contre-plongée centrée et symétrique** sur le portail, montée lente | « portail rouge » jaune |
| 6a | 6, « Dans la flaque en dessous, on voyait un ciel bleu. » | toit | **Insert : la flaque vue de dessus** reflète un ciel bleu à nuages blancs, alors que les gouttes y font des ronds ; fleurs en couronne. | Plongée verticale, rotation lente | « ciel bleu » jaune |
| 6b | 6, « Mais quand tu levais la tête, il pleuvait à verse. » | toit | Contrechamp : Malo lève la tête (gros plan, pluie sur le visage, il plisse les yeux), puis le **ciel noir** et la pluie qui tombe vers l'objectif. | Contre-plongée verticale qui bascule de Malo au ciel | |
| 7a | 7, « Alors Sora a joint les mains… » | toit | Sora joint les mains, ferme les yeux (`prier`), le vent se lève autour d'elle ; le **trou de ciel** commence à s'ouvrir au-dessus. | Avancée lente vers elle, plan taille | |
| 7b | 7, « et un rayon de soleil est tombé pile sur ton caleçon. » | toit | **Le rayon** perce les nuages et tombe pile sur le **caleçon blanc à cœurs rouges** sur le fil ; la pluie s'arrête dans la colonne, le caleçon fume un peu et sèche, poussière dorée. | Insert sur le caleçon, coup de zoom sur « caleçon » | « caleçon » jaune ; oiseau au son |
| 7c | 7, fin | toit | Malo, la bouche ouverte, rouge de honte (`gene` / rougeurs). | Gros plan, axe différent de 6b | |
| 8a | 8, « Son petit frère, Nao, n'avait qu'une question. » | toit | **Nao** à la porte de la cage d'escalier, bras croisés, lunettes, il tape du pied. | Plan moyen frontal, avancée | « Nao » jaune |
| 9a | 9, « Sora, on a deux mois de loyer en retard, » | toit | Nao avance d'un pas et brandit une lettre rouge « LOYER — 2 MOIS DE RETARD » (tenue en main, devant la poitrine). Bouche qui parle. | Plan taille sur Nao | « loyer » jaune |
| 9b | 9, « et toi tu fais ça gratuitement ? » | toit | Sora (encore dans son rayon), petit sourire coupable, haussement d'épaules ; Nao flou au premier plan. | Champ-contrechamp | |
| 10a | 10, « Le soir même… site internet. » | salon (nuit) | Malo assis sur le canapé, ordinateur portable sur les genoux, tape ; Sora et Nao penchés derrière le dossier, de chaque côté (écart mesuré, pas de contact). | Plan moyen frontal, lampe chaude, avancée | « site » jaune |
| 11a | 11, « « Pour cinq euros… voulez. » » | salon | **Insert de l'écran** : site « LE SOLEIL POUR 5 € », soleil dessiné au visage souriant, photo de Sora qui prie, bouton rouge « RÉSERVER », « Partout en ville ». | Écran plein cadre, glissement | « 5 € » jaune |
| 12a | 12, « Dans le train du retour, après votre premier client, » | train (nuit) | Rame presque vide, Malo et Sora assis côte à côte, lumières qui défilent. | Plan large depuis le bout de la rame, travelling avant | |
| 12b | 12, « Sora s'endort sur ton épaule, sa main dans la tienne. » | train | Sora ferme les yeux, sa tête glisse et se pose vers l'épaule de Malo ; sa main posée dans la sienne sur la banquette. | Plan serré à deux (têtes + épaules), axe de face | |
| 13a | 13, « Ses doigts sont gelés. » | train | Les deux mains sur la banquette (avec le buste et le menton de Malo en haut du cadre) : givre léger et bleuté au bout des doigts de Sora. | Plan serré latéral | « gelés » jaune |
| 13b | 13, « Mais tu restes onze arrêts de plus, » | train | Le plan de ligne lumineux : la lumière passe d'une station à l'autre (11 fois en accéléré) ; quais qui défilent à la fenêtre ; petit compteur « +1 … +11 » en surimpression. | Insert, léger zoom | « onze » jaune ; « ding » à chaque station |
| 13c | 13, « juste pour ne pas la lâcher. » | train | Malo immobile, sourire discret, regarde Sora endormie ; reflets de la ville qui passent sur leurs visages. | Plan taille 3/4 | |
| 14a | 14, Sora : « Tu sais qu'on a raté notre arrêt, hein ? » | train | Sora, yeux toujours fermés, petit sourire, chuchote (bouche qui parle). | Gros plan sur Sora | |
| 15a | 15, Malo : « Tu dors depuis combien de temps ? » | train | **Très gros plan des yeux de Malo** qui s'écarquillent, il rougit. | Très gros plan | |
| 16a | 16, Sora : « Je ne me suis jamais endormie. » | train | **Sora ouvre un œil** (clin d'œil) en souriant, puis les deux. | Très gros plan visage | |
| 17a | 17, « Tout l'été, vous prenez le chemin le plus long. » | rue (été, soleil) | Malo et Sora marchent côte à côte dans la rue, le soleil autour d'eux seuls, la pluie partout ailleurs. | Travelling arrière, plan large | Texte « L'ÉTÉ » en haut ~1 s |
| 17b | 17, « Vous dégagez le ciel pour des mariages, » | montage mariage | Mariés sous une pluie de pétales au soleil, Sora au fond qui prie, invités qui ferment leurs parapluies. | Avancée rapide | |
| 17c | 17, « des kermesses, » | montage kermesse | Kermesse au soleil, enfants, fanions, ballons ; Malo encaisse dans une boîte. | Panoramique | |
| 17d | 17, « et le jour de lessive d'une mamie. » | montage mamie | Mamie sur son balcon, mains sur les joues, ravie, devant son linge au soleil ; elle dépose une pièce dans un bocal. | Plan moyen, avancée lente | |

### Lot B — lignes 18 à 36

| Plan | Ligne / mots | Décor | Image | Caméra | Lumière, texte |
|---|---|---|---|---|---|
| 18a | 18, « Puis un soir, dans le train, tu prends la main de Sora. » | train (nuit) | Côte à côte sur la banquette ; Malo tend la main vers celle de Sora posée sur la banquette. | Plan taille à deux, de face | |
| 18b | 18, « Et tes doigts passent à travers. » | train | **La main de Malo passe à travers la main de Sora devenue eau** (transparente, ondes, gouttes qui jaillissent), avec leurs deux visages dans le haut du cadre qui changent d'expression (surprise). | Plan serré en légère plongée, coup de zoom sur « travers » | « à travers » jaune ; clapotis |
| 19a | 19, Sora : « Chaque fois que je prie, un peu plus de moi se change en eau. » | train | Sora lève sa main d'eau devant sa poitrine et la regarde (gouttes qui tombent, lumière de la ville qui passe à travers), visage triste. | Plan poitrine 3/4 | « eau » jaune |
| 19b | 19, « Je ne sais pas quoi faire, Malo. » | train | Elle tourne le visage vers Malo, yeux humides ; on voit enfin Malo dans le même plan (flou au premier plan). | Contrechamp serré | « Malo » jaune |
| 20a | 20, « Avant l'arrêt suivant, tu as supprimé le site. » | train | **Insert du téléphone** de Malo (écran plein cadre) : « Supprimer le site ? » et le bouton « OUI » qui s'enfonce, puis « Site supprimé ». | Insert | |
| 20b | 20, « Et tu lui as fait promettre de ne plus jamais prier. » | train | Sora hoche la tête, sa main d'eau posée sur son cœur ; Malo grave. | Plan à deux, axe changé | |
| 21a | 21, « Mais sans les prières de Sora, il pleut deux semaines sans s'arrêter. » | salon (jour gris) | **Calendrier** au mur, les jours barrés un à un (14 croix qui apparaissent), pluie qui ruisselle sur la fenêtre à côté. | Insert, glissement | |
| 21b | 21, « Le fleuve déborde. » | inondee | La ville inondée, rideaux de pluie, le fleuve qui passe par-dessus les quais, voitures sous l'eau. | Grand plan large en plongée, lente descente ; coup de zoom sur « déborde » | « déborde » jaune ; grondement d'eau |
| 22a | 22, « Par la fenêtre, vous regardez un papa descendre sa petite fille dans un bateau de secours. » | inondee + fenêtre du salon | Premier plan : Malo et Sora de dos derrière la vitre ruisselante ; au fond, d'un balcon du 1er étage, le papa tient la fillette sous les bras et la descend vers le **bateau orange** où le sauveteur lève les bras (on coupe avant la prise). | Par-dessus leurs épaules, puis mise au point sur le bateau | |
| 23a | 23, Sora : « Malo, tu sais ce qui s'est passé… disparu ? » | salon (inondation) | Sora devant la fenêtre ruisselante, de 3/4, reflets de pluie qui coulent sur son visage ; ses mains d'eau (k 0,6). | Plan taille, avancée lente | |
| 24a | 24, Malo : « Quoi ? » | salon | Malo, gros plan, inquiet. | Gros plan, contrechamp | |
| 25a | 25, « Leur ville a retrouvé le soleil. » | triptyque | Les trois villes au soleil (tour à horloge, gratte-ciels, tour en treillis), chacune avec son portail rouge et une flaque vide. | Glissement latéral | « soleil » jaune |
| 25b | 25, « La pluie ne s'arrêtera pas tant que je ne disparaîtrai pas moi aussi. » | salon | **Gros plan de Sora, transparente par endroits** (joue, mèches), une larme, regard vers lui. | Gros plan, coup de zoom sur « disparaîtrai » | « disparaîtrai » jaune |
| 26a | 26, Malo : « Je ne te laisserai pas faire. » | salon | Malo déterminé, mâchoire serrée ; il se lève. | Contre-plongée légère | |
| 27a | 27, « Tu t'assois à côté d'elle, tu tiens ce qui reste de sa main… » | salon (nuit) | Sur le canapé, côte à côte ; sa main posée sur la main d'eau de Sora sur le coussin entre eux ; elle a la tête basse. | Plan moyen frontal, lampe chaude, avancée lente | |
| 27b | 27, « …et tu essaies de rester éveillé. » | salon | **Très gros plan des yeux de Malo** qui se ferment lentement, se rouvrent, se ferment ; horloge 3 h floue derrière. | Très gros plan | |
| 28a | 28, « Le lendemain matin, tu te réveilles au son des applaudissements. Le soleil remplit la pièce. » | salon (matin) | Malo se réveille seul sur le canapé ; **rayons de soleil francs** par la fenêtre, poussière dorée ; place vide à côté de lui. | Plan large, lent zoom avant | « applaudissements », « soleil » jaunes ; applaudissements au loin |
| 28b | 28, (suite) | rue au soleil | Par la fenêtre : voisins aux balcons qui applaudissent le ciel bleu, parapluies fermés. | Plan d'ensemble, court | |
| 28c | 28, « Et ta main vide dégouline d'eau. » | salon (matin) | Malo regarde sa main levée devant sa poitrine (visage dans le cadre) : de l'eau en coule, gouttes qui tombent dans la lumière. | Plan poitrine, coup de zoom | goutte qui tombe au son |
| 29a | 29, Nao : « Malo ! Je l'ai trouvée ! » | toit (soleil) | Nao sur le toit, mains en porte-voix, crie vers la cage d'escalier. | Plan moyen, contre-plongée, coup de zoom sur « trouvée » | « trouvée » jaune |
| 30a | 30, « Il est à genoux à côté de la même flaque, sous le petit portail rouge. » | toit (soleil) | Nao à genoux près de la flaque sous le portail ; Malo arrive en courant derrière (s'arrête à distance). | **Contre-plongée centrée et symétrique** sur le portail, comme 5b | « flaque » jaune |
| 31a | 31, « Là où devrait être ton reflet, il y a Sora. Seule, dans un champ d'herbe. » | toit | **Insert de la flaque vue de dessus** (cadre de 6a) : au lieu du reflet de Malo, **Sora debout, seule, dans un champ d'herbe** sous un ciel bleu ; l'herbe ondule. | Plongée verticale, zoom lent dans la flaque | |
| 31b | 31, fin | toit | **Très gros plan des yeux de Malo**, qui comprend. | Très gros plan | |
| 32a | 32, « Tu plonges la tête la première dans deux centimètres d'eau. » | toit | Malo plonge tête la première dans la flaque (élan, bras en avant), **éclaboussure** ; Nao recule. | Plan large bas, rasant le sol, coup de zoom sur « plonges » | « plouf » |
| 32b | 32, « Et quand tu remontes respirer, tu es à des kilomètres au-dessus des nuages. » | ciel | Malo jaillit dans le ciel, tombe à plat ventre bras écartés, cheveux et sweat qui claquent au vent ; nuages en dessous, la ville minuscule et son fleuve par une trouée. | Plan très large qui tombe avec lui, puis tourne autour | « nuages » jaune ; vent |
| 33a | 33, Sora : « Pourquoi tu es là ? » | ciel | Sora sur l'îlot de prairie au milieu des nuages, cheveux au vent, inquiète, elle lève les yeux vers lui. | Plan taille, contre-plongée légère | |
| 34a | 34, Malo : « Je viens te ramener. » | ciel | Malo, en chute vers elle, tend la main (bras du côté opposé à la caméra pour ne pas cacher le visage). | Plan taille | « ramener » jaune |
| 35a | 35, Sora : « Malo, si je reviens, il ne s'arrêtera plus jamais de pleuvoir. » | ciel | Sora hésite, regarde la ville sous elle, puis lui ; main à demi levée. | Gros plan, axe changé | « pleuvoir » jaune |
| 36a | 36, « Je te veux plus que » | ciel | Les deux mains qui s'approchent et se rejoignent au-dessus de la ville (contact exact, aucune traversée), leurs visages visibles. | Plan serré latéral, avancée | |
| 36b | 36, « n'importe quel ciel bleu. » | ciel | Fin sur le ciel : les deux silhouettes main dans la main, petites, au-dessus des nuages, soleil ; **coupe sèche sur « bleu »**. | Grand plan large, recul lent | « ciel bleu » jaune |

Les plans peuvent être redécoupés (un plan par membre de phrase dans les passages rapides) tant que l'image reste celle de la
ligne ; noter tout écart dans `corrections-*.md`.

## Livraison

`out/t4/fillePluie/fille-pluie-vN.mp4` → copié en `chaines/ville-absurde/episodes/2026-12-24-fille-pluie/render.mp4` +
`meta.json` (modèle `2026-12-23-maison-haute-p1`, sans `publication`, `etiquette_ia` false, `pret_a_publier` false,
`texte_tiktok` = légende du script) + `couverture.jpg` (image 1a sans sous-titres). Notes dans `docs/episodes/v16-fille-pluie.md`.
