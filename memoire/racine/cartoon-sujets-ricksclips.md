---
name: cartoon-sujets-ricksclips
description: "Chaîne cartoon « Fou mais vrai » : les sujets des prochains épisodes reprennent les titres des Shorts RicksClips"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 2f2d8e8e-e3b4-4319-968f-bba3c9dc1382
  modified: 2026-10-26T18:10:20.594Z
---

Pour les épisodes de la chaîne cartoon-explainer, nommée « Fou mais vrai » le 2026-10-26, Sacha veut **reprendre les titres originaux de RicksClips** comme sujets. La liste est dans `references/ricksclips-titres.md` ; les traductions sont dans `titres.md` à la racine.

**Why:** ces titres ont déjà prouvé leurs vues (jusqu'à 22 M). Sacha l'a demandé le 2026-10-26, pendant la préparation de l'épisode 2 (les rats d'Hanoï), dont le sujet avait été choisi hors de cette liste.

Classement par vues relevé le 2026-10-26 : jarre (26,9 M, épisode 3 fait), métier au Japon (13,2 M, épisode 4 fait), zone secrète du cerveau (10,6 M), fenêtre et loi japonaise sur les jeux d'argent (10,0 M). Les vues bougent : les relever avec `yt-dlp --print "%(view_count)s"` avant de choisir le titre suivant.

**How to apply:** pour chaque nouvel épisode, partir d'un titre RicksClips et traiter les plus vus en premier. Regarder le Short pour identifier le sujet exact. Réécrire ensuite le script en français à partir de sources vérifiées, sans copier ni texte, ni personnages, ni visuels. Voir [[valider-image-avant-video]].
