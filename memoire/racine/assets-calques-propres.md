---
name: assets-calques-propres
description: "16/12/2026 — tout asset visuel (yeux, visages…) se construit en calques vectoriels propres, nommés et non destructifs, pour pouvoir être animé"
metadata:
  type: feedback
---

Sacha (16/12/2026), après le rejet des expressions déformées pixel par pixel : « normalement on fait attention à tout bien construire, comme ça on peut déplacer les pupilles, les réduire, modifier des trucs » ; « dans le futur il faudrait faire attention ».

**Why:** ses yeux Figma étaient faits de 50 à 100 formes tracées sans nom ; les animer en code donnait coutures blanches, encoches et taches (« vraiment pas pro »).
**How to apply:** avant d'animer un asset, le reconstruire (copie, jamais l'original) en calques nommés et empilés (fond, iris, pupille, reflets, paupières, contour, masques) ; produire les variantes en déplaçant ces calques dans Figma, puis composer les exports en code. Jamais de déformation de pixels sur une image aplatie. Voir [[figma-par-mcp]], [[creer-personnage-sans-iterer]].
