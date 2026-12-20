# Déplacement des briques existantes vers la bibliothèque

Plan du 17/12/2026. À faire **quand aucune session ne rend dans `essais/style-roblox`** (vérifier : `ps -eo command | grep -E "remotion|claude"`), une famille à la fois, avec la méthode du `README.md` (images avant/après identiques au pixel, réexportation à l'ancien endroit pour ne casser aucun import).

Source : `essais/style-roblox/src/t4/` (kit t4). Ordre : des briques sans dépendance vers celles qui dépendent des autres.

| Étape | Famille | Fichiers | Remarque |
| --- | --- | --- | --- |
| 1 | matieres | `Mat4.ts`, `Tex4.ts` | Textures peintes en canvas, aucune dépendance au personnage |
| 2 | lumiere | `Eclairage4.tsx`, `EclRef.ts` | Préréglages `ECL_REF` compris |
| 3 | effets | `FX5.tsx`, `FX5Extra.tsx`, `Pluie5.tsx`, `Ombre5.tsx`, `FX4.tsx` | `OrbeSombre5.tsx` reste dans la série (orbe = élément signature) |
| 4 | persos (corps) | `Perso4.tsx`, `Membres4.ts`, `Visage4.ts`, `VisageAnime.ts`, `Yeux5.ts` + `yeux5*.json`, `yeuxCalques.json`, `OeilSacha.ts` | Les PNG de têtes (`public/visages/tete-*.png`) restent dans l'essai : un visage = un personnage |
| 5 | persos (coiffures, tenues) | `Cheveux4.ts`, `Vetements4.ts`, `Tenues4.ts` (pièces réutilisables) | Les tenues de Milo, Côme, etc. définies dedans restent rattachées à leur série |
| 6 | anim | `Poses4.ts`, `Anim4.ts`, `PersoVif4.tsx`, `Expulsion4.ts` | |
| 7 | decors | `Archi4.tsx`, `Decor4.tsx`, `Lieux4.tsx`, `LieuVillage.tsx`, `LieuChaumiere.tsx`, `LieuNuit.tsx` | `LieuSalle` (académie), `LieuArene`, `LieuMurEau`, `LieuMontagne` = lieux signature : restent dans l'essai |
| 8 | objets | à extraire de `FlammeBlanche.tsx` (106 exports), `ObjetsPrixOmbre.tsx`, `ObjetsTournoi.tsx`, `AccessoiresVille.tsx`, `AccessoiresHiver.tsx`, `AccessoiresDeuxiemeVie.tsx`, `PaquetsCadeaux.tsx`, `EpeeLumiere.tsx` (épée générique ; la lame de lumière de Milo reste à la série) | Trier : générique → bibliothèque, signature → série |
| 9 | montage | `CartonFin.tsx` | |

Restent dans l'essai (identité des comptes) : `Troupe4.ts`, `TroupeVille.ts`, `TroupeHiver.ts`, `TroupeDeuxiemeVie.ts`, `TenuesVille.ts`, `TenuesHiver.ts`, `TenuesDeuxiemeVie.ts`, les épisodes (`FlammeBlanche.tsx`, `PrixOmbre.tsx`, `Tournoi.tsx`, `MurEau.tsx`, `Montagne*.tsx`…) et les compositions de test.

Après chaque étape : `python3 bibliotheque/outils/index_catalogue.py`, puis une planche de la famille dans `catalogue/planches/` (composition de catalogue à créer dans l'essai à l'étape 1).
