# Dans cette ville (chaîne, 21/11/2026)

Série Roblox « Dans cette ville… » : une règle absurde pour toute la ville, Léo (le narrateur, ado) fait exception.
Publiée sur l'ancien compte TikTok d'« Et si toi » (`@etsitoivideo`, renommé par Sacha le 21/11/2026), via Buffer
(chaîne `dans-cette-ville` dans `outils/publication/config.json`, créneau 17 h). La production d'« Et si toi » est en pause.

- **Décisions de Sacha du 26/11/2026** :
  - le compte s'appelle désormais `@histoirefolle37` (« HISTOIRE FOLLE ») ;
  - la série passe en **Three.js** (style « cubique fait maison », `essais/style-roblox/src/t3/`, comme « Dans ce monde »), plus de tournage dans Studio ;
  - elle repart sur les **nouveaux titres** de `docs/plan-2026-11-26.md` (références françaises du moment, humour tabou en sous-entendu, jamais montré) ;
  - les épisodes `a07` à `a13` (Studio, images fixes du 22/11) sont mis de côté.
- Fabrication : tout se fait dans `essais/style-roblox/`, **en Three.js** (`src/t3/`, voir le CLAUDE.md de l'essai ;
  règle commune aux trois séries Roblox depuis le 01/12/2026), données d'épisode dans `episodes/<slug>/`. Ici, seulement les épisodes à publier :
  `episodes/<date-slug>/render.mp4` + `meta.json` (contrat de `buffer_publier.py`).
- Logo : `essais/style-roblox/out/logo-dans-cette-ville.png`.
- Rien d'automatique : pas de production du matin pour cette chaîne.

## État au 01/12/2026

- Plan : `docs/plan-2026-12-01.md`. Types visés (veille du 01/12) : référence française du moment (34 à 56 ‰ de partages),
  règle d'argent concrète, humour tabou en sous-entendu, courte comique de 40 s.
- Programmé le 01/12 à 17 h, validé par Sacha : « Chaque fois que tu ken, tu gagnes 100 € » (`episodes/2026-12-01-ken/`,
  `essais/style-roblox/src/t3/Ken.tsx`, voix `episodes/a20-ken`). **Histoire adulte** : narrateur Kevin (24 ans, livreur, voix
  `kevin`), coloc Mehdi (`mehdi`), personnages adultes seulement, aucun enfant ni école (enseigne « COLLÈGE » masquée en
  « MAIRIE »), aucune mention d'âge, rien de montré. Léo (collégien) ne joue jamais dans une histoire à sous-entendu sexuel.
- À faire : la 2ᵉ histoire adulte (compteur au-dessus de la tête, « il se blesse le zizi », même règles), puis les histoires de Léo
  (« feur » `a07`, historique de recherche, Coupe du monde 98 en 40 s).
- Fabrication : même recette que « Dans ce monde » (voir son `CLAUDE.md`, « État au 01/12/2026 »), épisodes `aNN-<slug>`.

## Nouvelles séries et analyse (règle de Sacha, 01/12/2026)

- **Une histoire complète par vidéo** (décision du 01/12/2026), 3 vidéos par jour, toutes différentes, chacune finie par une
  chute en une phrase sur la règle. Une **partie 2 seulement après un succès** (> 5× la médiane du compte), publiée 2 ou 3
  jours plus tard. Preuves : `docs/veille/2026-12-01-francais-vs-nous.md`.
- Dès qu'il n'y a plus de séries écrites : lire les **favoris TikTok récents** de Sacha (compte `@flagrantdelire`, onglet
  Favoris, dans Chrome) et sa **collection Instagram « Ai Creative »**, et en tirer de nouvelles séries (on ne reprend que la règle de départ, jamais l'intrigue).
- À chaque fois, analyser nos vidéos (`stats_tiktok.py` du skill `narration-virale`) : ce qui a marché ou pas, comparé aux
  **vidéos françaises** de ces enregistrés (pourquoi elles marchent et pas nous). Outils : `docs/veille/outils/fetch_videos.py`
  (stats publiques), `analyse_videos.py` (transcription, coupes, planches).

## Maintenance de ce fichier

Garde ce CLAUDE.md à jour. Dès qu'une nouvelle fonctionnalité, dépendance, partie d'architecture, convention ou commande importante apparaît ou change, mets à jour la section concernée du fichier. N'ajoute que des informations utiles et durables, jamais de détails éphémères.
