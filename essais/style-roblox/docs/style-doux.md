# Style « lumière douce » : passation

Essai du 22/12/2026 pour « Le dos » (`episodes/a57-dos/script.md`). **Style des personnages validé par Sacha le 22/12/2026** (« vraiment parfait ») ; regard du Dresseur : le n° 1 (2b hostile). La chaîne qui l'utilisera n'est pas encore décidée. Les cheveux de Naël ne se retouchent pas. L'image B (« Le Dresseur », même rue vidée de ses couleurs) n'est pas faite.

Planches de référence, dans `out/t4/essai-doux/` : `a-v3.png`, `persos-v2.jpg`, `persos-v2-details.jpg`, `expressions-v2.jpg`, `bouches.jpg`, `cheveux-golem.jpg`, `yeux-propres.jpg`.

## Fichiers (`src/t4/`, entrée de rendu `src/index-essai-doux.ts`)

| Fichier | Rôle |
| --- | --- |
| `EssaiDoux.tsx` | scènes et bancs de contrôle ; exporte `Toile`, `Rendu`, `FondA`, `Sol`, `NAEL_3B`, `REPOS`, `PoseCalme`, `EXPR_N`, `EXPR_D` |
| `EssaiDouxRendu.tsx` | moteur `RenduDoux` : accumulation de passes, étalonnage, flou de mouvement |
| `EssaiDouxRue.tsx` | rue, pavés, immeubles, `rond` (boîte arrondie en cache), `vider(couleur, k)` = désaturation pour l'image B |
| `EssaiDouxPerso4.tsx` | copie du corps `Perso4` avec des ajouts (`manche`, `jambeK`, `epauleG/D`) ; ne pas revenir à l'original |
| `EssaiDouxTroupe.tsx` | `Heros` (Naël), `Habitante`, `GardienDeDos`, `Canard`, `Main`, `Botte`, `Bassin`, type `Visage` et peinture du visage |
| `EssaiDouxPersos.tsx` | `Dresseur`, `Brute`, `Fille`, `Garcon`, `Dame` |
| `EssaiDouxYeux.tsx`, `EssaiDouxYeuxPropres.ts` | yeux 2b et 3b au propre, sourcil au trait, regards `HOSTILES` |
| `EssaiDouxBouches.ts` | bouches paramétrées, `BOUCHES`, `SERREE`, `melerBouche` |
| `EssaiDouxSdf.ts` | volumes sculptés : `geoCheveux`, `cone`, `mailler`, `geoMain` |

Bancs : `EssaiDouxPersos` (28 images : pied, gros plan, regards, trois quarts bras pliés, dos, pieds), `EssaiDouxExpr` (12), `EssaiDouxBouches` (8), `EssaiDouxCoiffes` (25 : cinq vues par tête), `EssaiDouxControle` (8 : raccords de Naël), `EssaiDouxA` et `EssaiDouxA60` (image A, animable).

## Poser un personnage dans la rue

Unités en mètres, caméra vers −z, sol à y ≈ 0,026, héros vers z = 1,2.

```tsx
import React from "react";
import {FondA, NAEL_3B, REPOS, Rendu, Sol, Toile} from "./EssaiDoux";
import {BOUCHES} from "./EssaiDouxBouches";
import {usePret4} from "./EssaiDouxPerso4";
import {Dresseur} from "./EssaiDouxPersos";
import {Heros} from "./EssaiDouxTroupe";

const Plan1: React.FC = () => {
	if (!usePret4()) return null;
	return <Rendu n={24} f={3.4} plan={{de: [0, 1.1, 4.8], vers: [0, 0.95, 1.2], fov: 64}} fond={<FondA vide />} avant={<>
		<Sol />
		<Heros pos={[-0.7, 0.026, 1.2]} lacet={14} taille={0.315} a={REPOS} visage={{...NAEL_3B, bouche: BOUCHES.joie.A}} />
		<Dresseur pos={[0.7, 0.026, 1.0]} lacet={-14} a={REPOS} canne={false} />
	</>} />;
};
export const MonPlan: React.FC = () => <Toile><Plan1 /></Toile>;
```

- `f` = distance de mise au point, de la caméra au visage. `FondA` sans `vide` ajoute le gardien, le canard et le passant.
- `lacet` en degrés (0 = face à la caméra). `taille` ne se passe qu'à `Heros` : 0,315 ; les cinq autres ont la leur.
- `a` (`Angles4`, degrés) : `cou`, `buste`, `taille`, `racine`, `brasD/G` [avant, écart, coude, rotation, poignet × 2], `jambeD/G` [hanche (négatif = vers l'avant), genou, cheville, écart] ; signes en tête du type `AnglesBras`. Partir de `REPOS` ; Naël bras tendu a besoin de `epauleG={[0.44, -0.42]}` pour rester collé au torse.
- Centre de la tête : Naël 1,27, Fille 1,21, Garçon 1,25, Dame 1,68, Dresseur 1,79, Brute 1,82.

## Lumière et rendu

- Réglages dans `EssaiDoux.tsx`, à garder : `LUM_A` (soleil `#ffd7a0` à 4,7, demi-angle 1,8° pour des ombres douces ; ciel bleu à 0,8 ; rebond chaud 0,95), exposition 1,26, contraste 1,24, saturation 1,2, ombres violettes `#0c0618`, halo 0,22, vignette 0,35, objectif 0,007.
- Chaque image est la moyenne de `n` passes, qui donnent à la fois la pénombre, l'ombre du ciel, le flou d'objectif et l'anticrénelage.

| Passes | Usage | Temps par image (1080 × 1920) |
| --- | --- | --- |
| 16 à demi-taille | composition | environ 0,5 s ou moins |
| 24 | brouillon | 0,55 à 1,0 s |
| 48 | final vidéo | 1,8 s |
| 96 | image fixe | 3,0 s |

Mesuré sur 30 images avec d'autres rendus en cours ; Chrome à 2,3 Go au plus, stable sur 60 images. À 48 passes, une minute de film = environ 55 min à 30 i/s, 1 h 50 à 60 i/s.

Commande, depuis `essais/style-roblox`, après `bash ../../outils/nettoyer_chrome.sh --voir` (moins de 6 Go) :
`../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-essai-doux.ts EssaiDouxExpr out/x --sequence --image-format=png --concurrency=1 --timeout=280000 --scale=0.6 --props='{"n":16}'`

## Flou de mouvement

- Il se fait dans les passes, sans rendu à 120 i/s : `mobile` = ce qui bouge à l'instant t, `mobileFin` = la même chose à t + 0,5 / fps. Exemple : `Scene` et `Nael` dans `EssaiDoux.tsx`. Testé à 30 et 60 i/s.
- Les deux arbres doivent avoir exactement la même structure, sinon il est coupé (message `ESSAIDOUX arbres differents`). Donner le même visage aux deux.
- Seules les matrices sont interpolées : un coude qui se plie garde la forme du début de l'image, seul son déplacement est flouté. La caméra n'est pas floutée.

## Mains, manchettes, ourlets

- Main cubique par défaut. Vraie main à cinq doigts seulement si l'action l'exige : `doigtsD` / `doigtsG` sur `Heros`, avec `mainD/G` (plis), `tourneD/G`, `poignetD/G`. Les cinq autres personnages n'ont que la main cubique.
- La main se détache toujours de la manche : peau nue ou gant d'une couleur franchement différente, manchette avec deux liserés.
- Bas du corps : `Bassin` bouche le vide sous la ceinture, `Pied` = chaussure et ourlet, `Botte` = tige haute.

## Yeux

- `TROIS_B` (3b) pour les enfants, étiré pour la dame (`large: 1.12`) ; `DEUX_B` (2b) pour les hommes durs, via `HOSTILES.deux` et `HOSTILES.brute`. Une couleur d'iris par personnage.
- Réglages : `ferme` 0-1 (clignement), `ouvre`, `colere` (chute côté nez), `triste` (chute côté tempe), `bas` (paupière du bas, négatif = œil agrandi), `r` (taille de l'iris), `epais`, `pente`, `large`, `cils`, `pli`, `rit` (1 = arc, 2 = chevron, ce dernier pas encore regardé en image).
- `regard` [x, y] de −1 à 1. Sourcil : `trait` [hauteur, chute côté nez, épaisseur, arc], `trait2` pour un second sourcil différent. Peu de traits sur le visage : ni nez, ni rides.

## Expressions et bouches

- Six états complets dans `EXPR_N` (Naël) et `EXPR_D` (Dresseur), dans l'ordre : neutre, choc, colère, tristesse, joie, méfiant. `y` se fusionne dans les yeux du personnage, le reste va dans `visage` (voir `Portrait`). Options : `larme` 0-1, `oeilDy`, `joues`.
- `BOUCHES[humeur][ouverture]` : humeurs `neutre`, `joie`, `colere`, `triste`, `choc`, `mefiant` ; ouvertures `fermee`, `entr`, `A`, `O`. `SERREE` = dents jointes. Pour parler, changer l'ouverture et garder l'humeur.
- Une bouche ne contient que des nombres : `melerBouche(a, b, t)` fait le passage. Fonction écrite mais pas encore essayée en mouvement.
- Dresseur : remonter les grandes bouches (`dy: -30`), sinon elles touchent son col. Brute : la barbe s'ouvre toute seule selon la bouche demandée ; seule l'ouverture `entr` a été contrôlée en image.

## Coiffures (`geoCheveux`)

- Calotte + mèches fondues. Mèche `lisse: true` = courbe a-b-c effilée. Point de départ **dans** le crâne (demi-côté 0,6), corps au ras de la peau, pointe à 0,61.
- `racine` amincit la calotte vers la lisière : sans lui, les cheveux semblent posés sur la tête. `peigne` = sillons, `galbe` = creux de la nuque, `ombre` (dans `Visage`) = ombre de la frange.
- Contrôler toute coiffure avec `EssaiDouxCoiffes`, pas seulement de face.

## Pièges

1. **Mémoire des visages** : chaque visage différent crée et garde deux textures de 2048². Une expression animée image par image les accumule sans limite. Avant tout extrait, limiter à quelques paliers (6 à 8 par transition) ou réutiliser une seule toile par personnage, et mesurer Chrome.
2. Géométries et matières toujours en cache (`geo`, `rond`, `etoffe`, `verni`), jamais créées dans le rendu.
3. Le blanc des yeux est compensé par une carte émissive qui repère les pixels clairs peu saturés : un gris clair peint sur le visage s'éclaircira aussi.
4. Matière `DoubleSide` sur un tube fermé : il s'ombre lui-même et sort trop sombre. Orienter les faces vers l'extérieur.
5. Une mèche plus fine que la grille laisse des miettes ; `sansMiettes` les retire.
6. Teintes à calculer en `SRGBColorSpace`, sinon les verts virent au cyan.
7. Lancer `tsc --noEmit` avant chaque rendu, puis regarder à 100 % poignets, cou, taille, ourlets et sol, bras pendants et pliés.

## Ce qui manque pour animer

- **Cheville** : la 3ᵉ valeur de `jambeD/G` plie le bas de la jambe, mais la chaussure (`extraPiedD/G`) ne suit que la hanche et le genou (`BasPli deg={genou}` dans `EssaiDouxPerso4.tsx`). Laisser la cheville à 0 tant que ce n'est pas branché ; chaussure et ourlet sont une seule pièce, à séparer pour que l'ourlet ne bascule pas. À faire avant une marche. La semelle dépasse parfois sur un joint de pavé.
- **Tresses** : fixées à la tête, elles tournent d'un bloc avec elle. Il faut un retard (deux ou trois points de `AXE_TRESSE`) ; bras très plié, la main frôle le pinceau.
- **Cape du gardien, pans du manteau, jupes** : formes fixes, sans balancement ; les jambes les traverseront en marchant.
- **Canne** : fixée dans la main du Dresseur, sans contact calculé avec le sol. `canne={false}` la retire.
- **Cheveux longs du Dresseur** : rigides, ils entreront dans le col s'il lève la tête.
- **Clignement et parole** : aucun enchaînement automatique, les états existent mais pas leur rythme.
