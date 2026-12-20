# « Le mur d'eau », partie 3 « 1526 » (v05) — plan de fabrication (18/12/2026)

Script source : `chaines/ville-absurde/scripts/08c-mur-eau-p3.md`. Texte de la voix : `script.json` de ce dossier (24 lignes, déjà
écrit, **à reprendre mot pour mot**). Seul écart avec le script : la réplique de papi (ligne 13) est dite par le narrateur au discours
indirect (aucune voix de vieil homme dans `assets/voix/README.md`, et on ne crée pas de voix sans l'accord de Sacha).

Fin de la série, suite directe de la partie 2 (`episodes/v03-mur-eau-p2/`, code `src/t4/MurEauP2.tsx`, version v4 =
`out/t4/mureau/mur-eau-p2-v4.mp4`). Mêmes décors (`LieuMurEau.tsx`), même troupe (`TroupeVille.ts`), même lumière, même qualité : le
spectateur doit croire que c'est le même film. Kit t4, 9:16, 1080×1920, 30 i/s, ~100-108 s.

## Règles

- **Ne pas changer le rendu des parties 1 et 2** : nouvelle composition `MurEauP3`, code dans `src/t4/MurEauP3.tsx` (copier ce qu'il faut
  de `MurEauP2.tsx` ; ce qui est factorisé ne change pas le résultat de `MurEau` / `MurEauP2`).
- **Voix** : `script.json` est prêt (`narr` = sacha, `nina` = nina, `mere` = mere, `vitesse_commune` 1,15, `1526` à l'affichage). Contrôle de
  chaque ligne au `mlx-whisper` ; refaire une prise ratée (mot avalé, « Anaïs » ou « Martin » mal dit, intonation de question absente sur
  « c'est leur chagrin ? » et « Tu viens ? »).
- **Pas de musique** : voix + bruitages (eau, bulles, grondement, foule, éclaboussure de la goutte, tôle écrasée, craquement de la fissure
  qui se referme, grand souffle d'eau quand le mur s'ouvre, puis calme).
- Animation comme la p2 : couche vivante partout (`Ac`, humeur par plan), personne n'est jamais statique, caméra déjà en mouvement à la
  1re image, un plan par membre de phrase dans l'action, on tient longtemps dans l'émotion (lignes 7, 9, 16, 20, 22). Nina et les gens
  de l'eau flottent (`NINA_V`, `MERE_V`) ; bulles quand un personnage de l'eau parle.
- Sous-titres comme la p2. **Mots jaunes** : 1526, chagrin, Martin, Anaïs, devant tout le monde, porte, date.
- Lumière : aube puis matin côté sable (la p2 finit à l'aube) ; flashback en **sépia** (étalonnage du plan : saturation basse, teinte
  brun-doré, léger grain et vignette forte ; un fondu blanc court pour entrer, un fondu pour sortir à la fin de la ligne 7).

## Nouveaux éléments à fabriquer

- **Flashback 1526** : la même rue, **sans mur** : moitié eau (sol de sable mouillé, flaques, gens de l'eau qui flottent bas avec cheveux
  qui ondulent) et moitié sable, des gens des deux côtés qui se tiennent la main en chaînes. Pas besoin d'eau en volume : une bande d'eau
  peu profonde au sol (`EauGlobale` ou plan d'eau) suffit, le sépia unifie.
- **Anaïs** (fille de la mer, ~12 ans) et **Martin** (garçon du sable, ~12 ans) : variantes de tenues existantes, **pas de nouveau visage**.
  Anaïs = base `NINA` avec cheveux bleu nuit longs (`MechesLongues` c `#1a3c6a`), robe d'une autre couleur (nacre/ivoire), coquillages ;
  Martin = base `LEO` avec cheveux châtain clair, tunique de lin écrue, chèche ; tous deux plus « anciens » (pas de cartable ni de tissu
  moderne). Sépia par-dessus : on doit les reconnaître comme « un Léo et une Nina d'avant » sans les confondre (couleurs de cheveux
  et silhouettes différentes).
- **Cœur gravé neuf** : même texture que `texCoeur` mais sillons nets et clairs, sans usure, initiales « A + M » bien lisibles, date 1526.
- **Le maire** : mégaphone (cône de tôle peinte rouge et blanc) ; **sa voiture** : petite voiture de maire (berline ancienne, noire à
  chromes, fanion tricolore), posée côté sable près des barrières ; version **aplatie** après la goutte (hauteur ×0,25, roues écartées,
  portière tombée, eau qui ruisselle).
- **Sacs de sable** (toile beige, ficelle) qui flottent lentement vers le haut dans la paroi.
- **Goutte géante** (« grosse comme un bus », ~6 unités) : sphère d'eau déformée qui tombe, puis éclaboussure en couronne + gerbe.
- **Demi-coquillages** : deux moitiés d'une coquille Saint-Jacques nacrée, chacune sur un cordon de cuir (celui de papi = celui semé au
  plan 16 de la p2), « M » gravé sur l'une, « A » sur l'autre ; posées face à face de part et d'autre de la membrane, elles forment une
  coquille entière (léger halo quand elles s'emboîtent).
- **Mur qui s'ouvre en porte** : la paroi s'écarte en **arche** (≈ 6 de large, 10 de haut) : deux voûtes d'eau qui se replient vers le haut,
  sol de sable d'un côté et sol de la ville d'eau de l'autre, au même niveau, qui se font face sous la voûte ; lumière d'aube qui traverse
  l'eau (caustiques sur le sable) ; poissons qui passent au-dessus de l'arche.
- **Nouveau cœur « L + N »** sous l'ancien sur le rocher de la cachette, gravure fraîche (sable clair dans les sillons) ; **date floue**
  dessous : gravure de 8 chiffres écrits « JJ.MM.AAAA » volontairement illisibles (flou de profondeur + gravure à moitié couverte de sable
  humide). Personne ne doit pouvoir la lire, même en mettant en pause.

## Plans (une ligne du script = un groupe de plans)

| L | Texte (début) | Plans |
|---|---|---|
| 1 | « La fissure grandissait… regardait en l'air. » | 1a reprise de la dernière image de la p2 (22a : la fissure tout en haut, gouttes qui se détachent), la caméra descend le long de la paroi ; 1b la foule côté sable, à l'aube, têtes levées (contre-plongée), Léo au milieu ; 1c côté eau : Nina et sa mère, têtes levées. |
| 2 | Mère : « En 1526, il n'y avait pas de mur. » | 2a gros plan de la mère derrière la paroi, calme et grave (`triste`, pas `horreur`), bulles. Lent travelling avant. |
| 3 | « Une seule ville… Main dans la main. » | Fondu blanc → sépia. 3a plan large en grue de la rue de 1526 sans mur, moitié eau moitié sable, des chaînes de gens main dans la main ; 3b plan rapproché : une main de l'eau qui prend une main du sable, sourires. |
| 4 | Mère : « Une fille de la mer… Anaïs et Martin. » | 4a sépia : Anaïs et Martin assis sur le rocher (cachette sans mur ni barrières), elle les cheveux qui flottent, lui couvert de sable, rient ; 4b gros plan sur Anaïs au mot « Anaïs », puis Martin au mot « Martin » (deux coupes calées sur les mots). |
| 5 | « A plus M. Le cœur sur le rocher. » | 5a gros plan du cœur gravé tout neuf (sépia), la main de Martin finit la dernière entaille avec une pierre ; 5b **fondu enchaîné** vers le même cœur usé d'aujourd'hui (texture actuelle, couleur), même cadrage. Retour au sépia ensuite. |
| 6 | Mère : « Leurs familles ne voulaient pas… lâcher la main. » | 6a sépia : la foule en cercle, des adultes qui tirent les deux enfants en sens contraire par les épaules et les bras (pose d'`Expulsion4` : bras tirés en arrière, secousse) ; 6b les mains des deux enfants encore jointes, bras tendus, doigts qui glissent. |
| 7 | « À la seconde où leurs doigts… Plus haut que les nuages. » | 7a gros plan des doigts qui se séparent (ralenti) ; 7b au mot « dressée » : plan large, derrière Anaïs emportée, la mer se lève d'un coup en mur (montée rapide, gerbe, secousse caméra, grondement) ; 7c la caméra monte avec le mur jusqu'au-dessus des nuages ; le sépia se dissout en couleur pendant la montée → on retrouve le mur d'aujourd'hui. Plan tenu. |
| 8 | Nina : « Alors le mur… c'est leur chagrin ? » | 8a gros plan Nina, `triste`, bulles, cheveux qui flottent. |
| 9 | Mère : « Cinq cents ans de chagrin… réveillé. » | 9a la mère regarde la fissure (regard vers le haut), puis baisse les yeux vers Nina ; 9b insert : la fissure tout en haut qui s'allonge d'un coup (craquement). |
| 10 | « Le maire a crié… remontés en flottant. » | Comique, coupes rapides. 10a le maire derrière ses barrières, mégaphone, `colere` ; 10b trois ouvriers (`figurantVille` sable, gilets) lancent des sacs de sable dans la paroi ; 10c au mot « Dans l'eau » : les sacs entrent dans le mur ; 10d les sacs remontent lentement en flottant, le maire suit des yeux, bouche ouverte. |
| 11 | « Une goutte est tombée… la voiture du maire. » | 11a contre-plongée : une goutte énorme se détache tout en haut et tombe (ombre qui grandit au sol) ; 11b plan large : elle s'écrase sur la voiture (`choc`, gerbe, secousse), voiture aplatie ; 11c le maire trempé, cheveux plaqués, melon qui coule, `choque`. Silence 0,4 s avant « Sur la voiture du maire » pour le gag. |
| 12 | « Alors papi a sorti un collier… un M gravé dessus. » | 12a papi tire le cordon de sous sa chemise (même cordon qu'en p2 plan 16) ; 12b gros plan main de papi : le demi-coquillage, le M (lumière qui accroche la nacre) ; 12c Léo bouche bée (`choque`). |
| 13 | « Papi a murmuré que Martin… plus personne n'y croyait. » | 13a papi ému (`triste` qui tourne en petit sourire), le collier dans la main, regard vers le mur ; 13b Léo qui le regarde, puis vers la foule ; plan long et doux. |
| 14 | « De l'autre côté, la mère de Nina… Avec un A. » | 14a la mère ouvre la main derrière la paroi : l'autre moitié, le A ; 14b profil symétrique (comme le 35a de la p1) : papi côté sable, la mère côté eau, chacun pose sa moitié contre la membrane, au même endroit ; les deux moitiés s'emboîtent à travers l'eau (halo doux, anneaux d'ondes). |
| 15 | « On les avait séparés… Devant tout le monde. » | 15a Léo regarde la foule (contrechamp : visages côté sable, côté eau derrière la paroi) ; 15b puis Nina ; regards qui se croisent, `determine`. |
| 16 | « J'ai passé ma main à travers… nous regardait. » | 16a gros plan : la main de Léo entre dans la membrane (anneaux, comme p2 2a) ; 16b Nina la prend (`LumieresMains`, orange et bleu mêlés) ; 16c **plan large tenu ~3 s** : les deux mains jointes dans la paroi, toute la foule des deux côtés, silence (juste l'eau). |
| 17 | « Papi a posé sa main… en face. » | 17a papi pose sa main dans le mur à côté de celle de Léo ; la mère la prend en face. |
| 18 | « Puis le boulanger. Les pompiers… Le homard. » | Coupes rapides, une par mot : 18a le boulanger (`BOULANGER` de `TroupeLutins.ts`, sans bonnet) pose sa main ; 18b les pompiers de l'eau (`pompier`) en face ; 18c gag : la pince du homard serre la main du boulanger, qui grimace (`douleur`) ; 18d travelling latéral le long d'une rangée de mains qui s'allonge des deux côtés. |
| 19 | « Le maire est resté derrière… Un seul. » | 19a le maire trempé, seul derrière ses barrières, bras croisés ; 19b il regarde sa voiture aplatie ; 19c il avance, pose **un index** du bout des doigts dans la paroi, l'air vexé (`mepris` qui fond). |
| 20 | « La fissure s'est refermée… Comme une porte. » | Merveille, plans tenus. 20a tout en haut, la fissure se referme comme une couture (lumière qui s'éteint) ; 20b au mot « écroulé » : la foule recule d'un pas, grondement ; 20c au mot « ouvert » : la paroi s'écarte en arche, l'eau se replie en voûte, lumière d'aube qui la traverse (caustiques) ; 20d plan large frontal : sable et ville d'eau face à face sous la voûte, les mains toujours jointes au milieu, la foule bouche bée. |
| 21 | « Depuis, dans cette ville… pour deux mains. » | 21a matin, plus tard : la porte dans le mur, des gens des deux côtés qui passent deux par deux, main dans la main ; 21b Nina sur le seuil, côté eau, cheveux qui flottent, tend la main vers la caméra (bras ouvert vers l'extérieur, pas devant le visage). |
| 22 | Nina : « Tu viens ? » | 22a gros plan Nina, sourire (`sourire` puis `ferme_heureux`), bulles. Tenir 1 s après la réplique. |
| 23 | « Ce matin, sur le rocher… L plus N. » | 23a la cachette, matin : travelling vers le rocher ; 23b gros plan : l'ancien cœur « A + M / 1526 », la caméra descend : dessous, un cœur frais « L + N ». |
| 24 | « Et en dessous, une date… pas encore arrivée. » | 24a la caméra continue de descendre : la date, floue et à moitié sous le sable, impossible à lire ; lent travelling avant ; image figée ; noir sec. |
| — | carton | `CartonFin` adapté : « FIN… ? » blanc (au lieu de « À SUIVRE… »), pas de « PARTIE N » ou « PARTIE 3 » en jaune selon ce qui rend le mieux, titre jaune « C'est quoi, cette date, d'après toi ? » ; fond = image figée de 24a sans sous-titres ; grondement doux à 0,3. |

## Couverture

L'arche d'eau ouverte (20d), Léo et Nina main dans la main dessous ; texte (ajouté dans l'appli) « LE MUR S'EST OUVERT ». Renseigner
`couverture.image_s` dans le `meta.json`.

## Sortie attendue

- Vidéo : `out/t4/mureau/mur-eau-p3-v1.mp4`, puis copie dans `chaines/ville-absurde/episodes/2026-12-19-mur-eau-p3/render.mp4`.
- `meta.json` sur le modèle de `chaines/ville-absurde/episodes/2026-12-18-mur-eau-p2/meta.json` : `titre` « Le mur d'eau — partie 3 »,
  `texte_tiktok` = « Partie 3 (fin) 🌊🏜️ Le mur ne s'est pas écroulé… il s'est ouvert. C'est quoi, la date sous le cœur, d'après toi ? 👇
  #histoire #animation #roblox #partie3 », `etiquette_ia` false, **`"pret_a_publier": false`** (validation de Sacha), `note` avec le texte
  de couverture.
- Planche de revue : une image par plan (`out/t4/mureau/revue-p3/`).
- Notes de l'épisode (modules nouveaux, pièges) dans `docs/episodes/v05-mur-eau-p3.md`.
