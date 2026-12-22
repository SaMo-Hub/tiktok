# « Dix pas » (a55, Anime Cube, épisode unique, 22/12/2026)

Script validé par Sacha : `episodes/a55-dix-pas/script.md`. Fabriqué d'une traite, sans validation (décision de Sacha pour cet épisode) : chaque choix tranché par la session est noté ici, section « Choix ».

Style : Anime Cube façon Moussa City (`StyleAC.ts`) + forme a52/a54 (`formeRD` : tête carrée 0,8, corps 0,82).

## Géographie commune (repères à respecter par tous les fichiers de l'épisode)

Unités du kit t4 (personnage de taille 1 ≈ 4 × 0,82 + 0,6 = 3,9 au centre de la tête avec `formeRD`).

- **La ville** : ronde, centrée sur l'origine (0, 0, 0), sol à y 0. Mur d'enceinte circulaire de rayon intérieur `R_MUR` = 46, épaisseur 3, hauteur 15 (chemin de ronde à y 13,5 avec créneaux). Maisons serrées jusqu'au pied du mur, rues étroites, une place centrale, de la couleur partout.
- **La grande porte** : dans le mur, au sud, axe +z : centre de l'ouverture en (0, 0, 47,5) (milieu de l'épaisseur du mur), ouverture 8 de large × 12 de haut, deux battants de bois cloutés qui s'ouvrent **vers l'intérieur de la ville** (charnières à x = ±4). L'extérieur du mur est à z ≈ 49.
- **Les dix dalles** : dalles blanches carrées de 1,6 posées dans l'herbe, dehors, sur l'axe x = 0 : centre de la dalle i (1 à 10) en z = 49 + 2,2 × i (dalle 1 à 51,2, dalle 10 à 71). Au-delà, rien : la prairie.
- **La prairie** : à perte de vue autour de la ville, ondulée au loin (collines très basses), herbe de la bibliothèque (`Herbe`) près de la caméra, sol peint plus loin, brume légère à l'horizon.
- **Dehors (vu par ceux qui sont sortis)** : même géographie, MAIS la ville, son mur et les dalles n'existent pas. À la place de la porte : la porte seule, debout dans l'herbe, centre en (0, 0, 47,5), fermée = rien du tout ; entrouverte = une fente de lumière chaude dans laquelle on voit la ville. Le **village des disparus** est plus loin au sud, centré vers (0, 0, 160), avec ses feux et ses lumières ; la **grande pierre** des noms en (−14, 0, 95).

## Choix (tranchés par la session, sans validation)

- `script.json` : la ligne 32 du script (« la course », 10 s sans voix) n'est pas une ligne : c'est la pause de 10,3 s après « Fermez la porte ! ». Donc à partir de « Pousse ! », l'indice d'une ligne de `script.json` = indice du script − 1.
- **Durée** : la voix sort à 133,8 s (débit réel 4,1 mots/s, le script avait compté 3,9) ; vidéo = 135,0 s (1,2 s de queue, la « pause après » de la dernière ligne, pour le dernier ballon). Allonger encore aurait fait passer la part parlée sous 50 % (`controle_rythme.py` : 50 %, 9,4 pauses/min, 8 silences, RYTHME OK) : la règle de rythme passe avant la durée visée (2 min 15).
- **Prononciation de Timo** : « T'en as mis » était dit « Ton ami » ; `prononcer` {"T'en": "Tant", "as": "a"} donne /tɑ̃ a mi/ (Whisper l'écrit « Temps ami », homophone). Piège : `voix_episode.py` inverse `prononcer` sur TOUS les mots, donc chaque « a » des autres lignes devenait « as » dans `mots.json` : `episodes/a55-dix-pas/corriger_mots.py` (à relancer après chaque `voix_episode.py`) remet la graphie du script par position.
- **Ligne 14 « il compte sur ses doigts »** : une main R6 n'a pas de doigts lisibles (la `MainDoigts` de a54 faisait « robot ») → Nino trace à la craie dix traits sur les pavés et s'arrête à la place du onzième (plongée totale).
- **Musique** (`musique_a55.py`) : Sethron 0 → « Moi, c'est Nino » ; 7 Weeks jusqu'à « Neuf. » ; silence absolu de « Dix. » à « Onze. » (mesuré : −180 dB) ; 7 Weeks reprend sur « Onze. » ; Sethron (drop à 44,47 du morceau) de « Fermez la porte ! » à la fin de « Pousse ! » ; 7 Weeks sur le retour et la pierre ; Sethron (fin du morceau) sur la dernière ligne.

## Personnages

Fichiers neufs : `src/t4/TroupeDixPas.ts` (distribution, poses, `centreBallonDP`), `src/t4/TenuesDixPas.ts` (tenues peintes `mesure`),
`src/t4/AccessoiresDixPas.tsx`, `src/t4/yeuxDixPas.json` (yeux à part, ajoutés à `YEUX5` à l'import), `src/t4/FicheDixPas.tsx` + entrée
`src/index-a55-fiche.tsx`, `outils/planche_dix_pas.py`, `outils/yeux2/exporter_dix_pas.py` (commandes de dérivation des yeux dans son
en-tête). Têtes `public/visages/tete-{ninodp,nino6dp,timodp,gardedp,garde2dp,hommedp,maridp,femmedp,vieilledp,meredp}-1.png` = copies de
`tete-fig1-2`. Noms suffixés « dp » : `garde2` et `mere` existent déjà dans `yeux5.json` (l'enregistrement idempotent aurait gardé les anciens).
Seul ajout dans un fichier partagé : `Cheveux4.ts`, coupes `animeNinoDP`, `animeNinoDP2`, `animeNinoDP3`, `animeTimoDP`, `animeMereDP` et deux
options de `ReglageAnime` : `raie` (demi-largeur en degrés d'une raie au milieu : les mèches fixes du dessus et de la couche intermédiaire
qui tombaient au milieu du front sont repoussées à ±raie et déviées vers l'extérieur) et `herisse` / `herisseH` (pics dressés au-dessus du
front, visibles de face, plus une couronne vers l'arrière). Additif : sans ces clés, rendu inchangé pour toutes les autres coupes.
Tous en `styleAC` (yeux détaillés, jamais `simple`) + `formeRD`.

| Export | Qui | Œil | Notes |
|---|---|---|---|
| `NINO` | héros, 12 ans, taille 0,85 | 191 (04 ouvert d'enfant, sans cils, noisette ; `sat` 0,55) | **`animeNinoDP2`** (raie au milieu, voir « Coupes ») châtain clair #544c48 / #6a625c (rendu brun, pas orange) ; veste à capuche jaune soleil #eeb21e (`ninoDP` : boutons de bois à brides, poche ventrale, bord-côte), capuche rabattue `capuche`, écharpe rouge `EcharpeDP` (extraBuste), pantalon brun-rouge, bottes. Expressions : `neutre` (sérieux, un peu inquiet), `triste`, `surpris`, `choque`, `determine`, `peur`, **`fermes` = yeux serrés de peur** (paupières fermées, grimace, sueur), `emu` = joie qui pleure, `sourire` |
| `NINO6` | Nino à 6 ans, 0,62 | 191 sous l'alias `nino6dp` (agrandi ×1,3) | même tenue ; tête moins carrée (`teteCarree` 0,5) et plus grosse pour son corps (`corpsK` 0,74) |
| `TIMO` | grand frère, 19 ans, dehors, 1,05 | 192 (08 un peu fermé, coin relevé, brun ; `sat` 0,55) | `animeTimoDP` noir #1e1c24, hérissé (`herisse` 9 : pics visibles de face au-dessus du bandana) ; **bandana rouge délavé** `BandanaDP {c: "#b8483e", use: true}` ; tunique `timo19DP` de quatre tissus cousus (ocre, lin, bleu délavé = sa tunique de la ville, rouge délavé), pièces et coutures en points, manches retroussées, ceinture de corde, pantalon terre à genouillère olive. `malice` = « T'en as mis, du temps », `emu`, **`rage` = effort** (pousser la porte), `sourire` |
| `TIMO13` | Timo à 13 ans (souvenir), 0,88 | 192 | même coiffure, **bandana rouge vif** `BandanaDP {c: C_DP.rouge}` ; tunique bleu roi propre à col en V blanc (`timo13DP`), pantalon sable |
| `CHARBON_DP` | bâton de charbon | — | à passer en `objetG` (ou `objetD`) de Perso4 : en travers du poing, pointe vers l'avant |
| `GARDE_DP` / `GARDE_DP_TETE` | le garde (voix `come`), 1,1 | 193 (01 mi-clos, gris) | avec / sans casque (`CasqueNasalDP` en extraTete ; il le retire = passer d'une tenue à l'autre) ; tabard rouge bordé d'or à l'emblème de la ville (anneau d'or + porte), manches de maille, gants à crispin, bottes hautes ; `courtNet` brun-noir. `cri` (bouche ×1,6 via `VISAGE_PERSO.gardedpac`), `peur` (+ pose `MAIN_YEUX_DP`), `choque`, `emu` |
| `GARDE2_DP` / `GARDE2_DP_TETE` | second garde, 1,05 | 194 (21, brun) | même uniforme et casque, peau mate #b07650, `fonduTexture` |
| `HOMME_DP` | l'homme qui disparaît, 1,0 | 195 (11, bleu) | tunique orange vif (se lit sur l'herbe vue du mur), col blanc, ceinture bleue, pantalon sable |
| `COUPLE_DP_A` / `COUPLE_DP_B` | couple « vue sur mur », 1,02 / 0,96 | 196 (17, vert) / 197 (20, cils, bleu-vert) | chemise moutarde à fleurs bleues + chaussons rouges / robe de chambre violette à pois blancs, revers et ceinture roses (`peignoirDP`) ; neutre = ravi (yeux grands, grand sourire) |
| `VIEILLE_DP` | vieille dame aux ballons (dehors), 0,9 | 198 (25 adouci, bleu-gris) | `chignonTire` gris clair #bcbcc6 ; robe de lin couverte de pièces cousues (`vieilleDP` + `robeVieilleDP`), châle moutarde (pèlerine) à galon crème ; neutre = sourire doux, `sourire` |
| `MERE_DP` | la mère, 0,95 | 199 (15 doux, cils, brun) | `animeMereDP` brun moyen, queue basse ; robe turquoise à col claudine blanc, ceinture jaune nouée (`mereDP` + `jupeMereDP`). `choque`, `emu` |
| `fouleVille(g)` | foule de la ville | têtes fig3, fig5, fig7 | 10 couleurs vives `COULEURS_VILLE_DP`, une tunique sur trois à rayures blanches, robes (jupes rayées une sur deux), bas `BAS_VILLE_DP` ; adultes 1,0-1,15, un sur quatre enfant 0,62-0,75 |
| `fouleDehors(g)` | foule de dehors | fig3, fig5, fig7 | 12 tuniques `dehorsDP<i>` / robes `robeDehorsDP<i>` : tons lin, ocre, terre, grège avec pièces de couleur cousues, coutures en points, ceinture de corde, bandes aux chevilles ; écharpes tricotées (2 sur 5) ; un sur cinq vieux (cheveux blancs), un sur quatre enfant ; 7 peaux |

### Coupes (retour de Sacha du 22/12 : « Nino et Timo ont la même coupe ; essaie une middle part »)
Planche `out/t4/dix-pas/coupes.jpg` (composition `FicheDixPasCoupes`, puis `planche_dix_pas.py --coupes` ; l'« avant » de Timo vient
des images gardées dans `out/t4/dix-pas/avant/`). Silhouettes opposées : Nino lisse à raie au milieu, Timo hérissé.
- `animeNinoDP` (ancienne, en bataille) : gardée, plus utilisée.
- **`animeNinoDP2` (choisie, branchée dans `NINO` et `NINO6`)** : raie au milieu nette (`raie` 20), deux rideaux de 4 mèches (±20 à ±62°)
  déviés vers l'extérieur jusqu'aux tempes ; le milieu du front reste dégagé, les yeux libres, nuque un peu longue (`dos` −0,62).
- `animeNinoDP3` (écartée) : rideau plus long et ébouriffé (`pointes` 8) ; les mèches mordaient sur le coin des yeux.
- `animeTimoDP` + `herisse` 9 (`herisseH` 1,04) : 9 pics dressés sur l'avant et le dessus (base y 0,5, pointe ~1,0, un peu vers
  l'extérieur), 7 vers l'arrière ; visibles de face au-dessus du bandana, aux deux âges.
- Piège : dans un tuple de frange [az, y, long, dx], `y` est une DIRECTION de visée, pas la hauteur de la pointe : pour dégager les
  yeux, raccourcir `long` et pousser `dx` vers l'extérieur (même signe que az) ; remonter `y` change peu.

### Poses et accessoires
- `PRISE_BALLON_DP` (Angles4) : les deux bras serrent un ballon devant la poitrine ; **centre du ballon = `centreBallonDP(props)`** (milieu des
  deux paumes par `repereMain4`, +0,18 vers l'avant), à appeler avec les props complètes du personnage (pos, lacet, taille, corpsK, `a`)
  dans le même repère que lui. Vérifié avec une sphère de rayon 0,7 sur Nino et Timo (vues `nino-ballon`, `timo-ballon`).
- `MAIN_YEUX_DP` : bras droit plié devant le visage (le garde qui jette le ballon sans regarder) ; la main arrive à hauteur de la joue,
  pas exactement sur les yeux : régler au plan (1ᵉʳ angle 58 ± 6, coude 146).
- `BandanaDP {c, use, rf, rd}` : bande de y 0,26 à 0,42 posée PAR-DESSUS les cheveux (rayon 0,70 devant, 0,72 derrière), nœud et deux pans
  dans la nuque. `CasqueNasalDP {c, bord}` : bombe acier #6e7888 (y 0,13 à 0,92, enveloppe les cheveux `courtNet`), bord et nasal or.

### Repères
- Yeux (`visageYeuxY`) : Nino −0,0658, Timo −0,0796, garde −0,0955, second garde −0,0618, homme −0,0718, mari −0,0728, femme −0,0625,
  vieille −0,0668, mère −0,0645.
- Centre de la tête depuis les pieds : (4 × corpsK + 0,6) × taille → Nino 3,30, Nino 6 ans 2,21 (corpsK 0,74), Timo 4,07, Timo 13 ans 3,41,
  garde 4,27, second garde 4,07, homme 3,88, mari 3,96, femme 3,72, vieille 3,49, mère 3,69 ; figurants adultes 3,9 à 4,5, enfants 2,4 à 2,9.

### Fiche
`FicheDixPas` (88 vues 1080 × 1350 : de jour dans `lrCour` de La lame rouge avec `eclAC(ECL_LR.cour)`, plus 4 vues de nuit sur une herbe
sombre avec `ECL_MV.toit`) et `FicheDixPasRang` (6 rangs 1920 × 1080 : ville, dehors, les deux âges, distribution, nuit, deux mondes)
→ commandes dans l'en-tête de `outils/planche_dix_pas.py` → `out/t4/dix-pas/fiche.jpg`, `fiche-visages.jpg` (~25 s de rendu en tout).

### Pièges relevés
- `echarpe` de Perso4 sous `styleAC` : son pan plat sort tout NOIR (la coque du contour le recouvre) → `EcharpeDP`, volumes fermés.
- Châtain clair #6a5648 et iris bruns sortaient orange vif (piège de a54) : cheveux #544c48, `styleAC(…, {sat: 0.55})` pour les iris bruns.
- Bandana posé sur le front (rayon 0,61) : caché sous la frange → par-dessus les cheveux.
- Casque bas (sommet 0,84) : les pointes de `courtNet` le perçaient (taches sombres sur la bombe) ; trop haut (0,96) il faisait marmite → 0,92.
- La frange de `animeVieilleMV` tombait sur les yeux de l'œil 198 (placés plus haut que ceux de a54) → `chignonTire`.

### Défauts restants
- Sourcils de Timo cachés par le bandana et la frange, ceux de Nino seulement en partie visibles par la raie : les expressions se lisent
  surtout aux yeux et à la bouche (même niveau que a54).
- La vieille dame : de face, le chignon tiré gris clair peut se lire comme un bonnet ; à surveiller en gros plan.
- `MAIN_YEUX_DP` à ajuster au plan (voir plus haut).

## Décors : dehors et objets

Fichiers : `src/t4/ObjetsDixPas.tsx` (objets), `src/t4/LieuxDixPasDehors.tsx` (prairie, village, pierre, flash) ; briques nouvelles de la bibliothèque : `Nuee` (`bibliotheque/three/objets/Nuee.tsx`, + `centreNuee`, `tempsNuee`) et `FeuCamp` (`bibliotheque/three/effets/FeuCamp.tsx`). Banc `TestDixPasDehors` (entrée `src/index-a55-dehors.tsx`, sortie `out/t4/dix-pas/vues-dehors/`) → `/usr/bin/python3 outils/planche_dix_pas_dehors.py` → `out/t4/dix-pas/dehors.jpg` + `out/t4/dix-pas/porte-reference.jpg` (37 vues, ~20 s).

### Objets (`ObjetsDixPas.tsx`)
- `BallonDP` (origine au centre, rayon `R_BALLON` 0,7 × `s` ; étoile vers +z, dos vers −z : `rot=[0, Math.PI, 0]` pour lire le dos) : `etat` "neuf" | "use" (délavé, éraflé, étoile à moitié effacée, au dos « COMPTE / JUSQU'À / ONZE » au charbon par défaut), `dos` (texte libre ; `DOS_ILLISIBLE` = gribouillis cursif illisible pour le dernier ballon ; "" = rien), `ecriture` "charbon" (Chalkduster) | "dame" (Bradley Hand), `couleur` (`ROUGE_BALLON`, `COULEURS_BALLONS`), `etoile`, `ecrase` 0…1 (aplati sur l'axe x local + cabossé), `creve` (enveloppe à plat au sol + lambeaux ; le sol est à y −R), `eclate` (s depuis l'éclatement : lambeaux qui volent 0,6 s + éclair), `brule` 0…1 (taches de cendre + assombrissement). Écrase et brûle sont quantifiés au 1/20 (une matière par palier, en cache).
- `rebondsBallon(t, {h0, vy0, v0, R, e})` → `{y, d, ang, fini}` (3 rebonds amortis, roule, s'arrête ; `y` = hauteur du centre) ; `trajetBallon(t, de, vers, duree, haut, tours)` → `{p, rot, u}`.
- `BallonsVol({t, ballons: VolBallon[]})` : chaque ballon vole de `de` à `vers` entre `t0` et `t0 + duree` ; à `efface` (instant absolu) il disparaît net en une image.
- `NueeDP({t, efface = 4, revient, n = 34, c})` : nuée de 34 oiseaux d'ouest en est, centre au-dessus de la dalle 10 (0, ~22, 71) à l'instant `efface`, où elle disparaît net ; réapparaît au même endroit à `revient` et repart.
- `PorteSeule({ouvert, t, dedans, battants = true, cielDedans = true, lumiere = 1, ballon, lumDehors, lumPortail})` : la porte du mur sans mur, debout dans l'herbe, coordonnées du lieu (porte en (0, 0, 47,5)). `ouvert` = fraction de 90° par battant (charnières à x ±4, ouverture vers −z) ; 0 = rien du tout ; `OUVERT_CALE` 0,47 = calée par le ballon (fente de 1,4) ; ~0,1 = un fil ; 1 = grande ouverte. Les battants (bois, bandes de fer cloutées, anneaux) se voient de dos depuis dehors ; **la fente entre leurs bords libres est un portail** : un rectangle vertical (des coins avant des deux bords libres, du sol à 12) où l'on voit une seconde scène (`dedans` + battants + ballon recopiés) rendue à chaque image dans une cible de la taille de l'image (`createPortal` vers une `THREE.Scene` à part, `useFrame` priorité 0, avant l'`EffectComposer`). Lumière chaude : lueur verticale sur la fente, rai au sol qui s'élargit vers +z, `Rayon` dans l'air, projecteur chaud réel (éclaire l'herbe et un personnage devant). `ballon: true` = ballon rouge usé posé entre les bords libres (`posBallonCale`), écrasé tout seul quand la fente se referme (`ecraseCale`) ; ou ses props (`{creve: true, eclate: …}`). Utilitaires : `largeurFente(ouvert)`, `coinFente(ouvert)`, `PORTE_DP`.
- `RueChaudeDP` : rue chaude provisoire montrée par défaut dans la fente. **Pour l'épisode** : `dedans={<VilleDP … />}` (session « ville »), avec `battants={false}` si `VilleDP` dessine déjà ses battants à la même place (sinon double porte), et `cielDedans={false}` si elle a son ciel. Le dedans a ses propres lumières (ambiance chaude + lune de dehors sur le dos des battants) : les lumières d'`Eclairage4` ne l'éclairent pas.

### Lieux (`LieuxDixPasDehors.tsx`) : repères `DPD`, lumières `ECL_DPD`, registre `LIEUX_DPD.dpPrairie`
- `PrairieDP({t, moment = "apres", porte, porteProps, village = true, pierre = true, herbe = true, lucioles, lune})` : aucune ville, aucun mur, aucune dalle. Sol peint fleuri (r 1300), collines (r 300 à 1250), 8 arbres (`Arbre`) au loin, herbe de la bibliothèque en trois carrés (porte : x ±23, z 35…93, sans herbe haute au pied de la fente ; pierre ; devant le village z 115…137), fleurs instanciées, étoiles denses + bande de voie lactée (`moment` "apres" ; rares en "avant"), lune dessinée (`lune` = position du disque, la lumière est à part), lucioles et herbe qui scintille ("apres"), rosée ("matin"), nuages ("matin"). `moment` : "avant" (nuit grise froide), "apres" (nuit belle après Onze), "matin".
- `VillageDP({t, moment, foule = true})` : ~70 cabanes de bois et tentes de toile rapiécée sur une pente douce (`solVillage(x, z)`, plate jusqu'à z 138, +13 vers z 233), allée libre |x| < 4,5, fenêtres allumées, guirlandes d'ampoules entre poteaux, ~170 ballons accrochés (sous les guirlandes, en tas, sur les toits), 8 feux de camp (4 vraies lumières), 12 lanternes, 4 cordes à linge, figurants autour des feux, 320 lumières lointaines plus haut : ~800 halos chauds en tout.
- `PierreNomsDP({t, moment})` en `DPD.pierre` (−14, 0, 95), face gravée tournée vers la porte (`DPD.ryPierre`) : menhir à facettes de 3,6 × 7, 40 noms gravés en Copperplate (les gens de la ville, jamais TIMO), « NINO » à 3,28 de haut (yeux d'un enfant de taille 0,85), un peu plus grand et fraîchement taillé, corniche et bougie juste dessous (`DPD.bougieNino`), 9 bougies et des fleurs au pied, un ballon bleu posé.
- `EclatPorte({age, p})` (3D : plaque et gerbe additives, lumière forte) + `FlashChaud({age, force})` (calque DOM plein cadre à poser au-dessus du `ThreeCanvas`) : montée en 0,06 s, plein 0,1 s, retombée 0,75 s.
- `DPD` : `porte` (0, 0, 47,5) ; `dalle(i)` = (0, 0, 49 + 2,2 i) ; `onze` (0, 0, 73,2) = où se tient Nino au onzième pas ; `timo` (1,4, 0, 78,5) ; `pierre`, `ryPierre` (rad), `nino` (centre des lettres), `bougieNino`, `lecteur` (2,6 devant la face) + `lacetLecteur` (degrés, comme Perso4) ; `village.c` (0, 0, 160), `village.feu` (0, 0, 141), `village.devant` (5 places libres devant le grand feu), `village.sol` (= `solVillage`).
- `ECL_DPD` (tous sur `eclAC`, azimut = direction vers l'astre, 0 = +z) : `avant(az = 20)`, `apres(az, el = 36)`, `porte(az = 25)` (contre-jour chaud de la fente), `village(az = 180)` (contre-jour des feux), `matin(az = 30, el = 16)`. Prendre l'astre du côté caméra : caméra qui regarde la porte (vers −z) → az 0 à 40 ; caméra qui regarde le village ou la pierre (vers +z) → az 150 à 200.

### Caméras sûres (vues du banc)
- Image de référence de la porte : de (3,2, 4,4, 75) vers (0, 5,4, 47,5), fov 40, `porte: OUVERT_CALE`, `ballon: true`, `lune: [-110, 150, -430]`, `{...ECL_DPD.porte(25), flouFond: 0}`. Fente de près : de (0,7, 2,4, 55,5) vers (0, 2,2, 46), fov 40. Nino au onzième pas, de dos face à la porte : de (2,4, 4, 82) vers (0, 4,6, 52).
- Village derrière Timo : de (1, 4,4, 80) vers (0,6, 6,4, 160), fov 40, `ECL_DPD.village(180)` (le flou du fond fait des centaines de bokehs chauds). Devant le grand feu : de (5,5, 4,8, 122) vers (0, 4, 138), fov 44.
- Pierre : `nino + 2,9 × normale de la face` (normale = (sin ryPierre, cos ryPierre)), fov 30, `matin(150)`. Nuée : de (10, 2,5, 96) vers (0, 18, 71), fov 52.

### Pièges
- Le portail rend la scène du dedans une fois de plus par image (~+30 % de temps de rendu sur un plan de porte) ; aucune ombre portée dedans. De derrière (z < 45) ou de profil la fente ne montre rien (voulu). Une caméra très basse dans l'herbe : touffes géantes devant l'objectif (prendre y ≥ 1,6 ou `herbe={false}` sur un insert d'objet).
- `flouFond` d'eclAC efface les petites étoiles : mettre `flouFond: 0` sur les plans larges de ciel.
- Les halos (lucioles, lumières) s'effacent à moins de 2 à 9 unités de la caméra (sinon taches géantes).
- `Herbe` et `Fleurs` prennent `evite` dans leurs dépendances : toujours une fonction définie au niveau du module.

### Choix (tranchés sans validation)
- Porte entrouverte = battants visibles (leur envers) + fente-portail ; `battants={false}` donne la lecture « seule la fente existe ». Ballon calé à 3 unités derrière le plan de la porte (entre les bords libres), ce qui le met dans la fente et dans la lumière.
- Les noms de la pierre sont ceux des gens de la ville (de dehors, ce sont eux les disparus) : NINO y est, TIMO n'y est pas.
- Le village est sur une pente douce pour que ses lumières s'étagent derrière Timo.

## Décors : la ville

Fichiers : `src/t4/LieuxDixPasVille.tsx` (`VilleDP`, `DPV`, `ECL_DPV`, `murLocal`, `videDP`, `R_MUR`…), `src/t4/ObjetsDixPasVille.tsx` (`PorteVilleDP`, `DallesDP`, `MurNomsDP`, `FontaineDP`, `FeuBallonsDP`, `ChambreVueMurDP`, `Panneau`, textures peintes `texPancarte`, `texSortie`, `texReglement`, `texAgence`, `texFeu`, `texTableau`, repères `PORTE`, `DALLES`, `NOMS_DP`, `VUE_MUR`). Briques neuves de la bibliothèque : `GuirlandesFanions` (`three/decors/Fanions.tsx`, des centaines de fanions en un InstancedMesh), `BougiesRangees` (`three/objets/Bougies.tsx`, bougies instanciées à flamme vivante), `EtalMarche` (`three/objets/Marche.tsx`, étal à auvent rayé). Banc `TestDixPasVille` / `TestDixPasVille540` (31 vues, entrée `src/index-a55-ville.tsx`) → `/usr/bin/python3 outils/planche_dix_pas_ville.py` → `out/t4/dix-pas/ville.jpg` ; 1re image en 540 × 960 : `out/t4/dix-pas/ville-plongee-540.jpg`. Rendu du banc : `../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a55-ville.tsx TestDixPasVille out/t4/dix-pas/ville-vues --sequence --image-format=jpeg --concurrency=1 --timeout=120000` (~20 s).

**`<VilleDP t … />`** se pose tel quel, à l'origine du monde (aucune position propre) ; c'est aussi la ville vue à travers la fente de la porte. Props : `porte` 0…1 (battants vers l'intérieur, 1 = 92°), `poutre` 1…0 (en place → posée contre le mur à droite), `fenetres` 0…1 (4 groupes qui s'allument à la suite ; matières partagées, réglées à chaque image), `nuit` (lanternes allumées, pas de passants, lune `lune` [160, 240, 760] et étoiles), `foule` (défaut `!nuit`), `prairie` (sol, collines, hautes herbes), `herbe` (hautes herbes autour des dalles ; `false` en plongée de très haut, sinon tache), `dalles`, `ciel`, `volets` 0…1 (chambre vue sur mur), `feu` 0…1, `bougies` 0…1.

Contenu : mur circulaire (face intérieure r 46, extérieure r 49, chemin de ronde y 13,5 de r 46 à 48,3, parapet jusqu'à 14,5, créneaux jusqu'à 15,6), 2 tours de porte (x ±11,8, z 47,4, toit rouge à 27 de haut, drapeaux) + 6 tours (60°, 140°, 180°, 220°, 255°, 305°) ; ~170 maisons (5 couronnes + grand-rue droite + 2 maisons qui ferment la place de la porte) en un `Lot` ; place (r 10,5) : fontaine à jets, 6 étals, 4 arbres (vert, cerisier, vert, or), bancs, marchand de ballons, pigeons, 14 guirlandes de fanions en étoile depuis la fontaine ; fanions en travers des rues, linge (grand-rue, cour, rues rayonnantes), ~400 passants instanciés (`Foule`, couloir |x| < 1,8 laissé libre sur l'axe de la grand-rue et de la porte).

| Repère (`DPV`, monde) | Valeur |
| --- | --- |
| Porte | centre (0, 0, 47,5), ouverture 8 × 12, charnières x ±4, battants z 46,35 ; pancarte (battant gauche, face ville) centre (−1,75 ; 7,2 ; 46,03) ; plaque « SORTIE » barrée sur le battant droit ; `porte.gardes` (±2 ; 0 ; 44,9), `porte.nino` (−1 ; 0 ; 43,2) ; règlement (−8,6 ; 41,5), guérite (8,4 ; 41,2) ; lanternes x ±5,6, y 7, z 45,4 |
| Dalles | `dalle(i)` = (0 ; 0,1 ; 49 + 2,2 i) |
| Chemin de ronde | sol y 13,5, rayon 47,2 (`ronde.point(a)`) ; au-dessus de la porte z 46…48,3 ; `ronde.garde` (3,6 ; 13,5 ; 47,5) |
| Grand-rue (rue endormie) | façades x ±3,4, de z 11 (place) à 33 (place de la porte, |x| < 11,6, z 33…46) ; `rueNuit.depart` (0,8 ; 0 ; 13), `arrivee` (0 ; 0 ; 40) |
| Mur des disparus (−28°) | bandeau 13 × 7,2 (y 0,7…7,9) ; **TIMO** centre (−21,55 ; 3,0 ; 40,53) ; bougie de TIMO sur la marche (`bougieTimo`) ; `nino` (−20,0 ; 0 ; 37,6) ; ~130 bougies + 2 vraies lumières |
| Feu aux ballons (+32°) | `feu.foyer` (21,3 ; 0 ; 34,1), `feu.ballon` (même x, z ; y 2,4) pour le ballon qui noircit, `feu.lancer` (16,0 ; 0 ; 32,9) ; panneau « BALLONS : AU FEU. SANS REGARDER. » ; ballons crevés noircis autour |
| Vue sur mur (+105°) | `vueMur.local(x, y, z)` (repère : pied du mur, +z vers la ville) ; chambre x ±3,3, z 0,95…7,25, plancher y 5, plafond 10,6 ; fenêtre (x ±1,1, y 6,3…9,3) à 0,6 du mur ; `vueMur.couple`, `vueMur.camera` ; façade rue z 7,6 avec affiches « AGENCE DU MUR — VUE SUR MUR — 980 000 € » |
| Cour (−72°) | `cour.centre` (−40,1 ; 0 ; 13,0), `cour.rebond` (−38,7 ; 0 ; 14,1), `cour.nino`, `cour.puits`, `cour.porche` (muret à porche r 38,6), `cour.camera` (−41,9 ; 5,2 ; 16,5) ; marelle à la craie, linge, caisses |
| Place | fontaine (0, 0, 0), `place.ballons`, `place.pigeons` |

Lumières (`ECL_DPV`, toutes sur `eclAC`) : `jour` (soleil az −35°), `jourSol(az, el)`, `plongee` (brume repoussée à 430, soleil haut 64°, `flouFond` 0), `porte` (contre-plongée vers +z : soleil derrière la caméra), `porteNuit`, `dore` (souvenir, soleil bas), `crepuscule`, `nuit`, `disparus` (fin d'après-midi + bougies), `feu`, `feuNuit`, `chambre`. La brume et le sol de la prairie restent gris-vert froid à toutes les heures.

Caméras sûres (banc) : plongée verticale `de` (0, 360, 6) → (0, 0, 0), fov 40, puis (0, 150, 8) et (4, 52, 16) : **+z (la porte) en bas de l'image, +x à droite** ; oblique (−40, 70, 95) ; contre-plongée symétrique (0 ; 0,8 ; 36) → (0 ; 10,5 ; 47) fov 66 ; pancarte (−1,75 ; 6,6 ; 37,5) fov 36 ; rue (1,2 ; 4,8 ; 13) → (0, 6, 46) ; chemin de ronde vers les dalles (0,8 ; 19,4 ; 46,6) → (0, 0, 61) ; dalles depuis la porte (0,6 ; 3,2 ; 47,8) → (0 ; 0,4 ; 64) ; chambre : `vueMur.camera` → `local(0, 7,6, 0,4)` ; fenêtre seule `local(0,3 ; 8,6 ; 4,4)` → `local(0 ; 7,8 ; 0)`.

Pièges :

- Caméra dans une maison : hors des rues, tout point entre deux couronnes est plein. Rues libres : grand-rue |x| < 3,4 (z 11…33), rues en couronne r 21…24,5 et r 36…39, rues rayonnantes à 90°, 180°, 270° (1,9 de part et d'autre), ruelles à 45°, 135°, 225°, 315° (1,25, r > 23), et les lieux près du mur. `videDP(x, z)` donne les zones sans maison des couronnes (attention : il compte toute la bande |x| < 9,2 de la grand-rue comme vide, alors que ses deux rangées droites de façades sont posées à part entre |x| 3,4 et 8,9). La place de la porte est fermée côté ville par deux maisons (x ±8, z 27,8…33).
- Chemin de ronde : une caméra derrière le parapet (z < 46) ne voit les dalles qu'au-delà de la 9e ; se placer SUR le chemin de ronde (z 46,3…47,6, y 18,5…19,5).
- Linge de la grand-rue à z 17 et 27 (y ~12) et fanions (y 9…10) : une caméra haute dans la rue passe dedans.
- `Panneau` et les dalles utilisent une boîte à UV 0…1 (`boiteUV`) : avec `boite` (UV monde) une texture de texte n'occupe que le premier mètre.
- Les fenêtres sont 4 matières partagées : deux `VilleDP` dans la même image auront le même `fenetres`.
- Chambre vue sur mur : pièce étroite (6,6 de large) ; en 9:16 un plan de face derrière le couple montre surtout leurs dos : faire le gag en deux plans (le couple de face, de près, puis `vuemur-fenetre` : volets ouverts, pierre à 0,6).
- Les hautes herbes (`Herbe` de la bibliothèque) sont vert-jaune vif : plus chaudes que le reste de la prairie.

Défauts restants : cour un peu chargée en premier plan (caméra `cour.camera` à affiner selon le plan) ; murs latéraux des maisons sans détail hors des fenêtres de côté ; les passants instanciés sont des blocs simples (bien de loin, pas en gros plan : `foule: false` et vrais personnages au premier plan) ; flammes du feu un peu « nappe » de profil.

- **Coupe de Nino (22/12, Sacha)** : la raie au milieu `animeNinoDP2` est refusée ; Nino revient à `animeNinoDP` (en bataille). Timo garde `animeTimoDP` hérissé (pics visibles de face), validé par Sacha.

## Lot B (plans 20A → 37B)
- Fichiers `src/t4/DixPasB1…B5.tsx` (S4 fin, S5 porte, S5 village et courrier, course, retour et fin) + `DixPasB0.tsx` (ville vue par la fente `dedansVille`/`propsPorte`, mains, lanterne, buée, tables) ; 27B = `DixPasB27.tsx` (étreinte côte à côte, refaite à la relecture du 22/12 ; `DixPasT27B.tsx` n'est plus monté, le filtre de `DixPas.tsx` l'écarte) ; 28A repart des constantes de fin exportées par `DixPasB27.tsx`.
- Course : `ouvertC`, `ecraseC`, `T_ECLATE` (109,95), `timoC`, `ninoC`, `suivant` en temps absolu dans `DixPasB4.tsx`.
- Planche brouillon : `out/t4/dix-pas/compo-B.jpg` (`RelectureDixPas` avec `"cles"` = liste des ids).
- Pièges : un attribut JSX entre guillemets n'interprète pas `\n` (`dos={"ON EST\nVIVANTS"}`) ; `VilleDP` dans la fente demande `porte={1}`, `prairie`/`dalles`/`ciel` à false ; les lanternes de la grand-rue (halo) voilent l'image si la caméra passe à côté (x ≈ 2, z < 33).
- Répliques à l'écran : `grandeBouche(tenue, k)` (`DixPasB0.tsx`) agrandit les bouches dessinées par un alias local ; cri = expression `cri` avec `parle: 0` tant que la voix porte. Mains sur la porte seule : `posePorte(acteur, ouvert)`. Brûlure qui monte : option `bruleBas` de `BallonDP`.
- Brouillon du lot B : `out/t4/dix-pas/brouillon-B.mp4` (66,76 → 135,0 s, voix seule).
- Bruitages : bougie au sol en 34B à 119,00 (`T_SOL_B`), épaule contre la porte à 110,73 (`T_EPAULE`).

Bouches des cris et de la ligne 27 (lot B) : calées sur des fenêtres par mot (`dansMots` de `DixPasB0.tsx`), pas sur l’énergie de `bouche.json` ; refaire les fenêtres si la voix change.
