# Dans ce monde (chaîne, 22/11/2026)

Série Roblox « Dans ce monde… » : un monde à règle fantastique (pouvoir, destin, émotion), avec rebondissements et
humour. Narrateur **Lucas** (garçon, voix `lucas` du narrateur de GTA 6) et sa petite sœur Clémence, depuis « Prénom »
validé le 22/11/2026 (Jade abandonnée). Tournage animé image par image à 30 i/s, visages v7, musique de GTA 6 (méthode
du CLAUDE.md racine). **Feuilleton depuis le 23/11/2026** : les concepts forts sont coupés en deux parties, la 1ʳᵉ finit
sur un cliffhanger et une question au spectateur sur lui-même (carton final), la 2ᵉ ne se ferme pas sagement.
Écriture : seulement les veilles récentes (`docs/veille/2026-11-22-roblox-collection.md` partie 9,
`2026-11-23-roblox-recents.md`), pas le skill `narration-virale` (consigne de Sacha). Publiée sur le **compte TikTok de fou-mais-vrai**
(décision de Sacha, 22/11/2026 ; la production de fou-mais-vrai est en pause). Branchée dans Buffer le 24/11/2026
(même `buffer_channel` que fou-mais-vrai, qui passe en `buffer_channel_ancien`), créneau 18 h tous les jours. Grille temporaire 7 h 30 / 12 h / 18 h jusqu'au 26/11/2026 inclus (demande de Sacha du 25/11 : partie 2 de « voix couleur » à 7 h 30, « Cauchemar » parties 1 et 2 à 12 h et 18 h, « L'ombre » partie 1 (vote A/B) le 26/11 à 7 h 30) ; le 18 h seul reprend ensuite.

- Fabrication : tout se fait dans `essais/style-roblox/`, **en Three.js** (`src/t3/`, compositions `CouleurP1`, `CauchemarP1`,
  `OmbreP1`… ; règle commune aux trois séries Roblox depuis le 01/12/2026, plus de tournage dans Studio), données
  d'épisode dans `episodes/b<NN>-<slug>/`. Ici, seulement les épisodes à publier : `episodes/<date-slug>/render.mp4` +
  `meta.json` (contrat de `buffer_publier.py`).
- Règles d'écriture et 15 idées : `docs/veille/2026-11-22-roblox-collection.md`, partie 9 (chaîne B). Épisodes en deux
  parties : `episodes/bNNb-<slug>-p1`, `-p2` dans `essais/style-roblox/`.
- Rien d'automatique : pas de production du matin pour cette chaîne.

## État au 01/12/2026

- **Plan en cours : `docs/plan-2026-12-01.md`** (histoires suivantes, types à valider avant l'automatisation).
- Épisode validé par Sacha et programmé le 01/12 à 18 h : « Chaque mensonge te fait perdre un centimètre »
  (`episodes/2026-12-01-mensonge/`), **gabarit de la qualité soignée**.
- Fabrication d'un épisode (Three.js, dans `essais/style-roblox/`) :
  1. `episodes/bNN-<slug>/script.json` (narrateur `lucas`, `clemence`, `mere`…) → `outils/voix_episode.py` (venv `outils/python/.venv`) ;
  2. `outils/musique_gta.py episodes/bNN-<slug>` (musique de GTA) puis `outils/props_episode.py episodes/bNN-<slug> <mots jaunes>` ;
  3. lien `public/ep/bNN-<slug>` → `../../episodes/bNN-<slug>` ;
  4. mise en scène `src/t3/<Nom>.tsx` sur le modèle de `Mensonge.tsx` (plans calés sur `lignes.json` et les mots, `Habillage.tsx`,
     ambiances, `energie()` lissée pour les lèvres) + composition `Relecture<Nom>` ;
  5. relecture : 3 images par plan, corriger tous les plans ratés ;
  6. rendu `--concurrency=1`, `loudnorm` à -14 LUFS, copie en `episodes/<date-slug>/render.mp4` + `meta.json`
     (`pret_a_publier` à `false` tant que Sacha n'a pas validé), puis `buffer_publier.py --chaine dans-ce-monde`.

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
