---
name: pas-de-flou
description: "Aucun flou dans aucune vidéo de toutes les chaînes ; verrou dans le code du kit t4, rien dans les CLAUDE.md"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 849b4e18-7eeb-4831-8608-7634d8521afa
  modified: 2026-12-20T15:35:38.300Z
---

Le 20/12/2026, Sacha : « je veux aucun flou dans n'importe quelle vidéo de toutes les chaînes TikTok, le flou ça ne sert à rien ». Ce flou venait du post-traitement `DepthOfField` du kit t4. Il est désormais retiré dans le code : `Eclairage4` et `Post4` ne montent plus l'effet et ignorent la prop `flou` (commentaire sur place).

Sacha a refusé qu'on écrive la règle dans les CLAUDE.md, puisque le code l'impose déjà : ces lignes grossissent le contexte et gaspillent des tokens.

**Why:** il trouve le flou inutile et désagréable. Et une règle déjà imposée par le code n'a rien à faire dans un CLAUDE.md relu à chaque appel.

**How to apply:**
- Ne jamais demander ni réintroduire de flou : profondeur de champ, arrière-plan ou premier plan flouté, flou de mouvement, filtre `blur`.
- Un moteur d'une autre chaîne qui en a encore un le retire quand on y touche.
- Plus largement, préférer un verrou dans le code à une ligne de CLAUDE.md quand c'est possible.

Voir [[relecture-logique-objets]].
