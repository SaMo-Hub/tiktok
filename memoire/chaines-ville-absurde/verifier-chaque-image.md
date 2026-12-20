---
name: verifier-chaque-image
description: "Avant de montrer une vidéo, vérifier les images en dense (personnages qui se traversent, mains au bon endroit, bras qui sautent d'une image à l'autre), pas seulement 1 image/2 s"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 5f6e71ee-eca9-436b-bff2-d92eb8c7f789
  modified: 2026-12-20T14:00:56.867Z
---

Sacha (19/12/2026, partie 3 du « Mur d'eau ») : « Je t'ai dit de tout le temps vérifier les frames. » Défauts passés malgré la relecture à une image toutes les 2 s :
- des figurants collés qui se rentrent dedans (chaînes main dans la main du flashback) ;
- des mains jointes à travers le mur qui ne se rejoignent pas sur la paroi (une main restée de son côté, l'autre bras trop enfoncé) ;
- des gouttes d'eau peu stylisées.

**Why:** une relecture clairsemée rate les collisions et les gestes faux qui sautent aux yeux en lecture.

**How to apply:** pour chaque plan à plusieurs personnages ou à contact (mains, objets), relire au moins 3-4 images par seconde (via le `relecteur`), avec une liste de contrôle explicite : corps qui se traversent, écart minimal entre personnages, point de contact exactement là où il doit être (paroi, main, objet), effets stylisés. Demander au fabricant un contrôle chiffré dans le code (distances entre racines, position de la main par `repereMain4` contre le plan de la paroi). Voir [[verifier-personnages-avant-animer]].

Ajout du 20/12/2026 (« Le pont d'une seule fois » p1, validée par Sacha avec cette réserve) : il voit encore des **bras qui sautent** d'une image à l'autre. Avant de montrer une vidéo, chercher aussi les sauts de pose à l'intérieur d'un plan : différence image à image (pics isolés hors coupes) + planches denses à 0,1 s sur les plans de gestes rapides (lancers, IK, objet en main), et corriger à la source (courbes continues, cibles IK sans bascule, expressions fondues).

Encore le 20/12/2026 sur « Le pont » p2 (« des retours que je t'ai déjà donnés… si tu fais des erreurs comme ça, on ne pourra pas automatiser ») : têtes qui tremblent / sautent d'une image à l'autre (maman à l'écharpe, après le flashback), Léo et maman collés qui se rentrent dedans en marchant ensemble, Léo qui traverse le mur et l'appui de sa fenêtre, le pont qui passe dans la tête des personnages, maman et mamie qui s'interpénètrent dans l'étreinte. Ma faute : les relectures ne prenaient que 2 images par plan (25 % / 80 %) et je ne l'ai pas exigé dans les briefs. **Désormais, chaque brief de fabrication et de relecture contient d'office** : mesure des sauts image à image (têtes et mains) sur tout l'épisode, contrôle chiffré des distances entre corps et entre corps et décor (murs, appuis, ponts, parapets), planches denses ≥ 4 images/s sur les plans à contact ou à plusieurs, et aucun élément de décor qui coupe une tête dans l'image (tangente ou traversée).

Même retour le 20/12/2026 sur « La corde de lettres » p1 (validée, « des bras qui sautent »). Cause à soupçonner d'abord : une IK des mains recalculée image par image avec plusieurs départs, qui bascule d'une solution à l'autre. Exiger dans chaque brief de fabrication une IK continue dans le temps (départ fixe par plan) et la mesure des sauts (différence image à image hors coupes) **avant** de livrer la vidéo à Sacha, pas après.

Encore le 20/12/2026 sur « La corde de lettres » p2 (v3) : « beaucoup de sauts, de coupures, ça détruit le rythme », « des bras dans des bras, des corps dans des corps ». Ma faute : mes briefs disaient « relecture dense » sans exiger la mesure `outils/sauts.py`, le contrôle chiffré des distances ni les planches ≥ 4 i/s ; j'ai livré sans avoir lancé `sauts.py` (65 suspects, dont un tremblement d'une image sur trois en 9a). **Avant de montrer une vidéo : `sauts.py` à zéro suspect non expliqué, contrôle des distances, relecture dense, sinon on ne montre pas.** Tous les retours de Sacha vont aussi dans `docs/retours-sacha.md` (règle du CLAUDE.md global).
