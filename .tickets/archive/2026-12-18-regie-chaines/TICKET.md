# Régie v2 : tout organisé par chaîne (variante B) + fichiers de fabrication

## Demande de Sacha (18/12/2026, après la V1)
La V1 juxtapose Buffer et Orca. Il veut tout organisé **par chaîne** (projet) : ville-absurde, anime-cube (actives), + « Tiktok » général pour les sessions lancées à la racine. Proto comparé (A pages balayables / B sélecteur en haut) : **il choisit B** (`proto-reference.html`, variante `#b`). En plus : sur une vidéo (en fabrication ou publiée), plus bas dans la page, **les anciennes versions** et **les fichiers de fabrication** (voix générées, planches de personnages, etc.) pour donner son avis sur chacun **pendant** la fabrication, sans attendre la vidéo finie. L'onglet Stats « n'est pas bon mais pas grave » : on le garde tel quel pour l'instant.

## Décisions
- Sélecteur de chaîne en pilule en haut (avatar + nom ⌄, feuille du bas : chaînes actives avec compteurs, « Toutes », « Tiktok général », « Archivées »). Il filtre 5 onglets : Aujourd'hui · Vidéos · Idées · Sessions · Stats. Choix gardé dans l'URL (`?c=`) et localStorage.
- Vidéos = cycle de vie : En fabrication · Prêtes · Programmées (la file Buffer de la chaîne, cartes et actions V1) · Publiées (+ erreurs et mises de côté dedans).
- Épisodes en fabrication = dossiers d'atelier `essais/style-roblox/episodes/<code>` ; chaîne par préfixe de code (config) ; sorties `essais/style-roblox/out/t4/<x>` rattachées par chemins cités, nom, ou `source` du meta.json.
- Fiche vidéo (publiée ou en fabrication) : en bas, « Versions » (vidéos, plus récente d'abord) et « Fichiers de fabrication » (planches, voix et sons, documents), chacun avec « Mon avis ».
- Avis : ajouté à `chaines/<c>/retours.jsonl` (champ `fichier`, `code`) **et** à `RETOURS.md` du dossier d'atelier ; une ligne du `CLAUDE.md` racine demande aux sessions de lire ce fichier avant chaque étape. Une session déjà ouverte ne le voit qu'à sa prochaine lecture (ou si Sacha lui dit).
- Sessions rattachées à une chaîne par leur `cwd`, sinon par l'épisode d'atelier touché (chemins dans les appels d'outils), sinon « Tiktok ».

## Lots
| Lot | Objectif | Fichiers | Modèle | Statut |
|---|---|---|---|---|
| L7 | Serveur : épisodes d'atelier, fichiers, médias, sessions ↔ épisode/chaîne, avis, résumé par chaîne | `server/**` sauf regie.py, `config.json` | sonnet | à faire |
| L8 | Interface : sélecteur, 5 onglets filtrés, Vidéos par étape | `src/App.tsx`, `src/ui/**`, `src/lib/**`, `src/ecrans/**` sauf `Video.tsx`, `video/`, `fabrication/` | sonnet | à faire |
| L9 | Fiche vidéo + fiche d'atelier : versions, fichiers, lecteurs, avis | `src/ecrans/Video.tsx`, `src/ecrans/video/**`, `src/ecrans/fabrication/**` | sonnet | après L7 |

## Journal
- L7 validé (serveur : épisodes d'atelier, fichiers, médias, avis, résumé par chaîne ; règle « en fabrication » = meta absent ou brouillon + activité < 3 j). Corrections session principale : étape « finition » seulement si meta prêt, série sans « (dossier) », sessions de la racine jamais rattachées à une chaîne par simple lecture, sessions d'un épisode = celles de l'atelier ou de la chaîne.
- L8 validé (sélecteur, 5 onglets, Vidéos par étape ; règle client supprimée au profit du serveur). L9 validé (fiche d'atelier, versions, planches, audios, documents, avis ; section Fabrication en bas de la fiche vidéo).
- Service relancé (launchd), captures relues par la session principale. Règle `RETOURS.md` ajoutée au CLAUDE.md racine.

## Rapport
Fait : Régie v2 organisée par chaîne (variante B) + fichiers de fabrication avec avis. Non testé en vrai : envoi d'un avis (aucun avis réel posté), gestes au doigt (balayage des planches, pincer, lecture audio) sur iPhone. Reste : onglet Stats à repenser (Sacha : « pas bon, pas grave ») ; Tailscale ; noms de planches parfois techniques (« Rl tmp · Element 1 ») ; une session déjà ouverte ne lit `RETOURS.md` qu'après redémarrage ou si on le lui dit.
