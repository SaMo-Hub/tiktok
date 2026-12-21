---
name: copier-style
description: Reproduire fidèlement le style visuel d'une vidéo ou d'un compte de référence (personnages, yeux, bouches, visages, cheveux, tenues, décors, lumière, effets, animation, caméra, rythme, sous-titres), en 3D Three.js, cubique façon Roblox, SVG 2D, low-poly ou autre. Méthode en briques mesurées et comparées une à une à la référence (yeux → bouche → visage → cheveux → tête → corps → tenue → personnage → décor → lumière → mouvement), assemblées puis ajustées, avec jalons de validation et version publiable dérivée. Utilise ce skill DÈS que Sacha veut copier, reproduire, imiter ou « faire pareil que » une vidéo, une chaîne ou un personnage, créer le style d'une nouvelle chaîne à partir d'un modèle, refaire des persos « comme X », ou dit qu'un rendu n'est « pas de la même qualité » que la référence, même sans le mot « style ». Pas pour écrire un script, ni pour analyser des chiffres (analyse-chaines), ni pour fabriquer un épisode dans un style déjà validé (agent fabricant).
---

# Copier un style de vidéo

Chaque copie passée (Toromation, The Black Orb, l'étalon pixel, Historically, TOI) a coûté des dizaines d'allers-retours avec Sacha, et presque toujours pour les mêmes raisons : dessiner de mémoire au lieu de regarder la vidéo, faire un personnage entier d'un coup, juger d'un coup d'œil sans chiffres, construire des images aplaties qu'on ne peut plus animer, refaire ce que la maison avait déjà validé, montrer trop tôt ou corriger un détail quand c'est la forme entière qui est fausse. Cette méthode supprime ces causes une par une. Elle est plus lente au départ et bien plus rapide au total.

Variables utilisées partout :

```bash
R=$(git rev-parse --show-toplevel)            # racine du dépôt TikTok
PY=$R/outils/python/.venv-qwen-tts/bin/python # numpy, scipy, PIL
S=$R/.claude/skills/copier-style/scripts      # outils de ce skill
```

## Les principes, et pourquoi

1. **La référence est la vidéo, jamais l'idée qu'on s'en fait.** Tout se juge côte à côte, au même cadrage, à la même taille. Un souvenir arrondit tout : « œil de chat », « yeux trop haut » et « bleu roi au lieu d'indigo » venaient de là.
2. **Mesurer avant de dessiner.** Position des yeux en % de la tête, épaisseur des traits à 1080 px, couleurs échantillonnées sur plusieurs plans, durée médiane des plans. Un chiffre se corrige en un tour ; une impression, en dix.
3. **Une brique à la fois, gelée avant d'assembler.** On construit un élément seul (un œil, une bouche, une coupe de cheveux), on le compare seul, on le fige. Assembler, c'est ensuite régler la place et l'échelle, pas redessiner. Si un défaut apparaît à l'assemblage, on revient à la brique en cause.
4. **Construire pour animer.** Calques vectoriels nommés et empilés, un dessin de base par élément et ses variantes par paramètres. Jamais de déformation de pixels sur une image aplatie, jamais de vectorisation automatique (potrace a donné des trous et des taches), jamais d'image IA. Pas peur des SVG à des centaines de points : la finesse vient de là.
5. **Regarder vraiment, à chaque tour.** Chaque version produit une planche comparée (`comparer.py`) et une liste écrite d'écarts, du plus visible au moins visible. « Essaie de tout le temps regarder ce que tu fais » est le retour le plus cher de l'historique.
6. **Étude copiée ≠ vidéo publiée.** L'étude copie au plus près pour viser la qualité ; elle ne se publie jamais. La version publiée garde le style et change la signature (yeux, couleurs, accessoires, noms, histoire). Risque n° 1 du projet : être classé « inauthentique ».
7. **Garder le cadre de la maison.** Ce qui est déjà validé (corps `Perso4` t4, yeux de Sacha, voix, règles de `docs/retours-sacha.md`) reste, sauf demande explicite. Un « nouveau style » change les visages et les textures, pas le format du corps : refaire le corps dans Blender a été jugé « vraiment horrible ».

## Vue d'ensemble

| Étape | Produit | Jalon Sacha |
|---|---|---|
| 0. Cadrer | 5 lignes : quoi, pour quelle chaîne, étude ou version directe, moteur | question seulement si c'est ambigu |
| 1. Corpus | `ref/` : vidéos, plans, images pleine résolution, `choix.json` | |
| 2. Bible du style | `STYLE.md` mesuré (modèle : `assets/STYLE-modele.md`) | |
| 3. Gabarits | références alignées par famille de briques | |
| 4. Briques du personnage | œil → sourcils → bouche → **visage** → tête → cheveux → **tête complète** → corps → tenue → **personnage** | **J1** visages, **J2** fiche de tous les persos |
| 5. Décor, lumière, effets | éléments → plan témoin fixe au cadrage de la référence | **J3** 2-3 plans fixes témoins |
| 6. Mouvement | animation, caméra, montage, habillage, rythme du son | **J4** séquence témoin de 5-10 s côte à côte |
| 7. Version publiable | signature changée, même qualité | validée avec J2 ou après |
| 8. Capitaliser | guide « nouveau perso d'une passe », briques en bibliothèque | |

L'étendue dépend de la demande : « les mêmes persos » s'arrête après l'étape 4 puis 7 ; « tout le style » va jusqu'à 6. Ne pas lancer décors ou vidéo avant que les personnages soient validés (règle de Sacha, style Historically).

## 0. Cadrer

Lire d'abord `docs/retours-sacha.md` (sections 1 à 4) et le `CLAUDE.md` de l'essai ou de la chaîne visée. Puis écrire, pour soi, cinq lignes : la référence (comptes, vidéos), ce qu'on copie (persos seuls ? tout ?), la chaîne de destination, étude d'abord ou version directe, le moteur cible (voir `references/outils.md`) et ce qu'on reprend du kit maison. Ne poser une question à Sacha que si une de ces lignes est vraiment indécidable : un mot ambigu (« plat » voulait dire « manque de dessin », pas « manque de relief ») coûte plus cher qu'une question.

Le travail se range dans `essais/style-<nom>/` (lien `.claude/settings.json` et `.claude/agents` comme les autres essais), avec `CLAUDE.md`, `STYLE.md`, `ref/`, `briques/`, `planches/`, `journal.csv`, `RETOURS.md`.

## 1. Corpus de référence

```bash
$PY -I $S/refs.py ref <url ou fichier> [...]        # télécharge, découpe en plans, image du milieu de chaque plan, planche contact
$PY -I $S/refs.py ref --instants <id> 12.4 13.07    # images précises en pleine résolution
$PY -I $S/refs.py ref --dense <id> 4.0 5.5          # toutes les images d'un mouvement
```

5 à 10 vidéos récentes du même compte, pas une seule : une image unique ment sur la couleur, la lumière et la pose. Pour chaque personnage : face, trois-quarts, profil, dos, un gros plan par expression, des mains. Puis décors, effets, plans larges. Le choix se fixe dans `ref/choix.json` (personnage, expression, vidéo, instant, zone), pour que chaque session reparte des mêmes images. Détails : `references/corpus-et-bible.md`.

## 2. Bible du style

Copier `assets/STYLE-modele.md` en `STYLE.md` et le remplir **avec des mesures** : palette (`palette.py` sur plusieurs plans), proportions, positions et tailles relevées sur les images alignées, contraste (`essais/style-roblox/outils/contraste.py`), rythme et caméra (`docs/veille/outils/analyse_videos.py`, `camera.py`). Sa première section dit **les 5 traits sans lesquels ce n'est plus le style** : on les vérifie à chaque jalon. Sa dernière dit **ce qu'on ne copie pas** (signature du créateur).

## 3. Gabarits

Chaque famille de briques a son gabarit fixe, et toutes ses références y sont remises par `aligner.py` (deux points repères, similitude) : visages sur 1024 × 1024 avec les yeux en (312, 440) et (712, 440), têtes par sommet du crâne et menton, corps par sommet et pieds, décors par l'horizon. Nos rendus sortent sur le même gabarit : c'est ce qui rend la superposition à 50 % et les contours lisibles.

## 4. Les briques du personnage, une par une

Ordre, et pourquoi cet ordre : chaque brique ne dépend que des précédentes ; l'œil porte le caractère (« la forme de l'œil fait le caractère, pas l'iris ») ; le visage se cale avant les cheveux, qui cachent front et sourcils et masqueraient une erreur ; la tenue vient après le corps qui la porte.

1. **Œil de base**, un par personnage, en calques (blanc, iris, pupille, reflets, masse de cils, pli, trait bas). Ses expressions sont des **paramètres** (fermeture, pente, courbure, montée), jamais un œil redessiné.
2. **Sourcils** (forme, épaisseur, place, pente par expression).
3. **Bouche** : le jeu de la référence (neutre, sourire, ouverte, cri, moue) et, si les persos parlent, les formes de parole.
4. **Visage = yeux + sourcils + bouche** sur la peau en aplat : on règle seulement les positions et échelles, en % de la tête. → **J1 : une planche de tous les visages, référence | nous | superposition.**
5. **Forme de tête** et peau (silhouette, rondeur, couleur mesurée).
6. **Cheveux seuls**, sous 4 angles (face, 3/4, profil, dos), en mèches construites.
7. **Tête complète = visage + cheveux** : frange contre sourcils, ligne du front, oreilles ; gros plans sous 3 angles (c'est là que lunettes, barbes et moustaches se révèlent fausses).
8. **Corps** : cotes du kit maison si le style s'y prête, sinon proportions relevées.
9. **Tenue pièce par pièce**, de l'intérieur vers l'extérieur ; pièces extérieures (col, écharpe, cape) qui épousent cou et épaules.
10. **Personnage complet** : fiche face, 3/4, profil, dos, gros plan, pose d'action, en lumière neutre puis en lumière de scène. → **J2 : une seule grande fiche avec tous les personnages, référence à côté.**
11. **Jeu** : toutes les expressions, bouche qui parle, clignement, gestes, respiration.

Ce que chaque brique mesure, comment la construire et les erreurs déjà commises : `references/personnage.md`.

## La boucle d'une brique

1. **Relever** : références choisies et alignées, mesures écrites (position, taille, épaisseur, couleurs).
2. **Construire** avec l'outil adapté, en calques nommés, dans `briques/<brique>/vN/`.
3. **Comparer** : `$PY -I $S/comparer.py -o planches/<brique>-vN.jpg <ref> <nous> [...] --zoom x,y,l,h --petit 0.25 --journal journal.csv --nom <brique>-vN`. Plusieurs paires (angles, expressions) dans la même planche.
4. **Lister les écarts par écrit**, chiffrés et classés (« pupille 14 px trop haute », « masse de cils 30 % trop fine », « luminosité +8 % »). Les tours intermédiaires se relisent par l'agent `relecteur` (contexte neuf, la session principale n'ouvre pas chaque planche) ; la planche finale de la brique, la session principale la regarde elle-même.
5. **Corriger le plus visible d'abord**, puis recomparer.

**Sortie** : plus aucun écart visible dans la superposition ni à la taille téléphone (`--petit`), et les écarts restants sont écrits et assumés. **Trois tours sans progrès net** (chiffres du journal et œil) : la forme est fausse, pas son réglage ; revenir au relevé et changer de construction plutôt que de retoucher. **Gel** : la version validée reste dans son dossier `vN`, ses rendus gardent leur empreinte (`md5`) ; une brique gelée ne change plus que par ses paramètres, et on vérifie que les autres personnages n'ont pas bougé au pixel.

## 5. Décors, lumière, effets

Décor élément par élément, puis un **plan témoin** : un plan précis de la référence refait au même cadrage, avec un personnage pour juger l'échelle. Le décor passe avant la lumière ; la lumière se cale sur les chiffres de contraste de la référence ; chaque effet se fait sur un banc comparé à la référence avant d'entrer dans un épisode. → **J3 : 2 ou 3 plans fixes témoins côte à côte.** Détails : `references/decors-lumiere-effets.md`.

## 6. Mouvement : animation, caméra, montage, habillage

Une image fixe ne dit rien du timing. Mesurer sur la référence : images par pose, amortis, respiration, cadence de la bouche et des clignements, durée médiane des plans, part de gros plans, zooms, roulis, secousses, transitions, sous-titres (police, taille, contour, position), pauses de la voix et place de la musique. Puis refaire **une séquence témoin de 5 à 10 s plan pour plan** et la juger en `cote_a_cote.py` (ralenti 0,5 pour compter les poses) et avec les contrôles de sauts. → **J4 : la séquence témoin côte à côte.** Détails : `references/mouvement.md`.

## 7. Version publiable

Même style, même qualité, signature changée : forme ou couleur d'iris, reflet, sourcil, grain de beauté, couleurs de tenue, accessoire, coiffure, noms. On ne modifie jamais les données de l'étude : la version publiable en est une copie (Toro : `persos.py` intact, `persos_chaine.py` dérivé), et on vérifie après chaque changement de moteur que l'étude n'a pas bougé. Aucun logo, aucun personnage ni lieu signature du créateur copié, aucune vidéo d'étude publiée.

## 8. Capitaliser

À la fin, écrire dans le `CLAUDE.md` de l'essai les commandes, les gabarits et les pièges ; écrire un guide « créer un nouveau personnage dans ce style d'une seule passe » (comme `essais/style-roblox/docs/personnages-t4.md`) : les prochains persos ne doivent plus demander d'itérations. Les briques génériques (effets, matières, animations) vont dans `bibliotheque/` (règles : `bibliotheque/README.md`). Chaque retour de Sacha va le jour même dans `docs/retours-sacha.md`.

## Jalons et échanges avec Sacha

- Entre deux jalons, **itérer seul** : Sacha veut « de base, un très bon résultat », pas un avis à chaque étape. Ne jamais lui montrer une brique qui n'a pas passé sa propre comparaison.
- À un jalon : **une seule planche** (référence à gauche, nous à droite), chemin absolu complet, ouvert avec `open`, et un résumé de 3 à 5 lignes avec les écarts restants assumés. Jamais de page Artifact ni de « proto » : il regarde souvent sur son téléphone.
- Une correction demandée se livre dès qu'elle est faite et vérifiée ; les défauts plus anciens qu'il n'a pas signalés se listent, sans enchaîner d'autres passes.
- Un retour qu'il a déjà donné ne doit jamais revenir : relire `docs/retours-sacha.md` et le `RETOURS.md` de l'essai avant chaque brique.

## Contexte et délégation

Une copie de style remplit vite le contexte d'images, et « tu as trop de contexte, tu fais n'importe quoi » est arrivé. Donc :
- La session principale cadre, écrit la bible, fait les relevés, écrit les briefs et juge la planche finale de chaque brique.
- Une brique délicate (œil de base, cheveux, visage assemblé, décor de référence) se confie à un sous-agent neuf sur Opus ; le travail répétitif (déclinaisons d'expressions, exports, planches, intégration au kit) à l'agent `fabricant` (Sonnet). Le brief contient les chemins des références alignées, les mesures écrites, la construction exigée, le critère de sortie, la commande `comparer.py`, et demande en retour les chemins des planches, les chiffres du journal et la liste des écarts, jamais le code.
- Ne pas rouvrir une planche inchangée.

## Avant de montrer quoi que ce soit

- [ ] Comparé à la référence au même cadrage, superposition et taille téléphone regardées
- [ ] Les 5 traits de `STYLE.md` présents
- [ ] Gros plans sous plusieurs angles : rien qui traverse (lunettes, barbe, capuche, mèches), rien devant le visage
- [ ] Couleurs mesurées, pas devinées ; ni visage brûlé ni visage noir à contre-jour
- [ ] Calques nommés, variantes par paramètres, aucune image aplatie déformée
- [ ] Pour du mouvement : contrôles de sauts à zéro suspect, relecture à 4 images/s au moins
- [ ] Rien de la signature du créateur dans ce qui sera publié
