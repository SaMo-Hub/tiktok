# Style « fusion » (lumière douce + contour noir, proportions humaines) : référence

Troisième style 3D t4, à côté de `style-contour.md` et `style-doux.md`. Né sur « L'Ordre de Yomi » (a62, « Water Force »), mis au point sur « Le poids des morts » (a64 à a69). Demandé et validé par Sacha le 24/12/2026 : le style (« la fusion entre le style doux et l'ancien style », « juste des contours noirs »), les proportions humaines, la forme des yeux (« très stylés »), les décors et lumières (« magnifiques »).

**[validé]** = vu et approuvé par Sacha ; **[à éprouver]** = pas encore vu dans ce style. Une série ne reprend que **la méthode** : ses couleurs, ses tenues et sa ville restent à elle.

**Images de référence dans le dépôt : `docs/style-fusion/`** (réduites, disponibles sur toute machine). Originaux sur le Mac de Sacha, dans `out/t4/poids/` : `planche-persos.jpg`, `planche-visages.jpg`, `yeux-couleurs.jpg`, `planche-dos.jpg`, `planche-figurants.jpg`, `planche-monstres.jpg`, `planche-armes.jpg`, `planche-univers.jpg`, `planche-lumiere.jpg`, `lieu-1` à `lieu-7` (décors validés, avec les personnages d'avant), `vues-humaines/` et `planche-univers-humains.jpg` (mêmes décors, personnages à jour).

## 1. Le style en dix règles
1. **Volumes et matières du doux** : tissu, cuir, métal se distinguent ; ombres douces qui virent au violet, jamais noires. [validé]
2. **Contour noir fin** autour de chaque personnage et de chaque pièce. Le décor a son propre trait, teinté selon l'ambiance, plus discret. [validé]
3. **Proportions humaines** : jambes et buste longs, bras fins, blocs droits, grosse tête cubique. Jamais le corps trapu du début. [validé]
4. **Une seule famille d'yeux pour toute la troupe** : grands, en amande, trait du haut épais, blanc pur. Tous à 90-100 % de la taille de ceux du héros, vieux et figurants compris. [validé]
5. **Une couleur d'iris par personnage.** Deux personnages n'ont la même que si l'histoire le dit (deux frères). [validé]
6. **Peu de traits** : ni nez, ni rides, ni cernes. L'âge se lit aux cheveux, à la moustache et à la carrure. [validé]
7. **Cheveux sculptés** en grosses mèches qui partent d'un épi ; une silhouette de coiffure par personnage. Une mèche d'une autre couleur se peint dans la chevelure, jamais en pièce posée dessus. [validé]
8. **Tenues d'un seul tenant** à plis larges, deux ou trois couleurs, un liseré clair au bord ; col et cape qui épousent les épaules ; une signature par personnage, lisible en ombre chinoise. [validé]
9. **Trois valeurs par plan** : un sombre, un clair, un accent. Une couleur réservée à un seul personnage dans toute la série (ici le rouge d'Akio). [validé]
10. **Contre-jour partout, visage toujours lisible** : liseré froid derrière, lumière douce devant. [validé]

## 2. Personnages

**Corps** : `ActeurPoids` (`src/t4/PoidsPersos.tsx`), `proportions="humaines"` par défaut. Forme du héros, celle de « Le dos » (`FORME` de `Silhouette.tsx`) : `{jambe: 2.45, buste: 1.95, bras: 2.1, large: 1.5, prof: 0.78, ej: 0.7, eb: 0.56, main: 0.6, botte: 0.76}`. Les autres gardent leur carrure par rapport à lui (`autresDe`) : le général reste un bloc, Naomi une longue ligne. `"actuelles"` et `"classiques"` ne servent qu'à comparer.

**Tailles** : Riku 1,84 m, les adultes plus grands, la petite fille bien plus petite. Une `taille` donnée à la main est convertie, la hauteur en mètres ne change pas.

**Yeux** : banque `bibliotheque/three/yeux/`, jamais redessinés. Dans la fiche d'un personnage, `v.oeil` = forme (`nom`), dessin de l'iris (`iris`), largeur (`k`), hauteur (`haut`), ouverture ; `v.teinte` = couleur de l'iris. Repère Riku : `{nom: "milo", iris: "gemme", k: 1.24, haut: 1.74, ouvre: 0.55, r: 1.12}`. Si l'iris paraît noir en petit, éclaircir son fond avec `tons`.

| Personnage | Iris | Largeur / hauteur (% de Riku) |
|---|---|---|
| Riku et Akio, frères | bleu-gris | 100 / 100 et 97 / 95 |
| Naomi | vert-de-gris | 96 / 91 |
| Ibuki | ambre orangé | 95 / 91 |
| Kuze | violet clair | 90 / 87 |
| Petite fille | rose framboise | 102 / 120 (enfant : plus hauts) |
| Héros d'avant | turquoise | 96 / 95 |
| Garde (lui), garde (elle) | vert olive, or | 95 / 93 |
| Boulangère | brun chocolat | 92 / 95 |
| Vieux fondeur | gris anthracite | 90 / 90 |
| Apprenti | noisette doré | 93 / 79 |

Une forme transformée (monstre) garde l'iris du personnage : c'est à ça qu'on le reconnaît.

**Expressions** (`MINES`) : `calme`, `fier`, `joie`, `effort`, `choc`, `severe`, `tetu`, `triste`, `tendre`, `rieur`, `bon`, `rire`. Une toile par personnage et par `id`, repeinte : donner un `id` stable, sinon la mémoire monte.

**Bouches** : petites et simples au repos, grandes ouvertes sur un cri. `parle` (0 à 1) ouvre la bouche en gardant l'humeur.

**Mains** : cubiques ; bandage, gant ou manchette d'une autre couleur que la manche. Main articulée réservée au métal (`MainMetal`).

**Monstres** : horreur joueuse, silhouette asymétrique, plaques nettes en volume qui se chevauchent ; toujours un morceau humain intact (un œil, une moitié de visage). Ni crâne, ni sang.

**Ajouter un personnage** : copier la fiche la plus proche (`RIKU`, `naomi`, `ibuki`, `KUZE`, ou `garde` et `HABITANTS` de `PoidsMonstres.tsx`), changer forme, coupe, tenue, iris et signature ; puis le rendre à côté de Riku.

## 3. Lumière

| Réglage | Personnages sur fond simple (`Lumieres`, `PoidsPlanche.tsx`) |
|---|---|
| Ambiante | `#b49ae0`, 1,25 |
| Ciel / sol | `#ffe6c4` / `#7a5a96`, 0,75 |
| Clé, devant à gauche, avec ombres | `#fff0da`, 2,75 |
| Contre-jour froid, derrière à droite | `#a9c8ff`, 1,5 |

**Dans un décor**, la clé passe derrière les personnages, une petite lampe de face éclaire le visage et une autre fait le liseré : `<Lumiere {...lumiereDe(lieu, cadrage)} />`. Les ambiances sont dans `AMB` (`PoidsKit.tsx`), chacune avec ciel, brume, clé, trait, lampes et braises : `prune` (nuit), `lune` (toits), `soir` (moutarde), `ambre` (couloir), `vert` (arsenal), `guerre` (orange brûlé), `etoiles` (bleu et or). **Un épisode, une ambiance dominante.** [validé]

**Matière et effets** (`YomiRendu.tsx`) : `Fusion` ajoute l'ombre violette et le liseré ; `Finition` = ombre de contact, flou du fond (`flou`, 0 = net, autour de 3 en gros plan), halo 0,5. Toujours garder `Garde`, monté dans `Finition` (sans lui, une image peut sortir noire).

**Contour** : enveloppe `Anime` (`YomiTroupe.tsx`), `px` 4,6 en plan de vie, 5 à 6 en gros plan, 3 pour une vue immense ; couleur `#07070d`.

## 4. Décors
- **Rien n'est droit** : maisons hautes et étroites qui penchent, toits pointus tordus, cheminées en zigzag, ponts en arc. Fenêtres ogivales allumées. [validé]
- **Trois profondeurs** : un premier plan sombre, l'action, une silhouette de ville dans la brume. Le fond s'éclaircit en s'éloignant. [validé]
- **Quelque chose flotte toujours dans l'air** (cendre claire, braises), jamais posé au hasard : la matière de la série. [validé]
- **Un ciel dessiné** (nuages en spirales, lune qui a une forme à elle), sans visage. [validé]
- Briques réutilisables : `PoidsBriques.tsx` (maison, clocher, pont, porte, fenêtre, lanterne, cheminée, armes). Décors à nous : ne pas reprendre L'Enclume dans une autre série.

## 5. Poser une scène
```tsx
const c = LIEUX.place.cadres[0]; // caméra : c.de, c.vers, c.fov
<LieuPoids l="place" t={t} />
<Lumiere {...lumiereDe("place", 0)} />
<Anime px={4.6}>
	<ActeurPoids f={RIKU} id="riku" pos={[1.55, 0, 5.2]} lacet={10} mine="fier" parle={0} regard={[0, 0]} />
</Anime>
<Finition net={c.net ?? 7} flou={c.flou ?? 0} ao={1.9} halo={0.5} />
```
- Mètres, sol à y = 0, `lacet` en degrés (0 = face à la caméra). Ne **pas** mettre le décor dans `Anime` : il a déjà son trait.
- Un `ThreeCanvas` avec `shadows flat` ; attendre `usePret4()`. Exemple complet : `src/index-a64-decor.tsx`.

## 6. Mouvement
- Animation, bouches, caméra et raccords : mêmes règles que `style-contour.md` §§ 2 à 6.
- Combats et acrobaties : `YomiAcro.tsx`, `YomiJeu.tsx`, moteur de plans `YomiCore.tsx` ; pièges dans `docs/episodes/a62-ordre-de-yomi.md`.
- **Proportions humaines en mouvement : [à éprouver].** Yomi a été animé avec le corps trapu. Avant un épisode, tester une marche, une course et un coup de hache, et vérifier genoux, bas de veste et épaules de dos, bras écartés.
- 60 i/s, sans flou de mouvement.

## 7. Défauts à ne pas refaire
- Yeux petits ou étroits sur les adultes et les vieux ; même iris pour tout le monde.
- Mèche, ceinture ou col posés comme un bloc ; bottes trop larges ; lance ou canne qui flotte au-dessus du sol.
- Moustache ou frange qui cache la bouche ou les yeux.
- Iris qui se lit comme un trou noir sur une vignette.
- **Yeux trop bas, collés à la bouche** (Sacha, 25/12, le héros d'avant) : un vide net entre le bas de l'œil et les coins du sourire. Régler `ey` (hauteur des yeux), `by` et `bk` (hauteur et taille de la bouche) ; si un col haut mange le menton, remonter les yeux plutôt que baisser la bouche.

**Contrôle d'un personnage** : pied, visage, trois quarts, dos, ombre chinoise, puis tous les yeux côte à côte.

## 8. Commandes (depuis `essais/style-roblox`)
- Personnages : `../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a64-fiche.tsx PoidsPlanche <dossier> --sequence --image-format=jpeg --concurrency=1 --props='{"vue":"persos"}'`. Vues : `persos`, `visages`, `yeux`, `dos`, `dos34`, `silhouettes`, `figurants`, `sept`, `akiom`, `metal`, `geant`, `armes1`, `armes2`.
- Décors : même commande avec `src/index-a64-decor.tsx DecorPoids` et `--frames=0-6` (une image par lieu).

## 9. Sur un autre PC
1. `git clone https://github.com/SaMo-Hub/tiktok.git`, puis `npm install` **à la racine** (Node 20 ou plus) et rien dans `essais/style-roblox`.
2. Depuis `essais/style-roblox` : `npx remotion render src/index-a64-fiche.tsx PoidsPlanche out/essai --sequence --image-format=jpeg --concurrency=1 --props='{"vue":"visages"}'` (sous PowerShell, mettre les props dans un fichier : `--props=props.json`).
3. Comparer à `docs/style-fusion/planche-visages.jpg`.

Hors Mac, `outils/silence.sh` et la file des rendus ne servent pas : lancer `npx remotion` directement, un rendu à la fois.

## 10. Pas encore décidé
- Sur quelle chaîne ce style s'installe : à Sacha de le dire.
- Restes connus : bouche de Kuze à moitié dans l'ombre de sa moustache, ses sourcils sous les cheveux ; deux pointes de col qui dépassent de l'écharpe d'Akio monstre.
