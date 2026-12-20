---
name: verifier-chaque-plan
description: "Avant de montrer une vidéo Roblox à Sacha, relire chaque plan (3 images par plan) et corriger ceux où on ne voit rien"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 740c4bc1-062c-4ad0-90b9-4bb3110e9a69
  modified: 2026-11-26T13:00:47.894Z
---

Avant de présenter un épisode tourné (Studio ou Three.js), faire une planche de chaque plan (début, milieu, fin) et la
relire plan par plan : sujet caché par un bras, une tasse ou des cheveux au premier plan, personnages de dos ou têtes
coupées, image brûlée ou trop sombre, écran ou objet illisible. Corriger et retourner ces plans **avant** de demander
la validation.

**Why:** 26/11/2026, Mentaliste partie 1 : « vérifie toutes les scènes de la vidéo… souvent il y a des scènes où on voit
pas grand-chose » (Sacha). La relecture a trouvé une vingtaine de plans ratés sur 55, alors que la vidéo lui avait été
présentée comme prête.

**How to apply:** le script de planche par plan (bornes tirées de `plan(...)` du module de plans + `lignes.json`) puis
lecture des planches ; un sujet doit occuper le cadre et être reconnaissable sans le son. Voir [[chaine-dans-mon-monde]],
[[tenues-roblox-catalogue]].

Ajout du 15/12/2026 (chaîne « Et si tu… ») : Sacha a reçu un film complet plein de glitchs (personnages sans jambes ou qui disparaissent, fenêtres qui scintillent) alors que les planches d'images fixes étaient bonnes. Une image par plan ne suffit pas : avant de livrer une vidéo, contrôler le MOUVEMENT sur tout le film (détecteur `chaines/et-si-tu/pipeline/glitchs.py`, ou suites d'images consécutives), et vérifier l'échelle des objets contre le corps des personnages.
