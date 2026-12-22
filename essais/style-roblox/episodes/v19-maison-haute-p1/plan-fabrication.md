# « La maison la plus haute », partie 1 (v19, ville-absurde) — plan de fabrication (22/12/2026)

Script : `chaines/ville-absurde/scripts/21-maison-haute-p1.md` (adaptation fidèle de zaylento.yt, 18 M de vues, demandée par
Sacha). Suite écrite : `21b-maison-haute-p2.md` (à ne pas fabriquer maintenant, mais les indices de la p1 doivent y servir).
Texte de la voix : `script.json` de ce dossier (30 lignes, **mot pour mot**, ne rien changer). Kit t4, 9:16, 1080×1920,
30 i/s, durée attendue ~88-95 s, fin sur une coupe sèche (pas de carton « À suivre »).
Gabarits les plus proches : `src/t4/MurEau.tsx` / `MurEauP3.tsx` (Léo, troupe ville, sous-titres, foule, relecture) et
`src/t4/MinuteGrise.tsx` (ville, ciel, caméra lente). Code de l'épisode : `src/t4/MaisonHaute.tsx`, compositions
`MaisonHaute` et `RelectureMaisonHaute`, dans une **entrée de rendu réduite `src/index-v19.tsx`** (d'autres sessions éditent
`src/index.ts` : ne pas y toucher). Sorties : `out/t4/maisonHaute/`.

**Référence visuelle** (la regarder avant de construire le décor) :
`episodes/v19-maison-haute-p1/reference/zaylento.jpg`
(16 images de l'original : tours très fines blanches à fenêtres bleues qui montent dans les nuages, villas blanches à baies et
piscines au sommet, tour qui sort dans l'espace avec soucoupe + dôme au-dessus de la Terre, cabane de planches et échelle,
étage 200 avec cabine d'ascenseur et vigile, chambre en planches, manoir doré à colonnes, mur doré à fenêtres losanges, foule,
hall doré à tapis rouge et écran géant, tours sous un ciel violet). Vidéo :
`reference/zaylento.mp4` (transcription minutée : `reference/zaylento.json`). Ce qui a fait ses 18 M de vues : la règle montrée en un plan vertical,
l'échelle vertigineuse (cabane → nuages → espace), le contraste pauvre / riche, puis un événement énorme (le manoir qui tombe)
et un cliffhanger. **Notre niveau visuel doit dépasser l'original** : décors riches, nuages en volume, lumière propre.

## Règles

- **Voix** : `narr` = sacha (Léo, 1ʳᵉ personne), `robot` = `ombre` (la voix du manoir, froide ; légère couleur « haut-parleur »
  permise au mixage — passe-bande doux + très court écho de hall —, jamais de décalage de hauteur ni d'effet lourd ; voir si
  `outils/robotique.py` fait ça sobrement, sinon ffmpeg). `vitesse_commune` 1,15, pauses dans `script.json`. Ligne 18 « Et puis…
  boum ! » : vrai silence de ~0,5 s après « Et puis… ». Faire écouter `voice.mp3` (chemin) à la session principale avant le rendu
  complet.
- **Pas de musique** sur cette chaîne : voix + bruitages (`feuille.py` → `musique.json` → `outils/musique/compose.py` →
  `bruitages.mp3`), bruitages sous la voix. Bruitages attendus : vent en altitude (montée des tours), clapotis de piscine,
  mouettes à la décharge, échelle qui grince, porte d'ascenseur (« ding » + glissement), grondement du séisme (monte sur 17),
  silence puis **impact énorme** sur « boum » (grave + débris), scintillement des diamants (20b), murmure de foule (21, 27),
  grande porte qui s'ouvre (24b), allumage de l'écran (25b), alarme grave sur « ATTENTION » (29), grondement de moteurs des
  manoirs (30). Aucun cri ni rire synthétique : les « gens criaient » de 17c sont portés par le grondement et des bruits de pas
  (si une voix de foule est vraiment nécessaire, la faire avec la voix de Sacha, `outils/voix/`, plusieurs prises superposées).
- **Animation** : couche vivante partout (`PersoVif4` / `propsVif`), personne n'est jamais statique, un geste du corps entier
  par phrase. Caméra façon Moussa City (retours §2) : déjà en mouvement à la 1re image, avancée lente partout, coup de zoom
  rapide sur les mots forts (« milliardaires », « boum », « poussé »), 3 à 5 très gros plans (yeux du vigile 14b, yeux de Léo
  22a, yeux de Léo 29b), inserts de l'objet de l'histoire (la clé 23a, 24a ; elle revient en 30b), **contre-plongée centrée et
  symétrique** sur la tour (15a) et sur les portes du manoir (24b). Plans de 1,2 à 2,5 s en général, tenus 3 à 4 s sur 1a, 15a,
  28a, 30a. Mouvements verticaux (montée le long des tours) **continus et lisses**. Le séisme (17) : secousse de caméra **lisse**
  (somme de sinus 5-9 Hz, amplitude qui monte et descend en fondu), jamais un bruit aléatoire tiré à chaque image.
- **Échelle** : c'est le cœur de la vidéo. Hauteurs cohérentes : cabanes ~1,3 taille de perso, petites tours 10 étages, tours
  riches qui traversent 1 puis 2 couches de nuages, tours de l'espace au-dessus de la courbe de la Terre. L'objet tenu se règle
  sur la main, le mobilier sur le corps (lit, échelle, cabine d'ascenseur : une porte de cabine ≈ 1,3 × la hauteur de Léo).
- **Sous-titres** comme `MurEau` (jamais sur un visage ni sous ~1 450 px ; tous les mots à la même taille) ; **mots jaunes** :
  riche, haute, pauvres, milliardaires, l'espace, Lune, décharge, Sami, 200ᵉ, dinosaure, vigile, manoir en or, diamant, clé en
  or, propriétaire, poussé, vers moi.
- **Première image = carte postale** qui montre la règle sans le son (plan 1a). C'est elle qui fait les likes.
- **Contrôles** (retour de Sacha répété 6 fois : « vérifier toutes les frames ») : `outils/sauts.py` à zéro suspect non
  expliqué, `outils/brulures.py`, relecture dense (≥ 4 images/s) des plans à contact ou à plusieurs (11c échelle, 14a-14c
  ascenseur, 21 foule, 24a clé ramassée), contrôle chiffré dans le code (distances entre racines ≥ 2,4 × taille, mains sur
  l'objet par `repereMain4`, personne ne traverse la cabine, la porte, le lit ni le sol), `controle_images.py` sur le rendu
  complet. Tolérance zéro (un contact mesuré se corrige ; simplifier la mise en scène plutôt que retoucher). Coupe au début
  d'un mot, axe de caméra changé d'au moins 30° entre deux plans consécutifs sur un même sujet.
- **Mémoire de la machine (consigne de Sacha pour cette vidéo)** : avant chaque rendu ou synthèse, `bash
  ../../outils/nettoyer_chrome.sh`, puis vérifier `memory_pressure | tail -1` et `ps -eo command | grep -cE "remotion
  (render|still)"`. **Si la mémoire libre est sous 25 % ou s'il y a déjà 2 rendus sur le Mac, attendre** (boucle `sleep 60`,
  jusqu'à 30 min, en revérifiant) que de la place se libère, puis continuer ; ne jamais arrêter un processus d'une autre session.
  Une autre session fabrique en ce moment « Le jour et la nuit » (voix Qwen ~6,5 Go). Jamais de `new …Geometry/Material/Texture`
  ni de canevas dans le corps d'un rendu, tout en cache (`useMemo`, `memoG`, `memoM`) ; les foules et les fenêtres en
  `InstancedMesh` ; tout rendu par `../../outils/silence.sh`, long rendu en `--concurrency=1` et par morceaux (`--frames`) ;
  pendant le premier rendu long, mesurer la mémoire une fois (`top -l 1 -o mem -n 5 -stats pid,command,mem`) : si un Chrome
  dépasse ~6 Go, chercher la fuite avant de continuer.
- Avant chaque étape et avant tout rendu : relire `RETOURS.md` de ce dossier s'il existe.

## Références (à faire avant l'animation ; fiches et vues regardées par la session principale)

### Décor : `src/t4/LieuMaisonHaute.tsx` (`LIEUX.maisonHaute` ou export propre, repères `MH`)

Ville verticale, style cubique propre du kit (arêtes vives, couleurs franches, vraies textures peintes en code : planches,
tôle, brique, vitres, tuiles d'or). Tout dans un même monde cohérent (axe y = hauteur), avec des **niveaux de détail** : une
tour lointaine est un simple prisme texturé, une tour proche a fenêtres et balcons.

- **En bas (`MH.bas`)** : le quartier des pauvres dans **une fosse** sous le niveau de la rue (mur de soutènement en béton de
  ~3 m, d'où l'échelle). Cabanes de planches (bois de plusieurs teintes, planches clouées, toits de tôle ondulée, petites
  fenêtres, linge tendu, bidons), chemin de terre, lampadaires de travers. Habitants (figurants aux tenues simples mais
  propres). **La caisse de Léo** : la plus petite, planches clouées en croix, porte un peu de travers, un seuil de bois
  (repère `MH.seuil` pour la clé), une ampoule au fil à l'intérieur. **La décharge** juste derrière : montagne d'ordures
  stylisées (sacs poubelle noirs et verts, cartons, pneus, vieux matelas, frigo), mouettes qui tournent (animées). **Le terrain
  vague** à côté (terre, herbes, une barrière de chantier `BarriereChantier`), où le manoir tombera. **Le mur du trottoir** avec
  **l'échelle cassée** (`MH.echelle` : un barreau manquant, montant fendu, posée de biais).
- **Le trottoir et les petites tours** : la rue au-dessus de la fosse ; immeubles de ~10 étages (brique, balcons, plantes,
  climatiseurs), quelques passants.
- **Les tours riches** : très fines et très hautes, blanches à bandes de fenêtres bleues (comme l'original), anneaux de
  terrasses, **cabines d'ascenseur vitrées** qui filent le long des tours (animées, `t`), traversent **deux couches de nuages**
  (nuages en volume : grappes de sphères blanches à facettes douces, ombrées, qui dérivent lentement ; jamais un plan plat).
  Au sommet : **villas blanches** à baies vitrées, **piscines à débordement** (eau turquoise qui scintille), **toboggans géants**
  en spirale autour de la tour, palmiers en pot, transats.
- **L'étage 200 (`MH.e200`)** : la villa de Sami (même famille que les villas riches, en plus chic), balcon de verre, plaque
  dorée « ÉTAGE 200 », toboggan, piscine, palier d'ascenseur avec **cabine vitrée** (portes coulissantes) et le poste du vigile.
- **L'espace (`MH.espace`)** : ciel noir étoilé, **la Terre en courbe** en bas (sphère bleue et verte, nuages, halo
  d'atmosphère bleu), une tour qui sort de l'atmosphère, **manoir à dôme** au sommet (soucoupe + dôme de verre, comme
  l'original) ; deux ou trois autres manoirs de l'espace sur leurs tours, dont **le manoir argenté du maire** (façade argent,
  **rambarde arrachée sur un côté** et **plateforme vide** à côté de lui : indice de la p2 ; ne pas insister à l'image) ; **la
  piscine qui flotte** près d'une **Lune énorme** (bassin rond sans support, bulles d'eau en sphères qui flottent autour,
  `t`).
- **Le manoir en or (`MH.manoir`)** : palais doré à colonnes, dômes à flèches, **murs en tuiles d'or** (réflexion douce, pas
  brûlé), **fenêtres en losanges de diamant** qui scintillent (étincelles `Etincelles` mode scintillement), grandes portes qui
  s'ouvrent (`portes` 0…1, battants vers l'intérieur, lumière dorée qui sort), **piscine immense** à l'arrière (plus grande que
  le quartier : à voir en plongée). Deux états : `chute` (dans le ciel, qui tombe à travers les nuages) et `pose` (sur le terrain
  vague, cratère de terre et débris autour).
- **Le hall du manoir** : tapis rouge, colonnes blanches à chapiteaux dorés, sol de marbre, lustres dorés en anneaux, **écran
  géant** au fond (état `eteint`, `allume` bleu, `visage` = portrait de Léo + bandeau « NOUVEAU PROPRIÉTAIRE IDENTIFIÉ »,
  `alerte` = fond rouge + « ATTENTION »). Le portrait de Léo se fait par rendu de sa tête dans une texture (une fois, en cache),
  ou une seconde scène : pas d'image importée.
- **Écrans de la ville** : grands écrans sur les façades des tours (éteints par défaut ; 27a : la tête de Léo partout).
- **Intérieur de la caisse** : murs de planches, lit bas, couverture rapiécée (motif propre, sans saleté), ampoule au fil qui se
  balance, une petite fenêtre.
- **Lumières** : `jour` (soleil blanc chaud, ciel bleu, pas orange : retour §4), `matin` (16-24 : soleil bas doré, brume
  légère), `espace` (soleil blanc dur latéral + lumière de la Terre bleue), `hall` (chaud, lustres, visages lisibles), `alerte`
  (le rouge de l'écran sur les visages, modéré), `ombre` (30 : l'ombre des manoirs qui passe sur le sol).
- Contrôle : composition `TestMaisonHaute` (une vue par nom), planches `out/t4/maisonHaute/decor-*.jpg`. Vues obligatoires :
  `carte` (1a), `bas` (2a), `petites-tours` (3a), `tour-monte` (4a), `villa` (5a), `toboggan` (5b), `espace` (7a),
  `espace-large` (7b), `piscine-lune` (8a), `caisse` (10a), `echelle` (11c), `e200` (12a), `ascenseur` (14a), `chambre` (17a),
  `chute` (19a), `pose` (19b, 21a), `mur-or` (20a), `piscine-or` (20c), `portes` (24b), `hall` (25a), `ecran` (26a),
  `ville-ecrans` (27a), `manoirs-descendent` (30a).

### Personnages : `src/t4/TroupeMaisonHaute.ts` (fiches en gros plan face, 3/4, 3/4, profil, puis fiche de groupe en pied)

Lire `docs/kit-t4-visages.md`, `docs/kit-t4-tenues.md` et `docs/personnages-t4.md` avant. Retours §3 : tenue soignée
même pour un pauvre (« ne pas ressembler à un SDF »), aucune ombre ni saleté peinte, cravate et galons peints sur la texture.

- **Léo** (existant, `TroupeVille.ts` : tête, œil, cheveux inchangés). Tenue « d'en bas » propre : sweat gris chiné un peu trop
  grand à manches longues, **une pièce de tissu bleue cousue au coude** (peinte, nette), jean, baskets blanches usées (peintes,
  sans crasse). Expressions : `neutre`, `sourire`, `blase` (9), `gene`, `surpris`, `choque` (19, 29), `emerveille` (20, 24).
- **Sami** (nouveau, 12 ans, meilleur pote de Léo, récurrent possible de la chaîne : le construire proprement et le documenter
  pour le réutiliser) : peau brun moyen, cheveux noirs courts frisés (volume, pas de « casque »), sourcils épais, un œil neuf à
  lui (chaîne des têtes, `outils/yeux2`, jamais l'œil de Léo, Nina, Lune, Lou ni d'un héros d'Anime Cube) ; polo bleu ciel à
  col blanc, short beige, baskets neuves blanc et or, **montre dorée**, petit sac à dos avec **porte-clés dinosaure vert**
  (indice). Expressions : `sourire`, `rire`, `coucou` (grand geste), `gene` (14).
- **Le vigile** (homme ~35 ans) : très grand (taille 1,15), costume noir, chemise blanche, cravate noire peinte, **lunettes noires
  bien sur les yeux**, oreillette, crâne rasé ; mâchoire carrée ; expressions : `froid`, `mepris` (sourcil levé).
- **Le milliardaire de l'espace** (homme ~55 ans) : peignoir doré, cheveux gris plaqués, moustache fine **sous le nez** ; tient
  une coupe (objet `CoupeVerre` en main) ; expressions : `content`, `choque` (27b).
- **Enfants riches** (3 ou 4, figurants) : uniforme d'école chic bleu marine à écusson doré peint, cartables neufs.
- **Habitants d'en bas** (6 à 8) et **foule** (21, 28 : 30 à 60 silhouettes ; au premier plan 8 à 12 `Perso4` figurants vivants,
  derrière des figurants plus simples instanciés qui respirent et tournent la tête) : tenues variées, propres, couleurs
  franches, plusieurs teintes de peau.
- **Le dinosaure de Sami** : petit tyrannosaure vert pomme au ventre crème, style cubique du kit (tête carrée arrondie, gros yeux
  ronds amicaux, petits bras), hauteur ~0,6 × Léo ; animation de course qui sautille, queue qui balance, tête qui suit.
  Générique → `bibliotheque/three/` si propre.
- Objets (chercher d'abord dans `bibliotheque/catalogue/index.md`) : `CleOr` (petite clé dorée, anneau rond, **porte-clés
  dinosaure vert** pendu par une chaînette ; `cadre: "main"` et posée au sol), `EchelleCassee`, `CabineAscenseur` (vitrée,
  portes coulissantes `ouvert` 0…1, cadre doré, bouton lumineux), `EcranGeant` (états ci-dessus), `Toboggan`, `Piscine`,
  `Mouettes`, `CoupeVerre`, `Poussiere` (onde de poussière en anneau + débris, `age`), sacs poubelle, pneus. Génériques →
  `bibliotheque/three/objets/` (voir son README) ; décor signature et persos dans la chaîne.
- Contrôle : fiches dans `episodes/v19-maison-haute-p1/fiches/`, entrée réduite `src/index-v19-fiche.tsx`. **Vérifier en gros
  plan** : lunettes du vigile sur les yeux, moustache du milliardaire sous le nez, cheveux de Sami sans trou ni traversée,
  porte-clés lisible.

## Plans (une ligne du script = un groupe de plans ; coupes calées sur les mots avec `M(ligne, "mot")`)

| L | Texte (début) | Plans |
|---|---|---|
| 1 | « Dans cette ville, plus tu es riche… » | **1a CARTE POSTALE** (dès l'image 0, caméra déjà en mouvement : panoramique vertical lent vers le haut, ~3,5 s). Caméra au ras du sol, un peu derrière **Léo** (3/4 dos, petite silhouette en bas du cadre, au bord de la fosse, devant sa caisse). Au-dessus : les cabanes, puis les petites tours, puis les tours fines qui convergent vers le haut en perspective, traversent deux couches de nuages, et tout en haut des villas minuscules et des manoirs dans un ciel qui fonce vers le bleu nuit, la Lune derrière. La hiérarchie des hauteurs se lit en 0,5 s. Léo lève la tête pendant le plan. |
| 2 | « Les pauvres vivent tout en bas… » | 2a plan large en légère plongée sur la fosse, travelling latéral lent : cabanes, linge, une habitante qui balaie, un vieux assis sur un bidon. 2b « petites maisons en bois » : plus près, une rangée de cabanes, une porte qui grince et se referme. |
| 3 | « Ceux qui ont un peu plus d'argent… » | 3a caméra qui monte le long d'un immeuble de 10 étages (balcons, plantes), finit sur une famille au balcon (une mère qui arrose une plante, un enfant qui regarde en haut). |
| 4 | « Puis il y a les familles riches. » | 4a la caméra s'élance le long d'une tour fine (fenêtres qui défilent vite), traverse une couche de nuages (passage blanc de 4 à 6 images en fondu, jamais d'aplat dur), en ressort au soleil. |
| 5 | « Leurs maisons… piscines géantes, des toboggans et des ascenseurs privés. » | 5a au-dessus des nuages : villa blanche, **piscine à débordement** avec une femme sur un transat et un enfant qui fait des ronds dans l'eau (bouée) ; 5b « toboggans » : un enfant qui glisse dans le toboggan en spirale autour de la tour ; 5c « ascenseurs privés » : une cabine vitrée qui file vers le haut, un homme en costume qui lit son journal dedans. |
| 6 | « Mais les milliardaires ? » | 6a contre-plongée le long d'une tour qui monte à l'infini, le ciel qui fonce du bleu au bleu nuit, coup de zoom rapide sur « milliardaires ». |
| 7 | « …qu'elles touchent l'espace. » | 7a l'espace : la Terre en courbe en bas, ciel noir étoilé, une tour qui sort de l'atmosphère, manoir à dôme au sommet, lumière dure ; 7b plus large : trois manoirs de l'espace sur leurs tours, dont le manoir argenté à la rambarde arrachée et la plateforme vide à côté (1,2 s, sans insister). |
| 8 | « …une piscine qui flotte à côté de la Lune. » | 8a la piscine ronde en lévitation, des bulles d'eau qui flottent autour, le milliardaire en peignoir doré qui fait la planche sur une bouée, la Lune énorme derrière ; caméra qui tourne lentement autour. |
| 9 | « Et moi ? Ben, ma maison, c'est ça. » | 9a retour brutal en bas (coupe sèche + petit souffle) : Léo face caméra devant sa caisse, haussement d'épaules, `blase` ; 9b sur « c'est ça » : il montre derrière lui du pouce (bras du côté opposé à la caméra), zoom arrière qui révèle toute la caisse. |
| 10 | « Une petite caisse en bois, juste à côté de la décharge. » | 10a la caisse et la décharge derrière (montagne d'ordures, mouettes qui tournent), Léo à côté qui se gratte la tête ; 10b petit gag : une mouette se pose sur le toit de la caisse, la tôle ploie, Léo grimace. |
| 11 | « Tous les matins… échelle cassée… le trottoir. » | 11a contre-plongée depuis la fosse : des enfants riches en uniforme entrent dans des cabines vitrées qui filent vers le haut ; 11b Léo, tête levée, qui les regarde passer (reflets des cabines dans ses yeux) ; 11c Léo grimpe l'échelle cassée contre le mur (le barreau manquant : il l'enjambe ; l'échelle oscille), se hisse sur le trottoir. Mains sur les montants par `repereMain4`, pieds sur les barreaux, IK continue (départ fixe), relecture dense. |
| 12 | « Mon meilleur pote, Sami, habite au deux-centième étage. » | 12a la caméra monte le long de la tour de Sami (rapide, lisse) jusqu'à la plaque dorée « ÉTAGE 200 », Sami au balcon qui fait un grand coucou de tout le corps (`coucou`). |
| 13 | « Il a son propre toboggan… et même un dinosaure de compagnie ! » | 13a Sami qui glisse dans son toboggan en riant ; 13b la piscine géante vue de haut ; 13c « dinosaure » : le petit dinosaure vert court en sautillant autour de Sami qui rit, le sac de Sami avec le porte-clés dinosaure bien visible (indice). Distances ≥ 2,4 × taille entre eux. |
| 14 | « La semaine dernière… le vigile… mis dehors. » | 14a hall au pied de la tour : Sami fait signe « viens » à Léo devant la cabine d'ascenseur ; 14b le vigile (de face, en contre-plongée) qui détaille Léo : sa tête descend lentement, puis **très gros plan des lunettes noires** où se reflète Léo ; insert sur la pièce au coude et les baskets ; 14c le vigile tend le bras vers la sortie (sans toucher Léo), Léo recule hors de la cabine, les portes vitrées se ferment devant lui ; Sami derrière la vitre, `gene`. |
| 15 | « Apparemment, les gens d'en bas… au-dessus des nuages. » | 15a Léo seul en bas, de dos, centré ; **contre-plongée symétrique** sur la tour qui disparaît dans les nuages, caméra qui recule lentement ; tenu ~3 s. |
| 16 | « Mais un matin, tout a changé. » | 16a lumière `matin` : le quartier d'en bas au petit matin, brume dorée, calme, une mouette qui passe ; caméra qui avance lentement vers la caisse. |
| 17 | « Je me suis réveillé en plein tremblement de terre… criaient. » | 17a intérieur de la caisse : Léo dans son lit sous la couverture rapiécée, l'ampoule au fil qui se balance de plus en plus, il se redresse d'un coup (`surpris`), secousse lisse ; corps couché filmé depuis le côté de la tête ; 17b « Le sol tremblait » : dehors, les cabanes qui tremblent, poussière qui tombe des toits, tôles qui vibrent, bidon qui roule ; 17c « Les gens criaient » : des habitants qui sortent en courant, bras en l'air (personne ne se croise à moins de 2,4 × taille). |
| 18 | « Et puis… boum ! » | 18a Léo sort de sa caisse, lève la tête vers le ciel (secousse qui s'arrête sur « Et puis… », silence) ; sur « boum » : flash blanc de 2 images puis 18b plan large : onde de poussière qui balaie le quartier. |
| 19 | « Un gigantesque manoir en or est tombé du ciel… à côté de chez moi. » | 19a contre-plongée depuis le sol : le manoir en or tombe à travers les nuages et grossit (nuages qui s'écartent, traînée) ; 19b plan large : impact sur le terrain vague, anneau de poussière, débris, cabanes qui sautent un peu, Léo au premier plan qui se baisse (plan large : bras devant le visage permis ici) ; la poussière retombe et révèle le manoir posé. |
| 20 | « Des murs en or, des fenêtres en diamant… plus grande que tout mon quartier. » | 20a panoramique sur le mur en tuiles d'or ; 20b les fenêtres en losanges de diamant qui scintillent (étincelles) ; 20c **plongée** : la piscine immense, avec les cabanes minuscules à côté (l'échelle se lit). |
| 21 | « Des milliers de gens… personne n'osait entrer. » | 21a plan large : la foule autour du manoir, tout le monde à distance des marches ; 21b plus près : un homme fait un pas vers les marches, regarde les autres, recule. |
| 22 | « Puis j'ai remarqué un truc bizarre. » | 22a Léo dans la foule, de face ; **très gros plan de ses yeux** qui descendent vers le sol. |
| 23 | « Une petite clé en or, posée juste devant ma porte. » | 23a insert : la clé en or sur le seuil de la caisse, porte-clés dinosaure vert, un reflet qui la traverse ; zoom avant lent. |
| 24 | « Je l'ai ramassée… les grandes portes du manoir se sont ouvertes. » | 24a gros plan : la main de Léo se pose sur la clé et la soulève (main et clé par `repereMain4`, aucune traversée du seuil) ; 24b **contre-plongée centrée et symétrique** sur les portes dorées qui s'ouvrent, lumière dorée qui se déverse sur la foule qui recule d'un pas ; Léo de dos au premier plan, la clé levée. |
| 25 | « Un écran géant s'est allumé… une voix de robot a dit : » | 25a Léo entre dans le hall (tapis rouge, colonnes, lustres), caméra qui le suit de dos ; 25b l'écran géant s'allume (neige bleue puis interface). |
| 26 | robot « Nouveau propriétaire identifié. » | 26a Léo de dos devant l'écran (comme l'original) : sur l'écran, le visage de Léo et le bandeau « NOUVEAU PROPRIÉTAIRE IDENTIFIÉ » ; 26b contrechamp : Léo de face, éclairé par l'écran, `emerveille`. |
| 27 | « Mon visage est apparu sur tous les écrans… pouvaient me voir. » | 27a plan large de la ville : les écrans des tours s'allument un par un sur la tête de Léo ; 27b dans le manoir à dôme de l'espace, la Terre derrière la vitre : le milliardaire voit Léo sur son écran et lâche sa coupe (elle tombe, `choque`). |
| 28 | « Puis la voix a dit un truc qui a glacé tout le monde. » | 28a dehors, la foule se fige, tous les visages tournés vers les écrans, silence ; caméra qui avance lentement ; tenu ~3 s. |
| 29 | robot « Attention. L'ancien propriétaire n'est pas tombé. On l'a poussé. » | 29a l'écran passe au rouge, « ATTENTION », lumière rouge sur Léo ; 29b sur « On l'a poussé » : **très gros plan des yeux de Léo** (`choque`), plan légèrement penché. |
| 30 | « Et d'un coup, tous les manoirs… droit vers moi. » | 30a contre-plongée depuis le terrain vague : dans le ciel, les manoirs se détachent de leurs tours et descendent vers la caméra, le manoir argenté en tête, leurs ombres qui avancent sur le sol ; tenu ~3 s ; 30b Léo seul devant le manoir d'or, la clé à la main (insert de la clé qui revient), qui lève les yeux ; coupe sèche sur « moi » (plan tenu ~0,5 s après le mot, pas de carton). |

**Couverture** : image dédiée `couverture.jpg` (Léo minuscule en bas, la clé en or levée, le manoir en or derrière lui, les
tours dans le ciel), et `couverture.image_s` = l'instant de 24b dans `meta.json`.

## Livraison

`render.mp4` + `meta.json` dans `chaines/ville-absurde/episodes/2026-12-23-maison-haute-p1/` (meta sur le modèle de
`2026-12-19-minute-grise-p1`, sans `publication`, `etiquette_ia` false, `texte_tiktok` = légende du script,
`couverture.image_s`, `rappel` true), `pret_a_publier` **false** (Sacha valide avant toute programmation). Notes de l'épisode
dans `docs/episodes/v19-maison-haute.md`, une ligne de renvoi dans le `CLAUDE.md` de l'essai.
