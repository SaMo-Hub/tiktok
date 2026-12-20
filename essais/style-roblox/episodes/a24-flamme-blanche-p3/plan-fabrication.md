# « La flamme blanche » partie 3 — « Le tournoi » (a24) — plan de fabrication v1 (17/12/2026)

Suite de a23 (`src/t4/PrixOmbre.tsx`, gabarit le plus récent : le lire en entier, ainsi que `ObjetsPrixOmbre.tsx`, `EpeeLumiere.tsx`).
Script `script.json` (27 lignes, texte source `../serie-flamme-blanche.md` § Épisode 3). Sortie `out/t4/flamme3/tournoi-p3-v1.mp4`,
9:16, 1080×1920, 30 i/s, ~70-80 s, carton « À SUIVRE… / PARTIE 4 / LA FOUDRE » (`CartonFin`). Pas de musique (voix + bruitages) ;
Sacha ajoutera un son TikTok lui-même à la publication.

## Leçons de a23 (à appliquer dès le premier jet)
- **Les plans clés doivent se lire sans le son** : chaque idée visuelle (ici : le sable qui devient verre, les doigts transparents de la mère)
  a un plan large net + un insert serré, sujet au centre, rien de flou au premier plan.
- **La mère** : la filmer exactement comme dans a22 (plans 14-20c de `FlammeBlanche.tsx`) et a23 v5 (29a/29b/30a) : caméra du côté opposé
  à la bougie, visage net, jamais de bloc crème brûlé, jamais la main devant le visage. Expressions `joie`/`sourire` pour la tendresse.
- La frange de Milo cache ses yeux dès que la tête penche ou que la caméra est haute : caméra à hauteur d'yeux ou un peu en dessous.
- Aucun objet flou plein cadre (bougie, lanterne, figurant) entre caméra et sujet.
- Arène de jour : soleil côté caméra (`SOL_PLUS`/`SOL_MOINS` de a23), ombres bleutées.

## Distribution
Milo (`MILO`, paysan, épée de lumière `EpeeLumiere` variante **`etoile`** — la variante choisie par Sacha), Bastien (`BASTIEN`, terre, ~2× la
taille de Milo : `taille` 1,6-1,8 ou échelle du groupe), Côme dans les tribunes avec ses amis, la directrice dans sa loge, la mère
(`MereV9`/mère de a23), l'Orbe (six yeux, `GrandOeil5`/`Yeux`), foule de l'arène (`LieuArene`, 20 000 personnes = gradins pleins).

## Effets nouveaux (réutilisables pour la suite, à mettre dans un module `src/t4/ObjetsTournoi.tsx`)
1. **Mains qui s'effacent** (mère) : ajout ADDITIF à `Perso4` (rendu identique sans lui), par exemple `fantome: {parties: ["mainD","mainG","avantBrasD",…], k}` :
   les parties deviennent translucides (opacité 0,15-0,35 selon k), bleutées, avec un liseré clair et quelques grains qui s'en détachent.
   Lignes 1 (« le bout de ses doigts ») = bouts des mains seulement ; ligne 21 (« ses bras s'effaçaient jusqu'aux coudes ») = mains + avant-bras.
   La cuillère qui tombe de sa main (ligne 21) traverse ses doigts.
2. **Soleil concentré** (ligne 13) : rayons de soleil visibles qui convergent depuis le ciel vers la paume levée de Milo (cônes `Rayon` /
   `ADDITIF`), puis un seul faisceau blanc très fin de la main vers le sable sous Bastien, point aveuglant au sol.
3. **Sable → verre** (ligne 14) : disque au sol sous Bastien qui passe rouge braise → blanc → verre lisse et brillant (reflets, fissures fines,
   léger relief), bord net ; vapeur/fumée de chaleur. C'est le plan clé : plan large en plongée + insert des pieds de Bastien sur le verre.
4. **Rochers de Bastien** : `Terre5` + `lancerTerre` (`souleve`, `frappe`) ; l'arène qui se soulève sous Milo (dalles qui montent, poussière) ;
   rochers coupés en deux par l'épée (deux moitiés qui s'écartent, éclats dorés).
5. **Tableau des combats** (ligne 23-24) : panneau de bois avec affiche canvas en français « DEMI-FINALE — MILO contre ZÉPHINE »
   (réutiliser `PanneauAffiche` de a23), torches, nuit.

## Plans (n → ligne ; ~65-75 plans)
- **0** « Dans ce monde, une lumière n'a jamais battu un élève de l'académie. » — rafale 0,5 s : allumeur moqué, Côme qui écrase une lueur
  dans son poing en feu, foule qui rit, Milo dans l'ombre du tunnel de l'arène.
- **1** mère à la bougie, le bout de ses doigts transparent (insert mains puis visage inquiet de Milo).
- **2-3** l'Orbe : noir, six yeux ; « je lui rends la sienne » sur l'ombre de Milo qui ondule au sol.
- **4** la directrice dans sa loge de l'arène, regard sur la piste ; un cachot sombre en insert éclair (grille, chaîne).
- **5** Milo serre le poing, lueur blanche, `determine`.
- **6** plan large de l'arène pleine (`LieuArene`), bannières, Milo entre sur la piste ; « Premier combat » : gong.
- **7** Bastien entre, contre-plongée, il fait craquer ses poings ; Milo à côté = la moitié de sa taille (plan à deux pour l'échelle).
- **8** Côme dans les tribunes, debout, mains en porte-voix (`parle`), ses amis rient.
- **9** Bastien frappe le sol (`lancerTerre frappe`) ; les dalles se soulèvent sous Milo, il est projeté (vue de côté).
- **10** l'épée naît (variante étoile), Milo coupe un rocher en deux, puis un autre ; Bastien en lance dix (plan large, rochers en arc).
- **11** le dernier rocher écrase Milo contre le mur de l'arène (impact, poussière, Milo à genoux).
- **12** gros plan Milo, il lève les yeux vers le soleil (`determine`).
- **13** soleil concentré (effet 2) : rayons qui convergent dans sa paume, puis le faisceau fin vers le sable.
- **14** sable → verre (effet 3) : rouge, blanc, verre ; Bastien regarde ses pieds, `surpris`.
- **15** Bastien frappe le sol : rien (insert de son poing sur le verre, fissure minuscule, aucun rocher) ; son visage `choque`.
- **16** il glisse (pieds qui partent), Milo arrive avec l'épée, un seul coup, Bastien traverse la barrière de bois de l'arène.
- **17** silence : la foule figée, bouches ouvertes (plan large des gradins, rien ne bouge) — couper les bruitages 0,8 s.
- **18** Côme se lève et applaudit lentement (gros plan, `mepris`).
- **19** Côme : « Joli. Mais ton ombre… elle est en retard sur toi. » — gros plan Côme `parle`, puis insert au sol : Milo bouge, son ombre
  suit avec 0,3 s de retard.
- **20** Milo baisse les yeux vers son ombre, `peur`.
- **21** chaumière, soir : la mère ne tient plus sa cuillère (elle tombe à travers ses doigts), ses bras transparents jusqu'aux coudes (effet 1).
- **22** mère : « Ne t'inquiète pas pour moi. Gagne, c'est tout. » — gros plan, `joie` tendre, voix `parle`.
- **23-24** minuit, tableau des combats éclairé par une torche, l'affiche « DEMI-FINALE — MILO contre ZÉPHINE » ; insert Zéphine (`ZEPHINE`,
  foudre améthyste) entourée d'éclairs, sourire en coin.
- **25** « Personne n'avait jamais tenu une seconde contre elle » : un adversaire foudroyé en 1 image, plan éclair.
- **26** chambre de Milo dans le noir, sous le lit : l'ombre ouvre six yeux et rit (voix off narr ; bruitage rire grave étouffé) → noir → carton.

## Chaîne
Comme a23 : voix (`outils/voix_episode.py`, contrôle mlx-whisper), `src/t4/Tournoi.tsx` (compositions `Tournoi` + `RelectureTournoi`),
relecture complète en planches (regarder soi-même, corriger), bruitages seuls (feuille sans musique), rendu concurrency 1, loudnorm -14,
`controle_images.py`, `brulures.py`, carton, **une seule piste audio stéréo** (vérifier `ffprobe`).

## v4 (17/12/2026) — retours de Sacha sur la v3
Script à 34 lignes (combat de Côme contre Naïa, lignes 21-27 ; anciennes lignes 21-26 → 28-33). Combat de la terre refait en une
simulation continue (`CombatTerre` : frappe du sol de tout le corps, salto arrière de Milo et réception, épée, deux rochers coupés en
avançant, rafale de 7 rochers, roulade, saut de côté, glissade sur les genoux, le dernier rocher l'emporte jusqu'au mur), combat de Côme
(`CombatEau` : saut depuis le podium, vague, colonne d'eau, flamme bleue dedans, ébullition, explosion de vapeur, Naïa à genoux,
« Ton tour viendra, paysan. », contrechamp de Milo à la porte). Passe d'animation sur tous les plans (`VIF.corps`, gestes de corps
entier, foule en ola). Détails et pièges : section a24 du `CLAUDE.md` de l'essai.
