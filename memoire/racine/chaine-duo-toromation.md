---
name: chaine-duo-toromation
description: "20/12/2026 — nouvelle chaîne TikTok inspirée des persos de @toromation ; duo Kenzo/Ambre en t4, en attente de validation"
metadata:
  node_type: memory
  type: project
  originSessionId: 8d5daeca-8c69-458c-a349-e6670a101e52
  modified: 2026-12-20T18:41:47.003Z
---

Le 20/12/2026, Sacha veut une nouvelle chaîne TikTok avec « les mêmes persos » que @toromation (Instagram/YouTube : avatars Roblox soignés, gars aux cheveux blancs en costume blanc + copine blond platine aux yeux à reflets en cœur, histoires de couple et de mauvaises décisions).

Fait : duo **Kenzo** (cheveux blancs, blazer blanc, chemise noire, œil 131 blasé) et **Ambre** (blond platine, chignon haut, grands yeux à cœur, œil 132, camisole + jean) dans `essais/style-roblox` (`TroupeDuo.ts`, `CheveuxDuo`, fiche `FicheDuo` → `out/t4/duo/fiche.jpg`, doc `docs/personnages-t4.md` § 11). Références dans `out/t4/ref/duo/`. Noms et nom de chaîne provisoires, planche pas encore validée.

**Mise à jour 20/12/2026 (soir) : duo t4 REJETÉ** (« faut créer de nouveaux assets ») : style entièrement nouveau dans `essais/style-toro/`, sans le kit t4 ni les yeux de Sacha ; on commence par les visages seuls, reproduits au plus près des vidéos (étude de référence en SVG à calques nommés), la version publiée sera dérivée ensuite. Étude des visages faite (`planche-visages.jpg`, 20 expressions, très proche). Sacha l'aime telle quelle ; accord le 20/12 : **garder le style, changer seulement la signature** (gars : iris gris-bleu + sourcil fendu ; blonde : reflet étoile au lieu du cœur, iris vert, grain de beauté ; brune : iris ambre) → `visages-chaine/`. Sacha veut aussi le **costume blanc comme Toro** : gardé, mais sans croix ni rayures (pin's étoile doré, chaîne simple), corps R15 en blocs fait dans Blender par script (`blender/corps.py`). Blender rejeté le 20/12 : refait sur `Perso4` t4, textures seules (`TroupeToro.ts`, `TenuesToro.ts`, fiche `out/t4/toro/`), yeux descendus à ~48 % (« trop haut »). Puis « pas de la même qualité » que la référence → yeux plus grands et plus sombres, ombrage peint sur les habits (exception à la règle t4), cheveux propres, fiche en lumière de scène + `comparaison.jpg`. Persos jugés « parfait » le 20/12 au soir ; dossier de chaîne créé : `chaines/costard-blanc/` (nom provisoire), 1ʳᵉ vidéo validée « J'ai fait semblant d'être pauvre pour tester ma copine ».

**Why:** même style et même archétype que Toro, mais pas une copie trait pour trait (pas de croix ni de costume à rayures), pour éviter l'usurpation de créateur et le classement « inauthentique » (règle 5).
**How to apply:** garder cet écart en itérant ; chaîne sans dossier `chaines/` ni compte pour l'instant. Voir [[chaine-anime-cube]], [[creer-personnage-sans-iterer]].
