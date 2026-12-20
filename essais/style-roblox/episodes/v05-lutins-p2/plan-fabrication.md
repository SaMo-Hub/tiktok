# « Les lutins », partie 2 (v05, fin de la série) — plan de fabrication (18/12/2026)

Chaîne : `chaines/ville-absurde/` (script : `chaines/ville-absurde/scripts/10b-lutins-p2.md`, à lire en entier : il fait foi pour le texte). **Publication le lundi 21/12/2026 à 7 h 30, en publication automatique.**
Kit t4, 9:16, 1080×1920, 30 i/s. Seul Léo parle (narrateur, voix `sacha`, mêmes réglages que v03) ; ~24 lignes `narr`, ~75-80 s.
**Son** : voix + bruitages (pouf à grelots, clochettes, atelier, fauteuil qui pivote, traîneau, cheminée, tiroir-caisse) avec ceux déjà créés pour v03 dans `outils/musique/bruitages.py`, puis **musique du catalogue très basse** (règle du matin, `chaines/ville-absurde/CLAUDE.md` § Son) : un morceau CC0 différent de `quirky-talking-cute.mp3`, `lofi-florist.mp3` et de celui de la p1 (`meta.json` de `2026-12-20-lutins-p1`).
Modèle : **`src/t4/Lutins.tsx` (partie 1, même troupe, mêmes décors, continuité stricte)**. Briques : `TroupeLutins.ts` (`MAMIE`, `mereNoel(decolle, travers)`, `MAMAN_MAISON`, `MAMAN_LUTIN`, `MAIRE_TALONS`/`maireTalons`, `MAIRE_LUTIN`, `MAIRE_PN`, `LEO_LUTIN`, `PAPI_LUTIN`, `PAPI_LUTIN_PN`, `BOULANGER_LUTIN`, `lutin()`, `manteauPereNoel()`), `AccessoiresLutins.tsx` (`Pouf`, `poufTenue`, `poufRebond`, `Toise geante={false}`, `BarbeCollee`, `ChaussureTalon`, `Traineau`), `Biscotte.tsx` (`gueule` = objet dans la gueule), `LieuxLutins.tsx` (`BureauPN {pivot, occupant}`, `AtelierLutins {toise}`, `SalonLeo`, `PlaceLutins {nuit, traineau}`).
Règles du kit : sous-titres coupés aux fins de phrase, `vif` ≥ 1,3, gestes animés sur les temps forts (jamais une pose figée dès la première image), chaque plan ≥ ~1 s, caméra à la main, aucun membre ni mèche devant un visage en gros plan, concurrency 1, `../../outils/silence.sh`.

## Nouveaux éléments (petits)

- Montage des **dix mesures** (2016 → 2026) : la toise de la place, papi genoux pliés, l'année en gros chiffres jaunes qui défile, lumière qui change (été/hiver non : toujours décembre, neige plus ou moins forte).
- **Flash sépia** : un vieux Père Noël voûté (barbe longue, manteau usé) tend le manteau à mamie lutin ; teinte sépia + vignettage.
- **Montagne de paquets à l'atelier** avec étiquettes « Offert par le maire » ; carton « 1 000 000 ».
- **Cheminée de la boulangerie** vue du toit : les bottes du maire qui gigotent ; le boulanger lutin lui tend un croissant par la trappe, terminal de paiement en main.
- **Table du réveillon** dans `SalonLeo` (papi et mamie côte à côte, Léo, Biscotte sous la table, maman qui arrive).

## Plans

| Ligne du script | Plans |
|---|---|
| 1 « Le fauteuil a tourné. » | 1a reprise de l'image figée de la fin de la p1 (fauteuil à 54°), qui finit de pivoter. |
| 2 « C'était mamie. Avec une barbe blanche. Collée. » | 2a mamie en Mère Noël (`mereNoel(0.35)`), minuscule dans le grand fauteuil, pieds dans le vide ; le coin de barbe qui se décolle ; 2b Léo lutin bouche bée. |
| 3 « Mamie, c'était le Père Noël. Depuis dix ans. » | 3a carton jaune « LE PÈRE NOËL = MAMIE ». |
| 3b « Elle m'a serré si fort… un centimètre » | 3c mamie saute du fauteuil et serre Léo ; carton jaune « −1 CM ». |
| 4 « L'ancien était fatigué… on ne rentre plus jamais chez soi » | 4a flash sépia : le vieux Père Noël tend le manteau à mamie lutin. |
| 5 « Papi le savait. Chaque premier décembre… Juste pour la voir. » | 5a montage des dix mesures, années qui défilent, papi genoux pliés à chaque fois. |
| 6 « Dix ans de mal au dos. » | 6a papi lutin qui se tient les reins ; mamie lui sourit. |
| 7 « il voulait garder le manteau… Pour qu'elle, elle rentre. » | 7a papi (`PAPI_LUTIN_PN`) serre le manteau contre lui ; mamie secoue la tête. |
| 8 « Mamie a dit non. Papi a dit oui… » | 8a dispute tendre, doigts levés ; Léo entre les deux tourne la tête de l'un à l'autre. |
| 9 « je ne voulais perdre ni l'un ni l'autre » | 9a gros plan Léo, yeux brillants. |
| 10 « la commande. Un million… « Offert par le maire. » » | 10a montagne de paquets dans l'atelier ; 10b zoom sur une étiquette lisible ; carton « 1 000 000 ». |
| 11 « Alors j'ai eu une idée. » | 11a Léo sourire en coin ; Biscotte dresse l'oreille. |
| 12 « Le vingt-quatre, le maire est venu… ses chaussures » | 12a le maire (`MAIRE_TALONS`, relevé de `TALON_H × taille`) traverse l'atelier, perché sur ses talonnettes. |
| 13 « Biscotte lui a volé une chaussure. » | 13a Biscotte file avec une chaussure vernie (échelle ~0,6) dans la gueule ; le maire en équilibre sur un pied (`maireTalons("gauche")`). |
| 14 « Un mètre quarante-neuf. » | 14a la petite toise de l'atelier, trait rouge au-dessus de sa tête ; compteur « 1,49 ». |
| 15 « Pouf. » | 15a pouf : le maire lutin (`MAIRE_LUTIN`), moustache sous le bonnet vert, outré. |
| 16 « Je suis le maire ! Je veux la plus grande place ! … le manteau » | 16a le maire tape du pied ; 16b mamie lui tend le manteau, il l'arrache, ravi. |
| 17 « Il l'a mis. Il a dit merci… Il rentre le premier janvier. Il ne le sait pas encore. » | 17a le maire (`MAIRE_PN`) dans le fauteuil, barbe de travers, pieds dans le vide ; 17b papi, mamie et Léo échangent un regard complice. |
| 18 « Le million de cadeaux, c'est lui qui les livre. Tout seul. » | 18a le traîneau qui croule sous les paquets, le maire aux rênes, décolle de travers au-dessus de la place de nuit. |
| 18b « coincé dans la cheminée… un croissant. Huit euros. » | 18c les bottes du maire qui gigotent dans la cheminée de la boulangerie ; 18d le boulanger lutin lui tend un croissant et un terminal de paiement par la trappe ; carton « 8 € ». |
| 19 « Le soir du réveillon… papi. Et mamie… dix ans. » | 19a table de Noël dans le salon : papi et mamie côte à côte (tenues normales, plus de lutins), Léo, Biscotte sous la table. |
| 20 « Maman s'est penchée pour serrer mamie… En décembre. » | 20a maman (`MAMAN_MAISON`) se penche, bras ouverts, larmes. |
| 21 « Pouf. » | 21a pouf : maman lutin (`MAMAN_LUTIN`), tout le monde se fige. |
| 22 « Elle rentre en mars. » | 22a maman lutin hausse les épaules et serre mamie quand même ; noir sec. |
| fin | carton « FIN / Et toi, tu fais combien ? Tu serais lutin ? » (le carton de fin de série de `MontagneP2.tsx`, pas « À suivre »). |

Couverture : mamie minuscule dans le grand fauteuil, barbe de travers (vers 2a), texte « LE PÈRE NOËL, C'EST MAMIE ».

## Sortie

- `chaines/ville-absurde/episodes/2026-12-21-lutins-p2/render.mp4` (avec la musique) + `render-sans-musique.mp4`.
- `meta.json` sur le modèle de `../2026-12-19-montagne-p2/meta.json`, avec :
  - légende et hashtags du script ;
  - `couverture.image_s` à l'instant de 2a ;
  - `etiquette_ia: false`, `rappel: false` ;
  - `musique` (`fichier`, `attribution: null`), `publier_avant: "2026-12-24"` ;
  - **`pret_a_publier: false`**, sans `publication`.
