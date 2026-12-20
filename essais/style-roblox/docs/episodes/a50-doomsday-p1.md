# « Doomsday » partie 1 (a50, Anime Cube, 20/12/2026) — références

Script : `episodes/a50-doomsday-p1/script.md` (validé par Sacha) → `script.json` (20 lignes, 241 mots, ~76 s) ; plan :
`episodes/a50-doomsday-p1/plan-fabrication.md`. Remplace a49 (abandonné) : seuls **Fatalis et Thor** de a49 sont repris tels quels
(`TroupeDoomsday.ts`). Références fabriquées le 20/12/2026 (personnages, effets, décors) ; épisode, voix et sons pas encore faits.
**Aucun fichier partagé modifié** (yeux dans un fichier à part, tenues enregistrées à l'import, masques en coques posées par `extraTete`).

## Fichiers

| Fichier | Contenu |
|---|---|
| `src/t4/TroupeDoomsdayP1.ts` | distribution (tableau ci-dessous) ; enregistre à l'import les yeux de `yeuxDoomsdayP1.json` dans `YEUX5` et les têtes `tete-<nom>-1` |
| `src/t4/TenuesDoomsdayP1.ts` | habits `mesure` : `capDD`, `strangeDD`, `panthereDD`, `wolverineDD`, `ffDD` (Reed, Sue, Johnny), `choseDD`, `spideyDD`, `torcheFeuDD`, `torcheVertDD` ; aides `roche`, `toileAraignee` |
| `src/t4/ObjetsDoomsdayP1.tsx` | coques de tête (`MasqueSpidey {dechire}`, `MasquePanthere`, `CasqueCap`, `MasqueWolverine`, `Pilosite {stark \| strange \| reed}`, `TeteRoc`, `TeteFeu {vert}`), `LueurYeux {k}`, `MasqueFatalisLeve {leve}`, `masqueFatalisMain()`, `BouclierCap {cadre: libre \| bras, eclat}`, `Griffes {sortie, eclat}`, `Amulette`, `Embrase {k}`, `Invisible {k}` |
| `src/t4/FXDoomsday.tsx` | `Terre`, `TerresAlignees`, `TerreCubes`, `SignalCiel`, `PortailStrange`, `EclairDD`, `ArcsArmure`, `JetFlammes`, `FlammesCorps`, `FumeeVerte`, `ChampForce`, `BrasElastique`, `TirToile` ; teintes `TEINTES_VERT`, `TEINTES_ORANGE` |
| `src/t4/LieuxDoomsdayP1.tsx` | `EspaceDD` (`ddEspace`, origine 60000), `VilleRuinesDD` (`ddVille`, origine 61000), `Trone`, `Fragment`, repères `DDP1`, lumières `ECL_DDP1` (`espace`, `ville`, `trone`), registre `LIEUX_DDP1` |
| `src/t4/FicheDoomsdayP1.tsx`, `src/t4/TestDoomsdayP1.tsx` | grande fiche (15 personnages × 11 images + 42 extras : très gros plans des masques et de la pilosité, casque qui se lève, poses, effets portés) ; 24 vues 9:16 des effets et décors proches des plans (`VUES_DDP1`, `--props='{"nom":…}'`) |
| `src/index-a50.tsx` | entrée de rendu réduite (FicheDoomsdayP1, TestDoomsdayP1 ; y ajouter DoomsdayP1 et RelectureDDP1) |
| `outils/planche_doomsday_p1.py` | `fiche` → `out/t4/doomsday-p1/fiche.jpg`, `fiche-gros-plans.jpg` ; `vues` → `effets-decors.jpg` |
| `outils/yeux2/exporter_doomsday_p1.py` | écrit `src/t4/yeuxDoomsdayP1.json` (yeux 81-90) ; commandes de dérivation dans son en-tête |

Contrôle :
```
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a50.tsx FicheDoomsdayP1 out/t4/doomsday-p1/fiche --sequence --image-format=jpeg --concurrency=1
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a50.tsx TestDoomsdayP1 out/t4/doomsday-p1/vues --sequence --image-format=jpeg --concurrency=1 --timeout=240000
/usr/bin/python3 outils/planche_doomsday_p1.py tout
```
(~25 s et ~55 s.)

## Personnages

| Constante | Qui | Œil | Tête, coiffure | Tenue, accessoires |
|---|---|---|---|---|
| `CAP` / `CAP_SANS_BOUCLIER` | Captain America (1,08) | 81 = 03 bleu, sans cils | chauve sous `CasqueCap` (coque bleue jusqu'au-dessus des sourcils, « A » blanc, ailes 3D aux tempes) | `capDD` : bleu nuit, grande étoile blanche cerclée, bandes rouges et blanches au ventre, harnais et ceinture de cuir, gants rouges (`gant`), bottes brunes ; `BouclierCap cadre="bras"` en `objetG` ; `bouclierMain()` = tenu à la main |
| `STRANGE` | Doctor Strange (1,05) | 82 = 02 vert-gris, lourd | `raieCote` presque noir ; `Pilosite strange` (moustache et bouc pleins, tempes grises sous les cheveux) | `strangeDD` : tunique bleu nuit croisée, étole-ceinture ocre, poignets bandés ; `cape` + `col` rouges (haut col), `Amulette` (Œil d'Agamotto) |
| `PANTHERE` | Black Panther (1,05) | — (`visageNu`) | `MasquePanthere` : coque noire tissée, lignes d'argent, yeux d'argent en amande, oreilles 3D | `panthereDD` : noir intégral, collier de griffes d'argent, lignes d'argent et liserés violets |
| `wolverine(sortie, eclat)` / `WOLVERINE` / `WOLVERINE_GRIFFES` | Wolverine (0,95) | tête de figurant fig2 (yeux cachés) | `MasqueWolverine` : capuche jaune qui couvre les yeux, masques noirs en pointe, verres blancs fendus, favoris noirs peints, deux pointes 3D | `wolverineDD` : jaune et bleu à rayures noires, ceinture rouge à X ; `Griffes` aux deux poings |
| `REED` | Mr Fantastique (1,08) | 84 = 11 brun | `raieMilieu` châtain ; `Pilosite reed` (tempes grises) | `ffDD` : bleu « 4 » dans un rond blanc, flancs bleu nuit ; bras étiré = `BrasElastique` |
| `SUE` | Femme invisible (0,98) | 85 = 04 bleu, cils | `longsLisses` blond | `ffDD` ; `Invisible` + `ChampForce` |
| `JOHNNY` / `torche(vert)` | la Torche (1,0) | 86 = 07 bleu | `animeRiku` blond ; embrasé : `visageNu` + `TeteFeu` + `LueurYeux` | `ffDD` ; embrasé : `torcheFeuDD` / `torcheVertDD` sous `<Embrase>` + `FlammesCorps` |
| `BEN` | la Chose (1,4) | 87 = 24 bleu, petit | chauve, peau `ROC_CHOSE` ; `TeteRoc` (fentes peintes hors yeux et bouche, arcade plate, plaques sur le crâne) | `choseDD` : plaques de roche, slip bleu « 4 » |
| `SPIDEY` / `SPIDEY_DECHIRE` | Spider-Man (0,94) | 88 = 09 brun, rond (Peter, visible par la déchirure) | `MasqueSpidey` : toile noire depuis le nez, grands verres blancs cerclés ; `dechire` = trou effiloché sur l'œil gauche du personnage | `spideyDD` : rouge à toile, flancs et bande des bras bleus, araignée noire |
| `fatalisDemasque(t, {leve, vert, capuche})` / `TONY` / `TONY_VERT` | Fatalis démasqué : Tony Stark | 89 = 25 fatigué, brun ; 90 = le même, iris vert | `animeVaren` brun (plaqué en arrière) dans la capuche ; `Pilosite stark` (moustache fine qui rejoint un bouc en ancre) | corps de `fatalis` (a49) ; `MasqueFatalisLeve` (0 → 1 = le casque monte de 1,35, avance de 0,85, bascule de 32°) ; `leve: null` = casque à la main (`objetD`) ; `vert` > 0,5 = œil 90 + `LueurYeux` |
| `fatalis`, `THOR` | a49, inchangés | — / 76 | | |

## Pièges relevés (fiche et vues du 20/12/2026)

- **Repère réel du visage dans la tête** (mesuré sur les gros plans, têtes `tete-*-1`, visageYeuxY ≈ −0,07) : centre des yeux
  **y ≈ −0,08**, θ ≈ ±23° (x ±0,24) ; sourcils ≈ +0,06 ; bouche ≈ −0,385 ; moustache −0,27 → −0,31. La note « yeux vers y +0,17 »
  du CLAUDE.md met une lueur sur les sourcils et un masque au-dessus des yeux (premier essai de Wolverine et de Spider-Man).
- **Masques et poils = coques** : même révolution que la tête de `Perso4` (profil copié), mêmes UV (u 0,5 = milieu du visage, u > 0,5 =
  gauche du personnage = droite de l'image), toile 1536 × 512 avec transparence (`alphaTest`), agrandie de 0,8 % (poils, fentes) à
  3,5 % (casque). Rien ne flotte ni ne traverse ; c'est la seule voie retenue pour le bouc de Tony et de Strange (retour de Sacha sur
  a49 : « la moustache du papy est buguée »). Une pièce 3D posée sur le devant (arcade de la Chose) dépasse de la silhouette de 3/4 si
  elle est plus large que ±0,4.
- L'œil 10 (gardien du cristal) donne un iris violet même recoloré : Captain est dérivé du 03.
- `Embrase` rend émissifs TOUS les matériaux de ses enfants : ne l'utiliser que sur la Torche embrasée (matériaux qui ne servent qu'à elle).
- `Invisible` clone les matériaux (jamais modifiés) ; à `k` 0,8 le personnage est pâle et laiteux, presque transparent à 1.
- `TerreCubes` : matériau standard + couleur d'instance (un `onBeforeCompile` qui lit `vColor` rendait les cubes invisibles) ; à `k` > 0,7
  presque tous les cubes sont hors champ.
- Ville : la fumée des foyers en sprites `fumee` doit garder une lueur basse (`q` ≤ 0,05) sinon elle vire au rose ; `FumeeVerte` reste
  sous y 1,5 ; nébuleuses de l'espace à ×0,32 (au-delà, tout le fond vire au violet).
- Caméra à |x| > 12,5 entre z −46 et +60 = dans un immeuble. Toit de Captain : x −32 → −13, z 2 → 20, sol à 24,1, parapet de 1,2.
- `EclairVert` (a49) sert aux éclairs lointains du ciel ; `EclairDD` = éclair de couleur pour la bataille (bleu de Thor, vert de Fatalis).

## Retouches du 20/12/2026 (retours de Sacha sur la fiche ; API et noms d'export inchangés)

Planche avant / après : `out/t4/doomsday-p1/retours-avant-apres.jpg` (`REFS=<dossier des références> /usr/bin/python3 outils/planche_doomsday_p1.py retours` ;
avant = `fiche-avant-retours/`, `vues-avant-retours/` ; références : Wikipédia « Human Torch » (Human_Torch_(Johnny_Storm).png), couverture
« Web of Spider-Man » 129).
- **Wolverine** : plus aucun noir sur les joues (les favoris noirs sont retirés) ; ailes noires autour des yeux seulement, qui montent vers les
  pointes ; favoris bruns fins sur les côtés de la tête (θ 60-74°). Captain : bord du casque bleu foncé (plus de liseré presque noir).
- **Spider-Man** : verres en goutte inclinés (pointe vers le nez en bas, coin externe haut, contour noir épais de 30 px, blanc lisse), aussi
  sur la variante déchirée.
- **La Torche embrasée** : `torche(vert)` porte ses flammes en volume (`FlammesTete`, `FlammesBuste`, `FlammesMembre {cote, jambe}` de
  ObjetsDoomsdayP1 : langues `Sprites` posées sur les contours — dos, flancs, épaules, extérieur des membres, crâne —, dressées vers le haut
  du monde, animées par le temps de Remotion, braises, halos) ; peau peinte à cœur jaune-blanc et bords rouges ; tête plus claire. Toujours
  l'envelopper dans `<Embrase>`. `FlammesCorps` (FXDoomsday) ne dessine plus ses langues (braises et lumière seulement ; `langues` pour
  les forcer) : sinon les flammes seraient doublées.
- **Capuche de Fatalis** : `CapucheFatalis` (AccessoiresDoomsday, a49 abandonné) refaite : une seule coque d'étoffe (sphère de rayon 1 qui
  enveloppe le casque) ouverte devant en ogive, doublure sombre, ourlet peint ; plus de bourrelet ni de double bord. L'ancienne :
  `CapucheFatalisA49`.
- **Tony** : coiffure `raieCote` (posée sur le crâne, tient sous la capuche) au lieu de `animeVaren`, qui la traversait.

## Épisode fabriqué (v1, 20/12/2026)

`src/t4/DoomsdayP1.tsx` (compositions `DoomsdayP1`, `RelectureDDP1`, 62 plans), `DoomsdayP1Sim.ts` (bataille des lignes 9 à 16 en simulation continue : poses `cles`, hits, bouclier, marteau libre, Fatalis qui se démasque ; repères de temps `T_*` d'après la voix), `ObjetsDoomsdayP1Ep.tsx` (`PeauBanane`) ; voix `episodes/a50-doomsday-p1/` (`prononcer` : `cent` → `cent,` pour que « cent contre un » soit compris), sons `feuille.py` + `musique_ddp1.py` (Em9 | D6/9 | Cmaj7 | B7sus4, 0 suite de 4 notes commune avec a29 et a49). Assemblage : `TOTAL=2132 bash outils/assembler_ddp1.sh rendre|carton|mixer` → `out/t4/doomsday-p1/doomsday-p1-v1.mp4` (+ `-sans-musique`), recompressé en crf 22 (55 Mo).
Pièges : caméras à ≥ 13 unités du sujet en 9:16 (à 8-10, un héros remplit l'image) ; les foyers de `VilleRuinesDD` sont des voitures et leur fumée gris (−3,−30), (7,−38), (12,−24) : ne pas y poser la caméra ; héros poussés hors de l'avenue = dans un immeuble (x de chaque héros écrêté à ±12,2) ; un `Anneau5` de rayon 30 passe par la caméra (rayon 15 max) ; `M(i, "avait")` ne trouve pas « l'avait » (token exact).

## v2 (20/12/2026, corrections du coordinateur)
Portails de Strange seulement à ses plans (`Effets portails` : 9a, 13s) et aux arrivées (qui se referment) ; Panthère qui saute du portail vers la caméra (6b) ; gag de Wolverine en trois plans (6c chute, 6d dans la poubelle `PoubelleRue`, 6e sortie, `PeauBanane` à 4 pétales) ; Strange de 3/4 en 5a ; trône refait (`TroneP1` dans `ObjetsDoomsdayP1Ep.tsx`, le trône du décor est coupé par `trone: false`) ; Tony éclairé en 18b ; 17c serré sur l'œil, 18a par-dessus l'épaule de Fatalis ; casque tenu en main (16b). Sortie `out/t4/doomsday-p1/doomsday-p1-v2.mp4` (+ `-sans-musique`), planche `planche-v2-corrections.jpg`.
