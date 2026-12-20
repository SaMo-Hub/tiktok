# Fabrication des séries validées le 19/12/2026 (3 sessions en parallèle)

Les 5 séries dans le moule du « Mur d'eau » sont validées par Sacha (scripts dans `scripts/13` à `17`, 2 parties chacune). Ce fichier
donne à chaque session Claude neuve ce qu'elle fabrique. Lancer chaque session depuis `chaines/ville-absurde/`
(`cd chaines/ville-absurde && claude`), puis coller le texte de sa section.

| Session | Série | Script | Code d'atelier | Dossier à publier |
|---|---|---|---|---|
| 1 | La minute grise, partie 1 | `scripts/13-minute-grise-p1.md` | `v07-minute-grise-p1` | `episodes/<date>-minute-grise-p1/` |
| 2 | Le pont d'une seule fois, partie 1 | `scripts/14-pont-une-fois-p1.md` | `v08-pont-p1` | `episodes/<date>-pont-p1/` |
| 3 | La corde de lettres, partie 1 | `scripts/15-corde-lettres-p1.md` | `v09-corde-p1` | `episodes/<date>-corde-p1/` |

À faire plus tard (une session neuve chacune, quand les parties 1 sont finies) : les parties 2 (`13b`, `14b`, `15b`, codes
`v10` à `v12`), puis « Les lunettes de papi » (`16`, `16b`) et « Le train de 1936 » (`17`, `17b`), codes à partir de `v13`.

**Attention machine** : le Mac tient 2 ou 3 rendus 3D en même temps, pas plus. Si une session voit déjà 2 rendus en cours
(`ps -eo command | grep -E "remotion (render|still)"`), elle attend avant de lancer le sien.

## Texte à coller (remplacer les trois valeurs entre crochets)

> Fabrique l'épisode [SÉRIE, partie 1] de la chaîne ville-absurde. Le script validé par Sacha est `[SCRIPT]` : ne change pas le
> texte. Code d'atelier : `[CODE]` dans `essais/style-roblox/episodes/`.
>
> À lire d'abord : le `CLAUDE.md` de la chaîne, celui de `essais/style-roblox/`, et `docs/episodes/` pour « Le mur d'eau »
> (`src/t4/MurEau.tsx` est le gabarit le plus proche : même moule, même troupe `TroupeVille.ts`).
>
> Règles :
> - Opus écrit le plan de fabrication plan par plan, le sous-agent `fabricant` (Sonnet) fabrique, le `relecteur` relit les
>   planches intermédiaires ; tu regardes toi-même la planche finale avant de me montrer quoi que ce soit.
> - Tout nouveau personnage ou variante passe d'abord par une fiche en gros plan (face, 3/4, profil), vérifiée avant d'animer.
> - Voix : Léo = `sacha`, toutes les filles = `nina`, femmes adultes = `mere`. Pas de musique composée.
> - La première image doit être une carte postale qui montre la règle (c'est elle qui a fait les likes du Mur d'eau).
> - Fin : image figée, coupe sèche, puis `CartonFin` (1 s, texte visible tout de suite) ; pas plus de ~0,2 s de noir avant.
> - Durée visée : celle du script (~90 à 105 s).
> - Livrable : `chaines/ville-absurde/episodes/<AAAA-MM-JJ>-<slug>/render.mp4` + `meta.json` avec `pret_a_publier: false`
>   (je valide avant), légende et couverture reprises du script, `etiquette_ia: false`.
> - Relis `RETOURS.md` de l'atelier avant chaque étape s'il existe.
> - Mets à jour le `CLAUDE.md` de la chaîne (section « État ») à la fin.
