# « La deuxième vie » partie 2 — Celui qui se souvient (a29) — plan de fabrication v1 (19/12/2026)

Série « La deuxième vie » (Anime Cube), épisode 2 sur 6. Script final : `script.json` (31 lignes, 358 mots, `vitesse_commune` 1,05,
~100-106 s attendues). Bible : `episodes/serie-deuxieme-vie.md`. 9:16, 1080×1920, 30 i/s. Sortie `out/t4/dv2/deuxieme-vie-p2-v1.mp4`.
**Publication samedi 19/12 au matin : la vidéo doit être finie et relue vers 9 h.** Pas de version « parfaite » : un rendu propre
d'une traite, puis corrections ciblées.

## Modèle à suivre (lire en premier)
- **Partie 1** : `src/t4/DeuxiemeVieP1.tsx` (compositions `DeuxiemeVieP1`, `RelectureDV1`), son plan `episodes/a28-deuxieme-vie-p1/plan-fabrication.md`
  et `plan-v3.md` (règles de clarté et de composition validées par Sacha, **à appliquer ici aussi**), objets `ObjetsDV1.tsx`, effets
  `FXDeuxiemeVie.tsx`. Nouveau fichier `src/t4/DeuxiemeVieP2.tsx`, compositions `DeuxiemeVieP2` (scène + `CartonFin` partie 3,
  « LA NUIT DES CENDRES ») et `RelectureDV2`. Réutilise tout ce qui peut l'être de la partie 1 (troupe, lieux, joue dessinée, flashback
  désaturé « PREMIÈRE VIE », couronne, lame, repères écrits).
- **Chaîne de fabrication la plus récente** (rendu par morceaux muets + mixage, relecture) : `outils/assembler_cv2.sh`,
  `outils/relecture_cv2.py`, `episodes/a35-cadeau-vide-p2/feuille.py`, notes `docs/episodes/a34-cadeau-vide.md` § Partie 2. Fais-en des copies
  `assembler_dv2.sh`, `relecture_dv2.py`, `episodes/a29-deuxieme-vie-p2/feuille.py`.
- **Son** : bruitages seuls (`feuille.py` + `outils/musique/compose.py`), **pas de musique** (Sacha l'ajoute dans TikTok). Aucun rire dans
  cet épisode. Si tu en ajoutes un : voix de Sacha uniquement (règle).

## Voix
`script.json` est final : `voix_commune` = narr et kael → `sacha`, aurel → Sacha −1 demi-ton (comme la partie 1), lina → `nina`.
`outils/voix_episode.py` (PATH avec `/opt/homebrew/bin`), puis contrôle `mlx-whisper` ligne par ligne (prise brute du cache pour Aurel).
Refaire une prise qui bute ou avale un mot (supprimer `.voix-max/<clé>.*`). « Toi aussi… tu te souviens ? » est la même phrase que la
fin de la partie 1 : si le cache la reprend, tant mieux. Ne change ni texte ni voix sans me le dire.

## Règles (non négociables, rappel)
- Personne n'est jamais statique (`PersoVif4`, humeur par plan) ; geste = anticipation / corps entier / impact / suivi.
- Caméra déjà en mouvement à la 1re image ; un plan par membre de phrase dans l'action (~1 s), 2-4 s dans l'émotion ; aucun plan qui s'installe.
- **Chaque plan se comprend en 0,5 s sans le son** (plan-v3 § 3) : un sujet net, assez grand, fond qui dit le lieu, lumière qui détache.
- Répliques en gros plan (~10 unités, fov 32), visage vers la caméra, bouche sur la voix (`parle`), fermée sinon. Aucun bras, mèche ou
  objet devant un visage. Aucun visage brûlé (`outils/brulures.py`).
- **Logique des objets** (règle de Sacha) : l'épée se tient par la poignée, lame vers l'extérieur ; la louche par le manche ; le charbon
  entre les doigts de Lina, côté pointe vers le mur ; le dessin est sur le mur, pas dans le vide.
- Repères écrits (plan-v3 § 2) : gros texte blanc à contour, haut-milieu, 1-1,5 s, jamais sur un visage. Liste ci-dessous.
- Une couleur dominante par séquence : or (rappel), rose-doré du jour (place), orange-mauve du crépuscule (fontaine), vert-gris du marais,
  brun chaud (cuisine), bleu nuit (forêt, chambre la nuit), aube bleue (chambre le matin), rouge (ciel final).

## Décors et objets nouveaux : fabriqués EN PARALLÈLE par une autre session
Une autre session fabrique dans `src/t4/LieuxDV2.tsx` et `src/t4/ObjetsDV2.tsx` : `dvMarais` (cabane du fermier dans la brume), `dvCuisine`
(cuisine du fermier), `dvForet` (clairière de nuit), `Fermier` (troupe), `EpeeFermier`, `Chaudron`, `Louche`, `FeuillesTombent`,
`DessinMural` (le dessin au charbon, variantes `entier` / `lave`), `CielRouge` (ciel du nord rouge), `YeuxBraise` dans la fumée (la Bête,
jamais montrée en entier). Elle écrit leurs repères et leur API dans `episodes/a29-deuxieme-vie-p2/decors-dv2.md` quand ils sont prêts.
**Commence par tout ce qui se tourne dans les lieux existants** (trône, chambre, place, village en feu) ; pour les plans dans les nouveaux
lieux, pose un plan provisoire (lieu `dvChambre` + `vide`) puis branche les vrais dès que `decors-dv2.md` existe. Ne modifie pas ces deux fichiers.
`src/index.ts` / `Root` : n'ajoute tes compositions qu'avec Edit, sans toucher aux lignes des autres.

## Plans (≈ 80 ; temps tirés de la voix)

### Rappel (ligne 0) — PREMIÈRE VIE, or, puis aube bleue (reprendre les plans de la partie 1)
- 0a « Le jour où je suis devenu roi » — plan 0b de la p1 : la couronne descend sur la tête de Kael roi, contre-plongée, éclat or.
- 0b « mon meilleur ami m'a tué » — plan 0d de la p1 : gros plan Kael, `choque`, la pointe dorée sort de sa poitrine, Aurel flou derrière.
- 0c — insert 0,4 s : yeux d'Aurel, larme (plan 1a de la p1, sans la réplique).
- 0d « réveillé trois ans plus tôt » — coupe sèche : Kael se redresse d'un coup dans son lit, aube bleue (2b de la p1). Texte « 3 ANS PLUS TÔT ».

### La main tendue (lignes 1-5) — place `dvPlace`, jour, foule, cristal or (fin de la p1)
- 1a « Je croyais être le seul » — Kael au milieu de la place, la foule autour en flou, il se croit seul (léger travelling circulaire, `determine`).
- 2a « Toi aussi… tu te souviens ? » — gros plan Aurel (rang S, vert d'eau), sourire en coin, main tendue vers la caméra (bras bas, n'occulte pas le visage), brise vert d'eau dans sa cape.
- 3a « envie de le frapper » — insert : le poing de Kael qui se serre, tremble.
- 3b « devant toute la place » — large : la foule qui les regarde, Lina sur les épaules du figurant.
- 3c « Je l'ai juste regardé » — gros plan Kael, `colere` contenue, souffle, ne bouge pas.
- 4a Kael « Tu m'as tué. » — gros plan Kael, voix basse, presque immobile (respiration).
- 5a Aurel « Oui. » — gros plan Aurel, aucun sourire, regard droit.
- 5b « Et je recommencerai, s'il le faut. » — même axe, caméra qui recule lentement ; il retire sa main, se détourne et part dans la foule (dos).

### La fontaine au crépuscule (lignes 6-12) — `dvPlace` sans foule (`foule: false, figurants: false`), heure dorée → mauve
- 6a « Le soir » — très large, plongée : la place vide, longues ombres, ciel orange-mauve. Texte « LE SOIR ».
- 6b « il m'attendait à la fontaine » — Aurel assis sur le rebord de la fontaine (10, 0, 4), de 3/4, cape agitée par un vent vert d'eau
  (quelques particules `Sprites` vert d'eau, discrètes) ; Kael entre dans le champ de dos, premier plan.
- 7a « Toi, tu te souviens d'une vie. » — gros plan Aurel, il lève un doigt (bas, côté extérieur).
- 7b « Moi, de sept. » — **image clé** : derrière Aurel, sept silhouettes translucides d'Aurel en rang (fantômes vert d'eau, comme
  la trajectoire-fantôme de la p1 mais en personnages), qui apparaissent l'une après l'autre. Texte « 7 VIES ».
- 8a « Et les sept finissent pareil. Toi sur le trône… » — vision, PREMIÈRE VIE : Kael roi assis sur le trône (`dvTrone`), immobile, couronne.
- 8b « …et le royaume en cendres. » — même salle du trône, rouge : braises et cendres qui tombent, fumée `Sprites fumee`, trône vide
  (ou la place en feu vue de loin : `VillageEnFeu` vue `loin`). Une seconde.
- 9a Kael « Pourquoi tu m'as tué ? » — gros plan Kael, crépuscule, `colere`.
- 10a Aurel « Demande-toi plutôt pourquoi Lina est morte. » — gros plan Aurel qui se lève, visage grave ; à « Lina », il regarde Kael droit.
- 11a « Lina. Ma petite sœur. » — insert doux : Lina endormie (`dvChambre`, aube), la couronne de charbon (souvenir du matin).
- 11b « il ne l'avait jamais vue » — gros plan Kael, `choque` → méfiance (yeux plissés). Pas de texte.
- 12a « Je ne lui faisais plus confiance. » — Kael tourne le dos et part, Aurel reste seul sur la fontaine, en petit, au fond (large).
- 12b « Alors j'ai suivi mon plan. » — Kael marche vers la caméra, déterminé, la nuit tombe derrière lui.

### La Bête et l'épée (lignes 13-17)
- 13a « Dans six mois » — texte « DANS 6 MOIS » ; village en feu `VillageEnFeu` vue `loin`, désaturé « PREMIÈRE VIE ».
- 13b « un monstre allait brûler mon village » — vue `rue` : flammes aux fenêtres, fumée, et dans la fumée au-dessus des toits **deux yeux
  de braise immenses** + une masse sombre à peine devinée (jamais la Bête entière : elle arrive en partie 3).
- 13c « La Bête des cendres. » — gros plan des yeux de braise dans la fumée qui s'ouvrent. Texte « LA BÊTE DES CENDRES » (rouge-orange).
- 14a « je l'avais tuée trois ans trop tard » — PREMIÈRE VIE : Kael plus vieux (Kael roi sans couronne ou soldat), de dos, épée levée devant
  une silhouette sombre, contre-jour orange. Texte « PREMIÈRE VIE ».
- 14b « Avec une vieille épée. » — insert : l'`EpeeFermier` (lame ébréchée, garde simple en fer, poignée en cuir usé) qui tourne lentement, reflet.
- 14c « Et je savais où la trouver. » — retour au présent, gros plan Kael, petit sourire en coin (`determine`).
- 15a « Au fond du marais. » — `dvMarais` large : passerelle de planches dans la brume, roseaux, la cabane du fermier au fond avec une
  fenêtre chaude ; Kael marche sur la passerelle (petit, de dos, 1/3 de l'image).
- 15b « Dans la cuisine d'un vieux fermier. » — `dvCuisine` : le fermier (vieux, chapeau de paille, joyeux) devant sa marmite fumante.
- 16a « Il s'en servait pour touiller sa soupe. » — **gag** : plan moyen, le fermier touille la soupe avec l'épée, poignée en haut,
  lame dans la marmite, il goûte sur la lame (pas de coupure). Puis gros plan Kael, consterné (`choque` léger, sourcil).
- 17a « Je la lui ai échangée contre une louche. » — Kael tend une louche neuve (manche vers le fermier) ; le fermier lui donne l'épée
  (poignée vers Kael), dégoulinante de soupe.
- 17b « Il était ravi. » — gros plan fermier, `ferme_heureux`, il touille déjà avec la louche ; derrière, Kael essuie la lame avec sa manche.

### L'entraînement (lignes 18-20) — `dvForet`, nuit, bleu lune
- 18a « Chaque nuit, je m'entraînais dans la forêt. » — large : clairière au clair de lune, Kael seul qui enchaîne des coups d'épée.
- 18b « Ma tête avait dix-neuf ans. » — gros plan Kael concentré, yeux qui suivent un coup qu'il « voit » (souvenir).
- 18c « Mon corps, seize. » — plan moyen : il tente un enchaînement de soldat, l'épée trop lourde l'entraîne, il vacille.
- 19a « Le premier soir » — texte « 1ER SOIR ». Chute n° 1 (il glisse, sur le dos).
- 19b « je suis tombé » — chute n° 2 (pirouette ratée, à genoux). 
- 19c « trois fois. » — chute n° 3 (il se prend une racine, face contre l'herbe), plan large, la lune ; gag sobre.
- 20a « Au bout d'un mois » — texte « 1 MOIS PLUS TARD » ; Kael debout, yeux fermés, des feuilles tombent autour de lui (`FeuillesTombent`).
- 20b « je coupais les feuilles » — ralenti : trois coups nets, chaque feuille coupée en deux moitiés qui s'écartent (trajectoire de lame
  en arc lumineux bleuté, discret).
- 20c « avant qu'elles touchent le sol » — insert au ras du sol : les moitiés de feuilles qui se posent après l'épée rengainée.

### Le matin et le rêve (lignes 21-23) — `dvChambre`, aube
- 21a « Et chaque matin » — Lina, à genoux sur le lit de Kael, dessine au charbon sur sa joue (plan à deux de 3/4, charbon côté joue).
- 21b « une couronne sur la joue » — gros plan joue de Kael : la petite couronne (ObjetsDV1).
- 22a Kael « Pourquoi une couronne, Lina ? Pourquoi pas une épée ? » — gros plan Kael, curieux, doux.
- 23a Lina « Je sais pas. Je l'ai vue en rêve. » — gros plan Lina, haussement d'épaules, sourire ; puis elle saute du lit.

### Le dessin (lignes 24-28) — `dvChambre` de nuit (lune par la lucarne, une bougie), puis aube
- 24a « Une nuit, je l'ai entendue se lever. » — Kael s'éveille dans le noir bleu, tourne la tête (gros plan, yeux ouverts).
- 24b « Elle dormait debout » — Lina debout devant le mur (x = 7), de 3/4 dos, yeux fermés (`endormi`), chemise de nuit, lune sur elle.
- 24c « un charbon à la main » — insert : sa main qui trace au charbon sur l'enduit, poussière noire.
- 25a « Sur le mur, elle avait dessiné mon couronnement. » — Kael se lève, bougie à la main (lumière à ≥ 2 du visage), découvre le mur :
  `DessinMural entier` plein cadre, lent travelling avant.
- 25b « Le trône. La couronne. » — insert sur le dessin : trône, Kael couronné.
- 25c « Et Aurel derrière moi, l'épée levée. » — insert : la silhouette d'Aurel au charbon, épée levée.
- 26a « Mais le jour de mon couronnement, Lina était morte depuis deux ans. » — gros plan Kael, bougie, `peur` qui monte.
- 26b « Elle ne l'avait jamais vu. » — Lina, toujours endormie debout, tourne la tête vers lui sans ouvrir les yeux (frisson).
- 27a « Et sur le dessin, derrière Aurel… » — travelling très lent sur le dessin vers l'ombre derrière Aurel.
- 27b « il y avait quelqu'un d'autre. Une main posée sur son épaule. » — insert : une main aux longs doigts posée sur l'épaule d'Aurel
  dessiné, le reste de la silhouette effacé dans le noir du charbon. **À faire remarquer, pas expliquer** (pas de texte).
- 28a « Le lendemain matin » — texte « LE LENDEMAIN » ; aube, Lina assise dans son lit qui s'étire, `sourire`.
- 28b « Lina ne se souvenait de rien. » — Lina de face, haussement d'épaules, « hein ? » muet.
- 28c « Et le mur avait été lavé. » — le mur propre (`DessinMural lave` : enduit humide, traces grises de chiffon, une goutte qui coule),
  Kael de dos devant, figé. Un seau et un chiffon au pied du mur.

### Le ciel rouge (lignes 29-30) — nuit, rouge
- 29a « Ce soir-là » — Kael sur la place vide de nuit (`dvPlace` sans foule), il lève la tête.
- 29b « le ciel du nord est devenu rouge » — très large, contre-plongée : au-dessus des toits et du palais lointain, le ciel vire au rouge (`CielRouge`), lueurs qui pulsent.
- 29c « Comme la nuit où mon village avait brûlé. » — flash 0,5 s PREMIÈRE VIE (village en feu, vue `moyen`), retour au ciel rouge.
- 30a « Cinq mois trop tôt. » — gros plan Kael, le visage teinté de rouge, `peur` → `determine`, il serre l'épée. Texte « 5 MOIS TROP TÔT » (rouge).
- → noir 0,3 s, `CartonFin` : « À SUIVRE… » / « PARTIE 3 » / « LA NUIT DES CENDRES » (fond = dernière image sans sous-titre).

## Relecture et livrables
1. Avant tout rendu complet : planche d'images fixes de chaque plan (`RelectureDV2`, 1 instant par plan) → me renvoyer son chemin.
2. Rendu complet par morceaux muets (`--concurrency=1` pour la place), `controle_images.py`, mixage voix + bruitages, carton, loudnorm.
3. `planche_rythme.py` (une image / 0,5 s) sur le mp4 final → me renvoyer son chemin.
Renvoie seulement : chemins des planches et du mp4, durée, écarts au plan, problèmes de voix. Jamais le code ni les journaux.
Notes et pièges nouveaux : `docs/episodes/a29-deuxieme-vie-p2.md` (une ligne de renvoi dans le CLAUDE.md de l'essai).
