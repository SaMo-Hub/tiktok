# « On m'a payé un million pour larguer ma copine devant tout le monde » (cb01) — plan de fabrication v2 (21/12/2026)

Chaîne **Costard blanc** (`chaines/costard-blanc/`), premier épisode fabriqué. 9:16, 1080×1920, 30 i/s. Script validé : `script.json` (22 lignes, ~206 mots, voix `dorian` (narr + dorian), `romy`, `ines`). Sortie `out/t4/cb01/million-v1.mp4`, puis copie dans `chaines/costard-blanc/episodes/<AAAA-MM-JJ>-million/render.mp4` + `meta.json` (`pret_a_publier: false`, `etiquette_ia: false`, légende et couverture en bas de ce fichier). Ancien plan (35 plans, rythme lent) : `plan-fabrication-v1.md`, **remplacé**.

## À lire avant de coder (dans cet ordre)
1. **`docs/veille/2026-12-21-toromation-animation.md`** (racine de l'espace) : l'animation de la référence, mesurée. **Ses 17 « Règles à appliquer à notre épisode cb01 » font loi** pour le rythme, la caméra, les visages, les sous-titres, l'habillage, le son et la fin. Planches : `essais/style-toro/ref/animation/planches/`.
2. `docs/episodes/cb01-million.md` : lieux (`cbCafe`, `cbChambre`, `cbFete`, `cbRue`, `cbLimo`, repères `CB`, caméras sûres `orb()`/`tete()`, lumières `ECL_CB`), personnages (`TroupeCostard.ts`), objets (`ObjetsSoiree` de la bibliothèque, `ObjetsCostard.tsx`, `Limousine`), pièges, et section **Habillage** (`HabillageCostard.tsx` : `SousTitresKaraoke`, `PlanCam`, `Secousse`, `FlashBlanc`, `Aberration`, `Glitch`, `File`, `EcranTel`, `BullePensee`). Vues de référence déjà réglées : `out/t4/cb01/references/decors.jpg` (noms `cafe-1a`, `fete-11a-micro`, `limo-19`… dans `TestCostard`) : partir de ces cadrages.
3. `docs/personnages-t4.md` § 12 (visages = une image par expression, `exprToro()`, blanc des yeux `BlancYeux` + `etal.blanc`), le `CLAUDE.md` de l'essai (pièges), et `docs/retours-sacha.md` (sections 1-3 et « Nouvelle chaîne façon @Toromation »).
4. Un épisode t4 récent comme gabarit de structure (horloge `L()`/`M()`, plans datés, `Relecture…`, voix `outils/voix_episode.py`, sons `feuille.py` + `outils/musique/compose.py`) : `src/t4/CordeP1.tsx` (entrée `src/index-corde.tsx`) et `episodes/v09-corde-p1/`. Entrée de rendu à part : `src/index-cb01.tsx` (déjà créée pour les références : y ajouter les compositions `MillionCB` et `RelectureMillionCB`).

## Règles de Sacha (non négociables)
- **Corps `Perso4` habituel, seules les textures changent.** Lycéens (~16 ans) : limousine avec chauffeur, fête sans alcool. **Pas de baiser.**
- **La complicité Dorian-Romy ne se révèle qu'au plan 19** : avant, tout fait croire à une vraie trahison. Indices discrets seulement : collyre glissé dans le sac (6b), clin d'œil furtif (10b).
- **Rythme de la référence** : plan médian **0,7 s** (p25 0,55, p75 1,0), aucun plan > 2 s sauf un écran à lire ; **80 à 100 plans** ; même l'émotion se monte en champ-contrechamp de 0,4-1,1 s ; une coupe à chaque début de réplique ; sur une réplique forte, le dernier mot tombe sur le visage de celui qui écoute.
- **Caméra jamais fixe** : `PlanCam` sur chaque plan (zoom avant +15-25 % sur ~80 % des plans, arrière 5-10 % sur les larges et les écrans, roulis 3-6° sur la moitié, dérive 5-15 %) ; cadrer ~15 % plus large que voulu (recadrage de `PlanCam`) ; rendre la 3D à 1,25× si l'image s'adoucit.
- **Valeurs de plan** : ~50 % de visages, dont **5-10 % de très gros plans** (autorisés pour cette chaîne, seulement sur la rupture, les larmes et le retournement), 10-20 % de plans à deux, ~10 % de larges, ~10 % d'inserts, 10-15 % d'écrans de téléphone.
- **Visages** : expression changée en coupe sèche (1-2 changements par plan de visage, une nouvelle à chaque plan) ; seul celui qui parle bouge la bouche (3-4 formes, toutes les 2-3 images) ; celui qui écoute réagit du visage ; clignement de 3 images ~1 par plan > 1 s ; blanc des yeux pur.
- **Corps** : en dialogue, buste presque fixe, tête qui dérive ±5°, hochement de ~20° en 3 images sur les répliques courtes ; gestes amples et vifs (0,3-0,5 s) seulement dans l'action (course de Romy, chute du gâteau, sortie de Dorian). Personne n'est jamais statique (`vif`). En gros plan, aucun bras ni objet devant le visage ; micro tenu cadré de 3/4 du côté opposé à la main.
- **Sous-titres** `SousTitresKaraoke` : 1-3 mots, mot dit en jaune ; vert menthe pour l'argent (« MILLION », « CINQ CENT MILLE », « DEAL »), rouge pour la trahison (« C'EST FINI », « JE TE QUITTE », « JE MÉRITE MIEUX ») ; **mots choc** seuls et agrandis : « UN MILLION », « DEAL », « JE TE QUITTE », « CADEAU ».
- **Habillage** : coupe sèche par défaut ; sur 5-10 % des coupes, `FlashBlanc` ou `Aberration` ; `Glitch` de 2 images sur un mot choc ; `Secousse` (1-3 %) sur 15-25 % des plans (larsen, chute du gâteau, retournement). Flash plus franc que la démo (100 % sur 2 images) ; glitch plus marqué.
- **Son** : musique composée continue 8-10 dB sous la voix (tension feutrée, ton insolent), **2 à 5 coupures de 0,2-0,6 s** avant les répliques fortes (avant « Je te quitte », avant « Cinq cent mille chacun ? ») ; bruitages : liasses, mallette, larsen, foule qui chuchote puis silence, gâteau qui s'écrase, applaudissements seuls, portière de limousine, notes d'interface sur les écrans, basse sourde sur « Je te quitte ». Rires éventuels = voix de Sacha. Loudness finale ≈ −14 LUFS.
- **Fin** : réplique-chute de Dorian, puis **montage-récompense muet de 6-8 s** sur la musique remontée de 6-10 dB, sans carton ni question écrite.

## Plans (≈ 88). Notation : lieu · cadrage · jeu · habillage. Durées indicatives : elles suivent la voix.

**Ligne 1** « La pire ennemie de ma copine m'a proposé un million… pour la larguer devant tout le monde. » (accroche : voix à t = 0, sous-titre dès l'image 0, 5 plans)
- 1a café · mallette ouverte pleine de liasses, Inès derrière qui sourit avec son croc (vue `cafe-1a`, plus serrée) · **image choc** · `PlanCam` zoom avant franc
- 1b café · très gros plan des liasses, une liasse qui glisse · insert
- 1c café · Dorian, gros plan, blasé, regarde les billets (`cafe-1b-dorian`)
- 1d café · Inès, gros plan, sourcil levé (`cafe-2-ines`) · « larguer »
- 1e café · plan à deux large (`cafe-large`) : Dorian et Inès, la mallette entre eux · « devant tout le monde »

**Ligne 2** Inès « Demain soir, à sa fête. Au micro. Devant tout le monde. »
- 2a Inès parle, gros plan · 2b insert : son ongle pousse la mallette vers Dorian · 2c Inès, « Devant tout le monde », sourire · 2d Dorian écoute, visage neutre puis sourcil qui monte (dernier mot sur lui)

**Ligne 3** « Inès déteste Romy depuis le collège. Romy lui a piqué sa place de déléguée, sa meilleure amie… et moi. »
- 3a Inès, regard mauvais (`colere`) · 3b souvenir (étalonnage teinté, léger flou) : Romy avec une écharpe « DÉLÉGUÉE », Inès boude derrière · 3c souvenir : une copine quitte Inès pour Romy · 3d souvenir : Dorian part au bras de Romy, Inès seule · 3e retour café : Dorian hausse les épaules, `sourire_coin` · `FlashBlanc` à l'entrée et à la sortie du souvenir

**Ligne 4** « Romy, c'est ma copine depuis deux ans. »
- 4a chambre ou fête, Romy qui rit, gros plan · 4b Romy et Dorian, plan à deux, elle lui tire la joue · 4c photo de couple sur l'écran de verrouillage du téléphone de Dorian (`EcranTel`, ~0,6 s)

**Ligne 5** « J'ai regardé la mallette. J'ai regardé Inès. Et j'ai dit : deal. »
- 5a insert liasses · 5b Inès, attend, sourcils levés · 5c Dorian, très gros plan sur les yeux qui glissent vers la mallette · `BullePensee` « UN *MILLION*… » (0,8 s) · 5d poignée de main au-dessus de la mallette · mot choc « DEAL » vert + `Glitch` · 5e Inès ravie, rire silencieux (`sourire`)

**Ligne 6** « Le lendemain, je n'ai rien dit à Romy. Rien du tout. »
- 6a chambre, large : Romy à la coiffeuse, Dorian assis sur le lit · 6b **indice** : insert bref (0,5 s) de la main de Romy qui glisse le flacon de collyre dans son sac · 6c Dorian, gros plan, impassible · 6d Romy, de 3/4 dans le miroir peint, se met du rouge à lèvres

**Ligne 7** Romy « T'es bizarre ce soir, toi. » · 7a Romy se retourne, ajuste le col de Dorian, parle · 7b Dorian écoute, regard qui fuit (dernier mot sur lui)
**Ligne 8** Dorian « Moi ? Je suis toujours bizarre. » · 8a Dorian, `sourire_coin` · 8b Romy lève les yeux au ciel, sourire

**Ligne 9** « Sa fête. Cent invités. Un gâteau à trois étages, avec nos deux têtes dessus. Inès au premier rang… déjà en train de filmer. »
- 9a fête, large en grue (`fete-9a`) · arrière 7 % · 9b foule qui danse, boule à facettes · 9c banderole « JOYEUX ANNIVERSAIRE ROMY » · 9d gâteau (`fete-9b-gateau`), montée verticale · 9e très gros plan des deux figurines en sucre · 9f Inès au premier rang lève son téléphone (`fete-9c-ines`) · 9g `EcranTel` caméra REC qui filme l'estrade vide

**Ligne 10** « J'ai pris le micro. » · 10a Dorian monte sur l'estrade (pas, montée) · 10b **indice** : gros plan très bref de Dorian, clin d'œil (0,4 s), regard vers la salle · 10c il saisit le micro (`fete-10a-estrade`, de 3/4, côté opposé à la main) · `Secousse` + larsen
**Ligne 11** Dorian « Romy… c'est fini. Je te quitte. » · *coupure de musique 0,4 s avant « Romy »* · 11a Dorian au micro (`fete-11a-micro`) « Romy… » · 11b Romy au premier rang, sourire encore là · 11c Dorian « c'est fini » (rouge) · 11d Romy, sourire qui se fige · 11e **très gros plan** Dorian « Je te quitte » · mot choc rouge + `Aberration` + basse · 11f foule figée, silence · 11g **très gros plan** Romy, yeux grands ouverts (`choc`)
**Ligne 12** Romy « Quoi ?… Mais… pourquoi ? » · 12a Romy, larmes qui montent · 12b Dorian, impassible · 12c Romy « pourquoi ? », larmes (`pleurs`)
**Ligne 13** Dorian « T'as rien fait. C'est juste que… je mérite mieux. » · 13a Dorian « T'as rien fait » · 13b deux invitées se regardent, bouche ouverte (`choc`) · 13c Dorian « je mérite mieux » (rouge), mépris · 13d Romy, dernier mot sur elle, la lèvre qui tremble · 13e `EcranTel` REC d'Inès : Dorian au micro, Romy en larmes
**Ligne 14** « Elle a pleuré. Pas un peu : le mascara jusqu'au menton. Elle est partie en courant… et elle a emporté le gâteau avec elle. » · 14a **très gros plan** Romy, mascara noir qui coule · 14b Romy se retourne et court (geste vif) · 14c foule qui s'écarte · 14d Romy heurte la table du gâteau · 14e le gâteau bascule (`Secousse`, léger ralenti) · 14f les deux figurines en sucre tombent et se cassent, très gros plan · 14g Romy disparaît par la porte
**Ligne 15** « Inès applaudissait. Toute seule. » · 15a Inès applaudit, ravie · 15b foule qui se retourne vers elle, silence · 15c Inès, applaudissements qui ralentissent, sourire forcé
**Ligne 16** Inès « Un homme de parole. » · 16a Inès tend la mallette, parle · 16b Dorian, sans un mot
**Ligne 17** « J'ai pris la mallette. Et je suis parti sans me retourner. » · 17a insert : la main de Dorian saisit la poignée · 17b Dorian traverse la foule hostile, caméra qui recule devant lui · 17c regards furieux de deux figurants · 17d porte de la salle qui se referme
**Ligne 18** « Dehors, la limousine de mon père m'attendait. » · *coupure de musique 0,5 s* · 18a rue de nuit, limousine de 3/4 arrière, porte ouverte (`rue-18`) · 18b le chauffeur tient la porte (silhouette) · 18c Dorian monte, portière (bruitage)
**Ligne 19** Romy « Cinq cent mille chacun ? » · **retournement** · 19a intérieur (`limo-19`) : Romy sur la banquette, plus une larme, collyre entre deux doigts, sourire en coin · `FlashBlanc` 2 images à l'entrée · 19b **très gros plan** du collyre (le spectateur comprend les larmes) · 19c Romy « chacun ? » (vert)
**Ligne 20** Dorian « C'était le deal. » · 20a Dorian ouvre la mallette entre eux (`limo-20`) · 20b insert `obj-liasses` sous la lumière violette · 20c `EcranTel` virement : « 500 000 € → Romy ✓ », montant qui défile (preuve à l'écran, 2 plans de 0,5 s : saisie puis coche)
**Ligne 21** Romy « Et le « je mérite mieux »… t'étais obligé ? » · 21a Romy, regard en biais (`limo-21-romy`) · 21b Dorian, hochement (3 images)
**Ligne 22** Dorian « Ça, c'était cadeau. » · 22a **très gros plan** Dorian `sourire_coin` · mot choc « CADEAU » vert · coupe sèche sur la dernière syllabe

**Montage-récompense muet (6-8 s, musique remontée)** · M1 Romy et Dorian trinquent avec deux canettes de soda dans la limousine · M2 Romy fait voler des billets au-dessus d'elle en riant (sans son de rire) · M3 retour à la fête : Inès seule, regarde la vidéo de la rupture sur son téléphone, sourire satisfait · M4 la limousine démarre dans la rue de nuit, feux arrière · M5 très gros plan d'Inès qui ramasse la figurine cassée de Romy · fin sèche.

## Couverture et publication
- Couverture : 1a sans sous-titre (relecture `{"liste":[["1a",0.4]],"sansTexte":true}`), texte « 1 MILLION POUR LA LARGUER » ajouté à la publication.
- Légende : « Il l'a larguée devant tout le monde pour un million 💰 Qui est le vrai méchant ? 👇 #histoire #couple #animation #roblox #storytime ».

## Contrôles avant de rendre la main
- Voix : chaque ligne transcrite par mlx-whisper, refaire une prise ratée. Rythme : `outils/planche_rythme.py` + mesure de la durée médiane des plans (cible 0,7 s). Visages : `outils/brulures.py` (aucune image > 1 %), blanc des yeux ≥ 245. Sauts : `outils/sauts.py` puis `outils/triplets.py` sur chaque suspect. Images noires ou mosaïque : `outils/controle_images.py`.
- Planche de relecture (3 instants par plan) relue par le sous-agent `relecteur` ; corriger ; re-rendre.

## Ce que renvoie le fabricant
Chemin du mp4, planche de relecture, planche de rythme, nombre de plans et durée médiane mesurée, mesures brûlures / sauts / blanc des yeux, liste des écarts. Jamais le code ni les journaux.
