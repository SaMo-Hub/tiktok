---
name: tableau-de-bord-voulu
description: "18/12/2026 — tableau de bord « Régie » CONSTRUIT (outils/tableau-de-bord/, service launchd 127.0.0.1:4747) ; reste Tailscale/iPhone, production 3 h-8 h et 2ᵉ PC pas faits"
metadata:
  node_type: memory
  type: project
  originSessionId: 1f97be1e-3d91-44fe-bffb-e92c67dac1e6
  modified: 2026-12-18T08:52:24.174Z
---

Souhaits exprimés par Sacha le 18/12/2026 (pas encore construits, « on va pas encore le faire ») :

- Production automatique chaque matin de 3 h à 8 h (débordement accepté), petite liste de titres (~5, régénérée quand il en reste 2) inspirée de ses enregistrés Insta/TikTok lus par Chrome ; scroll TikTok automatique évoqué, jugé secondaire.
- Tableau de bord maison (remplaçant l'interface Buffer) : gérer la file Buffer, voir les sessions Claude en cours, les prochains scripts, les vidéos, donner des retours, lancer une vidéo à la demande, voir/répondre aux commentaires si l'API le permet.
- Objectif d'abonnés par compte (10 k) avec historique des gains par jour et projection de la date d'arrivée.
- Utiliser un 2ᵉ PC portable inutilisé comme serveur de rendu synchronisé (la mémoire du Mac sature avec plusieurs vidéos en parallèle) ; specs du PC demandées, pas encore reçues.

**Why:** Sacha veut qu'à terme tout tourne seul, sans intervention ([[objectif-10k-creator-rewards]], [[objectif-revenus]]).
Le 18/12/2026, Sacha a lancé lui-même le prompt `docs/prompt-tableau-de-bord.md` dans une autre session (appli « Régie », `outils/tableau-de-bord/`) : ne pas y toucher depuis une autre session. Relevé quotidien des abonnés en place le même jour (`outils/suivi/`).

**How to apply:** organiser le tableau de bord par compte TikTok (les séries changent de compte) ; le contrat de données `suivi/*.jsonl` est partagé avec l'appli, ne pas le casser.

**Mise à jour 18/12/2026 (midi)** : la Régie est construite et tourne en service launchd (`com.smoricet.regie`, http://127.0.0.1:4747) : 5 onglets sur les vraies données, actions Buffer par `server/regie.py`. Choix de Sacha pendant le ticket : pas de prototype (« code direct »), Atelier = production auto + sessions interactives Orca, stats = seulement les relevés de `releve.py`, la génération de titres propose 15 titres (`idees/propositions.json`) dont il choisit 5 dans l'appli. Références d'ergonomie : ses captures Buffer et Orca dans `outils/tableau-de-bord/references/` (il aime le balayage du nom de session d'Orca). Reste : Tailscale (arrêté sur le Mac) puis `tailscale serve --bg 4747` et installation sur l'iPhone ; essai réel des actions par Sacha. Ticket archivé : `.tickets/archive/2026-12-18-regie/`.
