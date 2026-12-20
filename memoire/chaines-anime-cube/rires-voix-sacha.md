---
name: rires-voix-sacha
description: "Tout rire dans une vidéo (personnage ou foule) se fait avec le clone de la voix de Sacha, jamais avec des rires synthétiques"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 313870a7-6512-49cb-ac4a-5e03cbfcd9da
  modified: 2026-12-18T14:01:45.472Z
---

Tout rire audible (personnage, foule, moquerie) se fabrique avec le clone de la voix de Sacha (`outils/voix/`, « Ha ha ha ! » en plusieurs prises et hauteurs superposées), jamais avec les rires synthétiques de `compose.py` (`foule` variante `rires`), edge-tts ou d'anciens fichiers de rires.

**Why:** Sacha trouve les rires synthétiques « beaucoup trop robotiques » ; il l'avait déjà dit plusieurs fois, sur plusieurs comptes, avant de le redire le 18/12/2026.

**How to apply:** l'écrire dans chaque brief de fabrication qui contient un rire, et vérifier la feuille de sons (`feuille.py`) avant de valider un épisode. Règle notée dans le CLAUDE.md de la racine. Voir aussi [[relecture-logique-objets]].
