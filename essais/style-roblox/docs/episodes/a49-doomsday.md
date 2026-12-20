# « Doomsday » (a49, Anime Cube, épisode unique, 20/12/2026) — références

Script : `episodes/a49-doomsday/script.md` (validé par Sacha) → `script.json` ; plan : `episodes/a49-doomsday/plan-fabrication.md`.
Références fabriquées le 20/12/2026 (personnages, objets, décors) ; épisode, voix et sons pas encore faits.
Rien n'est partagé avec une autre série (ni troupe de ville-absurde, ni héros d'Anime Cube) ; **aucun fichier partagé modifié**, sauf un
ajouts additifs à `Cheveux4.ts` (coupes `animeRiku`, `animeThor`, `animeHulk`) et à `VisageAnime.ts` (`VISAGE_PERSO[nom].sourcilEp` = épaisseur des sourcils ; absent = rendu d'origine).

## Fichiers

| Fichier | Contenu |
|---|---|
| `src/t4/TroupeDoomsday.ts` | distribution (voir tableau) ; enregistre à l'import les yeux de `yeuxDoomsday.json` dans `YEUX5` et les têtes `tete-<nom>-1` dans `VISAGES_A_CHARGER` (yeux5.json et Visage4.ts intacts) ; type `TenueDD` = Tenue4 + `objetD/objetG` |
| `src/t4/TenuesDoomsday.ts` | habits `mesure` : `riku`, `mereRiku` (+ jupe `MODELES_JUPE.mereRiku`), `mereSport`, `grandPere`, `ramen`, `chef`, `thor`, `hulk` (`VERT_HULK`), `fatalis` |
| `src/t4/AccessoiresDoomsday.tsx` | `Badge {texte, s, penche}`, `Hachimaki {c, point, y, r}`, `Marteau {cadre: main \| libre, angle, roule, s, lueur, t}` (Mjolnir), `ChaussureGeante {c, c2, cote}`, `MasqueFatalis {yeux, t}`, `CapucheFatalis {c}`, `PlatreBras`, `PlatrePied`, `EcharpeBras`, `Bequille {long}` |
| `src/t4/ObjetsDoomsday.tsx` | `Vaisseau {t, rampe, poussee, trains}`, `Banderole {t, larg, y, texte "l1\|l2"}`, `Calendrier {k, s}`, `PhotoVictor {s}`, `Tele {t, allumee, ecran: info \| fatalis, lumiere}`, `BolRamen {s, vapeur, baguettes}`, `NouillesVol {de, vers, k, enroule, axe, r, arc}`, `EclairVert {de, vers, age, dur, seed, w, lumiere}`, `EclairVertProche`, `ApparitionFatalis {k, taille}`, `CarteMembre {s}`, `Smartphone {lumiere}` |
| `src/t4/LieuxDoomsday.tsx` | `VillageDD` (ddVillage), `MaisonDD` (ddMaison), repères `DD`, lumières `ECL_DD` (`jour`, `soir`, `maison`) et `vertDD(k)`, registre `LIEUX_DD` (même forme que `LIEUX`, sans toucher à Decors4) |
| `src/t4/FicheDoomsday.tsx`, `src/t4/TestDoomsday.tsx` | fiche des personnages (12 × 12 images + 15 extras) ; 23 vues 9:16 du décor proches des plans (`VUES_DD`, `--props='{"nom":…}'` ou `{"vue":{…}}`) |
| `src/index-a49.tsx` | entrée de rendu réduite (FicheDoomsday, TestDoomsday ; y ajouter Doomsday et RelectureDoomsday) |
| `outils/planche_doomsday.py` | `fiche` → `out/t4/doomsday/fiche.jpg`, `fiche-visages.jpg` ; `decors` → `decors.jpg` |
| `outils/yeux2/exporter_doomsday.py` | écrit `src/t4/yeuxDoomsday.json` (yeux 71-76 et 78 ; le 77 n'est plus utilisé) et imprime `visageYeuxY` de chaque œil |

Contrôle :
```
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a49.tsx FicheDoomsday out/t4/doomsday/rendu --sequence --image-format=jpeg --concurrency=1
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a49.tsx TestDoomsday out/t4/doomsday/decors --sequence --image-format=jpeg --concurrency=1
/usr/bin/python3 outils/planche_doomsday.py tout
```
(~15 s et ~10 s.)

## Personnages

| Constante | Qui | Œil | Coiffure, teinte | Tenue, accessoires |
|---|---|---|---|---|
| `RIKU` / `RIKU_BADGE` | 14 ans, narrateur, sans pouvoir (taille 0,92) | 71 = 09 rond, sans cils, iris brun chaud | `animeRiku` (pointes relevées), noir-brun #241a16 | sweat à capuche bleu ciel (capuche baissée = `capuche`), jogging gris, baskets ; `Badge` « VISITEUR » |
| `MERE` | sa mère, autoritaire | 72 = 05 un peu fermé, cils, iris brun-rouge | `chignonTire` brun | robe prune, tablier blanc (bavette peinte + jupe 3D `mereRiku`) ; `loucheMere(angle)` = `Louche` de ObjetsDV2 en `objetD` |
| `MERE_SPORT` | la même, recrue | 72 | idem + `Hachimaki` rouge | survêtement bleu nuit à bandes rouge/blanc, étoile, « RECRUE » au dos, baskets |
| `GRAND_PERE` | tout petit (0,8), très vieux, calme | 73 = 25 mi-clos, sans cils, iris gris | chauve + `TempesBlanches` (mèches fines plaquées au-dessus des oreilles, sans boules) | kimono gris-bleu, haori sombre à blason au dos, hakama, tabi et zori peints ; `Lunettes` (y −0,08 : les défauts les mettent sur le front), `Barbiche`, `Moustache` |
| `RAMEN` | le marchand (1,05), jovial | 74 = 08 rond, iris ambre | chauve + `Hachimaki` blanc | veste blanche, tablier bleu marine « RAMEN » au bol fumant ; `MoustacheGuidon` noire |
| `CHEF` / `CHEF_PLATRE` | le chef du village (1,02), pompeux | 75 = 02 lourd, iris olive | `raieCote` gris | haori noir à blasons blancs, hakama rayé ; `MoustacheGuidon` grise ; plâtré : `PlatreBras` (main droite), `PlatrePied` (pied gauche), `EcharpeBras`, `bequilleChef()` en `objetG` |
| `THOR` / `THOR_CARTE` | 1,15 | 76 = 06, iris bleu | `animeThor` (longs aux épaules, front dégagé, volume contenu), blond doré terne #b8a070 (une teinte plus saturée vire à l'orange) | armure noire à six disques d'argent, bras nus, brassards d'argent, longue cape rouge (`cape`) ; `Barbe` blonde courte ; `marteauThor(angle, lueur, t)` ; `CarteMembre` à la main droite |
| `HULK` / `HULK_DECHAUSSE` / `HULK_PIEDS_NUS` | 1,75 (Perso4 agrandi) | 78 = 01 lourd (paupière basse et épaisse, sans cils), iris vert ; `VISAGE_PERSO.hulk` : gros sourcils froncés au neutre (`sourcilEp` 2,1), `triste` = penaud | `animeHulk` (courts, noirs, épis désordonnés) | peau verte musclée peinte, pantalon violet déchiré au mollet ; `ChaussureGeante` aux deux pieds (`extraPiedD/G`) ; déchaussé = basket droite dans la main gauche |
| `fatalis(t, {yeux, capuche, cape})` / `FATALIS` / `FATALIS_TABLE` | 1,2, aucun visage (`visageNu`) | — | — | `MasqueFatalis` (casque complet, lisible de dos), `CapucheFatalis`, armure d'acier sur tunique verte, boucle d'or, gantelets (`gant`), cape verte `#245030` ; à table : sans cape ni capuche |
| `villageois(g)` | figurants du village | yeux des figurants | `figurant(…, {maison: "village"})` | tuniques et robes de village de Troupe4, peaux variées |

Yeux : dérivés par `oeil_doux.py` (+ `iris_teinte.py`), commandes dans l'en-tête d'`outils/yeux2/exporter_doomsday.py` ; pas importés dans Figma.
Têtes = copies de `tete-fig1-2.png`. `visageYeuxY` imprimé par l'exporteur.

## Lieux (coordonnées LOCALES ; origines village (52000, 0, 0), maison (53000, 0, 0))

- **Village** : place dallée x ±22, z −26 → +24 ; **temple** au nord (plateforme haute de 1,6 de z −44 à −30, salle à piliers rouges, deux toits
  courbes à coins relevés, faîtage d'or ; bord du toit avant `DD.village.bordToit` (0, 9,6, −28,6)) ; portique rouge au sud (z 24) ; échoppe de
  ramen à l'ouest (`ramen` (−15, 0, 2), le marchand derrière en (−16,6, 0, 2), comptoir à 2,4 ; rideau rouge « RAMEN », lampion, marmite
  fumante) ; maisons de bois sombre à étage blanc des deux côtés (|x| ≥ 23) ; **maison du grand-père** à l'est (porte coulissante en
  `DD.village.porte` (22,85, 0, −12), rideau vert, bonsaï ; `porte` 0…1) ; **ruelle est** z 8 (x 22 → 80, 7 de large) ; horloge sur poteau
  `horloge` (11, 9,5, −17,4), `heure` décimale ; **vaisseau** en (0, 0, −6), nez vers le temple, bas de la rampe vers z +9 ; banderole au-dessus de
  la file (mâts x ±5,65, z 13,5) ; table « AUDITIONS » (5,2, 0, 9,5) ; pins, mont enneigé, collines, nuages (verts sous `orage`).
  `orage` : nuages verts bas et quatre éclairs verts en boucle au loin ; `apparition` : silhouette de Fatalis au liseré vert au-dessus du temple.
- **Maison** : pièce x ±10, z ±7, H 8. Salon (x < 0, tatamis) : télé (−5,5, 0, −6,1) écran face +z centré à y 2,5 ; photo de Victor sur un petit
  meuble à sa droite (−3,75, 1,4, −6,05) ; table basse ronde, coussins du grand-père (−5,5, 0, 1,2) et de Riku (−8,2, 0, −0,4) (s'y poser à
  y 0,42) ; calendrier sur le mur x −10 (z −2,5, y 6,3). Cuisine (x > 0, plancher) : plan de travail et réchaud au fond, table (5, 0, 0) plateau
  à 2,4, chaise de Fatalis (5, 0, 2,3) dossier à +z (il regarde −z), chaise d'en face (5, 0, −2,3), place de la mère (8, 0, 0,6). `capeChaise` = la
  cape verte drapée sur le dossier, `ramen` = deux bols fumants.
- Lumières : `ECL_DD.jour` (soleil doré, débouchage frontal 4), `vertDD(k)` (ciel, brume, hémisphère et soleil qui verdissent, k quantifié au
  vingtième), `ECL_DD.soir` (heure dorée + clé chaude fixe ; `lanternes` 1), `ECL_DD.maison` (lampes de papier, ambiance `bougies`).
  Passer `amb` explicitement à `Eclairage4` (`amb="jour"`, `"bougies"`) : les préréglages le contiennent mais le type l'exige.

## Pièges relevés (vues du 20/12/2026)

- Caméra dans le vaisseau (x ±10, z −19 → +9) ou dans une maison (|x| > 21 hors ruelle ; z > 29 au sud) = image noire ou mur plein cadre.
- Les mâts de la banderole (x ±5,65, z 13,5) passent devant l'objectif des plans de l'échoppe : cadrer depuis (−10, 5,5, 16) ou `banderole: false`.
- Guirlandes de lanternes : nord y 7,6 (z −16/−18), sud y 9,4 (z 21-22), ruelle y 7,2 : une lanterne plein cadre si la caméra passe à côté.
- Maison : une caméra à z > 6,8 est dehors (brun uni). Fatalis de dos à table sort noir sans lumière derrière la caméra (ajouter un `Point`).
- Le grand-père de face sous `vertDD(1)` : haori presque noir, garder `forcePerso` ≥ 1,3 ; Fatalis, mêmes réglages.
- `Lunettes` : y −0,08, ecart 0,215, r 0,18 (comme mamie) ; avec y 0,17 elles tombent sur le front.
- Bras de la mère « poings sur les hanches » : aucun réglage du rig ne le donne proprement (essais : les avant-bras partent vers le milieu) ;
  prendre `pose("brasCroises")`.
- Le vaisseau vu d'en dessous : les ailes éclairées font de grands aplats clairs, c'est normal ; rampe fermée = rentrée dans la soute.
- Masque et marteau en métal à 0,4 de métal (à 0,78 ils sortaient noirs sans carte d'environnement).

## Retouches du 20/12/2026 (coordinateur)

Hulk (œil 77 « fille d'anime » → 78 lourd et bourru, gros sourcils, épis), Thor (cheveux orange en crinière → blond doré terne, volume réduit d'un tiers, barbe du même ton), grand-père (touffes en boules → `TempesBlanches`). Planche avant / après : `out/t4/doomsday/retouches-avant-apres.jpg` (`/usr/bin/python3 outils/planche_doomsday.py retouches`, avant = `out/t4/doomsday/rendu-avant/`).
