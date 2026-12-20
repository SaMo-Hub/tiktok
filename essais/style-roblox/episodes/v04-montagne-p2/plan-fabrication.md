# « La montagne de cadeaux », partie 2 (v04, fin de la série) — plan de fabrication (18/12/2026)

Chaîne : `chaines/ville-absurde/` (script : `chaines/ville-absurde/scripts/07b-montagne-cadeaux-p2.md`, à lire en entier). **Publication le samedi 19/12/2026 à 10 h, en publication automatique.**
Kit t4, 9:16, 1080×1920, 30 i/s. Seul Léo parle (narrateur, voix `sacha`, mêmes réglages que v02) ; 24 lignes `narr` (dont 5b et 17b), ~80 s.
**Son** : voix + bruitages comme v02 (cloche dorée de la boîte, paquets qui s'envolent, vent, neige, porte de garage), puis **musique du catalogue mixée très bas** (règle du matin, `chaines/ville-absurde/CLAUDE.md` § Son) : un morceau CC0 différent de `quirky-talking-cute.mp3` (p1), ton merveille/tendre, par exemple `ukulele-etirwer.mp3` ou `lofi-florist.mp3`. Musique à −34 LUFS, sortie à −14 LUFS.
Modèle de mise en scène : **`src/t4/Montagne.tsx` (la partie 1, même décor, même troupe : la continuité prime)**, plus `src/t4/Lutins.tsx` pour la maman et le boulanger (`MAMAN`, `MAMAN_MAISON`, `BOULANGER` dans `TroupeLutins.ts`, tenues d'hiver). Décor : `LIEUX.montagne` (`LieuMontagne.tsx`, cavité, tunnel, ville enneigée). Troupe d'hiver : `TroupeHiver.ts` (`LEO_HIVER`, `PAPI_HIVER`/`papiHiver`, `MAIRE_HIVER`/`MAIRE_MELON`).
Règles du kit : sous-titres coupés aux fins de phrase, couche vivante `vif` ≥ 1,3, gestes sur les moments forts, caméra à la main, aucun membre ni mèche devant un visage en gros plan, rendu en concurrency 1, commandes longues avec `../../outils/silence.sh`.

## Nouveaux éléments (petits, à faire par le fabricant dans le style du kit)

- **Écriture dorée** sur le couvercle de la boîte : phrases lisibles qui apparaissent et clignotent (« Ce vœu a déjà été fait. »), ligne de 1924 qui se reforme lettre par lettre, lignes « plus de cadeaux » rayées une à une. Réutiliser la boîte et le couvercle de la p1.
- **Flash souvenir** (plan 11b) : papi enfant (8 ans, figurant enfant, même teint et mêmes yeux que papi) et **Estelle**, vieille dame à manteau long avec une petite étoile brodée ; teinte chaude et légèrement délavée, vignettage.
- **Nuée de cadeaux** qui décolle de la montagne et se disperse au-dessus des toits, un paquet par cheminée.
- Planchas qui s'envolent par la fenêtre de la cuisine ; paquet lumineux vide ouvert par maman ; hangar des pelleteuses enrubanné dont la porte se ferme seule ; banc enneigé ; lettre à l'étoile ; deux cailloux (Kevin et son frère) sur l'oreiller.

## Plans

| Ligne | Plans |
|---|---|
| 1 « On a ouvert la bouche en même temps. » | 1a reprise exacte de l'image figée de la fin de la p1 (même cadrage, même pose), qui reprend vie. |
| 2 « Le maire : Une infinité… Moi : Un seul… » | 2a / 2b contrechamps rapides, le maire puis Léo qui crient, bouches grandes ouvertes. |
| 3 « La boîte a clignoté… une phrase » | 3a la boîte entre leurs quatre mains, la lumière qui palpite. |
| 4 « Ce vœu a déjà été fait. » | 4a gros plan du couvercle, phrase dorée lisible. |
| 5 « Pas le sien. Le mien. » | 5a Léo perdu (sourcils levés) ; 5b le maire vexé, moustache qui frémit. |
| 5b « secoué la boîte… trois fois… Déjà fait » | 5c le maire secoue la boîte comme un distributeur en panne ; la phrase clignote à chaque secousse (3 secousses calées sur la voix). |
| 6 « la première ligne… les lettres sont revenues » | 6a la ligne grattée de 1924 qui se reforme lettre par lettre. |
| 7 « Que chacun reçoive un seul cadeau… » | 7a la phrase entière, l'étoile au bout. |
| 8 « Mon vœu. Mot pour mot. Cent ans avant moi. » | 8a Léo bouche bée, lumière dorée sur le visage. |
| 9 « Le maire est devenu tout blanc… l'étoile » | 9a le doigt du maire sur l'étoile, moustache qui tremble. |
| 10 « C'est ma grand-mère. Estelle… » | 10a gros plan du maire, yeux humides (expression triste). |
| 11 « Papi a enlevé son bonnet… J'avais huit ans… » | 11a papi, bonnet à la main, sourire tendre ; 11b flash souvenir : papi enfant et Estelle devant le passage derrière le sapin. |
| 12 « Les gagnants d'après avaient effacé son vœu… » | 12a la liste : les lignes « plus de cadeaux » rayées une à une. |
| 13 « la boîte s'est ouverte. Et la montagne s'est envolée. » | 13a lumière blanche, les paquets décollent autour d'eux. |
| 14 « Des milliers de paquets… comme des oiseaux. Un seul par maison. » | 14a plan large merveille : nuée de cadeaux au-dessus de la ville enneigée, qui se disperse vers les cheminées (tenir, c'est l'image de la couverture). |
| 15 « Les quarante-sept planchas de maman… » | 15a les planchas qui s'envolent par la fenêtre de la cuisine. |
| 16 « Maman a reçu une journée… pleuré… dormi » | 16a maman ouvre un paquet vide et lumineux, larmes ; 16b maman endormie sur le canapé. |
| 17 « la rue de la boulangerie est réapparue… » | 17a la rue dégagée, le boulanger sort, farine sur le nez, étonné. |
| 17b « Les douze pelleteuses… Un garage. Fermé à clé. » | 17c les pelleteuses rangées dans un hangar enrubanné, la porte qui se ferme toute seule. |
| 18 « Le maire a reçu une vieille lettre… » | 18a le maire de dos sur un banc enneigé, la lettre à l'étoile dans les mains (on ne lit jamais la lettre). |
| 19 « Moi, j'ai reçu un tout petit paquet. » | 19a Léo dans sa chambre (gommes, pull XXXL de la p1), un paquet minuscule. |
| 20 « Dedans, il y avait un caillou. » | 20a le caillou dans sa paume ; Léo fixe la caméra. |
| 21 « Kevin a un frère. » | 21a les deux cailloux côte à côte sur l'oreiller ; noir sec. |
| fin | `CartonFin` : « Et toi, ton seul cadeau, ce serait quoi ? » (pas de « À suivre » : fin de série). |

Couverture : la nuée de cadeaux au-dessus des toits (vers 14a), texte « LA MONTAGNE S'ENVOLE ».

## Sortie

- `chaines/ville-absurde/episodes/2026-12-19-montagne-p2/render.mp4` (avec la musique) + `render-sans-musique.mp4`.
- `meta.json` sur le modèle de `../2026-12-18-montagne-p1/meta.json`, avec :
  - titre « La montagne de cadeaux — partie 2 », légende et hashtags du script ;
  - `couverture.image_s` à l'instant de 14a, et `etiquette_ia: false`, `rappel: false` ;
  - `musique` (`fichier`, `attribution: null`), `publier_avant: "2026-12-24"` ;
  - **`pret_a_publier: false`**, sans `publication` : la session principale publie après relecture.
