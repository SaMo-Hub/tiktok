---
name: bibliotheque-commune
description: "17/12/2026 — Sacha veut une grosse bibliothèque commune : briques génériques partagées par moteur, l'identité de chaque compte reste à lui"
metadata:
  node_type: memory
  type: project
  originSessionId: b082478e-7e07-43c9-9247-ee783d337716
  modified: 2026-12-17T12:31:14.616Z
---

Le 17/12/2026, Sacha a validé une bibliothèque commune à toutes les chaînes (`bibliotheque/` à la racine) : « si on génère une épée de chevalier sur un TikTok, on pourra la réutiliser sur un deuxième compte ». La règle d'isolation du `CLAUDE.md` racine a été assouplie en conséquence.

**Why:** économiser les tokens (refaire une brique coûte 20 à 95 $ en équivalent API) et faire profiter chaque amélioration à toutes les vidéos. Limites acceptées : les briques sont rangées par moteur (Three.js ≠ SVG), et les héros récurrents ainsi que les lieux signature restent propres à chaque compte (risque « ferme de comptes », règle 5 de la racine).

**How to apply:** avant de fabriquer une brique, chercher dans `bibliotheque/catalogue/index.md` ; une brique générique nouvelle va dans `bibliotheque/three/` avec un commentaire `/** @brique <famille> — … */`. Le déplacement des briques existantes du kit t4 suit `bibliotheque/MIGRATION.md` et se fait seulement quand aucune session ne rend dans `essais/style-roblox`, avec des images avant/après identiques au pixel. Au 17/12/2026, la structure et le générateur d'index étaient prêts, aucune brique encore déplacée. Lié : [[economie-tokens]].
