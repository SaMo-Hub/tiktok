---
name: skill-analyse-chaines
description: 21/12/2026 — narration-virale supprimé (« nul ») ; skill analyse-chaines : chiffres à âge égal, rétention TikTok Studio par Chrome, comparaison à la veille, réponse courte au terminal
metadata:
  type: project
---

Le 21/12/2026, Sacha a fait supprimer le skill `narration-virale` (« il est nul », mis à la corbeille macOS) et créer `analyse-chaines` (`.claude/skills/analyse-chaines/`, lien dans `~/.claude/skills/`) : analyser les chaînes, comparer nos vidéos entre elles et aux vidéos de la veille, dire pourquoi l'une marche mieux.

Choix de Sacha : rétention lue dans **TikTok Studio par Chrome** (le compte TikTok connecté doit être celui de la vidéo) ; réponse **courte dans le terminal**, sans page ni rapport ; comparer les 3 premières secondes, le rythme et le son, l'histoire et l'emballage.

**Why:** les grilles génériques ne l'aidaient pas ; il veut des causes prouvées par nos chiffres.

**How to apply:** pour toute question de stats, de vues ou de « pourquoi celle-ci a marché », charger `analyse-chaines`. Ne plus citer de grille notée sur 20. Méthode Studio vérifiée le 21/12/2026 (API interne `/aweme/v2/data/insight/` appelée depuis la page Studio, rétention seconde par seconde : `references/studio.md`). Voir [[objectif-revenus]] et [[audit-2026-11-05]].
