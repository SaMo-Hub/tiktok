# « On m'a payé un million pour larguer ma copine devant tout le monde » (cb01) — plan de fabrication v1 (21/12/2026)

Chaîne **Costard blanc** (`chaines/costard-blanc/`), épisode cb01, ~60-65 s, 9:16, 1080×1920, 30 i/s. Script validé par Sacha : `script.json` (22 lignes, ~206 mots) ; texte et images : `chaines/costard-blanc/scripts/02-million-pour-tromper.md`. Sortie `out/t4/cb01/million-v1.mp4`, puis copie dans `chaines/costard-blanc/episodes/<AAAA-MM-JJ>-million/render.mp4` + `meta.json` (`pret_a_publier: false`, `etiquette_ia: false`).

## Règles de Sacha qui s'appliquent (à lire aussi : `docs/retours-sacha.md`, section « Nouvelle chaîne façon @Toromation » et sections 1-3)
- **Corps `Perso4` t4 habituel, seules les textures changent** ; aucun modèle Blender pour les personnages.
- Personnages : `src/t4/TroupeToro.ts` (« toro » = Dorian, « mia » = Romy, « jade » = Inès dans le code ; ces noms de code ne s'affichent jamais). Visages : `public/visages-toro/v3/<perso>/<expr>.png` (une expression = une image). Fiche validée : `out/t4/toro/fiche.jpg`, `comparaison.jpg`, `bouches-toro.jpg`. Doc : `docs/personnages-t4.md` § 12.
- Ce sont des **lycéens (~16 ans)** : personne ne conduit (limousine avec chauffeur), décors de fête d'anniversaire d'ado (pas de bar ni d'alcool).
- **La complicité Dorian-Romy ne se voit qu'au plan final** : avant, tout doit faire croire à une vraie trahison. Seuls indices : le collyre glissé dans le sac (plan 6b) et le clin d'œil furtif (plan 10b), discrets.
- **Pas de baiser.** Personne n'est jamais statique (couche vivante `vif`, gestes sur chaque réplique, caméra en mouvement dès la 1re image) ; en gros plan aucun bras ni mèche devant le visage ; blanc des yeux blanc ; vérifier sauts de pose (`outils/sauts.py`) et brûlures (`outils/brulures.py`) avant de montrer.
- Rythme : un plan par membre de phrase dans l'action (~1 s), on tient 2-3 s sur l'émotion (rupture, larmes, retournement). Sous-titres : Outfit Black, comme les autres épisodes t4.
- Son : voix (Dorian narre), bruitages (larsen, foule qui chuchote, gâteau qui tombe, applaudissements seuls, portière, liasses), musique composée discrète (`outils/musique/compose.py`, ambiance tension feutrée puis cut net au micro ; baisser, pas couper, sauf le silence voulu après « Je te quitte »). Rires éventuels de la foule : voix de Sacha uniquement (règle racine).
- Voix : `script.json` → `voix_commune` (narr et dorian = `dorian`, `romy`, `ines`, toutes dans `assets/voix/`, clonées telles quelles). Contrôle mot à mot par mlx-whisper.

## Références à fabriquer d'abord (phase A, faite par une session Opus séparée, livrées dans `out/t4/cb01/references/`)
- Tenues définitives : Romy en tenue de fête (robe ou ensemble clair, son bracelet de perles), Inès chic et snob (couleur sombre, bijoux dorés), Dorian = costume blanc validé. Figurants lycéens de fête (`figurant()` adapté, tenues de soirée simples).
- Lieux : **café chic** (table, banquettes, baie vitrée de jour) ; **chambre de Romy** (coiffeuse avec miroir, lumière chaude du soir) ; **salle de fête** (guirlandes, ballons, petite estrade avec pied de micro, table au gâteau, ~40 figurants visibles, lumière de fête colorée) ; **rue de nuit devant la salle** avec **limousine noire** (et l'intérieur : banquette arrière, lumière d'ambiance).
- Objets : mallette ouverte pleine de liasses (et fermée), flacon de collyre, micro sur pied, téléphone (Inès filme), gâteau à trois étages avec figurines Dorian et Romy en sucre (qui tombent), sac à main de Romy.

## Plans (phase B : fabricant)

| Plan | Ligne | Image | Caméra / jeu |
|---|---|---|---|
| 1a | 1 « La pire ennemie… » | **Image choc** : mallette ouverte pleine de liasses sur la table du café, Inès derrière (sourire en coin, croc), Dorian face à elle de 3/4 dos. Texte incrusté « 1 000 000 € » | travelling avant lent sur la mallette dès l'image 0 |
| 1b | 1 « …devant tout le monde » | Dorian, gros plan, blasé, regarde les billets | léger panoramique |
| 2 | 2 Inès | Inès pousse la mallette du bout des doigts, parle (`parle`), sourire narquois | contrechamp sur Inès |
| 3a | 3 « déteste Romy depuis le collège » | Inès, regard mauvais | rapide |
| 3b | « sa place de déléguée » | vignette souvenir : Romy avec une écharpe « DÉLÉGUÉE », Inès boude derrière | cadre un peu flou/teinté souvenir |
| 3c | « sa meilleure amie » | une copine qui quitte la table d'Inès pour rejoindre Romy | idem |
| 3d | « …et moi » | Dorian qui part au bras de Romy, Inès seule | idem |
| 4 | 4 « Romy, c'est ma copine… » | Romy qui rit, gros plan (expression `sourire`) | caméra qui tourne doucement autour |
| 5a | 5 « la mallette » | gros plan des liasses | insert |
| 5b | « Inès » | Inès, sourcils levés, attend | |
| 5c | « deal » | poignée de main au-dessus de la mallette ; Inès ravie | coupe sèche sur « deal » |
| 6a | 6 « je n'ai rien dit » | chambre : Romy se prépare devant le miroir, Dorian assis derrière, neutre | |
| 6b | « Rien du tout » | **indice** : Romy glisse un petit flacon de collyre dans son sac, sans s'attarder | insert bref (0,6 s) sur la main |
| 7 | 7 Romy | Romy ajuste le col de Dorian, sourcil levé | champ |
| 8 | 8 Dorian | Dorian, coin de bouche relevé (bouche `sourire_coin`) | contrechamp |
| 9a | 9 « Sa fête. Cent invités » | plan large de la salle de fête, foule, ballons | grue qui descend |
| 9b | « gâteau… nos deux têtes » | gâteau à 3 étages avec figurines Dorian/Romy | travelling vertical |
| 9c | « Inès au premier rang… filmer » | Inès lève son téléphone, écran allumé | |
| 10a | 10 « J'ai pris le micro » | Dorian monte sur l'estrade, prend le micro | contre-plongée |
| 10b | (fin de la ligne) | **indice** : clin d'œil furtif de Dorian vers Romy (expression `clin`, 0,4 s), Romy hors champ | gros plan très bref |
| 11a | 11 « Romy… » | Dorian au micro, grave | larsen au début du plan |
| 11b | « c'est fini. Je te quitte. » | Romy, sourire qui se fige ; derrière, invités figés ; la musique s'arrête net | lent zoom avant sur Romy |
| 12 | 12 Romy | Romy, yeux pleins de larmes (`choc` puis `pleurs`) | gros plan, tient 2 s |
| 13a | 13 « T'as rien fait » | Dorian, glacial | |
| 13b | « je mérite mieux » | invités qui retiennent leur souffle (deux-trois visages `choc`) | panoramique sur la foule |
| 14a | 14 « Elle a pleuré… mascara » | Romy en larmes (larmes noires de mascara sur les joues) | gros plan |
| 14b | « partie en courant » | Romy s'enfuit, bouscule la table du gâteau | plan large, caméra qui suit |
| 14c | « emporté le gâteau » | le gâteau bascule, les deux figurines tombent par terre et se cassent | insert, ralenti léger |
| 15 | 15 « Inès applaudissait… » | Inès applaudit seule, dans le silence, invités qui la fixent | plan moyen, foule floue autour |
| 16 | 16 Inès | Inès tend la mallette à Dorian, « Un homme de parole » | |
| 17a | 17 « J'ai pris la mallette » | main de Dorian qui saisit la poignée | insert |
| 17b | « sans me retourner » | Dorian traverse la foule hostile, mallette à la main, vers la sortie | caméra qui recule devant lui |
| 18 | 18 « la limousine » | rue de nuit, limousine noire devant la salle, porte arrière ouverte, Dorian y monte | plan large |
| 19 | 19 Romy | **retournement** : intérieur limousine, Romy sur la banquette, plus une larme, flacon de collyre entre deux doigts, sourire en coin | révélation : la caméra glisse de Dorian vers Romy |
| 20 | 20 Dorian | Dorian pose la mallette entre eux, l'ouvre ; reflets des billets sur leurs visages | |
| 21 | 21 Romy | Romy, regard en biais, sourcil levé | |
| 22 | 22 Dorian | gros plan de Dorian, narquois (`sourire_coin`) ; coupe sèche | fin sur la dernière syllabe (+0,3 s), pas de carton |

Couverture : plan 1a sans sous-titre (`RelectureX {"liste":[["1a",0.5]],"sansTexte":true}`), texte « 1 MILLION POUR LA LARGUER » ajouté à la publication.
Légende : « Il l'a larguée devant tout le monde pour un million 💰 Qui est le vrai méchant ? 👇 #histoire #couple #animation #roblox #storytime ».

## Ce que renvoie le fabricant
Planche de relecture (3 instants par plan) + planche de rythme, mesures brûlures et sauts, chemin du mp4, liste des écarts. Jamais le code ni les journaux.
