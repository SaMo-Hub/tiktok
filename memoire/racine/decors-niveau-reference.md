---
name: decors-niveau-reference
description: "15/12/2026 — décors t4 : vrais modèles 3D et vraies textures, Blender autorisé (rendus importés dans Three.js), comparés à The Black Orb, très bons dès le premier jet"
metadata:
  node_type: memory
  type: feedback
  originSessionId: e0f04e1b-0aec-4bab-b0a4-1f9e45458522
  modified: 2026-12-15T17:33:00.370Z
---

Consigne de Sacha (15/12/2026) pour les décors (et ensuite les animations) du style t4 : ne pas économiser les tokens ni faire « des choses simples pas très jolies ». Il veut de **vrais décors** : vraies textures, vrais modèles 3D, détaillés et grands, « qu'on voit bien ». Si Three.js ne suffit pas, passer par **Blender** (modèles et rendus, puis import dans Three.js) ; j'ai tous les droits pour ça. La référence est la vidéo (The Black Orb) : la regarder en détail et comparer.

**Why:** il a dû faire énormément de retours sur les personnages ; il ne veut pas revivre ça : « de base, un très bon résultat ».

**How to apply:** pour chaque décor, extraire les images de référence, modéliser (Blender par script si besoin), comparer côte à côte référence / nous et itérer seul plusieurs tours avant de montrer quoi que ce soit. Même exigence pour les animations. Voir [[reference-qualite-black-orb]], [[creer-personnage-sans-iterer]].

Ajout du 15/12/2026 (soir), après la première passe de lumière : **les décors passent avant la lumière**. Sacha a rejeté les fonds en plaine verte vide (la référence montre toujours château, lune, collines, tribunes derrière les persos) : chaque image, regardée seule, doit avoir un arrière-plan riche, sans vide. Les lumières doivent **éclairer et projeter des ombres** (sources du décor avec décroissance, ombres portées des persos), pas seulement « briller pour rien ». Emblème de pouvoir sur chaque perso (Milo = lumière, Côme = feu) ; jamais de cheveux qui virent au blanc sous la lumière (le blond reste jaune).
