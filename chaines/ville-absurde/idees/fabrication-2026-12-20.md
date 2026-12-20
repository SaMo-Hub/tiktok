# Fabrication du 20/12/2026 : 3 sessions

Grille validée : 13 h = la série du créneau de midi, 17 h = celle du soir, la suite sort le lendemain.

| Session | Vidéo | Sortie | Script | Code d'atelier | Dossier à publier |
|---|---|---|---|---|---|
| 1 | Le pont, partie 2 (fin) | lun 21/12, 13 h | `scripts/14b-pont-une-fois-p2.md` | `v11-pont-p2` | `episodes/2026-12-21-pont-p2/` |
| 2 | Le train de 1936, partie 1 | mar 22/12, 13 h | `scripts/17-train-1936-p1.md` | `v13-train-p1` | `episodes/2026-12-22-train-p1/` |
| 3 | La corde, partie 2 (fin) | mar 22/12, 17 h | `scripts/15b-corde-lettres-p2.md` | `v12-corde-p2` | `episodes/2026-12-22-corde-p2/` |

Lancer chaque session depuis `chaines/ville-absurde/` (`cd chaines/ville-absurde && claude`). **Le Mac tient 2 ou 3 rendus 3D à la fois** : si deux rendus tournent déjà, la session attend. Ordre conseillé : le Pont d'abord (il sort le premier).

## Session 1 : Le pont, partie 2

> Fabrique « Le pont d'une seule fois », partie 2 (fin), de la chaîne ville-absurde. Script validé par Sacha : `scripts/14b-pont-une-fois-p2.md`, texte à ne pas changer, y compris la section « Porte vers une saison 2 » en fin de fichier (détail à l'image seulement : un vieux pont de pierre dans la brume, au fond, qui ne touche aucune rive). Code d'atelier : `v11-pont-p2` dans `essais/style-roblox/episodes/`. Sortie : lundi 21/12 à 13 h.
>
> À lire d'abord : le `CLAUDE.md` de la chaîne, celui de `essais/style-roblox/`, et `essais/style-roblox/docs/episodes/v08-pont-p1.md`. Reprends tout ce que la partie 1 a fait : `src/t4/PontP1.tsx` (gabarit), `LieuPont.tsx`, `TroupePont.ts` (Lou, Léo été et en pull, maman à l'écharpe rayée, maire en ski), même lumière et mêmes cadrages, pour que les deux parties se suivent sans couture.
>
> Règles :
> - Opus écrit le plan de fabrication plan par plan, le sous-agent `fabricant` fabrique, le `relecteur` relit les planches intermédiaires ; tu regardes toi-même la planche finale avant de me montrer quoi que ce soit.
> - Tout nouveau personnage ou variante (la vieille dame, l'écharpe nouée…) passe d'abord par une fiche en gros plan (face, 3/4, profil), vérifiée avant d'animer.
> - Voix : Léo = `sacha`, Lou = `nina`, femmes adultes = `mere`. Pas de musique (vidéo de 13 h en rappel : j'ajoute le son dans TikTok).
> - La première image redit la règle et doit être une carte postale (« Dans cette ville… »).
> - Durée : 65 s au moins, et on s'arrête dès que l'histoire le permet.
> - Fin : image figée, coupe sèche, puis `CartonFin` (1 s, texte visible tout de suite) ; pas plus de ~0,2 s de noir avant.
> - Livrable : `episodes/2026-12-21-pont-p2/render.mp4` + `meta.json` avec `pret_a_publier: false` (je valide avant), `rappel: true`, `etiquette_ia: false`, légende et couverture reprises du script.
> - Relis `RETOURS.md` de l'atelier avant chaque étape s'il existe. Mets à jour le `CLAUDE.md` de la chaîne (section « État ») à la fin.

## Session 2 : Le train de 1936, partie 1

> Fabrique « Le train de 1936 », partie 1, de la chaîne ville-absurde. Script validé par Sacha : `scripts/17-train-1936-p1.md`, texte à ne pas changer (lis aussi `17b-train-1936-p2.md` pour semer les bons indices : le pendentif en forme de pomme, papi qui ne vient jamais à la gare). Code d'atelier : `v13-train-p1` dans `essais/style-roblox/episodes/`. Sortie : mardi 22/12 à 13 h.
>
> À lire d'abord : le `CLAUDE.md` de la chaîne, celui de `essais/style-roblox/`, et `docs/episodes/` pour « Le mur d'eau » et « Le pont » (`src/t4/MurEau.tsx` et `PontP1.tsx` sont les gabarits les plus proches ; troupe de base `TroupeVille.ts`).
>
> Règles :
> - Nouveau décor de référence (une gare d'aujourd'hui, une locomotive à vapeur de 1936 avec ses voyageurs) : décide-le toi-même sur Opus, montre-moi une image fixe du plan d'ouverture avant d'animer. La première image fait les likes : la locomotive qui entre dans la gare moderne, fumée noire, voyageurs de 1936 aux fenêtres, lisible sans le son.
> - Tout nouveau personnage (Suzanne, les voyageurs de 1936, le chef de gare) passe d'abord par une fiche en gros plan (face, 3/4, profil), vérifiée avant d'animer.
> - Opus écrit le plan de fabrication plan par plan, le sous-agent `fabricant` fabrique, le `relecteur` relit les planches intermédiaires ; tu regardes toi-même la planche finale avant de me montrer quoi que ce soit.
> - Voix : Léo = `sacha`, Suzanne = `nina`. Pas de musique (vidéo de 13 h en rappel).
> - Durée : le script, raccourci le 20/12, vise ~80 s ; 65 s au moins. Si une phrase te semble encore à couper, demande-moi.
> - Fin : on coupe juste avant le moment clé, image figée, coupe sèche, `CartonFin` (1 s) ; pas de carton « À suivre » (« suite demain 13 h » va dans la légende, pas à l'écran).
> - Livrable : `episodes/2026-12-22-train-p1/render.mp4` + `meta.json` avec `pret_a_publier: false`, `rappel: true`, `etiquette_ia: false`, légende et couverture reprises du script.
> - Relis `RETOURS.md` de l'atelier avant chaque étape s'il existe. Documente le décor et les personnages dans `essais/style-roblox/docs/episodes/v13-train-p1.md` (réutilisables pour la p2). Mets à jour le `CLAUDE.md` de la chaîne (section « État ») à la fin.

## Session 3 : La corde, partie 2

> Fabrique « La corde de lettres », partie 2 (fin), de la chaîne ville-absurde. Script validé par Sacha : `scripts/15b-corde-lettres-p2.md`, texte à ne pas changer, y compris la section « Porte vers une saison 2 » en fin de fichier (détail à l'image seulement : par la fenêtre du maire, une deuxième corde qui descend d'au-dessus des nuages). Code d'atelier : `v12-corde-p2` dans `essais/style-roblox/episodes/`. Sortie : mardi 22/12 à 17 h.
>
> À lire d'abord : le `CLAUDE.md` de la chaîne, celui de `essais/style-roblox/`, et `essais/style-roblox/docs/episodes/v09-corde-p1.md`. Reprends tout ce que la partie 1 a fait : `src/t4/CordeP1.tsx` (gabarit, entrée `src/index-corde.tsx`), `LieuCorde.tsx`, `TroupeCorde.ts` (Céleste, Mathilde, le facteur, figurants), `ObjetsCorde.tsx`. Les indices semés en p1 doivent payer : Mathilde qui tricote du papier, « Ma chère M. », la boîte à ruban de Céleste, la signature « Firmin » du maire.
>
> Règles :
> - Opus écrit le plan de fabrication plan par plan, le sous-agent `fabricant` fabrique, le `relecteur` relit les planches intermédiaires ; tu regardes toi-même la planche finale avant de me montrer quoi que ce soit.
> - Tout nouveau personnage ou variante (le maire jeune en 1966, Mathilde jeune…) passe d'abord par une fiche en gros plan (face, 3/4, profil), vérifiée avant d'animer.
> - Voix : Léo = `sacha`, Céleste = `nina`, femmes adultes = `mere`. Pas de musique (vidéo de 17 h en rappel).
> - La première image redit la règle et doit être une carte postale (« Dans cette ville… »).
> - Durée : 65 s au moins, et on s'arrête dès que l'histoire le permet.
> - Fin : image figée, coupe sèche, puis `CartonFin` (1 s, texte visible tout de suite) ; pas plus de ~0,2 s de noir avant.
> - Livrable : `episodes/2026-12-22-corde-p2/render.mp4` + `meta.json` avec `pret_a_publier: false`, `rappel: true`, `etiquette_ia: false`, légende et couverture reprises du script.
> - Relis `RETOURS.md` de l'atelier avant chaque étape s'il existe. Mets à jour le `CLAUDE.md` de la chaîne (section « État ») à la fin.
