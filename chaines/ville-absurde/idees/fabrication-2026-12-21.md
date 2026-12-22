# Fabrication du 21/12/2026 : priorités de Sacha

Ordre voulu par Sacha : 1. saison 2 du mur d'eau, 2. la fille qui arrête la pluie, 3. le minuteur. Une session principale par épisode (`cd chaines/ville-absurde && claude`), 2 ou 3 rendus 3D en parallèle au plus.

| Session | Vidéo | Script | Code d'atelier | Dossier à publier | Sortie |
|---|---|---|---|---|---|
| 1 | Le mur d'eau, p4 « La date » | `scripts/08d-mur-eau-p4.md` | `v14-mur-eau-p4` | `episodes/<date>-mur-eau-p4/` | avant Noël, la p5 le lendemain |
| 2 | Le mur d'eau, p5 « Une main pour chaque main » (fin) | `scripts/08e-mur-eau-p5.md` | `v15-mur-eau-p5` | `episodes/<date>-mur-eau-p5/` | 1 à 2 jours après la p4, avant le 24/12 |
| 3 | La fille qui arrête la pluie (script validé le 22/12, prompt `idees/prompt-fille-pluie.md`) | `scripts/18-fille-pluie.md` | `v16-fille-pluie` | `episodes/<date>-fille-pluie/` | à fixer |
| 4 | Le minuteur, 2 parties (validé le 22/12) | `scripts/19-minuteur-p1.md`, `19b-minuteur-p2.md` | `v17-minuteur-p1`, `v20-minuteur-p2` | `episodes/<date>-minuteur-p1/`, `-p2/` | à fixer, p2 le lendemain |

Les codes `v14` à `v17` sont provisoires : vérifier qu'ils sont libres dans `essais/style-roblox/episodes/` (`v10` est réservé à la minute grise p2).

**Mur d'eau saison 2** : reprendre `src/t4/MurEau.tsx`, `MurEauP3.tsx` et `essais/style-roblox/docs/episodes/v05-mur-eau-p3.md` ; les deux parties se fabriquent ensemble (indices de la p4 payés par la p5, voir l'en-tête de `08e`). Voix : Léo = `sacha`, Nina = `nina`, mère de Nina = `mere`.

**Les deux adaptations (18 et 19)** : scripts **à valider par Sacha avant fabrication** (statut « à valider »). Fidèles à la vidéo américaine : mêmes temps forts, noms et formule d'ouverture changés. Narration à la 2ᵉ personne pour la pluie, hors troupe habituelle (Léo, papi, maman absents). Le minuteur dure ~185 s : choisir avec Sacha entre un épisode long et la coupe en deux parties prévue après la ligne 36.

Règles communes : fiche en gros plan de chaque nouveau personnage avant d'animer, `RETOURS.md` relu avant chaque étape, planche finale regardée par la session principale, `pret_a_publier: false` jusqu'à validation de Sacha, `etiquette_ia: false`.
