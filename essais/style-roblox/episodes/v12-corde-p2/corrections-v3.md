# Corrections de la v3 → v4 (retour de Sacha du 20/12/2026, voir `RETOURS.md`)

Sacha : « beaucoup de sauts, de coupures, ça détruit le rythme » ; « des bras dans des bras, des corps dans des corps » ; « il faut vraiment vérifier les vidéos, sinon on ne pourra pas automatiser » (retour déjà donné sur le pont et la corde p1). Le reste de la vidéo lui va : **ne rien changer d'autre** (texte, voix, histoire, cadrages réussis).

## 1. Sauts image à image (zéro toléré)
Mesure sur la v3 : `../../outils/python/.venv-qwen-tts/bin/python outils/sauts.py out/t4/corde2/corde-p2-v3.mp4` → **65 suspects**. Les pires :
- **9a (31,7-32,8 s)** : les yeux de Léo passent d'ouverts à mi-clos d'une image à l'autre, une image sur trois (tremblement). Cause probable : expression ou clignement non fondu (`t < x ? A : B`), regard ou couche vivante à seuil, ou bouche / paupières recalculées par palier.
- Grappes à 6,9-7,3 s (1c→2a), 21,5-23,7 s (6a-7a), 42,6-43,2 s, 46,6-47,1 s, 50,7-54,4 s (14a-15b), 58,1-58,3 s, 61,2-61,5 s (16d, **couverture**), 65,0-65,6 s, 74,9 s, 78,4 s (fin figée : elle doit être parfaitement immobile).
Causes déjà trouvées sur d'autres épisodes (`CLAUDE.md` de l'essai, § « Sauts de pose ») : jeu de parties de la couche vivante choisi par un seuil, expression `t < x ? A : B` au lieu d'une piste fondue, **IK multi-amorce (`tendre` avec `STARTS`) qui change de solution quand la cible bouge** (à fixer : un départ fixe par plan, ou partir de la solution de l'image précédente), deux plans consécutifs avec la même caméra (faux raccord). Corriger **à la source**. Objectif : `sauts.py` sans suspect, sauf les coupes franches entre plans et les effets voulus, chacun justifié en triplet (`outils/triplets.py`).

## 2. Coupures : le rythme
49 plans en 79 s, plusieurs plans de moins d'une seconde (1b 0,6 s, 1c, 7c 0,4 s, 8a…) : ça hache. Règles :
- **Aucun plan de moins de 1,2 s** (sauf un insert voulu ≥ 0,8 s) : fusionner les plans trop courts avec leur voisin (ex. 1b+1c → un seul plan sur le bout coupé ; 7c dans 7b ; 3b+3c si besoin), ou les rallonger en déplaçant la coupe sur un mot voisin.
- **Chaque coupe tombe au début d'un mot** (`M(ligne, "mot")`), jamais au milieu d'une phrase sur le mauvais sujet : à 43,2 s on voit déjà papi alors que « maths » est encore dit (11c → 11d doit couper sur « Papi »). Vérifier toutes les coupes contre `words.json`.
- **Pas de faux raccord** : deux plans consécutifs ne gardent pas la même caméra avec un petit décalage ; la caméra d'un plan ne repart pas à zéro ni ne saute en cours de plan ; un personnage ne change pas de pose ou de place d'un coup à la coupe quand le cadrage est proche.
- Donner la **liste des plans avec leur durée, avant et après**, dans le compte rendu.

## 3. Corps qui se traversent
- **Contrôle chiffré dans le code**, image par image, sur tout l'épisode (modèle : `outils/controle_distance_p6.ts` / `.sh`) : distance entre les racines de tous les personnages d'un plan (écart minimal ~1,6 pour deux personnes debout côte à côte, à régler selon les poses), et entre corps et décor proche (banc, fauteuil, rambarde, bureau, socle, tas de corde). Les mains (`repereMain4`) ne doivent pas entrer dans l'autre personnage ni dans un objet tenu par l'autre ; un objet tenu (lettre, pot, baguette, bande de papier) ne traverse ni le visage ni le corps de celui qui le tient.
- Plans à surveiller en priorité : 10a (Léo et Mathilde qui tressent), 11b-11d (bras qui écrivent devant le corps), 12a (tressage de nuit en groupe), 12b (Léo et les ficelles), 14a-15a (Céleste, corde et lettre), 16a-16c (Céleste et le maire), 17b-17c (Léo et Mathilde, l'enveloppe), 19a-19b (pots, Léo à côté de Mathilde), 20a-20b (maire et bureau).
- **Planches denses à 4 images/s** sur tous ces plans, regardées par toi avant de répondre.

## 4. Avant de répondre
1. `sauts.py` sur la v4 : liste des suspects restants et justification de chacun (triplets).
2. Résultat du contrôle de distances (marge minimale, images en défaut : zéro).
3. Planches denses des plans à contact.
4. Liste des plans et durées.
