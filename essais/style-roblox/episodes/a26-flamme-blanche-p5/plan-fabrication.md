# « La flamme blanche » partie 5 — « La finale » (a26) — plan de fabrication v1 (18/12/2026)

Suite directe de a25 (`src/t4/Foudre.tsx`, `FoudreSim.ts`, `ObjetsFoudre.tsx` = gabarit le plus récent, à lire en entier, avec
`docs/episodes/a25-foudre.md`, `Tournoi.tsx`/`ObjetsTournoi.tsx` pour les combats, `EpeeLumiere.tsx`, `Anim4.ts`, et les sections
a24/a25 du `CLAUDE.md` de l'essai). Script `script.json` (30 lignes, source `../serie-flamme-blanche.md` § Épisode 5). Composition
`Finale` + `RelectureFinale` dans `src/t4/Finale.tsx`, objets nouveaux dans `src/t4/ObjetsFinale.tsx`. Sortie
`out/t4/flamme5/finale-p5-v1.mp4`, 9:16, 1080×1920, 30 i/s, ~70 s + carton « À SUIVRE… / PARTIE 6 / LA FLAMME BLANCHE »
(`CartonFin`, fond sans visage sous le texte : la ville éteinte). **Pas de musique** (voix + bruitages).

C'est le **sommet de la saison** : le plan le plus spectaculaire de la série (l'ombre géante aux six yeux qui avale le dragon) doit se
lire sans le son, en plan large net puis en insert.

Pas de validation intermédiaire (décision de Sacha) : tout d'une traite, la session principale relit la planche finale.

## Règles (retours de Sacha sur a22-a25, prioritaires)
- Personnages vivants partout (`propsVif`, `vif` ≥ 1,3, `VIF.corps` pendant un geste de bras, gestes de corps entier, foule en `vague`).
- **Un combat = une simulation continue en temps absolu** (comme `CombatTerre`, `CombatEau`, `FoudreSim`) : les plans ne font que filmer.
- Rythme : ~0,5-1,1 s par plan dans l'action, 3-7 s tenues dans l'émotion (mère, « J'en ai deux ») ; caméra déjà en mouvement à la
  1re image, geste lancé avant la coupe.
- **Leçons de la relecture de a25 (à ne pas refaire)** : jamais l'arrière de la tête ni la frange de Milo à la place de son visage
  (3/4 face, caméra à hauteur d'yeux ou en dessous) ; aucun bras, poing, planche ou corps flou au premier plan ; aucun voile laiteux ni
  flash qui délave un plan entier (flash ≤ 2 images) ; caméra de côté à 11-13 unités pour un impact ; la flamme en main sous le menton,
  caméra du côté opposé à la main ; un plan d'insert (chaînes, mains) éclairé et net, jamais presque noir.
- Arène : `SOL_*` comme a24/a25, puis **coucher de soleil** (soleil rasant orange, ombres très longues) ; caméra |x| ≲ 16 près de z = −36.
- Clamper tout shader maison ; `controle_images.py` sur le rendu complet ; `brulures.py` (attention : l'arène « devenue blanche »
  est voulue, mais les visages doivent rester lisibles sur ces plans, en contre-jour sombre).

## Distribution
Milo (épée `etoile`), Côme (feu, puis dragon), Zéphine (lueur violette, clé), la directrice (sur le podium puis debout), la mère
(sur une chaise portée, `fantome` presque total au début → bras, mains et ombre qui reviennent ligne 26), l'Orbe/ombre de Milo
(géante aux six yeux), gardes, foule de 20 000 (`LieuArene` + `torches` de a25).

## Effets nouveaux (`ObjetsFinale.tsx`, additifs, a22-a25 inchangés)
1. **Cachot sans lumière** : `Cachot` de a24 dans le noir presque complet, seule une lumière froide très faible de remplissage pour lire
   le visage de Milo ; Milo tente d'allumer sa paume : trois étincelles qui meurent.
2. **Lueur violette sous la porte** : rai violet qui glisse sous la porte, crépitements ; la porte s'ouvre, Zéphine avec une petite
   boule de foudre dans la main (sous le menton), clé de fer.
3. **Murs de feu** : murs de flammes (`Feu5`) qui jaillissent du sable en ligne, se referment en cercle, toute la piste en feu.
4. **Lame qui fond** : `EpeeLumiere` qui ramollit, se tord, coule en gouttes dorées puis s'éteint (paramètre additif `fonte` 0…1).
5. **Dragon de feu** : grand serpent de flammes (chaîne de segments le long d'une courbe, tête à mâchoire, ailes de flammes),
   monte au-dessus des tours, très lumineux → l'image vire au blanc chaud **sauf** les silhouettes en contre-jour.
6. **Ombre géante** : la silhouette de l'ombre de Milo étirée sur toute l'arène et les gradins (projection plate au sol puis qui se lève
   en `Perso4 silhouette` immense, bord en vrilles), six yeux blancs qui s'ouvrent un par un au-dessus des gradins, foule qui recule.
7. **Avalement** : le dragon plonge, la mâchoire de l'ombre (gueule noire) le gobe ; les flammes s'éteignent d'un coup dans l'arène.
8. **Double coup** : épée de lumière dans une main, poing d'ombre (`MainOmbre` de a23) dans l'autre, les deux frappent Côme ensemble ;
   onde noire et blanche ; Côme traverse le mur de l'arène (brèche dans la pierre, poussière).
9. **Retour de la mère** : bras et mains qui redeviennent opaques (`fantome` k → 0), son ombre qui réapparaît au sol à ses pieds.
10. **Ville qui s'éteint** : plan large de la ville au crépuscule (`Ville5`/`LieuNuit`), les lumières s'éteignent quartier par quartier
    en vague vers la caméra, il ne reste que six yeux blancs dans le ciel noir.

## Plans (n → ligne ; viser ~70-80 plans)
- **0** travelling dans un escalier qui descend, porte de fer qui claque ; Milo assis dans le noir (effet 1), visage à peine lisible.
- **1** « Pas une bougie. Pas une fenêtre. » inserts du mur nu, du plafond ; « ne s'allumait même plus » : paume, étincelles qui meurent.
- **2** poussière qui tombe du plafond au rythme de la foule ; insert : le soleil bas sur l'arène vu de l'extérieur.
- **3** l'Orbe : six yeux qui s'ouvrent dans le noir autour de Milo, voix ; ses yeux se rapprochent.
- **4-5** lueur violette sous la porte (effet 2), puis la porte s'ouvre : Zéphine, clé levée, sourire en coin.
- **6** Zéphine (bouche qui parle sur la phrase dite par le narrateur), gros plan, sérieuse ; Milo se relève.
- **7** tribunes : la mère sur une chaise portée par deux voisins, son corps presque invisible, juste son sourire (plan tenu 2 s).
- **8** porte de l'arène qui s'ouvre, Milo entre en courant dans la lumière orange ; sur le podium, la directrice lève la main de Côme ;
  la foule se tourne vers Milo.
- **9** Côme (gros plan, `mepris`, parle) ; contrechamp de la mère dans les tribunes.
- **10** Côme frappe sans attendre (lancer de feu `forge`), gong qui n'a pas sonné (insert du maillet levé du garde).
- **11** trois membres : mur de feu (plan large), deuxième mur, toute l'arène en flammes (plongée).
- **12** lame qui fond (effet 4) : insert, puis Milo `peur`, lumière qui tremble dans sa paume puis s'éteint.
- **13** Côme lève les bras (contre-plongée, de 3/4 face), le dragon (effet 5) monte au-dessus des tours (plan très large).
- **14** l'arène devient blanche : silhouettes de la foule en contre-jour.
- **15** révélation : plan très large en plongée, l'ombre de Milo couvre toute la piste et monte sur les gradins (effet 6, d'abord à plat).
- **16** gros plan Milo qui comprend (`determine`), insert de son ombre qui ondule ; plan large qui montre la source (le dragon) et l'ombre.
- **17** échange de regards : la mère hoche la tête (gros plan tendre, `sourire`), Milo hoche la tête.
- **18** « je l'ai laissée sortir » : Milo ouvre la main, l'ombre se décolle du sol et se lève derrière lui (contre-plongée).
- **19** six yeux qui s'ouvrent au-dessus des gradins un par un, la foule recule et crie (plan large puis figurants).
- **20** la directrice debout sur le podium (gros plan, contre-plongée, parle), visage blême.
- **21** le dragon plonge (plan large), la gueule de l'ombre le gobe d'une bouchée (effet 7), toutes les flammes s'éteignent.
- **22** Côme (gros plan, `choque`, parle) recule.
- **23** « J'en ai deux. » gros plan Milo, épée de lumière dans une main, main d'ombre dans l'autre (plan tenu 1,5 s, très net).
- **24** double coup (effet 8) : coup de lumière, coup d'ombre, en même temps (de côté, 11-13 unités).
- **25** Côme traverse le mur de l'arène (plan large depuis l'extérieur : il sort à travers la pierre).
- **26** la mère se lève de sa chaise (effet 9) : insert de ses mains qui reviennent, son ombre qui reparaît au sol (plan tenu).
- **27** l'ombre géante se retourne vers Milo, six yeux, et un sourire blanc (contre-plongée vue par-dessus l'épaule de Milo,
  sans masquer son visage : Milo de 3/4 dans le champ).
- **28** l'Orbe (voix) : gros plan des six yeux et du sourire.
- **29** plan large de la ville au crépuscule : toutes les lumières s'éteignent en vague (effet 10) → noir avec six yeux → carton.

## Chaîne de fabrication (comme a25)
Voix `outils/voix_episode.py` (contrôle mlx-whisper) → `lignes.json`, `mots.json`, `bouche.json` ; copies dans `public/ep/a26/` ;
bruitages seuls (`feuille.py` + `compose.py` : feu, rugissement de dragon, gouttes de métal, foule, gong, mur qui éclate,
extinction en souffle grave) ; `src/t4/Finale.tsx` ; relecture en planches (`RelectureFinale`) et corrections avant le rendu final ;
rendu concurrency 1 ; `controle_images.py`, `brulures.py` ; carton ; loudnorm −14 ; **une seule piste audio stéréo**. Durée ≥ 61 s.
Notes dans `docs/episodes/a26-finale.md` + une ligne de renvoi dans le `CLAUDE.md` de l'essai.
