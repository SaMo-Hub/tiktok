# « Le Roi Démon » (a52, Anime Cube, partie 1, 21/12/2026)

Script : `episodes/a52-roi-demon/script.md` (traduction fidèle de framethesis.studio). Style Anime Cube façon Moussa City (`StyleAC.ts`).

## Personnages

Fichiers neufs : `src/t4/TroupeRoiDemon.ts` (distribution), `src/t4/TenuesRoiDemon.ts` (tenues peintes `mesure`), `src/t4/AccessoiresRoiDemon.tsx`,
`src/t4/yeuxRoiDemon.json` (yeux à part, enregistrés dans `YEUX5` à l'import), `src/t4/FicheRoiDemon.tsx` + entrée `src/index-a52-fiche.tsx`,
`outils/planche_roi_demon.py`, `outils/yeux2/exporter_roi_demon.py` (commandes de dérivation des yeux dans son en-tête). Têtes
`public/visages/tete-{haru,harurouge,aiko,tenzo,moqueur,prof}-1.png` = copies de `tete-fig1-2`.
Ajouts additifs dans des fichiers partagés (rendus des autres épisodes inchangés) : coupes `animeHaru`, `animeAiko`, `animeMoqueur` (non
utilisée, voir plus bas) dans `Cheveux4.ts` ; `VISAGE_PERSO[nom].sourcilC` dans `VisageAnime.ts` (couleur des sourcils dessinés, cernés
d'un trait fin : sourcils blancs de Tenzo ; absent = trait sombre d'origine).

Tous les personnages passent par `styleAC` (contour, yeux détaillés agrandis, sourcils épais). Lumière des plans : `eclAC(<lieu>)`.

| Export | Qui | Œil | Notes |
|---|---|---|---|
| `HARU` | héros, 11-12 ans, taille 0,9 | 141 (02 à peine fermé, sans cils, brun foncé) | `animeHaru` noir bleuté #1a1f30 en épis, épi #2a3550 ; uniforme `uniformeRD` ; neutre = blasé (paupières mi-closes, sourcils plats) ; `sourire` = sourire en coin |
| `HARU_ROUGE` | Haru révélé | alias `harurouge` de 141 (iris rouge vif, pupille rouge sombre, contour du bas rouge) | `LueurYeux {k: 0,7}` en extraTete ; même forme d'œil, seul l'état change |
| `haruLunettes(lueur)`, `HARU_LUNETTES` | photos de classe | 141 | `LunettesSoleilHaru {lueur}` : verres noirs opaques à reflet du ciel, monture fine ; `lueur` 0…1 = lueur rouge derrière les verres |
| `AIKO` | 11-12 ans, taille 0,88 | 142 (08 ouvert et rond, cils, vert-ambre) | `animeAiko` cuivre #8e6450 (rend ≈ 215, 100, 56), queue haute + `RubanAiko` (grand nœud blanc), `uniformeRDFille` + jupe 3D `jupePlisseeRD` (`jupeLong` 0,42), chaussettes hautes bordeaux foncé, `MedaillePaladin` (extraBuste), joues 0,28 |
| `TENZO` | Grand Prêtre, ~65 ans, taille 1,1 | 143 (25 plissé, sans cils, or pâle) | chauve, `MitreTenzo` (bas 0,32, haut 1,4 : ogive ivoire, orfroi et soleil d'or, fanons cramoisis), `BarbeTenzo` (coque peinte + barbe en pointe texturée devant la poitrine, bouche dégagée), sourcils blancs (`sourcilC`, ép. 3,4), robe `tenzo` + jupe `robeTenzo` (étole cramoisie qui continue devant), cape courte cramoisie doublée d'or, `BaguesTenzo` ; expressions : `neutre` = aimable (sourire léger), `sourire` = yeux en croissants, `colere` / `determine` = dur (bouche serrée) |
| `MOQUEUR` | « Son aura, c'est moins mille », taille 0,93 | 144 (04 mi-clos, sans cils, bleu glacier) | blond doré `raieCote` ; neutre = rictus en coin, sourcil gauche levé ; `moqueur`, `rire` |
| `PROF` | le professeur, taille 1,05 | 145 (21 las, sans cils, brun) | `raieCote` châtain, `LunettesProf` (rectangulaires), `MoustacheProf` (coque), `profRD` (gilet gris, chemise bleu pâle, cravate bordeaux) |
| `paladinRD(g, variante)`, `PALADIN_A`, `PALADIN_B` | escorte de Tenzo, 1,08 | têtes de figurants | `paladinRD` peint (plastron blanc cerclé d'or, soleil, tassettes, mailles), gantelets d'or, casque ouvert blanc à plumet cramoisi (0) ou doré sans plumet (1), `epauliereLames` d'or, `Gorgerin`, cape courte cramoisie |
| `eleveRD(g, {genre})` | élèves | têtes de figurants | uniforme bordeaux (jupe plissée pour les filles), un sur quatre à `LunettesEleve`, taille 0,86-0,95 |
| `villageoisRD(g)` | villageois | têtes de figurants | tunique ceinturée ou robe à tablier, 8 couleurs franches (`COULEURS_VILLE`) |
| `RoiDemonGeant {pos, lacet, taille, t, a, k}` | le Roi Démon d'il y a 500 ans | — | `Perso4 silhouette` agrandi, `CornesRD`, `YeuxRD` (coque émissive : amandes rouges inclinées posées sur la tête + halo), `CapeDechiree` (cape en lambeaux, `t` = ondulation) |

Uniforme de l'école (`uniformeRD`, `uniformeRDFille`) : veste bordeaux à col montant, fermeture à cinq boutons dorés, liseré d'or, écusson au
soleil sur la poitrine (côté gauche du personnage), poignets à revers et boutons d'or ; pantalon anthracite, souliers noirs. Teinte de base
`C_RD.bordeaux` #6a1e40 : elle rend ≈ (145, 29, 50) sous `eclAC` (#8e2234 sortait vermillon, 197, 34, 39 : la saturation +0,3 de
l'étalonnage). Emblème `soleil(g, x, y, r, c, fonce)` exporté par `TenuesRoiDemon.ts`.

Repères (tête `tete-*-1` + `styleAC`) : `OEIL_RD` = centre des yeux agrandis θ ±25°, y −0,1 (lunettes, lueurs) ; Aiko : nœud de la queue
vers (0 ; 0,43 ; −0,8) ; Tenzo : bouche dégagée θ ±14°, y −0,34 à −0,45, barbe en volume de y −0,44 à ≈ −1,5 devant la poitrine (z ≈ 0,66).

Fiche : `FicheRoiDemon` (1080 × 1350, 54 vues de jour dans `lrCour`, caméra fixe, le personnage tourne) et `FicheRoiDemonRang` (1920 × 1080 :
élèves face et dos, villageois, escorte, Roi Démon géant dans la cour rougie) →
`../../node_modules/.bin/remotion render src/index-a52-fiche.tsx FicheRoiDemon out/t4/roi-demon/rendu --sequence --image-format=jpeg --concurrency=1 --frames=0-53 --timeout=120000`,
idem `FicheRoiDemonRang out/t4/roi-demon/rang --frames=0-4`, puis `/usr/bin/python3 outils/planche_roi_demon.py` →
`out/t4/roi-demon/fiche.jpg`, `fiche-visages.jpg`.

Pièges relevés :
- **Contour noir qui recouvre un accessoire** (ruban, fanons, barbe sortis tout noirs) : faces tournées à l'envers dans une géométrie maison
  (ordre des index). La coque du contour (`Contour4`, faces arrière gonflées) passe alors devant. Indexer (a0, a1, a0+N) et non (a0, a0+N, a1).
- `eclAC` sature fort : une teinte franche choisie à l'œil sort vermillon ou orange fluo (cheveux cuivre #c8572a → 230, 54, 5). Mesurer
  le pixel rendu et descendre la base (cuivre #8e6450, bordeaux #6a1e40).
- Coupe anime : la frange `[az, y, long, dx]` vise une hauteur `y` puis se prolonge de `long` vers le bas, et la couche `dessus` (× `dessus`)
  descend aussi sur le front : pour dégager les sourcils, monter `y` (0,5) ET baisser `dessus` (≈ 1). `fines` / `pointes` sur une coupe
  noire faisaient des « dreadlocks » qui pendent : retirés. Avec les yeux agrandis, les mèches de côté (`cote`, `coteY`) et `encadrent`
  à moins de ~75° passent sur le coin de l'œil de 3/4.
- `cheveux2` = couleur de l'épi des coupes anime (pas des reflets) : un bleu franc y fait une pointe bleue au sommet.
- Têtes de figurants fig1 (œil 02 rouge), fig2 et fig4 (roses, rougis par `styleAC`) écartées des élèves et villageois : « les démons ont
  les yeux rouges ».
- La coupe en brosse (`animeMoqueur`, sur la base d'`animeBastien`) laissait une mèche plate en rectangle sur la tempe de 3/4 : le moqueur
  porte `raieCote` (coupe validée).
- Rendu : avec beaucoup de rendus en parallèle sur le Mac, `remotion render` dépasse les 30 s du premier rendu : `--timeout=120000`.

Défauts restants : voir le compte rendu de la session (cheveux de Haru un peu raides sur les côtés ; barbe de Tenzo en cône lisse ; cape du
Roi Démon peu lisible de jour).

## Décors (21/12/2026, session décors)

Ville sainte de jour : pierre miel et crème, ardoises bleu-vert, dômes et flèches dorés, soleils d'or partout ; école bordeaux / or / pierre claire. Fichiers : `src/t4/LieuxRoiDemon.tsx` (lieux, `RD`, `ECL_RD`, `LIEUX_RD`, `MontagneRD`, `SocleEpee`, `BanniereRD`), `src/t4/ObjetsRoiDemon.tsx` (objets), banc `src/t4/TestRoiDemon.tsx` (entrée `src/index-a52-decors.tsx`, 35 vues), planche `outils/planche_roi_demon_decors.py` → `out/t4/roi-demon/decors.jpg`. Briques de bibliothèque créées : `Chien` (+ `ROBES_CHIEN`), `Pupitre` (+ `ASSISE_PUPITRE`), `Banc`, `TableJardin`, `EpeeBois`, `Arbre`.

```
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a52-decors.tsx TestRoiDemon out/t4/roi-demon/vues --sequence --image-format=jpeg --concurrency=1
/usr/bin/python3 outils/planche_roi_demon_decors.py
```

Usage : `const L = LIEUX_RD.rdParvis; <group position={L.O}><L.Comp t={t} … /></group>` + `<Eclairage4 {...ECL_RD.parvis} cible sujets net />` (toutes les lumières sont bâties sur `eclAC` : face, liseré, `flouFond` 5).

| Lieu (registre) | Props | Repères (coordonnées locales) | Caméras sûres (banc) |
|---|---|---|---|
| `rdClasse` `ClasseRD` (O 81000) | `dehors`, `sommet` (montagne) | x ±12, z −11 (tableau) … +13,5 (porte), H 9,5 ; pupitres `colonnes` [−7,8, −2,6, 2,6, 7,8] × `rangs` z [−4,6, −0,4, 3,8, 8,0], élève assis à `placeClasse(col, rang)` = pupitre z + 1,45, lacet 180 ; **Haru `RD.classe.haru` (7,8, 0, 9,45)**, sa fenêtre juste derrière son épaule (mur x 12, z 10,6) ; fenêtres z −4,8 / 2,9 / 10,6 (appui y 2, arc jusqu'à 7,9) ; estrade y 0,4 (z −11…−7,2), prof (1,5, 0,4, −9), tableau (0, 4,9, −10,85) ; carte du royaume mur x −12 ; montagne (560, −26, 350), dehors sol y −26 | 3/4 face de Haru avec la fenêtre derrière : de (1, 5,6, 3,6) vers (10, 4,6, 10,6) fov 40 ; gros plan de (2,6, 5,3, 4,6) fov 30 ; vers la porte de (5,5, 6,6, −8,8) ; vers le tableau de (1,3, 6,3, 9,8) ; montagne par la fenêtre : caméra dans l'embrasure (12,9, 5,2, 10,6) fov 22-30 |
| `rdRue` `RueRD` (82000) | `chiens`, `incline` 0…1, `montagne` | chaussée x ±7, trottoirs y 0,2 jusqu'à ±9,6, rue z +64 → −104, basilique (0, 0, −150), montagne (60, 0, −640) ; chiens `RD.rue.chiens` [x, y, z, lacet°] autour de x 0 entre z +12 et −22 | dans l'axe de (0,6, 5,2, 30) vers −z ; ras du sol près d'un chien ; large de (5, 9, 56) |
| `rdEscrime` `EscrimeRD` (83000) | `montagne` | sable x ±12, z −10…10 ; arcades x ±19 et z −16 (galeries derrière) ; balustrade z 16 sur la ville (y −14) ; râteliers (±12, 0, −14,6) ; mannequins (−15,6, 0, 4), (15,6, 0, −3) ; duel (±2,4, 0, 1) ; école à (0, 0, −44) | duel de (0,8, 5,2, 13,5) ; large de (15, 13, 14) ; râtelier de (−7,6, 4,6, −4,8) |
| `rdCantine` `CantineRD` (84000) | `montagne` | terrasse x ±16, z −12…10, murets sud et est (1,6) ; arbre (−9,5, 0, −3,5) ; table (−3, 0, 1) plateau 2,4, bancs à z −0,9 / 2,9 ; **Haru (−4,3, 0, 2,9), Aiko (−1,7, 0, 2,9)** assis lacet 180 ; ville en contrebas y −26 ; montagne au sud (200, −26, 600) | face aux deux de (−3, 5,4, −8,6) (muret, toits et montagne derrière eux) ; large de (13, 9,5, −10) ; toits de (8, 5,2, 4) |
| `rdPhoto` `PhotoRD` (85000) | `appareil`, `montagne` | façade z −22 ; gradins `placePhoto(rang 0…2, i 0…8)` (y 0 / 1,2 / 2,4 ; z −1 / −3,6 / −6,2 ; x −10,4…10,4), lacet 0 ; appareil (0, 0, 13) objectif vers −z, photographe (0, 0, 15,2) | gradins de (0, 4,8, 13,6) **avec `appareil: false`** (sinon caméra dans le voile) ; contrechamp de (3,5, 4,6, 3) |
| `rdParvis` `ParvisRD` (86000) | `epee`, `allume`, `statue`, `montagne` | dallage x ±46, z −30 (façade) … 64 ; disque doré rayon 9 au centre ; socle (0, 0, 0), dessus y 1,5, **garde de l'épée plantée y 4,2** (lame de 3 vers le bas, poignée vers le haut) ; Tenzo (−3,4, 0, −1,2) ; file `placeFile(k)` de z 3,6 tous les 2,2, lacet 180 ; statue (26, 0, −10) | contre-plongée symétrique de (0, 1, 5,4) vers (0, 6, 0) fov 52 ; file de (16, 11, 30) ; école de (−6, 4,8, 44) ; élève qui touche l'épée vue de face de (5,5, 5, −4,5) |
| `rdStatue` `StatueRD` (87000) | `montagne` | place ronde rayon 30, statue au centre (piédestal : marche 8 × 8, dessus y 6,6), regarde +z ; gerbes vers z 4,6-5,1 | de (0, 3,2, 24) vers (0, 15, 0) **sujet = la statue** ; fleurs de (4,5, 3, 13) |
| `rdPasse` `PasseRD` (88000) | `k` (incendie) | colline vers z +70 (y ≈ 10) ; ville en feu z −10…−240 ; **place vide pour le Roi Démon (0, 0, −115), rayon 28**, avenue dégagée |x| < 10 de la colline à la place | de (0, 22, 74) vers (0, 18, −110) ; dans l'avenue de (5, 7, −64) |

Lumières `ECL_RD` : `classe` (soleil par les fenêtres, taches au sol : seul le mur des fenêtres projette l'ombre), `rue`, `escrime`, `cantine`, `photo`, `parvis`, `parvisAllume(k, p?)` (lumière dorée de l'épée, `source` 28 × k), `statue`, `passe` (crépuscule rouge, liseré orange). Soleil toujours du côté de la caméra des plans prévus.

`MontagneRD {p, H, ry, sommet 0…1, t}` : pic à facettes (forêt, roche ardoise, neige) + deux épaules ; `sommet` 0,02-0,15 = trait de lumière sur la coupe, 0,05-0,6 = le sommet glisse sur la coupe (vers la gauche vu de la classe), 0,6-1 = il bascule et tombe derrière l'épaule, poussière grise. Dans la classe : prop `sommet` de `ClasseRD`.

### Objets (`ObjetsRoiDemon.tsx`)

- `EpeeSacree {cadre "main" | "lame", angle, roule, tourne, pointe 0…1, cible (point MONDE), s (2), allume 0…1, lumiere (14, ≤ 18 près d'un visage), t}` : même repère que `EpeeLumiere` (en `objetD`, garde à 0,55 de la paume). `tourne` = rotation de l'épée autour de l'avant-bras (elle tourne seule) ; `pointe` + `cible` = l'épée pivote d'elle-même vers la cible (calcul à chaque image). Allumée : lame émissive 1,5 max, halos, rayons qui tournent, étincelles en spirale, `pointLight`. Sur le socle : `SocleEpee {epee, allume, t}` (déjà posée par `ParvisRD`).
- `geoSoleil(r, ep)`, `matOr(eclat)` : soleil d'or en relief, or brossé lisible sans carte d'environnement.
- `StatueTenzo {p, ry, s 3, piedestal}`, `AppareilSoufflet {p, ry, voile}` (objectif vers +z, y 4,4).
- `Bulletin {p, r, s, pli}` (« Aucun pouvoir. Aucun avenir. » à la plume rouge, lisible en insert), `BouleRiz {p, r, s, casse 0…1}` (les moitiés s'ouvrent vers la caméra et montrent la prune), `Bento {p, r, s, couvercle}`.
- `JaugePouvoir {valeur, x, y, echelle, saut}` : composant React 2D (au-dessus du `ThreeCanvas`), police Outfit à charger (`loadFont`).

### Pièges

- **`flouFond` laisse un liseré rose autour des objets clairs lointains sur le ciel** (statue, dôme doré) : défaut du flou du fond d'`Eclairage4`, pas du décor (avec `flouFond: 0`, net et propre). En attendant : mettre le sujet net (`net`/`sujets`) sur l'objet clair quand c'est lui le sujet du plan, ou un fond de façades plutôt que de ciel.
- Classe : Haru regarde −z, les fenêtres sont à sa droite ; la seule 3/4 face avec la fenêtre derrière lui est la caméra listée (côté tableau, à gauche). La vue par la fenêtre est floue (`flouFond`) sauf si la caméra est dans l'embrasure.
- Photo : l'appareil est sur l'axe des gradins (voile à z 14) : `appareil: false` pour le plan des gradins.
- Passé : en dehors de l'avenue, les maisons sont semées au hasard : une caméra basse ailleurs peut tomber dans une maison (image noire).
- Épée allumée en gros plan : rayons et halos additifs, garder la caméra à ≥ 5 de la lame (plus près, voile doré).

### v2 (21/12/2026, demande de Sacha : « inspirés du style de la vidéo originale, mixés avec notre nouveau style »)

Références : `episodes/a52-roi-demon/reference/persos/` (planche de 14 images, `t*.jpg`). v1 gardée : `src/t4/TroupeRoiDemon-v1.ts.txt`,
`TenuesRoiDemon-v1.ts.txt`, `out/t4/roi-demon/fiche-v1.jpg`, `fiche-visages-v1.jpg` (les modèles et coupes v1 restent enregistrés).
Comparaison : `out/t4/roi-demon/comparaison-original.jpg` (vues `cmp-*` de la fiche : caméra libre `cam` relative au personnage).

- Uniforme : `gakuranArgent` (Haru) / `gakuranOr` (tous les autres élèves, Aiko, le moqueur) = gakuran marine `C_RD2.marine` #2a3560 (reste
  bleu sous `eclAC`), liseré blanc au milieu du devant, aux poignets et au bas, deux rangées de boutons carrés, plaque carrée sur la
  poitrine, ceinture noire à boucle carrée, pantalon noir ; grand col blanc = `pelerine` marine + `galon` blanc ; filles : basque
  évasée `basqueRD` (jupe 3D, `jupeLong` 0,3) sur le pantalon. Fonction `gakuranRD(metal, fille)` de la troupe.
- Haru : coupe `animeHaru2` (dessus relevé en épis, frange courte en pointes, mèches fines devant les oreilles) noir bleuté #1e2230 ;
  pointes de frange rouges par l'option additive `frangeBout: [couleur, début]` de `Cheveux4` (`peindreBout` recolore la fin de chaque
  mèche de frange en gardant son ombrage ; le matériau des cheveux multiplie la couleur : une base peu saturée garde le rouge franc).
- Aiko : œil 146 (08 grand ouvert et rond, cils, bleu ciel), coupe `animeAiko2` blanc argenté #b8c4d4 (mi-longs ébouriffés,
  `pointes`), médaille gardée, plus de nœud ni de queue de cheval.
- Tenzo : rasé, `chauve` + `TouffesTenzo` (cheveux blancs qui dépassent sous la mitre, sur les tempes derrière les yeux et la nuque :
  la coupe anime `animeTenzo` faisait tomber des mèches sur le front, non utilisée), `MitreTenzo2` (blanche presque cylindrique, grand
  soleil d'or, bord d'or), robe `tenzo2` + `robeTenzo2` (blanc, deux grands parements d'or, bouton-soleil), mantelet d'or, cape rouge
  doublée d'or ; `sourire` = yeux en croissant + grand sourire. `BarbeTenzo` et `MitreTenzo` (v1) restent exportées.
- Paladins : casques d'or (variante 1 = plumet blanc), `LanceRD` en objetD (hampe blanche à bagues d'or, fer d'or).

### v3 (21/12/2026, retours de Sacha : « rends la tête un peu plus carrée », « réduis un peu la taille des corps », « Aiko était mieux avant, et le maître Tenzo aussi »)

- **Distribution** : Haru, élèves, paladins, moqueur et prof restent en v2 ; **Aiko** = tête v1 (cuivre, queue haute au nœud blanc, œil 142,
  joues) + uniforme marine v2 + médaille ; **Tenzo** = v1 entière (barbe, mitre ivoire et or, étole, cape courte, œil 143, aimable / dur v1).
  La v2 « Malvar » (`TouffesTenzo`, `MitreTenzo2`, tenue `tenzo2`) et l'œil 146 restent dans le code, non utilisés. Planches v2 :
  `fiche-v2.jpg`, `fiche-visages-v2.jpg`, `comparaison-original-v2.jpg`.
- **Ajouts additifs à `Perso4`** (sans eux, rendu identique : vérifié sur `TestHerosJour`, écart ancien/nouveau 28 pixels d'un niveau, soit
  le bruit de deux rendus identiques, 35 pixels) :
  - `teteCarree: k` (0…1) : section de la tête en superellipse d'exposant 2 + 5 k (avant à 0,6 × (1 − 0,03 k), coins à ~0,74 pour k 0,8),
    congés du dessus et du dessous 0,3 → 0,3 − 0,1 k ; lathe à 160 côtés (`geoTeteCarree`, en cache) ; UV du visage inchangés ; cheveux
    déformés pareil (`carrerGeo(geo, k, false)`, normales gardées). Exports : `facteurCarre`, `rayonTeteCarree`, `carrerGeo`, `geoTeteCarree`.
  - `corpsK: c` : tout le personnage est mis à l'échelle `taille × c` et le groupe de la tête à `1 / c` (pivot au cou) : torse, bras, jambes
    et tout ce qui s'y accroche (jupe, cape, médaille, ceinture, objets en main) suivent, la tête garde sa taille, pieds au sol ;
    `squelette4` et `repereMain4` suivent. Centre de la tête à (4 c + 0,6) × taille (cadrages de la fiche recalés). Piège : `teteSeule`
    ne tient pas compte de `corpsK`.
- **Accessoires de tête sur une tête carrée** : `Carre {k}` (AccessoiresRoiDemon) enveloppe l'extraTete ; chaque maillage posé dans le repère
  de la tête (sans décalage ni rotation jusqu'à `Carre`) est déformé comme la tête (coques, mitre, ruban, cornes ; les bords de mitre sont
  construits dans ce repère : `anneau`) ; un maillage décalé d'un rien (`position [0, 0, 0.001]`) est laissé tel quel (volume de la barbe de
  Tenzo : élargi aux coins de la mâchoire il faisait un rabat de 3/4). Les pièces posées (verres, halos) lisent `CarreCtx` et se calent sur
  la face (`surFace` : point et normale de la superellipse ; piège : normale = atan2(−tz, tx), l'inverse retourne les verres, invisibles).
- **Forme retenue** : `K_TETE` 0,8 et `K_CORPS` 0,82 (constantes de `TroupeRoiDemon.ts`, `formeRD(tenue, k, c)` sur toute la troupe ;
  `RONDS` = Haru, Aiko, Tenzo sans forme). Le Roi Démon géant reste rond (option `carre` de `RoiDemonGeant` disponible).
- Planches : `FicheRoiDemonForme` (entrée `src/index-a52-fiche.tsx`, 45 vues) → `/usr/bin/python3 outils/planche_roi_demon_forme.py` →
  `out/t4/roi-demon/tete-carree.jpg` (ronde | k 0,5 | k 0,8, face · 3/4 · profil) et `corps.jpg` (corps 1 | 0,9 | 0,82, même caméra).

## Variantes d'yeux à choisir (21/12/2026, demande de Sacha)
Planche `out/t4/roi-demon/yeux-variantes.jpg` (`outils/planche_yeux_a52.py`, rendu `src/index-a52-yeux.tsx` → `YeuxRoiDemon`, 36 images) : A actuel, B plus petit (œil = `LARG_B` 0,29 de la largeur du visage, soit k ≈ 0,86 au lieu de 1,11 pour Haru ; descendu de `DY_B` 26 px pour sortir les sourcils de la frange ; sourcils compensés pour garder leur épaisseur), C = B + iris façon Kuro (option `irisRD` de `VISAGE_PERSO`, type `IrisRD` de Yeux5 ; couleurs par personnage dans `IRIS_RD`, Haru rouge = relevé exact de Kuro), D façon Moussa (`oeilSimple` + nouveaux réglages `aile: false`, `irisK`, `pupilleK`, `traitK`, `basK`, `centre` ; œil ×1,15 de B, sourcils ×1,9, neutre ouvert). Variantes = alias locaux (`<œil>acB/C/D`, `varianteYeux` de `src/t4/YeuxVariantesRD.tsx`) : HARU, AIKO… inchangés, rendu sans option identique au pixel. v2 de C (relecture + retour de Sacha) : yeux ouverts comme Kuro (`OUV_C`, air blasé par la pente), iris saturé à haut sombre, reflets 0,4 et 0,15 du rayon, lueur rouge réduite (`LueurYeux` k 0,18), pli de paupière supprimé (`sansPli`) ; rangée de gros plans des yeux (images 36 à 40). B et C rapprochés du nez (retour de Sacha « trop éloignés ») : écart entre coins internes = `ECART_B` 0,5 largeur d'œil (`dxB`, ≈ −54 px pour Haru, −34 pour Aiko). Le « surpris » de Haru a des sourcils plus bas (`EXPR_HARU`, toutes variantes). Une fois le choix fait, le reporter dans `TroupeRoiDemon.ts`.


## Bilan de la 1re vidéo au style Moussa City (22/12/2026) : ce qui a marché, ce qui a bloqué

**Résultat** : `out/t4/roi-demon/roi-demon-p1-v3.mp4` (97,4 s, 1080×1920, 60 i/s avec flou de mouvement, -14 LUFS), livré dans `chaines/anime-cube/episodes/2026-12-22-roi-demon/`.

**A marché**
- Rythme de voix à silences : `controle_rythme.py` dit RYTHME OK du premier coup après avoir allongé une douzaine de pauses (3e champ de `script.json`). Débit réel de la voix de Sacha à 1,05 : ~4 mots/s.
- Deux musiques (décision de Sacha) : Sethron sur l'intro, l'épée qui s'allume et la fin ; « 7 Weeks » chill au milieu ; fondus enchaînés de 1,6-2 s ; 12 LU sous la voix, +8 dB dans les trous (`musique_a52.py`, réutilisable).
- 60 i/s + flou (rendu 120 i/s par morceaux, `rendu60_flou.sh`), sous-titres rendus à part en ProRes 4444 et posés après le flou.
- Personnages : designs de la vidéo d'origine passés au `styleAC` (têtes carrées `teteCarree` 0,8, corps `corpsK` 0,82), yeux actuels ; œil rouge = vrai modèle vectoriel recoloré (œil 147), jamais un halo.

**A bloqué (à éviter sur les suivantes)**
- **Fuite mémoire** (Chrome jusqu'à 54-66 Go, Orca tué) : sous-composants définis dans le corps de `Perso4` + cache des plis de `Membres4` qui libérait des géométries encore affichées. Corrigé dans le kit (voir CLAUDE.md de l'essai). Toujours surveiller la mémoire d'un long rendu.
- **Chantier de design en pleine fabrication** (4 versions de personnages, 4 variantes d'yeux, yeux refaits de zéro) : Sacha a fini par « reprends la A d'avant, on perd trop de temps ». Montrer la fiche des personnages AVANT la fabrication, au plus 2 variantes.
- **Sept passes de relecture** : les plans à geste fin (épée pointée vers la caméra, main sur une poignée, insert d'un objet tenu, poing levé près de la tête) ont échoué 3 à 4 fois ; seule une mise en scène simplifiée a marché (personnage seul + objet qui entre par le bord du cadre, objet posé sans mains, gros plan du visage seul). **Écrire le plan de fabrication directement avec ces mises en scène simples.**
- **Expressions** : le kit n'avait pas de vraie bouche de cri ; ajouts `cri`, `rage` et bouche « crie » dans `VisageAnime.ts`. Une bouche large plate en haut avec dents se lit comme un rire : pour un cri de choc, yeux `horreur` + sourcils relevés au milieu + bouche ovale verticale agrandie.
- Sous-titres : sur un gros plan de Tenzo (barbe) ou d'un objet couvert de texte (bulletin), il n'y a pas de place libre ; prévoir le cadrage en laissant une bande vide pour le sous-titre.
- Planches de relecture : trier les images par numéro (`element-NN` et `element-NNN` mêlés).

**Mineurs connus dans la v3** : sous-titre du bulletin (plans 24-25) sur la ligne « Appréciation du professeur » ; élèves plus inquiets que terrifiés (plan 40a, yeux à paupières lourdes) ; aura de Haru en voile rouge (59) ; sommet de la montagne qui glisse peu (14) ; main en visière qui couvre le côté du visage (52).

### v4 (22/12/2026) : traversées et visages cachés
Retour de Sacha sur la v3 : « des mecs traverser des murs, des épées, des tables » et « les perso sont cachés par les tables ». Cause principale : corps réduits (`corpsK` 0,82) sans réduire tables, bancs et pupitres (plateau au menton). Corrigé : plateau à 0,72, meubles à 0,82 (option `bureau` de `Pupitre`), foules espacées, épée tenue autour de l'axe de la poignée, reflet découpé dans la lame, mains jamais devant un visage. Méthode qui a trouvé tous les défauts : extraire 4 images/s du rendu final par ffmpeg (sans Chrome), planches étiquetées temps + plan, deux relecteurs chacun sur une moitié avec la seule mission « traversées ». À faire **avant** le rendu final des prochains épisodes. Outil : `outils/traversees_a52.py`.

### v5 (22/12/2026) : compositions v2, caméra qui fait les transitions
Retour de Sacha sur la v4 : « compositions trop simples, que des têtes zoomées, animations statiques, bouches qui ne bougent pas, c'est la caméra qui doit faire les transitions ». Refait avec la grammaire de `docs/veille/2026-12-22-compositions.md` (recettes R1-R12) : moteur `RoiDemon2.tsx` + `RoiDemon2Cam.ts` (`Cam2` à clés absolues), plans `RoiDemon2S1.tsx` (S1-S8) et `RoiDemon2S2.tsx` (S9-S13), plan `episodes/a52-roi-demon/plan-fabrication-v2.md`. Sous-titres placés par plan : `src/index-a52-st2.tsx`. Résultat : `out/t4/roi-demon/roi-demon-p1-v5.mp4` (5 844 images à 60 i/s, morceaux dans `final-v5/`).
- Méthode qui a marché : brouillon `BrouillonRoiDemon2` (540×960, 30 i/s, sans ombres ni flou), planches à 4 i/s + bouches à 10 i/s, relecteur par moitié ; rendu final 120 i/s seulement après validation, par morceaux de 1 200 images en `CONC=1` (~5 min par morceau), lancé sur la partie validée pendant qu'on corrigeait l'autre.
- Défauts qui reviennent : poing ou avant-bras devant un visage (9C, 9G, 11B1, 13G), personnage caché derrière un objet du premier plan (épée 11B1), insert d'objet tenu illisible (9C2 supprimé), caméra qui traverse un bloc du décor (13F, vu seulement sur le rendu final avec ombres). Écrire chaque geste de bras « à côté du visage, jamais devant » dès le plan.
