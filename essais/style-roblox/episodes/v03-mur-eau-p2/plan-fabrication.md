# « Le mur d'eau », partie 2 « Le contact » (v03) — plan de fabrication (17/12/2026)

Script source : `chaines/ville-absurde/scripts/08b-mur-eau-p2.md` (22 lignes + carton ; texte à reprendre **mot pour mot**).
Suite directe de la partie 1 (`episodes/v01-mur-eau/`, composition et code `src/t4/MurEau.tsx`, version v6 animée).
Mêmes décors (`LieuMurEau.tsx`), même troupe (`TroupeVille.ts`), même lumière, même qualité : le spectateur doit croire que
c'est le même film. Kit t4, 9:16, 1080×1920, 30 i/s, ~100 s.

## Règles

- **Ne pas changer le rendu de la partie 1** : ce qui est partagé se factorise sans modifier le résultat de `MurEau` (ou se copie
  dans `src/t4/MurEauP2.tsx`). Composition nouvelle : `MurEauP2`.
- **Voix** (`script.json`, comme v01) : `"voix_commune": {"narr": "sacha", "nina": {"voix": "nina", "niveau_db": 0}, "mere": {"voix": "mere", "niveau_db": 0}}`,
  `vitesse_commune` 1,15, `affichage` : `mille cinq cent vingt-six` → `1526`. Contrôle de chaque ligne au `mlx-whisper`.
- **Pas de musique** (règle de la chaîne) : voix + bruitages seulement (bruits d'eau, bulles, vent, grondement, foule).
- Animation v6 : couche vivante partout (`Ac`, humeur par plan), personne n'est jamais statique, caméra déjà en mouvement à la
  1re image, un plan par membre de phrase dans l'action, on tient plus longtemps dans l'émotion (lignes 3-4, 12, 16-19).
  Nina et les gens de l'eau flottent (`NINA_V`, `MERE_V`) ; quand Nina parle, des bulles sortent de sa bouche.
- Sous-titres comme la p1 (coupés aux fins de phrase, `/[\p{L}\p{N}]/u`). Mots jaunes : toucher, chaude, eau, vent, mètre, 1526, fissure.
- **Nouveau état du personnage** : Léo **sous l'eau** (cheveux et foulard qui flottent comme ceux de Nina, petites bulles quand il
  parle ou respire) et Nina **côté air** (cheveux mouillés qui retombent, gouttes). Seulement quand ils se tiennent la main.

## Plans (une ligne du script = un groupe de plans)

| L | Texte (début) | Plans |
|---|---|---|
| 1 | « On a touché le mur. Et pendant une seconde… rien. » | 1a reprise exacte du dernier plan de la p1 (35a : profil symétrique, minuit, deux mains sur la `Membrane`), image presque figée 1 s, silence ; 1b léger travelling avant. |
| 2 | « Puis ma main est passée à travers… eau tiède. » | 2a gros plan : la main de Léo s'enfonce dans la membrane, anneaux d'ondes ; 2b visage de Léo, surpris. |
| 3 | « Et j'ai senti sa main. Elle était chaude. » | 3a les deux mains qui se serrent dans l'épaisseur du mur, lumière chaude (orange, côté Léo) et bleue (côté Nina) mêlées (`LumieresMains`, loin des têtes). |
| 4 | Nina : « Elle est chaude… » | 4a gros plan Nina, sourire `ferme_heureux` puis yeux ouverts, bulles. |
| 5 | « Main dans la main, on a traversé… sans me noyer. » | 5a Léo passe de l'autre côté (traversée de la membrane) ; 5b sous l'eau, cheveux qui flottent, il retient son souffle (joues gonflées), 5c il inspire, yeux écarquillés, bulles : il respire. |
| 6 | « Tant qu'on se tenait la main… comme moi. » | 6a plan large : les deux enfants, mains jointes, flottent au-dessus d'une rue sous l'eau, poissons autour. |
| 7 | « Elle m'a montré sa ville… nager avant de marcher. » | Trois plans rapides (≈ 1 s chacun) : 7a rue aux maisons de corail ; 7b lampadaires-méduses qui s'allument un à un ; 7c école : bébés qui nagent devant une maîtresse (gag). |
| 8 | « Les pompiers s'entraînaient toujours sur le homard. Il dormait. » | 8a caserne de nuit (décor du plan 5a de la p1) : jet sur le homard, qui ronfle (bulles « Z »). |
| 9 | « Puis on est passés de mon côté… le vent. » | 9a côté sable, nuit : Nina sort la tête de la paroi, cheveux qui retombent mouillés, yeux écarquillés ; mains toujours jointes. |
| 10 | Nina : « C'est ça, le vent ? Ça chatouille ! » | 10a gros plan Nina qui rit, cheveux soulevés par le vent, gouttes. |
| 11 | « Elle a vu le désert sous la lune… c'était nul. » | 11a dunes sous la lune, les deux marchent main dans la main ; 11b Nina, grain de sable sur la langue, grimace `mepris`. |
| 12 | « Toute la nuit, on ne s'est pas lâché la main. » | 12a les deux assis sur une dune, de dos, mains jointes, la lune, la ville et le mur au loin ; plan tenu, très lent. |
| 13 | « Mais à l'aube, il y a eu un bruit… l'a entendu. » | 13a lever du jour, le sol tremble (secousse caméra, sable qui coule) ; 13b les gens sortent des maisons, têtes tournées vers le mur. |
| 14 | « Le mur avait avancé. D'un mètre… cinq cents ans. » | 14a plan large : la paroi a avalé la fontaine à sec et un étal du marché ; des jarres et des fruits flottent dans le mur ; 14b la trace nette au sol (marque de l'ancienne limite à un mètre). |
| 15 | « Le maire a pointé son doigt sur moi… tournée. » | 15a le maire (écharpe, melon) pointe Léo, `colere` ; 15b contrechamp : la foule se retourne d'un coup, Léo seul au milieu. |
| 16 | « Papi m'a regardé… Comme s'il savait. » | 16a gros plan de papi, `triste`, regard qui glisse vers le haut du mur ; **sa main serre sous sa chemise un cordon qui dépasse** (le demi-coquillage « M », jamais montré en entier : c'est l'indice de la partie 3). |
| 17 | « De l'autre côté, la mère de Nina… nos mains. » | 17a la mère derrière la paroi voit les mains jointes ; elle porte la main à sa bouche, `horreur`. |
| 18 | Mère : « Pas encore… Pas comme en 1526. » | 18a gros plan de la mère, terrifiée, bulles. |
| 19 | Nina : « Maman… Qu'est-ce qui s'est passé en 1526 ? » | 19a gros plan Nina, bulles, inquiète. |
| 20 | « Sa mère n'a pas répondu… tout en haut du mur. » | 20a la mère lève les yeux ; 20b la caméra monte le long de la paroi (raie, poissons), jusqu'aux nuages. |
| 21 | « Là-haut… une fissure est apparue. » | 21a tout en haut, au-dessus des nuages : une fissure blanche dans l'eau, lumineuse. |
| 22 | « Et elle grandissait. » | 22a la fissure s'allonge, des gouttes géantes se détachent vers la ville ; image figée ; noir sec. |
| — | carton | `CartonFin` : « À SUIVRE… », « PARTIE 2 », titre « Qu'est-ce qui s'est passé en 1526 ? », fond = image figée de 22a sans sous-titres, tonnerre à 0,3. |

## Couverture

Léo qui respire sous l'eau, la main de Nina dans la sienne (image tirée de 5c ou 6a) ; texte « IL RESPIRE SOUS L'EAU ».
Renseigner `couverture.image_s` dans le `meta.json`.

## Sortie attendue

- Vidéo : `out/t4/mureau/mur-eau-p2-v1.mp4`, puis copie dans `chaines/ville-absurde/episodes/2026-12-18-mur-eau-p2/render.mp4`.
- `meta.json` sur le modèle de `chaines/ville-absurde/episodes/2026-12-17-mur-eau-p1/meta.json`, légende et hashtags du script,
  **`"pret_a_publier": false`** (validation de Sacha avant publication).
- Planche de revue : une image par plan (`out/t4/mureau/revue-p2/`).
