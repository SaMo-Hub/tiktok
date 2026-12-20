# Bibliothèque commune

Décision de Sacha (17/12/2026) : une brique générique se fabrique **une fois** et se réutilise dans toutes les chaînes qui ont le même moteur. On économise des tokens et chaque amélioration profite à toutes les vidéos.

## Ce qui y va, ce qui n'y va pas

| Dans la bibliothèque | Reste dans la chaîne (identité du compte) |
| --- | --- |
| Objets, armes, meubles, véhicules | Héros récurrents et leur look signature |
| Effets (feu, eau, foudre, lumière…), impacts | Lieux emblématiques d'une série |
| Poses, gestes, animation, couche « vivante » | Scripts, épisodes, plans de fabrication |
| Lumière, étalonnage, matières, textures | Voix générées d'un épisode, musique d'un épisode |
| Coiffures et tenues génériques, figurants | |
| Décors génériques (rue, forêt, salle, village) | |

Deux comptes d'une même plateforme ne montrent jamais les mêmes héros ni les mêmes décors signature (risque « ferme de comptes »). Un héros peut être **assemblé** à partir de briques communes, mais l'assemblage (son fichier de personnage) appartient à la chaîne.

## Rangement

- `three/` : briques Three.js / React Three Fiber (kit cubique t4 : Anime Cube, ville-absurde ; utilisable par toute chaîne Three.js). Un fichier par famille : `objets/`, `armes/`, `effets/`, `decors/`, `anim/`, `lumiere/`, `matieres/`, `persos/` (corps, coiffures, tenues, figurants).
- `svg/` : briques des chaînes 2D en SVG (à créer si une chaîne 2D reprend).
- `catalogue/` : `index.md` (généré) + `planches/` (une planche d'images par famille). **À lire avant de fabriquer quoi que ce soit** : ne jamais refaire une brique qui existe.
- `outils/` : `index_catalogue.py` régénère `catalogue/index.md` depuis le code.
- Voix (`assets/voix/`) et musique (`musique/`) restent à leur place, déjà communes.

## Ajouter ou déplacer une brique

1. Chaque export porte un commentaire d'une ligne juste au-dessus : `/** @brique <famille> — <ce que c'est, options principales> */`. C'est ce que lit le catalogue.
2. Une brique ne dépend que de `three`, `@react-three/*`, `remotion` et d'autres briques de la bibliothèque, jamais d'un fichier de chaîne ou d'épisode.
3. Déplacer une brique d'un épisode vers ici : rendre avant une image de contrôle des plans qui l'utilisent, déplacer, remplacer l'ancien export par une réexportation (`export { Epee } from "…/bibliotheque/three/armes/Epee"`) pour ne casser aucun import, rendre les mêmes images et vérifier qu'elles sont **identiques au pixel**. Jamais pendant qu'une autre session rend cet épisode.
4. Relancer `python3 bibliotheque/outils/index_catalogue.py`, puis refaire la planche de la famille touchée.

## Import

Depuis un projet Remotion : chemin relatif (`../../../bibliotheque/three/...` selon la profondeur). `three` et `@react-three/*` se résolvent dans le `node_modules` de la racine : ne jamais installer de copie dans `bibliotheque/` (deux `three` cassent la scène).
