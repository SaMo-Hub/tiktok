---
name: economie-tokens
description: "14 et 17/12/2026 — réduire les tokens SANS toucher à la qualité : Opus écrit et relit, Sonnet fabrique, relecteur jetable, CLAUDE.md allégés"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 3037199e-038e-4bba-a065-f18d907a3d3d
  modified: 2026-12-14T12:36:14.017Z
---

Le 14/12/2026, Sacha a demandé d'optimiser les tokens « en gardant la même qualité », puis a validé deux mesures : alléger le contexte de départ, et « passer à Sonnet pour l'exécution ».

**Why:** une vidéo coûtait 5 à 9 $ équivalent API, dont ~55 % de contexte relu à chaque appel (mesuré sur les journaux `~/.tiktok-production/`). Les modèles locaux ou chinois ont été écartés (qualité, 16 Go de RAM).

**How to apply:** dans tout l'espace TikTok, la session principale écrit le script, le plan et relit les planches ; la fabrication (code des scènes, voix, rendus, corrections) part à un sous-agent `sonnet` avec un brief précis. Ne pas regonfler les `CLAUDE.md` : l'historique d'une voie abandonnée va dans `docs/`. Détails dans le `CLAUDE.md` racine, sections « Modèles » et « Contexte de départ allégé ». La version à trois phases du script de production n'a pas encore été essayée sur un vrai épisode (interprétation de ma part : Sacha n'a pas demandé d'essai).


17/12/2026 : audit de la semaine (~1 320 $ équivalent API ; 85 % venaient d'appels à plus de 200 k tokens de contexte, 648 $ de sous-agents lancés en Opus, environ 890 images dans une seule session). Sacha : « applique seulement les retours qui ne modifient pas la qualité des vidéos, la qualité doit rester la même ». Appliqué : CLAUDE.md de `essais/style-roblox` passé de 108 k à 66 k caractères (épisodes finis, visages, tenues et t3 déplacés tels quels dans `docs/`, pièges généraux résumés), sous-agents `fabricant` (sonnet) et `relecteur` (opus) dans `.claude/agents/`, `outils/silence.sh`, une session par épisode. Écartés pour ne pas risquer la qualité : moteur « fichier de plans », limite du contexte à 1 M, réduction du nombre d'images vérifiées. Le script de contrôle automatique (3D + Apple Vision) est seulement proposé : il ajoute des contrôles et n'en retire aucun.