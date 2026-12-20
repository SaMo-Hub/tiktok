# « La flamme blanche » partie 2 — « Le prix de l'ombre » (a23) — plan de fabrication v1 (16/12/2026)

Suite directe de a22 (publiée). Même niveau de finition que a22 v10/v11 : c'est **le gabarit** (lire `src/t4/FlammeBlanche.tsx`
en entier avant d'écrire une ligne). Script : `script.json` (33 lignes ; texte source `../serie-flamme-blanche.md`, images
`script.md`). Sortie : `out/t4/flamme2/prix-ombre-p2-v1.mp4`, 9:16, 1080×1920, 30 i/s, ~80-90 s, carton de fin
« À SUIVRE… / PARTIE 3 / LE TOURNOI » (`CartonFin`).

## Règles qui s'appliquent (toutes dans le CLAUDE.md de l'essai, sections t4)
- Rythme : un plan par membre de phrase dans l'action (~0,9-1,1 s), inserts et réactions entre les répliques ; 0,5 s sur la rafale
  d'ouverture ; 2-3 s seulement sur l'émotion (lignes 25-32). Caméra déjà en mouvement à la 1re image, geste lancé 0,1-0,3 s avant la coupe.
- Personne n'est jamais statique (`PersoVif4`, `vie4`, humeurs) ; lancers de pouvoir = anticipation / action / impact / suivi (`Anim4`).
- Lumière : `Eclairage4` + préréglages `ECL_REF` (jamais d'`etal.expo` par plan), règles v4 (aucun visage brûlé), v5 (contraste de la
  référence), v6 (contre-jour lisible : `face`, `ombreSoleil`, `PEAU_FONCEE` pour une peau foncée).
- Visages : `expr` par plan, `parle` = énergie de la voix du locuteur (jamais pour la voix off), réplique filmée en gros plan visage vers la caméra.
- Effets FX5 (`matFX`), décors `Decors4` / `Ville5` / `LieuArene` / `LieuChaumiere` / `LieuNuit`, sous-titres et couleurs de mots comme a22.
- Pas de musique (décision de Sacha pour a22) : voix + bruitages (`outils/musique/compose.py` avec une feuille sans sections de musique,
  ou bruitages seuls) ; rires de foule = foules faites avec la voix de Sacha (`rires-*-v10.wav` de a22, réutilisables).

## Distribution
- **Milo** : tenue **paysan** (`MILO`, tunique kaki, écharpe) dans tout l'épisode (il a été jeté de l'académie). Capuche/écharpe remontée
  dans la rue (ligne 3) si faisable, sinon tête baissée.
- **La mère** (`MereV9` de a22 : toux, main tendue) ; **Côme** (uniforme, `rire-come-v10.wav` possible), ses deux amis (figurants maison feu) ;
  **la directrice** ; gardes (`GARDE4_A/B`) avec torches ; candidats variés (`figurant()`), tribunes pleines (`LieuArene`, matin).
- **L'ombre** de Milo : `OmbrePlate` (au sol), `OmbreDebout` (debout), six yeux (`Yeux` FX4 / `GrandOeil5`), main géante = bras de
  `Perso4 silhouette` agrandi (×4-6).

## Plans (n → ligne ; ~80 plans)
**Ouverture en rafale (l. 0)** — o1 allumeur qui allume une lanterne de rue d'une pichenette (`lancerLumiere pichenette`) ; o2 élève de feu
qui souffle/éteint une petite lueur dans la main d'un gamin en riant ; o3 une lueur minuscule qui s'éteint sous la pluie (insert main) ;
o4 Milo de dos face à la ville, sa lueur dans la paume. 0,5 s chacun.
**Rappel (l. 1)** — 1a l'orbe sombre (copie du plan d'orbe sombre de a22, `GrandeSalle orbeSombre`) ; 1b Milo jeté sous la pluie (`JeteCorps`/
`Expulsion4` comme a22 plan 48-49).
**Recherche (l. 2-3)** — 2a rue du village de nuit (`ECL_REF.villeSoir` ou nuit), deux gardes aux torches qui marchent vers la caméra ; 2b insert
avis de recherche cloué (nouveau : texture canvas, « RECHERCHÉ » + main noire peinte + « celui qui a éteint la ville ») ; 2c garde qui arrache/
regarde ; 3a Milo baisse la tête (écharpe sur le nez) entre deux gardes qui passent de part et d'autre, plan serré, il lève les yeux vers la caméra sur « moi ».
**La mère, le guérisseur (l. 4)** — 4a chaumière à la bougie (`ECL_REF.bougie`), la mère tousse (`quinte`) ; 4b porte d'une maison cossue
(enseigne avec une croix verte / fiole : « Guérisseur »), la porte claque au nez de Milo (porte qui pivote vite, poussière, Milo qui recule).
**L'affiche (l. 5-6)** — 5a porte de la ville (`PorteVille`) au jour gris, affiche qui claque au vent, Milo s'approche ; 6a insert de l'affiche
(« TOURNOI D'HIVER — Bats un élève de l'académie, prends sa place ») ; 6b Milo serre le poing, gros plan, `determine`.
**Entraînement (l. 7-13)** — nuit dans les champs hors des murs (`Champs`, `ECL_REF.toitNuit`-like, lune forte, lanternes posées).
7a sa lueur ridicule dans la paume (gros plan, `Lumiere5` minuscule) ; 8a il ferme le poing sur la lueur, la lumière fuit entre ses doigts ;
9a éclat blanc, il secoue la main (`douleur`), étincelles ; 10a la lumière s'allonge en **lame** (nouveau : `LameLumiere` = lame à facettes en `matFX`
blanc/crème, cœur blanc, liseré jaune pâle, tenue par `repereMain4`) ; 10b il tranche un **épouvantail** (nouveau, simple : poteau, sac, chapeau) en deux,
la moitié haute glisse et tombe ; 11a **sauts de lanterne en lanterne** : 4-5 lanternes posées dans le champ, Milo disparaît dans un éclair et réapparaît
à la suivante, traînée blanche (`TraineeFoudre` recolorée en blanc ou `matFX`) ; 11b plan large, traînées qui zigzaguent ; 12a son ombre (`OmbrePlate`)
qui s'étire sur tout le champ à chaque éclat, plus longue que lui ×6 ; 13a un vieux mur de pierre (muret de ferme) qui bascule sur lui (blocs qui se
détachent, `Eclats5`, `Poussiere5`) ; 13b une **main d'ombre géante** sort du sol derrière lui et retient le mur au-dessus de sa tête ; 13c Milo se retourne, choqué (`choque`).
**L'offre (l. 14-15)** — 14a noir dense derrière Milo, six yeux qui s'ouvrent (`GrandOeil5`/`Yeux`), voix de l'Orbe ; 14b gros plan Milo tenté ; 15a il
éteint sa lumière d'un coup (`ferme` le poing), l'ombre se couche, les yeux se ferment.
**Inscriptions (l. 16-24)** — arène au matin (`LieuArene`, soleil ≥ 15° côté caméra, ombres portées nettes : indispensables pour 21-24).
16a plan large, tribunes pleines, file de candidats sur la piste ; 16b Milo dans la file, entre deux grands candidats ; 17a Côme le toise (gros plan, `mepris`,
`parle`), ses deux amis ricanent derrière ; 18a la paume de Milo, une étincelle (`Lumiere5` minuscule) ; 19a gradins qui rient (rires Sacha), 19b Côme rit
(`rireVif`) ; 20a Côme lui tapote la joue (`moqueur`, `parle`) ; 21a la directrice descend les marches du podium ; 21b elle passe la file en revue, regard
au sol, les ombres des candidats au premier plan (plongée) ; 22a gros plan directrice qui relève les yeux (`determine`, `parle`) ; 23a **plongée verticale
sur les ombres** : l'ombre de Milo rampe et se fond dans celle de Côme (`OmbrePlate` animée qui glisse ; Milo n'a plus d'ombre une seconde) ; 23b Milo de
face, il retient son souffle ; 24a la directrice passe devant eux ; 24b insert au sol : l'ombre de Côme a **six petits yeux** une demi-seconde (détail
caché, 12-15 images, discret mais lisible).
**La nuit du oui (l. 25-28)** — 25a chaumière, la bougie tremble, la mère suffoque (quinte forte, se plie) ; 25b Milo à son chevet, `peur` ; 26a gros plan, il
ferme les yeux (`ferme`), 2 s ; 27a son ombre sort par la fenêtre (silhouette qui se décolle du mur et glisse dehors) ; 27b l'ombre glisse sur les toits sous la
lune (terrasse/ville basse, `OmbrePlate` qui court sur les toits) ; 27c elle se couche sur la mère dans le lit (ombre sur la couverture) ; 28a la mère dort,
paisible (`endormi`), Milo endormi assis contre le lit, aube bleue.
**Le prix (l. 29-32)** — 29a matin, la mère allume la bougie et lève les mains pour l'oiseau (même geste que l'ombre chinoise de a22) ; 30a gros plan,
elle sourit (`sourire`) ; 31a le mur **nu** derrière elle, éclairé par la bougie : aucune ombre (ni mains, ni elle) — la mère ne projette plus d'ombre du tout
(`castShadow` coupé sur elle dans ce plan, la table et la chaise projettent la leur) ; 31b Milo, le visage qui se décompose (`horreur` → `malheureux`) ;
32a noir, les six yeux de l'ombre (voix de l'Orbe), puis **carton** `CartonFin` (fond : le mur nu ou la mère sans ombre, `partie: 3`, `titre: "LE TOURNOI"`).

## Chaîne de fabrication (dans cet ordre, comme a22)
1. Voix : `outils/voix_episode.py episodes/a23-flamme-blanche-p2` (venv `outils/python/.venv`, `PATH` avec `/opt/homebrew/bin`), contrôle mlx-whisper
   ligne par ligne ; durée totale annoncée.
2. Composition `PrixOmbre` dans `src/t4/PrixOmbre.tsx` (importer de `FlammeBlanche.tsx` ce qui est exporté, exporter ce qui manque sans changer son
   rendu ; plans datés `L(ligne, k)` / `M(ligne, mot)` sur `lignes.json`/`mots.json`), `RelecturePrixOmbre` (3 instants par plan), enregistrées dans `Root.tsx`.
3. Relecture par planches (`outils/planche_flamme3.py`) : chaque plan lisible (sujet visible, visage non brûlé ni bouché, pas de caméra dans un mur).
4. Bruitages (pas de musique), rendu concurrency 1, loudnorm -14 LUFS, `outils/controle_images.py`, `outils/brulures.py`, planche de rythme.
5. Carton de fin collé (comme a22 v11 : `drawbox` noir puis `concat`), **une seule piste audio** (vérifier `ffprobe` : 1 vidéo + 1 audio stéréo).
