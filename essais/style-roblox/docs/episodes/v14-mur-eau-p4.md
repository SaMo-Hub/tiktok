
## Lignes 13 à 23 du script (fabricant 2, 21/12/2026)

Code dans `src/t4/MurEauP4.tsx`, bloc « lignes 13 à 23 » avant `PLANS`, plans `13a` à `23a` (`PLANS.push`). Constantes : `ZN` = z de la paroi
où Léo et Nina se retrouvent (8 ; 2,6 tombe sur la fontaine sèche de la place, 16 sur les maisons du côté sable), `NZX` = x de Nina côté eau.
- **Unités** : Léo mesure ~5, sa tête ~1,6 ; un plan « corps » demande une caméra à 8-10 du sujet, un très gros plan à 7 avec fov ~19.
  Caméra à moins de 4 d'un acteur = bras ou sac plein cadre.
- **Les cadres sur la cachette sont encombrés de rochers** (14a) : la dalle reste en partie cachée, Léo à genoux vu de trois quarts.
- La paume de Léo sur la paroi (22a) se cale comme dans `CoupleMur` (décalage de `pos.x` avec le bras tendu à 100 %, puis le bras se
  lève par mélange d'angles, sans IK) ; la paume est à `ZN − 1,67` (son bras est de côté) : placer la caméra de ce côté.
- `NINA_LIGNES` était resté sur l'ancienne numérotation ([17, 21]) : corrigé en [18, 22].
- `SceneMere` : maison de corail, cartons qui montent (+0,22/s depuis 71 s), carton qui passe devant la caméra au mot « flottaient », mère
  (`mereT(nais)` : larmes-bulles + une bulle qui naît).
- Fin : image figée 0,1 s après « minuit » (`T_FIGE`), 0,5 s figée, noir sec 0,15 s, carton 1 s.

## Lignes 13 à 23 du script (fabricant 2, 21/12/2026)

Code dans `src/t4/MurEauP4.tsx`, bloc « lignes 13 à 23 » avant `PLANS`, plans `13a` à `23a` (`PLANS.push`). Constantes : `ZN` = z de la paroi
où Léo et Nina se retrouvent (8 ; 2,6 tombe sur la fontaine sèche de la place, 16 sur les maisons du côté sable), `NZX` = x de Nina côté eau.
- **Unités** : Léo mesure ~5, sa tête ~1,6 ; un plan « corps » demande une caméra à 8-10 du sujet, un très gros plan à 7 avec fov ~19.
  Caméra à moins de 4 d'un acteur = bras ou sac plein cadre.
- **Les cadres sur la cachette sont encombrés de rochers** (14a) : la dalle reste en partie cachée, Léo à genoux vu de trois quarts.
- La paume de Léo sur la paroi (22a) se cale comme dans `CoupleMur` (décalage de `pos.x` avec le bras tendu à 100 %, puis le bras se
  lève par mélange d'angles, sans IK) ; la paume est à `ZN − 1,67` (son bras est de côté) : placer la caméra de ce côté.
- `NINA_LIGNES` était resté sur l'ancienne numérotation ([17, 21]) : corrigé en [18, 22].
- `SceneMere` : maison de corail, cartons qui montent (+0,22/s depuis 71 s), carton qui passe devant la caméra au mot « flottaient », mère
  (`mereT(nais)` : larmes-bulles + une bulle qui naît).
- Fin : image figée 0,1 s après « minuit » (`T_FIGE`), 0,5 s figée, noir sec 0,15 s, carton 1 s.

## Leçons des corrections v1 → v7 (22/12/2026)

- **Deux numérotations** : les relectures nomment les plans par ligne du script, `MurEauP4.tsx` par plan ; à partir de la ligne 7 elles divergent d'un cran (relecture 12b = code 13b, 21a = code 22a…). Toujours repérer un défaut par son **temps**.
- **Vérifier sur la vidéo** : deux passes ont annoncé des corrections invisibles dans le rendu (mesure main/pince prise avant le déplacement du homard, bras de Nina rouverts par l'animation automatique « flotte » de Perso4, papi suivi par une caméra à sa vitesse donc figé à l'écran). Les preuves se tirent du MP4 (ffmpeg), avec le temps de chaque image.
- **Caméra qui traverse un mur** pendant un zoom (plan 9c, v5-v6) : transition en pixels, images unies, bloc bleu au premier plan. Détecteur d'images vides : `out/t4/mureau/diag/vides.py` (écart-type de luminance < 20 ou image unie à plus de 65 %, bande des sous-titres ignorée).
- **Mains du kit = blocs** : jamais en très gros plan (sauf la paume finale, à plat face caméra) ; dans un gros plan, un bras ne dépasse pas ~10-15 % de l'image.
