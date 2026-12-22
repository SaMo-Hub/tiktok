# « La deuxième vie » partie 3 — La nuit des cendres (a30) — plan de fabrication v1 (20/12/2026)

Série « La deuxième vie » (Anime Cube), épisode 3 sur 6. Script final : `script.json` (31 lignes, 313 mots, `vitesse_commune` 1,05,
~88-96 s attendues). Bible : `episodes/serie-deuxieme-vie.md`. 9:16, 1080×1920, 30 i/s. Sortie `out/t4/dv3/deuxieme-vie-p3-v1.mp4`.
**Publication lundi 21/12 à 10 h** : vidéo finie et relue le dimanche 20/12 dans la journée.

## Relecture narration-virale (20/12, session principale) : 18/20
Idée 2 · accroche voix 1 (« Dans ce monde, … » imposé, > 2 s) · image + texte 2 · promesse 2 · fil rouge 2 · relances 2 · densité 2 ·
chute 2 · fin 2 (suite réelle) · partage 1. Corrections faites sur le brouillon de la bible, histoire inchangée :
l'enjeu Lina posé dès la ligne 3 (« Et plus de Lina » : vrai pour Kael, et cohérent avec la révélation de la partie 4) ;
« payé cent soldats » → « il m'avait coûté cent soldats » ; Aurel arrive **en courant** (pas de cheval dans le kit) ;
gag du puits rendu logique : Lina remonte dans le seau avec **une grenouille sur la tête** (elle ne peut pas être assise dans le seau
et l'avoir sur la tête) ; « J'ai remonté le seau » ajouté.

## Qui fait quoi
- **Bête des cendres, puits, beffroi, grenouille, repères du combat** : un autre `fabricant` (Opus, créature de référence) les fait
  EN PARALLÈLE dans `src/t4/BeteDV3.tsx` et `src/t4/LieuxDV3.tsx`, et écrit leur API, leurs repères et des vues prêtes dans
  `episodes/a30-nuit-des-cendres/decors-dv3.md` quand ils sont prêts (avec une fiche de contrôle). Ne modifie pas ces deux fichiers.
- **Tout le reste** (voix, épisode, son, musique, assemblage) : le `fabricant` Sonnet. Commencer par la voix, puis tous les plans
  sans la Bête ; poser pour les plans avec la Bête un provisoire (`YeuxBraiseBete` dans la fumée) et brancher la vraie Bête dès que
  `decors-dv3.md` existe.

## Modèle à suivre (lire en premier)
- Partie 2 : `src/t4/DeuxiemeVieP2.tsx` (compositions `DeuxiemeVieP2`, `RelectureDV2`), son plan `episodes/a29-deuxieme-vie-p2/plan-fabrication.md`,
  `feuille.py`, `musique_dv2.py` + `musique-notes.md`, `outils/assembler_dv2.sh`, `outils/relecture_dv2.py`. Règles de clarté :
  `episodes/a28-deuxieme-vie-p1/plan-v3.md` §§ 2-3 (à appliquer). Partie 1 : `src/t4/DeuxiemeVieP1.tsx` (mine, flash PREMIÈRE VIE).
- Nouveau fichier `src/t4/DeuxiemeVieP3.tsx`, compositions `DeuxiemeVieP3` (scène + `CartonFin` partie 4, « POURQUOI ELLE DEVAIT
  MOURIR ») et `RelectureDV3`. Copies `outils/assembler_dv3.sh`, `outils/relecture_dv3.py`. D'autres sessions travaillent en même temps
  dans l'essai (Doomsday a49 a son `src/index-a49.tsx`) : fais pareil, **`src/index-a30.tsx`** qui n'enregistre que tes compositions,
  ne touche pas à `src/index.ts` ni aux fichiers des autres.
- Décors : `VillageEnFeu` + `VILLAGE_FEU` + `ECL_VILLAGE_FEU` (`FXDeuxiemeVie.tsx`, village à colombages de nuit, rue en z, place,
  colline de la mine), `MineDV` (`LieuxDeuxiemeVie.tsx`), `ChambreDV`, `CielRouge` et `YeuxBraiseBete` (`LieuxDV2.tsx`),
  `ECL_DV2.placeNuitRouge` (visages teintés de rouge mais lisibles). Effets : `FXDeuxiemeVie.tsx` (`Sprites`, `Bouffees`,
  `FlammePoingDV` pour la manche, `ImpactFeuDV`, `PointeEpeeDV` pour l'éclat). Objets : `EpeeFermier` (`ObjetsDV2.tsx`),
  `Charbon forme="couronne"` sur la joue de Kael (`ObjetsDV1.tsx`). Troupe : `TroupeDeuxiemeVie.ts` (KAEL, LINA, AUREL, VAREN, `soldat`,
  `gardeRoyal`, `mineur`) + figurants village. Aurel dans la même tenue que dans la partie 2.

## Voix
`script.json` est final : narr et kael → `sacha`, aurel → Sacha −1 demi-ton (comme les parties 1 et 2), lina → `nina`
(ligne 9 émotion `inquiete` ; ligne 24 « T'as mis trop longtemps ! » : essaie sans émotion puis `excitee`, garde la plus furieuse),
**bete → `ombre` telle quelle** (ni demi-tons ni effet : règle des voix créées par Sacha). `outils/voix_episode.py` (PATH avec
`/opt/homebrew/bin`), puis contrôle `mlx-whisper` ligne par ligne (prise brute du cache pour Aurel). Refaire une prise qui bute ou
avale un mot. Vérifier « rangs S » (doit s'entendre « rang esse » ; sinon `prononcer`) et « Encore toi. » (lent, grave). Ne change ni
texte ni voix sans me le dire. Puis `python3 ~/.claude/skills/narration-virale/scripts/minutage.py episodes/a30-nuit-des-cendres`.

## Règles (non négociables, rappel)
- **Relire `episodes/a30-nuit-des-cendres/RETOURS.md` avant chaque étape et avant tout rendu**, s'il existe, et appliquer les avis.
- Personne n'est jamais statique (`PersoVif4`, humeur par plan) ; geste = anticipation / corps entier / impact / suivi. Sauts : `bondLeve`,
  chocs : `recul`, secousses de caméra sur les impacts.
- Caméra déjà en mouvement à la 1re image ; un plan par membre de phrase dans l'action (~0,8-1,2 s), 2-3 s dans l'émotion.
- **Chaque plan se comprend en 0,5 s sans le son** : un sujet net, assez grand, fond qui dit le lieu, lumière qui détache (le feu derrière
  = contre-jour ; une clé de face sur les visages). Pas de plan où la Bête noire se confond avec le ciel noir : ciel rouge-orange derrière
  elle, braises de ses fissures, liseré.
- Répliques en gros plan (~10 unités, fov 32), visage vers la caméra, bouche sur la voix (`parle`), fermée sinon. Aucun bras, mèche,
  objet, flamme ou fumée devant un visage. Aucun visage brûlé (`outils/brulures.py`) : la lumière du feu reste ≤ 18 près d'une tête.
- **Logique des objets** (règle de Sacha) : l'épée se tient par la poignée, lame vers l'extérieur, et entre dans l'écaille **pointe
  d'abord** ; Lina est **assise dans** le seau, la corde part de l'anse vers la manivelle ; la manivelle tourne dans le sens qui enroule
  la corde ; la grenouille est **sur** sa tête (posée sur les cheveux, pas dans la tête) ; la queue frappe Kael **avant** qu'il vole.
- Repères écrits (plan-v3 § 2) : gros texte blanc à contour, haut-milieu, 1-1,5 s, jamais sur un visage. Liste dans les plans.
- Une couleur par séquence : rouge-orange (village en feu, combat), **bleu nuit dans le puits**, gris désaturé (PREMIÈRE VIE, mention
  « PREMIÈRE VIE » en coin), blanc-or à l'impact, lumière qui refroidit sur Aurel à la fin.
- Kael porte toute la nuit la petite couronne au charbon sur la joue (fil de la série).
- Aucun rire dans cet épisode. Si tu en ajoutes un : voix de Sacha uniquement (règle).

## Plans (≈ 85 ; temps tirés de la voix)

### Ouverture (ligne 0) — image choc dès la 1re image
- 0a « Dans ce monde, » — contre-plongée depuis la rue en feu (`VILLAGE_FEU.vues.rue` abaissée) : **la Bête entière au-dessus des toits**,
  tête qui se lève, gueule qui s'ouvre (rugissement à l'image 1), braises qui tombent, push-in déjà lancé. Texte « LA BÊTE DES CENDRES ».
- 0b « la Bête des cendres se réveille tous les cent ans. » — gros plan de son flanc : les fissures entre les écailles noires
  s'allument une à une (braise qui court), fumée. Texte « TOUS LES 100 ANS ».
- 0c « Cette fois, elle était en avance. » — très large : `CielRouge` au nord, la silhouette de la Bête qui se dresse sur la crête des
  collines, village au premier plan.
- 0d « À cause de moi. » — gros plan Kael dans la rue, visage teinté de rouge (`placeNuitRouge`), `triste` → mâchoire serrée, braises qui passent.

### Le futur a bougé (lignes 1-2)
- 1a « J'avais changé trop de choses. » — Kael plan poitrine, il baisse les yeux sur l'épée du fermier dans sa main (épée basse, à l'extérieur).
- 1b « Varen aux mines. » — insert 0,9 s : Varen mineur dans `MineDV` (gris), il frappe la roche, vexé, couvert de suie.
- 1c « L'épée du fermier. » — insert : la lame de l'`EpeeFermier` qui reflète les flammes, Kael la tourne.
- 1d « Et le futur avait bougé. » — large du village en feu, caméra en roulis lent (le monde qui bascule). Texte « LE FUTUR A CHANGÉ ».
- 2a « À minuit, » — texte « MINUIT » ; insert : la cloche qui se balance dans son beffroi, contre-jour rouge.
- 2b « les cloches ont sonné. » — rue : 3-4 villageois sortent des maisons, regardent vers le nord, une mère attrape son enfant.
- 2c « Le ciel du nord brûlait. » — très large depuis la rue : `CielRouge` plein ciel, la lueur pulse, une ombre immense se lève derrière la crête.

### Première vie (lignes 3-4) — gris désaturé, « PREMIÈRE VIE » en coin
- 3a « Dans ma première vie, cette nuit-là, j'étais au fond de la mine. » — Kael mineur qui frappe la roche dans `MineDV` (reprendre
  le plan de la partie 1), lanterne, poussière.
- 3b « Au matin, il ne restait que des cendres. » — le village brûlé au petit matin (`VillageEnFeu` à `k` ≈ 0,1, fumées mortes, aube
  grise), Kael minuscule de dos au bout de la rue, figé.
- 3c « Et plus de Lina. » — `ChambreDV` gris : le lit de Lina vide, couvert de cendres, une poussière de cendre qui tombe. 1,2 s, silence.
- 4a « Cette fois, j'étais là. » — **coupe sèche en couleur** : Kael debout au milieu de la rue en feu, épée en main ; la caméra monte de
  ses pieds à son visage (`determine`), contre-jour orange.

### La Bête entre au village (lignes 5-6)
- 5a « La Bête faisait la taille de la colline. » — très large : la Bête entière entre au bout de la rue, les maisons lui arrivent au
  genou ; Kael minuscule au premier plan (échelle lisible). **L'écaille pâle sous la gorge luit déjà** (indice, sans la montrer du doigt).
- 5b « Chaque pas » — insert : la patte griffue s'abat sur les pavés, éclats, onde de poussière et de braises, secousse caméra.
- 5c « mettait le feu aux toits. » — son flanc frôle un toit : les braises de ses fissures tombent, le toit s'embrase (flammes qui montent).
- 6a « Les gardes ont fui. » — 3 gardes (`soldat`) courent vers la caméra, l'un lâche sa lance, la Bête floue derrière.
- 6b « Les rangs S aussi. » — **gag** : deux gardes royaux en armure dorée (`gardeRoyal`) détalent plus vite que les autres, l'un perd son casque.

### Le puits (lignes 7-10) — le puits bleu nuit
- 7a « J'ai caché Lina au fond du puits. » — Kael court vers le puits en tirant Lina par la main (plan moyen, puits au premier plan).
- 7b « Dans le seau. » — plongée depuis le rebord : Lina assise dans le seau qui descend, Kael tourne la manivelle (bras qui enroule).
- 8a Kael « Tu ne sors pas. Quoi que tu entendes. » — contre-plongée depuis le fond du puits : Kael penché au rebord, cercle de ciel
  rouge autour de sa tête, visage éclairé par une clé de face (pas noir), bouche sur la voix.
- 9a Lina « Tu vas revenir ? » — gros plan Lina dans le seau, plongée douce (visage lisible, pas vertical), bleu nuit, reflet du rond de ciel
  dans l'eau, `peur`/`triste`.
- 10a Kael « Cette fois, oui. » — gros plan Kael au rebord, petit sourire sûr ; il se relève et sort du cadre.

### Le point faible (lignes 11-12)
- 11a « Je connaissais son point faible. » — Kael de dos au premier plan dans la rue, la Bête immense au fond qui baisse la tête vers lui.
- 11b « Dans ma première vie, il m'avait coûté cent soldats. » — PREMIÈRE VIE gris : une rangée de soldats face à la Bête qui crache le feu,
  la rangée tombe. Texte « 100 SOLDATS ».
- 12a « Sous la gorge. » — travelling contre-plongée qui remonte le cou vers la gorge. Texte « POINT FAIBLE » (jaune).
- 12b « Une écaille qui ne brûle pas. » — gros plan : l'écaille pâle au milieu des écailles noires fendues de braise, elle luit doucement ;
  un anneau blanc fin se resserre dessus (visée).

### Les trois sauts (lignes 13-15) — chaque saut lisible, chiffré
- 13a « Mais mon corps avait seize ans. » — Kael prend son élan et court vers la Bête (latéral, travelling qui le suit).
- 13b « Premier saut : » — texte « 1 » ; Kael saute (`bondLeve`), épée levée, la gorge loin au-dessus.
- 13c « trop court. » — large : il retombe bien en dessous de la gorge, roule sur les pavés.
- 13d « Sa queue m'a envoyé dans un mur. » — la queue balaie la rue (traînée de braises), frappe Kael, il vole et s'écrase contre un mur à
  colombages (plâtre et poussière, secousse), glisse au sol, `douleur`.
- 14a « Deuxième saut : » — texte « 2 » ; Kael saute depuis une charrette renversée.
- 14b « je me suis accroché à sa patte. » — Kael agrippé à la patte avant ; la patte se lève, il pend dans le vide, jambes qui battent.
- 14c « Ma manche a pris feu. » — insert : sa manche qui s'enflamme (`FlammePoingDV` au repère du bras) ; gros plan Kael `douleur`, il secoue le
  bras (bras côté extérieur, flamme loin du visage).
- 15a « Troisième : » — texte « 3 » ; Kael escalade le cou par les épines dorsales (de dos, contre-plongée).
- 15b « j'ai grimpé sur sa tête pendant qu'elle hurlait. » — **image héroïque** : la Bête rugit gueule ouverte vers le ciel rouge, Kael
  accroché à une corne au sommet de sa tête, silhouette nette sur le ciel.

### Le coup (ligne 16)
- 16a « La gorge. » — Kael se laisse glisser de la tête le long du cou vers la gorge (latéral).
- 16b « L'écaille. » — point de vue de Kael : l'écaille pâle juste sous lui, la pointe de l'épée au-dessus.
- 16c « L'épée du fermier. » — contre-plongée : Kael lève l'épée à deux mains (ralenti léger), la lame accroche la lumière.
- 16d « Jusqu'à la garde. » — impact : la lame entre pointe d'abord jusqu'à la garde, éclat blanc (`PointeEpeeDV`), onde, les braises des
  fissures s'éteignent en cascade du cou vers la queue. Flash blanc-or 2 images.

### La chute et l'œil (lignes 17-21)
- 17a « La Bête s'est effondrée sur la place. » — large : la Bête bascule et s'effondre sur la place, Kael saute de son cou et roule.
- 17b « Tout le village a tremblé. » — nuage de cendres qui roule dans la rue, tuiles qui tombent ; insert 0,5 s dans le puits : l'eau
  tremble en cercles autour du seau de Lina (bleu).
- 18a « Puis elle a ouvert un œil. » — Kael s'approche de la tête couchée (plus grande que lui) ; l'œil s'ouvre (plan moyen, de profil).
- 18b « Et elle m'a parlé. » — gros plan Kael `choque`, il recule d'un demi-pas.
- 19a Bête « Encore toi. » — **très gros plan de l'œil** et du coin de la gueule qui parle (gueule sur la voix), pupille en fente qui se
  resserre sur Kael. Lent. Rien d'autre.
- 20a Bête « Combien de fois, cette fois ? » — plan à deux de profil : la tête couchée à gauche (énorme), Kael petit à droite, la gueule parle.
- 21a « Et son œil s'est éteint. » — gros plan de l'œil : la braise pâlit et devient gris cendre ; la fumée cesse. Tenir 1,5 s.

### Lina (lignes 22-26) — retour au bleu, puis douceur
- 22a « J'ai couru au puits. » — Kael court (plan moyen latéral), braises qui retombent comme de la neige.
- 22b « J'ai remonté le seau. » — Kael tourne la manivelle à toute vitesse (gros plan mains + manivelle, corde qui s'enroule).
- 23a « Lina. Trempée, » — le seau sort du puits, Lina dedans, cheveux plaqués, gouttes.
- 23b « furieuse, une grenouille sur la tête. » — **gag** : gros plan Lina boudeuse (`colere` léger), la grenouille sur ses cheveux cligne.
- 23c « Vivante. » — gros plan Kael, larme de soulagement, sourire.
- 24a Lina « T'as mis trop longtemps ! » — gros plan Lina qui crie (bouche sur la voix), la grenouille saute de sa tête à la fin.
- 25a « Je l'ai serrée si fort qu'elle a râlé. » — plan à deux : Kael la serre, Lina écrasée, grimace, pieds qui battent (gag tendre).
- 26a « Pour la première fois, ma sœur avait passé la nuit des cendres. » — plan qui s'élève lentement : Kael et Lina enlacés près du
  puits, la Bête morte sur la place derrière, l'épée plantée, braises qui tombent comme une neige orange. Le seul plan calme : 3 s.

### Aurel (lignes 27-30) — la lumière refroidit
- 27a « Puis Aurel est arrivé en courant. » — Aurel débouche d'une rue en courant (cape vert d'eau), s'arrête net.
- 27b « Il a vu la Bête morte. » — point de vue d'Aurel : la Bête couchée, l'épée du fermier plantée dans la gorge.
- 27c « Il a vu Lina dans mes bras. » — point de vue d'Aurel : Kael tenant Lina près du puits (la grenouille à ses pieds).
- 28a « Et il est devenu tout blanc. » — gros plan Aurel : `choque` → `horreur`, il recule d'un pas, la lumière orange se retire de son
  visage (clé qui refroidit vers le bleu-blanc).
- 29a Aurel « Qu'est-ce que tu as fait… » — gros plan Aurel, voix basse, regard vers Lina (hors champ).
- 30a Aurel « Elle devait mourir cette nuit. » — plan serré Aurel, il relève les yeux vers Kael, immobile sauf la respiration.
- 30b — insert 0,5 s : Lina dans les bras de Kael, qui regarde Aurel sans comprendre.
- → noir 0,2 s, `CartonFin` 1 s : « À SUIVRE… » / « PARTIE 4 » / « POURQUOI ELLE DEVAIT MOURIR » (fond = plan 30a sans sous-titre).

## Son
- Bruitages (`feuille.py` sur le modèle de a29 + `outils/musique/compose.py`) : rugissements (graves superposés : `ombre` + `impact` +
  `forge`), cloches (`gong` répétés à « minuit »), pas de la Bête (`impact` grave + secousse), feu qui crépite en fond pendant le village,
  queue et choc contre le mur, manche qui prend feu (`whoosh` + crépitement), coup d'épée (`verre`/`ding` aigu + `impact`), chute de la
  Bête (gros `impact` + `ombre` long), silence presque total pour « Encore toi », eau et seau (`bois`, gouttes), grenouille (un petit
  « croâ » de synthèse, pas de voix). Aucun rire.
- **Musique originale intégrée** (comme la partie 2, publication automatique) : `episodes/a30-nuit-des-cendres/musique_dv3.py`, copie de
  `musique_dv2.py` (même son, même tempo 92 : c'est le thème de la série), sections recalées sur la voix de a30 :
  menace (0-ligne 2 : arpège sombre filtré + basse + grosse caisse lente) ; PREMIÈRE VIE (lignes 3 : arpège seul, sec, très filtré) ;
  montée sur « Cette fois, j'étais là » ; **combat** (lignes 5-16 : batterie complète, basse, mélodie, intensité qui monte à chaque saut) ;
  **silence net** 0,8 s juste après « Jusqu'à la garde » ; chute (un coup de grosse caisse) ; « Encore toi » → ligne 21 : nappe grave seule ;
  Lina (22-26) : arpège clair et doux, sans batterie ; Aurel (27-30) : nappe tendue, arpège filtré qui se raréfie, coupure nette avant
  « Elle devait mourir » ; carton : accord résolu sombre. Niveaux : réglage du 19/12 de `musique-notes.md` (-10 dB sous la narration,
  -3 dB de plus sous les répliques). Contrôle d'originalité comme en partie 2. Notes dans `musique-notes.md` de a30.

## Relecture et livrables
1. Avant tout rendu complet : planche d'images fixes de chaque plan (`RelectureDV3`, 1 instant par plan) → me renvoyer son chemin.
2. Rendu complet par morceaux muets (`--concurrency=1`, 2 processus au plus : d'autres sessions rendent en même temps),
   `controle_images.py`, mixage voix + bruitages + musique, carton, loudnorm −14 LUFS.
3. `planche_rythme.py` (une image / 0,5 s) sur le mp4 final → me renvoyer son chemin. `brulures.py` sur le mp4.
Renvoie seulement : chemins des planches et du mp4, durée, écarts au plan, problèmes de voix. Jamais le code ni les journaux.
Notes et pièges nouveaux : `docs/episodes/a30-nuit-des-cendres.md` (une ligne de renvoi dans le CLAUDE.md de l'essai).

---

# v4 (21/12/2026) — nouvelle intro (retour de Sacha : « l'intro n'est pas claire, on ne dit jamais que le héros revit sa vie »)

Règle appliquée : `docs/retours-sacha.md` §6 « intro ultra claire » (la suite redit la règle de la série dès la 1re phrase, aucun nom
sans présentation). Sortie `out/t4/dv3/deuxieme-vie-p3-v4.mp4`. Tout le reste de l'épisode (lignes 4 à 30, carton) est inchangé.

## Texte (déjà écrit dans `script.json`, numérotation des lignes inchangée)
- 0 narr — « Dans ce monde, on ne vit qu'une fois. Moi, j'en suis à ma deuxième vie. Dans la première, cette nuit-là, la Bête des
  cendres avait brûlé ma petite sœur, Lina. »
- 1 narr — « Cette fois, la Bête était en avance. À cause de moi. »
- 2 narr — inchangée (« À minuit, les cloches ont sonné. Le ciel du nord brûlait. »)
- 3 narr — « La première fois, j'étais au fond de la mine. » (le doublon « Au matin… cendres. Et plus de Lina. » est retiré)
- 4 et suivantes : inchangées.
Voix : mêmes références et même vitesse (narr = `sacha`, `vitesse_commune` 1,05). Seules les lignes 0, 1 et 3 sont à refaire.
Attention : `M(0, "Cette")` attrape maintenant « cette nuit-là » (la casse est ignorée) : réancrer tous les plans et repères des lignes 0 à 3.

## Plans v4 (lignes 0 à 3)
- 0a « Dans ce monde, » — **inchangé** (la Bête entière au-dessus des toits, rugissement, texte « LA BÊTE DES CENDRES »).
- 0b « on ne vit qu'une fois. » — **inchangé** (flanc, fissures qui s'allument, texte « TOUS LES 100 ANS »), recalé sur « on ».
- 0c « Moi, j'en suis à ma deuxième vie. » — **Kael présenté** : plan poitrine dans la rue en feu (cadrage de l'ancien 1a), épée basse
  à l'extérieur, couronne au charbon bien visible sur la joue, regard caméra, `determine`, contre-jour orange + clé de face.
  Texte « 2ᵉ VIE » (blanc-or, haut-milieu, jamais sur le visage).
- 0d « Dans la première, cette nuit-là, » — **gris désaturé, « PREMIÈRE VIE » en coin** (comme le 3a de la mine) : très large, la
  Bête dressée au-dessus du village qui brûle (cadrage de l'ancien 0c, mais traitement gris).
- 0e « la Bête des cendres avait brûlé » — gris : la Bête crache le feu sur les toits (ou la rue en flammes vue de près), flammes qui
  montent, secousse légère. Pas de corps, rien de macabre.
- 0f « ma petite sœur, Lina. » — **Lina présentée** : gros plan d'elle (fov 32, ~10 unités, visage vers la caméra), gris, sourire
  doux de souvenir, son charbon à la main près du visage (mais pas devant), **un petit dessin au charbon sur sa joue** (la même
  couronne que celle de Kael, `Charbon forme="couronne"` ou équivalent, bien lisible). Texte « LINA ». Tenir l'image jusqu'à la fin
  de la ligne 0 (+ la pause) : c'est l'émotion.
- 1a « Cette fois, la Bête était en avance. » — **coupe sèche en couleur** : très large, `CielRouge`, la Bête qui se dresse sur la crête
  des collines, village au premier plan (ancien 0c en couleur). Texte « EN AVANCE » facultatif, seulement s'il ne gêne pas.
- 1b « À cause de moi. » — gros plan Kael (ancien 0d) : `malheureux` → mâchoire serrée (`determine`), braises qui passent.
- **Supprimés** : ancien 1b (Varen à la mine), ancien 1c (l'épée grise sans fermier), ancien 1d (toits vides) et le texte
  « LE FUTUR A CHANGÉ ».
- 2a « À minuit, les cloches ont sonné. » — **la cloche dans le champ, en contre-plongée** : caméra sous le beffroi, la cloche
  entière nette et grande dans le cadre, qui se balance fort, ciel rouge derrière (contre-jour, liseré pour la détacher). Texte
  « MINUIT » sur « À minuit ». Chocs (son de cloche + petite secousse) sur « cloches » et « sonné ». L'ancien plan des villageois
  (2b) est retiré (plus de place ; la cloche porte la phrase).
- 2c « Le ciel du nord brûlait. » — inchangé.
- 3a « La première fois, j'étais au fond de la mine. » — **inchangé** (Kael mineur, gris, « PREMIÈRE VIE » en coin) sur toute la ligne.
- **Supprimés** : ancien 3b (village brûlé à l'aube) et 3c (lit vide), leur texte n'existe plus.
- 4a et suivants : inchangés (ils suivent les nouveaux temps par `L()` / `M()`).
