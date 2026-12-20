# « La flamme blanche » partie 4 — « La foudre » (a25) — plan de fabrication v1 (17/12/2026)

Suite directe de a24 (`src/t4/Tournoi.tsx` = gabarit le plus récent, à lire en entier, ainsi que `ObjetsTournoi.tsx`,
`EpeeLumiere.tsx`, `Anim4.ts` et la section a24 / a24 v4-v5 du `CLAUDE.md` de l'essai). Script `script.json` (28 lignes,
texte source `../serie-flamme-blanche.md` § Épisode 4). Composition `Foudre` + `RelectureFoudre` dans `src/t4/Foudre.tsx`,
objets nouveaux dans `src/t4/ObjetsFoudre.tsx`. Sortie `out/t4/flamme4/foudre-p4-v1.mp4`, 9:16, 1080×1920, 30 i/s, ~70 s
+ carton « À SUIVRE… / PARTIE 5 / LA FINALE » (`CartonFin`, fond = un plan où aucun visage n'est sous le texte).
**Pas de musique** (voix + bruitages seuls) : Sacha ajoute un son TikTok à la publication.

Décision de Sacha (17/12/2026) : **pas de validation intermédiaire** des personnages ni des décors. Tout se fait d'une traite ;
la session principale relit la planche finale.

## Règles tirées des retours sur a22-a24 (à appliquer dès le premier jet)
- **Personnages vivants** : jamais un perso rigide dont seuls les bras bougent. Couche vivante partout (`propsVif`, `vif` ≥ 1,3,
  `VIF.corps` pendant un geste de bras), gestes de corps entier, poids qui passe d'une jambe à l'autre, foule en `vague`.
- **Un combat = une simulation continue en temps absolu** (comme `CombatTerre` / `CombatEau`) : positions = somme de déplacements,
  poses = une seule suite `cles(t, …)`, les plans ne font que filmer. Rien ne saute à une coupe.
- **Rythme** : un plan par membre de phrase dans l'action (~0,5-1,1 s), 3-7 s tenues seulement dans l'émotion ; caméra déjà en
  mouvement à la 1re image, geste lancé 0,1-0,3 s avant la coupe. Aucun plan qui s'installe.
- **Plans clés lisibles sans le son** : plan large net + insert serré, sujet au centre, rien de flou au premier plan.
- La mère filmée comme a22-a24 (caméra du côté opposé à la bougie, visage net, jamais la main devant le visage).
- Frange de Milo : caméra à hauteur d'yeux ou un peu en dessous. Effets en main sous le menton, jamais devant le visage.
- Arène de jour : `SOL_PLUS`/`SOL_MOINS`/`SOL_HAUT` comme a24 ; caméra d'arène |x| ≲ 16 près de z = −36.
- Clamper tout shader maison (NaN → image noire), contrôler le rendu complet avec `controle_images.py`.

## Distribution
Milo (`MILO`, épée `EpeeLumiere` variante `etoile`), Zéphine (`ZEPHINE`, foudre améthyste, `lancerFoudre`, `courseFoudre`),
Côme (`COME`) et ses amis en tribune puis seul dans le couloir, la directrice (loge, puis à la chaumière), deux gardes
(`GARDE4_A`, `GARDE4_B`), la mère (`fantome` : ce jour, bras entiers transparents, puis presque tout le corps sauf le visage),
l'Orbe/l'ombre de Milo (six yeux, `OmbreRieuse`/`Ombre5`), foule de 20 000 (`LieuArene`, `vague`).

## Effets nouveaux (`ObjetsFoudre.tsx`, additifs, a22-a24 inchangés)
1. **Blitz de Zéphine** : Zéphine devient un trait de foudre améthyste (silhouette qui se dissout en arc, `courseFoudre`),
   réapparaît à un autre point de l'arène en 1-2 images, frappe, repart ; traînées d'éclairs ramifiés qui restent 0,15 s,
   marques brûlées en étoile sur le sable aux points d'impact (elles s'accumulent : à la fin du blitz, le sol en est couvert).
2. **Impacts sur Milo** : éclat blanc-violet sur la partie touchée (dos, visage, jambes), recul (`encaisse`), étincelles,
   petite fumée sur la tunique.
3. **Ombre qui se lève** : l'ombre de Milo au sol se décolle et monte en silhouette noire verticale derrière lui (`Perso4
   silhouette` agrandi + six yeux), des vrilles noires qui tirent vers le haut ; la main de Milo plantée dans le sable fait
   une onde de lumière qui la plaque de nouveau au sol (elle redescend en se tordant).
4. **Cent torches** : couronne de torches sur le bord de la piste (`Feu5` ou `Lanterne`), à ajouter dans `LieuArene` par une
   prop additive (`torches: n`). Plan large en plongée qui révèle le cercle de feu.
5. **Saut de lumière** : Milo se dissout en filet de lumière blanc-or (grains + ruban additif comme `TraineeEpee`), file dans
   une flamme de torche (la flamme vire au blanc et grandit), ressort d'une autre torche ; enchaînement de torches en
   accéléré, sillages qui dessinent des cordes à travers l'arène (lisible en plan large de haut).
6. **Éclair brisé comme du verre** : l'arc de foudre de Zéphine se fige à l'impact de la lame, se fend en éclats anguleux
   violets translucides qui tombent et s'éteignent (bruitage verre, réutiliser `verre`).
7. **Couloir sous l'arène** : lieu nouveau, voûte de pierre, deux torches murales, grille au fond, sable qui tombe du
   plafond (l'arène au-dessus) — sombre, chaud, Côme adossé au mur dans le contre-jour d'une torche.
8. **Porte enfoncée** : la porte de la chaumière (`LieuChaumiere`) vole en éclats vers l'intérieur (planches, poussière,
   lumière de torches des gardes qui entre), chaînes aux poignets de Milo (maillons simples low-poly).
9. **Mère « jusqu'aux épaules »** : `fantome` étendu (`long` grand, + torse en option additive `torse: k`) ; ligne 23 =
   on ne voit presque plus que son visage (corps à ~0,15 d'opacité, liseré bleuté).

## Plans (n → ligne ; viser ~70 plans)
- **0** « Dans ce monde, la foudre ne frappe jamais deux fois. » — orage nocturne sur la ville, un éclair tombe sur la tour ;
  « Zéphine, si. Cent fois par seconde. » — rafale : Zéphine debout sous la pluie, des éclairs lui tombent dessus en
  boucle sans la toucher, sourire en coin, yeux améthyste qui brillent (plans de 0,4 s).
- **1** chaumière, matin : la mère assise, ses deux bras entiers transparents jusqu'aux épaules (effet 9), elle sourit
  quand même ; insert Milo qui serre son épaule. « deux combats » : Milo attache sa ceinture, `determine`.
- **2** tunnel de l'arène, contre-jour, Zéphine entre en marchant (`marcheFiere`), petits éclairs entre ses doigts,
  sourire ; la foule se lève (`vague`), bannières violettes. Contrechamp Milo, `tendu`.
- **3** gong (insert, `Gong`), puis Zéphine… disparue : un trait de foudre et un trou noirci dans le sable à sa place ;
  Milo tourne la tête, `surpris`.
- **4** trois impacts sur trois membres de phrase : dans le dos (Milo projeté en avant), au visage (tête rejetée,
  caméra de 3/4 face), dans les jambes (il trébuche) ; entre chaque, Zéphine visible 1-2 images à un autre endroit.
- **5** plan large de haut : traits de foudre de partout, Milo au centre qui frappe le vide avec son épée (coups qui
  traversent l'air là où elle était), marques brûlées qui s'accumulent.
- **6** dixième impact : Milo tombe à genoux (`tombeGenoux`), épée qui vacille, fumée sur l'épaule ; Zéphine immobile à
  5 m, elle ne transpire même pas.
- **7** l'Orbe : gros plan de l'ombre de Milo au sol, six yeux qui s'ouvrent ; voix « Elle va te tuer. Laisse-moi faire. »
- **8** l'ombre se lève derrière Milo (effet 3), plus grande que lui ; la directrice dans sa loge se penche, les yeux
  plissés ; Côme dans la tribune se lève à moitié.
- **9** « Non. » gros plan Milo ; insert : sa main plantée dans le sable, onde de lumière ; l'ombre redescend et se colle
  au sol. La directrice se rassoit, méfiante.
- **10** « Puis j'ai compris. » Milo lève les yeux ; insert Zéphine qui file (trait violet) ; puis rayon de soleil qui
  traverse l'image (comparaison : la lumière dépasse l'éclair, deux traits côte à côte, le blanc gagne).
- **11** plongée qui révèle les cent torches autour de la piste (effet 4), travelling circulaire ; insert d'une flamme.
- **12** Milo plonge dans la première torche (effet 5) : il se dissout, la flamme blanchit ; il ressort d'une autre ;
  plan large : cordes de lumière qui traversent l'arène, plus vite que les traits violets.
- **13** champ / contrechamp rapide sur chaque membre : éclair à gauche → Milo à droite ; éclair à droite → Milo au-dessus
  (contre-plongée, Milo qui sort d'une flamme en l'air, épée levée, soleil derrière).
- **14** gros plan Zéphine, sourire qui tombe, `peur`, yeux qui cherchent ; éclairs qui crépitent mal autour d'elle.
- **15** « Un seul coup. » Milo tombe du ciel, coup `coupLame` vertical ; « Ma lame. » insert lame ; « Son éclair s'est brisé
  comme du verre. » effet 6 en plan large puis insert des éclats qui tombent au ralenti.
- **16** Zéphine assise dans le sable, cheveux en bataille, lent sourire (`sourire`) ; Milo debout, épée baissée.
- **17** Zéphine parle (bouche qui bouge sur la phrase dite par le narrateur), gros plan, `joie` ; Milo lui tend la main.
- **18** foule debout, ola, banderoles « MILO » improvisées (canvas en français), plan large puis figurants qui crient.
- **19** Côme dans la tribune, il ne rit plus, mâchoire serrée, ses amis s'écartent ; une petite flamme écrasée dans son poing.
- **20** soir, couloir sous l'arène (effet 7), Milo marche ; Côme sort de l'ombre derrière une torche.
- **21** Côme (gros plan, `mepris`, voix `parle`) : « Je sais ce qu'il y a dans ton ombre. » — insert de l'ombre de Milo sur
  le mur qui frissonne — « Je l'ai sentie sous la mienne. »
- **22** Côme s'approche, flamme bleue dans la paume sous le menton ; « Sinon, je dis tout à la directrice. »
- **23** insert mère (effet 9) : seul son visage, le corps presque invisible, à la bougie ; visage de Milo dans le couloir.
- **24** « Et j'ai dit non. » Milo passe devant Côme sans s'arrêter (plan tenu 1,5 s, Côme qui se retourne).
- **25** chaumière, nuit : la porte vole en éclats (effet 8), gardes avec torches, Milo se dresse devant le lit de sa mère.
- **26** la directrice entre derrière les gardes, contre-plongée, voix « Enchaînez-le. Il ne verra pas la finale. » ;
  insert chaînes qui claquent sur les poignets de Milo ; la mère tend un bras transparent.
- **27** « Côme allait gagner sans combattre. » Côme dans l'arène vide au matin, seul sur le podium, sourire ;
  « Et ma mère avait jusqu'au coucher du soleil. » soleil qui descend derrière les tours (accéléré, ombres qui s'allongent)
  → noir → carton.

## Chaîne de fabrication (comme a24)
Voix `outils/voix_episode.py` (contrôle mlx-whisper, vérifier la prise brute du cache) → `lignes.json`, `mots.json`,
`bouche.json` ; copies dans `public/ep/a25/` ; bruitages seuls (`feuille.py` + `compose.py`, réutiliser `gong`, `verre`,
`claps`, éclairs/foudre, foule, `bois` pour la porte, chaînes) ; `src/t4/Foudre.tsx` ; relecture en planches
(`RelectureFoudre`, `relecture_liste.py`) ; rendu concurrency 1 (par morceaux si besoin) ; `controle_images.py`,
`brulures.py` ; carton ; loudnorm −14 ; **une seule piste audio stéréo** (`ffprobe`). Durée totale ≥ 61 s.
