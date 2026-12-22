---
name: chaine-histoire-historically
description: "19/12/2026 — nouvelle chaîne YouTube + TikTok d'histoire, style copié sur la chaîne « Historically » ; essai essais/style-histoire/, personnages d'abord, décors ensuite"
metadata:
  node_type: memory
  type: project
  originSessionId: 586bb3c1-092b-491e-b170-59a759865c6f
  modified: 2026-12-19T18:31:56.106Z
---

Le 19/12/2026, Sacha lance une chaîne d'histoire (YouTube + TikTok) inspirée de « Historically » (YouTube, vidéos longues de 1 à 11 M de vues, ex. « The ENTIRE History of ROME [No AI] » ; shorts verticaux). But : reproduire au plus près le dessin et l'animation, en code (SVG/Remotion), dans `essais/style-histoire/` (références et planches dans `ref/`).

**Ordre imposé par Sacha :** d'abord tout le style des personnages, retravaillé ensemble ; les décors et toute vidéo ensuite seulement. Il a trouvé les premières têtes « pas très belles » : on itère sur les têtes avec lui (planche `out/tetes-vN.png`, formes A guimauve / B poire / C haricot).

Le 19/12/2026 au soir, Sacha a rejeté les bases tirées de la vidéo Rome (trop d'accessoires, visages chargés) : la référence des visages est désormais « The Gulf Wars » (W-ESFApYxvA, `ref/golfe/`). On fait d'abord **la tête et les expressions de base seules** (au plus une coiffure simple, aucun accessoire), dans `src/TeteBase.tsx`, planche `Base` (référence à gauche, copie à droite).

**Why:** il veut valider le personnage avant d'investir dans décors et animation.
**How to apply:** ne pas lancer décors, cartes ou vidéo tant que les personnages ne sont pas validés ; montrer chaque version de tête et attendre son avis. Nos propres personnages dans ce style, jamais les leurs.

**21-22/12/2026 : reprise avec le skill `copier-style`, J1 (planche des visages) d'abord.** Sacha a donné le court « Why RISK a DUEL? » (4JTpX2wPYu4), puis a refusé qu'on base le visage sur lui seul : Jackson et ses sourcils fourchus sont un cas particulier, la référence est **toute la chaîne** (relevé de 58 visages sur 22 vidéos : `ref/visages-chaine/releve.tsv`). Visage type : petits yeux ovales noirs bas et écartés (souvent mi-clos sous une paupière plate à petit cil), sourcils absents ou trait fin, bouche minuscule, pas de nez, tête blanche en disque à gros contour brun sombre et ombre lavande en croissant. Moteur SVG à paramètres : `outils/visages.py` + `expressions.py`, planches `planches/J1-visages-vN.jpg`.
