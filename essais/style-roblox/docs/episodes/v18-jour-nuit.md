
## Personnages (fabricant personnages, 22/12/2026)

Fichiers : `src/t4/TroupeJourNuit.ts` (+ `TenuesJourNuit.ts`, `AccessoiresJourNuit.tsx`, `yeuxJourNuit.json`), `bibliotheque/three/effets/Effacement.tsx`, `bibliotheque/three/objets/ObjetsBoulangerie.tsx`, `bibliotheque/three/persos/PiecesTete.tsx`. Fiche : `src/index-v18-fiche.tsx` (`FicheJourNuit` section gp 0-23 / expr 0-11 / effacement 0-9 / objets 0-6, `FicheJourNuitGroupe`, toujours `--frames`) puis `/usr/bin/python3 outils/planche_jour_nuit.py` -> `episodes/v18-jour-nuit-p1/fiches/*.jpg`.

Exports : `GARCON` (œil 151), `LILA` (152 ; `lilaEtoile({s, lumiere})` + `POSE_ETOILE`), `BOULANGER` (153, moustache ; `POSE_VOUTE`), `BOULANGER_JEUNE` (153), `VIEILLE` (154), `HOMME_NUIT` (155), `figurantJour(g)`, `figurantNuitJN(g)`, `MAIN_JOUR`, `MAIN_NUIT`, `EXPR_GARCON`, `EXPR_LILA`. Yeux : `outils/yeux2/exporter_jour_nuit.py` (commandes de dérivation dans sa docstring).

Effacement : `Perso4` accepte `efface?: Efface {k, sens, y0, h, c?, bande?}` (absent = rendu identique ; l'état est dans un WeakMap, pas dans `userData`, partagé). « part » : `k = effaceK(age)` ; « vient » : `k = effaceK(age - EFFACE_VIE)`. `<Effacement age sens c h n />` = étincelles (durée totale `EFFACE_DUREE` 0,8 + `EFFACE_VIE` 0,75). Ne touche pas les ShaderMaterial. Objet en main : l'axe z du repère de main monte le long de l'avant-bras ; l'étoile se pose à `decale [0, 0.2, 1.0]`, `rot [90, 0, 0]`.

### Corrections du 22/12/2026 (relecture de la session principale)
- **Coupes** (Cheveux4, additif) : `animeJNGarcon` (châtain `#6a5a4c` / `#8a7866`, mèches en bataille, frange qui dégage les sourcils) et `animeJNLila` (carré court, frange en rubans). Les hexa clairs ou saturés sortent orange (`matCheveuxDoux`) : rester sur des bruns/gris-bruns désaturés. Vieille dame = `animeMamie` gris bleuté, homme de la nuit = `chauve` sous le bonnet (un cheveu sous un cône ressort toujours).
- **Yeux** : 151 = dérivé du 14 (rond, calme : `SANS_CILS=1 AILE=0.3 oeil_doux.py 14 151 60 18 0.45 -2 1.4`, iris `0.09 4.0 0.8` puis `0.09 1.7 0.9`, visageYeuxY -0,0385). `exporter_jour_nuit.py` retire le rouge des ombres/masses/contours du bas (151 à 155, `deroug`) et, pour boulanger, jeune, vieille et homme (`SOBRES`), garde un seul pli de paupière, sans ombre de rides.
- **Pièces de tête** (`PiecesTete.tsx`) : `BonnetTricot` (côtes verticales peintes, revers côtelé, posé en arrière, `r` 0,77 pour passer au-dessus des cheveux) ; `BonnetNuit` (cône mou tricoté le long d'une courbe, retombe sur le côté, revers fin, pompon) ; `Casquette` (nouvelle) ; `ChapeauPaille` relevé pour ne plus être traversé par les cheveux. Le `Bonnet` d'AccessoiresHiver a un revers noir : ne pas l'utiliser.
- **Écharpe** : `EcharpeFine` (en `extraBuste`) remplace la prop `echarpe` de `Perso4` (boudins à y 1,98-2,07 qui montaient à la bouche). Taches de rousseur : 6 points peau foncée à 50 %, y -0,235 / -0,275.
- **Boulanger** : moustache `MoustacheGuidon` y -0,33 (repère de ces têtes : yeux -0,08, bouche -0,385), large 0,5, épaisseur 1,9 ; plus de farine sur la peau ni le tablier ; gros plans pris debout (`POSE_VOUTE` décentre la tête).
- **Figurants** : plus de tenue `tunique` (pièces rapiécées) : 8 modèles jour (`jnFJ0-7`) et 8 nuit (`jnFN0-7`) dans `TenuesJourNuit.ts`, casquette / bonnet / nu-tête, `EcharpeFine` de couleurs variées ; `chauve` sous un couvre-chef.

### Corrections du 23/12/2026 (2ᵉ relecture : iris du garçon, moustache du boulanger, cheveux de la vieille dame)
- **Garçon, œil 151** : `exporter_jour_nuit.py` → `iris_propre()` remplace les 47 facettes orange déchiquetées par un iris noisette propre (3 ellipses `#8a5a2e` → `#9a6a38` → `#b07a40`, plus clair vers le bas), une vraie pupille ronde `#17100b` au centre visible de l'iris (la pupille héritée de l'œil 14 était **hors de l'iris**, donc invisible : cause du « pas de pupille ») ; les reflets blancs d'origine restent. Expressions vérifiées (`expressions.jpg`) : pupille ponctuelle de « surpris » / « choqué » = petite goutte un peu haute, lisible.
- **Boulanger** : `MoustacheBrosse` (AccessoiresJourNuit.tsx, construite comme `MoustacheGuidon`) = 2 × 24 mèches fines étagées en 3 rangées, posées sur la surface (normale radiale), qui partent sous le nez (y −0,245) et s'effilent vers les joues ; bouche (−0,385) dégagée dessous ; aucun dépassement en profil. Plus de pli ni d'ombre brune sous la paupière basse (`pli` et `ombreBas` vidés pour `jnboulanger`). `MoustacheGuidon` n'est plus importé par TroupeJourNuit.
- **Vieille dame** : nouvelle coupe additive `chignonBas` (Cheveux4, variante de `chignonTire` : même coque lisse tirée en arrière, chignon à 80 %, élévation −26° au lieu de +12°, collé à la nuque sous le bord du chapeau) ; cheveux `#a2a6b0` / `#b0b4be` (rendent gris argent sous la lumière de la fiche ; `#b9bcc4` sortait presque blanc). Plus de pics.
- Planches : `episodes/v18-jour-nuit-p1/fiches/gros-plans-1.jpg`, `gros-plans-2.jpg`, `expressions.jpg` ; `groupe.jpg` non refait (silhouettes quasi inchangées).
- **Vieille dame, 2ᵉ passage (aplat de cheveux sur la joue)** : la coque de `chignonTire` descendait jusqu'à la nuque (ligne d'implantation à −34°) et formait un pan gris qui coupait la joue en profil. `chignonBas` a désormais sa propre ligne `H_CHIGNON_BAS` (Cheveux4) : bandeaux sur les tempes jusqu'au haut de l'oreille (0° à 80°), fine bande à 8-14° le long du bord du chapeau, languette étroite à l'arrière vers le chignon (−26°, collé : décalage 0,03 au lieu de 0,1, plus de vide). Cheveux `#8a8e99` / `#9a9ea9` (le chignon éclaircit ×1,4-1,5). Regroupe `groupe.jpg`, `effacement.jpg`, `objets.jpg` re-rendus après le nouveau garçon.

## Décor (22/12/2026, refonte après le retour de Sacha)

**Une seule ville sous un seul ciel** : le jour et la nuit sont des MOMENTS, jamais des moitiés d'image. Modes `carte` et `deux`, prop `frontiere` et patch `JourNuitGlobal` retirés de ce décor (la nuit est faite par les lumières : `ECL_JN.nuit`). Visuel calé sur l'original (`docs/veille/ai-creative/videos/DhDiOcGO64T.mp4`, images dans `out/t4/jourNuit/ref/`).

Fichiers : `src/t4/LieuJourNuit.tsx` (lieu, `ECL_JN`, `ARBRES`, canards), `JourNuitBase.ts` (repères `JN`, palettes), `JourNuitCiel.tsx` (dôme à nuages éclairés par-dessous, brume, lac et rivière à clapot et traînée dorée, collines), `JourNuitVille.tsx` (rez-de-chaussée en pierre, crépi ocre et crème, tuiles rouges, pont en arche à claveaux, deux maisons du belvédère, lierre de la boulangerie), `CarteJourNuit.tsx` (plan 1a). Briques : `Arbre` avec `feuillage="feuilles"` (`bibliotheque/three/decors/Arbre.tsx`), `Canard`, `LanterneFer`, `LingeFil`, `Roseaux`, `Barque` (`objets/ObjetsLac.tsx`), `Effacement` (étoile fine qui reste une étoile en gros).

**Rendus** : `bash outils/rendu_jn_decor.sh` (toutes les vues → `out/t4/jourNuit/decor-1.jpg`, `decor-2.jpg`), `bash outils/rendu_jn_carte.sh` (composition `CarteJourNuit`, 3 s → `carte-1a.jpg`, `carte-1a-plein.jpg`), puis `/usr/bin/python3 outils/planche_jn_ref.py` → `ref-vs-nous.jpg`. Entrée `src/index-v18-decor.tsx`.

**Usage** : `<group position={JN.O}><LieuJourNuit t lum soleil etoiles phare phareX traits neige affiche zone nb boutique fenetre lanterne linge /></group>` puis `<Eclairage4 {...ECL_JN.<mode>} … />`. Coordonnées LOCALES (origine `JN.O` = (−30000, 0, 0) ; chambre : `JN.chambre.O`).

**Props** : `lum` = `jour` (ciel bleu franc) | `nuit` (bleu nuit, lune, étoiles, lanternes) | `crep` (`soleil` 1 → 0) | `aube`. `soleil` 1 = 16° au-dessus du lac, 0,5 = à moitié dans l'eau, 0,1 = un filet, 0 = couché (défaut jour 1,5 : le disque n'est plus dessiné au-delà de 1,15). `phare` 0…1 (faisceaux). **`phareX`** = x local du phare (défaut −87) : le placer à droite du soleil dans le cadre, ≈ xCaméra + 0,15 × (zCaméra + 410). `etoiles`, `traits` 0…212, `neige`, `affiche`, `boutique` (défaut 1, 0 en `nuit`), `fenetre` et `lanterne` (chambre), `linge` (`true` | `"fanions"` | `false`), `nb` sans effet (étalonnage `ECL_JN.nb(ecl)`).

**Lumières** : `ECL_JN.jour`, `nuit`, `crep(soleil, étoiles)` (expo 1,0 : au-delà le ciel pâlit), `aube(soleil)`, `chambre`, `boulangerie`, `nb(ecl)`.

**Plan 1a (`CarteJourNuit.tsx`)** : `CARTE_JN` (caméra, `soleil` 0,5, `phareX`), `GensCarte t` (garçon et Lila assis de dos sur la balustrade ; six passants sous la ligne de la balustrade, qui ne cachent ni eux ni le soleil : deux du jour dont le bas est déjà parti, deux de la nuit en train de se former, deux qui marchent ; débouchage chaud des façades `Facades`, aussi posé sur la vue `carte`). Un passant à moins de 17,5 de la caméra a la tête sous la balustrade : au-delà, le garder sur les côtés. Durée d'essai 3 s, zoom avant lent ; l'épisode réutilise `GensCarte` avec `t` = temps du plan.

**Chambre** : lit à montants, chevet (lanterne `lanterne` + bougie allumée), étagère, étoile de Lila au mur, tapis rond, fenêtre à x 0,2 avec lune et sa tache au sol (`JN.chambre.fenetre`, `chevet`, `cam` mis à jour). **Objets** : `bash outils/rendu_jn_objets.sh` → `fiches/objets.jpg` (`Miche entame` = une part qui se détache et montre la mie).

**Vues de référence (`TestJourNuit`, caméras sûres)** : `carte`, `riviere-jour` (2a, depuis l'eau, pont et canards), `riviere-nuit` (2b), `linge`, `lanternes`, `quai-crepuscule` et `quai-jour` (même cadrage au bout du quai, face à la maison d'angle, balustrade et lac), `boulangerie-int`, `boulangerie-facade` (frontale, depuis la rive d'en face), `roseaux`, `barque-face`, `barque-deux`, `plongee-barque`, `soleil-moitie` (entre les roseaux), `filet`, `etoiles`, `rue-nuit`, `marche-nuit`, `chambre`, `chambre-fenetre`, `affiche`, `souvenir-nb`. Coordonnées dans `TestJourNuit.tsx`.

**Repères `JN`** : rivière x ±9,6 (eau y −4, sol y 0), lac au nord (z < 0). Pont z 58-70 (parapets sur les deux faces). Rues de quai x ±9,6 → ±17,6. Grand quai z 0-20, balustrade z 0,9 (dessus de lisse y 2,4 : assise = `pos.y` 2,42 − 1,42 × taille en pose `assis`). Belvédère de la carte : maisons à x −63,2 et −39,2, la seconde rangée côté ouest commence à z 50. Boulangerie x −33,2 → −17,6, z 76-92 (porte `[−17,6, 0, 88,4]`, vitrine z 81, comptoir `[−24,4, 3,3, 82,2]`). Barque `(−124, 0, 10)`, sièges `JN.barque.sieges` ; roseaux `JN.roseaux.groupes`. Chambre 22 × 18 × 11 (voir `JN.chambre`).

**Pièges** : `smoothstep(a, b, x)` avec a > b noircit l'image ; une déclaration d'uniforme en double dans le shader de l'eau la fait disparaître sans erreur (on voit alors le ciel sous l'horizon) ; un bruit indexé par `atan` fait une couture plein sud ; le premier rendu d'un `still` isolé peut sortir noir (image 0 d'échauffement dans le banc) ; `Roseaux` et `Herbe` demandent des `pente` / `evite` stables ; une caméra à moins de ~4 d'un bosquet est couverte de tiges ; les arbres sont dans `ARBRES` (les déplacer avant d'ajouter une caméra près d'un quai).

**Reste** : pains de la boulangerie en volumes simples ; l'eau de la rivière ne reflète pas les maisons (assombrie près des quais) ; roseaux (moitié moins de pieds, plumets en plume) moins fournis que dans l'original ; barques et passants non vérifiés sur la coque (`barque-*` sans personnage).

## Épisode (fabrication) — lignes 1 à 21 (22/12/2026)

- **Fichiers** : `src/t4/JourNuit.tsx` (compositions `JourNuit`, `RelectureJourNuit` ; entrée réduite `src/index-v18.tsx`), `JourNuitCommun.tsx` (horloge `L`/`M`/`FIN`, types `AcT`/`Plan`, caméras `av`/`autour`, IK `tendre`, `assisBarque`, `raconte`), `JourNuitPlans1.tsx` (`PLANS_1`, plans 1a à 21a), `JourNuitPlans2.tsx` (`PLANS_2`, **vide : y ajouter les plans des lignes 22 à 43** ; le premier commence à `T1.fin21`, le dernier dure jusqu'à `FIN`), `JourNuitVignettes.tsx` (pastilles « ciel, papillon… »).
- **Contrôles** : `bash outils/controle_jn.sh [--plans 8a,21a]` (distances, barque, mains, sauts, sans rendu) ; `bash outils/relecture_jn.sh <dossier> '[["2a",0.5]]' <planche.jpg>` (instants choisis, en fraction de la durée du plan ; tant que `PLANS_2` est vide, 21a dure jusqu'à la fin : viser des fractions < 0,03).
- **Barque** : retournée, coque abaissée à 1,6. `JN.barque.sieges.gauche/droite.pos` = **les pieds sur l'herbe** (le siège du garçon est 0,12 plus en avant), à utiliser avec la pose `assisBarque()`. Les vues `barque-face`/`barque-deux` du banc décor montrent donc une barque plus basse.
- **Pièges** : le grand quai s'arrête à z ≈ 19 (au-delà, les maisons : caméra noire ou en aplat) ; le belvédère a deux maisons à x −63 et −39 (z 5) et des arbres à (−19, 13) et (−12,6, 9) : la zone libre face au lac est x −34…−22 ; des poteaux de lanterne longent les quais à x = ±10,9 tous les 15 ; en 9:16 deux assis à 4,2 d'écart tiennent à ~19 de distance en fov 36-42 ; l'étoile de Lila est dans sa main droite (les gestes de récit passent à la gauche) ; un bras posé par une condition `t > x ? salut : repos` saute (fondre avec `rampe`) ; un banc zsh `"$L["` est lu comme un indice (écrire `"${L}["`).

### Corrections de la relecture, première moitié (22/12/2026)

- Plans 1a-21a refaits ; planches `out/t4/jourNuit/planche-1a-11c.jpg`, `planche-12a-21a.jpg`.
- Communs aux deux moitiés : ciel `crepuscule` pêche et or (`JOUR_STOPS`), soleil à demi dans le lac à s = 0,5 (`ELEV`), `ECL_JN.boulangerie` crème neutre, `Plan.fin` et `fx.bande` (additifs), « seule minute » en jaune, `Passant`/`passants` exportés par `CarteJourNuit.tsx`.
- Courbe du soleil 7a → 8b : une seule descente, jamais de remontée.
- 8a et 21a sont des inserts de mains sans acteurs (`MainsQuiSeTiennent`, `MainDoigtsSeule`) : un bras R6 cache toujours l'objet tendu. 21a : Lila (manche marine, à droite) tend, le garçon (orange, à gauche) prend.
- Pièges : `lacet` d'un personnage assis fait entrer ses jambes dans la coque (tourner par `taille` et `cou`) ; en gros plan assis, siège miroir côté ville (`face()`) ; étoile sous le menton décalée de 0,95 vers le centre (`EtoileDroite`).
- Briques nées ici : `bibliotheque/three/objets/MainsDoigts.tsx`, `LingeEtendu.tsx`.

### Troisième passe, première moitié (22/12/2026)

- 21a = gros plan de Lila qui chuchote ; 21a2 = insert des mains (avant-bras, bord de la barque), finit à `T1.fin21`.
- Effacement : `Perso4` arrête la hauteur du fondu au centre de la tête (cheveux et bonnets partent avec elle), à ne pas contourner avec un `h` plus grand.
- Communs : `LieuJourNuit`/`JourNuitCiel` prop `pale` (crépuscule pêche et lilas, 8b), `MainsQuiSeTiennent` props `decale`, `ecart`, expression additive `ravi` (yeux grands ouverts avec reflets, `VisageAnime`/`Visage4`), « qu'une seule minute » en jaune.
- Pour voir un assis de profil : `lacet` ±90 avec `pos` = siège, sans repli côté ville.

## Lignes 22 à 43 (plans 22a-43b, `src/t4/JourNuitPlans2.tsx`, 22/12/2026)

Planches : `bash outils/planche_jn_p2.sh [1 2 3]` → `out/t4/jourNuit/p2_planche_N.jpg`. Ronds sur l'eau (35b) : brique `bibliotheque/three/effets/RidesEau.tsx`.

Pièges :
- Gros plans d'objets tendus : un bras R6 cache toujours la main et l'objet. Filmer en mains seules (`MainDoigtsSeule`, `MainsQuiSeTiennent`) au-dessus du lac (`MP` = [-124, 2.55, -5], caméra vers -z) : fov ≥ 38 pour que les manches disent à qui sont les mains.
- Vue de face depuis le lac = ville et arbres ronds derrière : passer en contre-plongée (`dy` -2,3 à -2,8) pour n'avoir que le ciel.
- Les roseaux à z ≈ 1 (x -134..-130 et -119..-114) barrent les caméras basses en biais : azimut 170-200 depuis le siège du garçon.
- Étoile tenue : position calculée sous le menton (`sousMenton`), les deux mains viennent à elle ; posée dans une main R6 elle sort du menton et du cadre.
- Vue de dos, le `chignonBas` posé sur la peau nue se lit comme un visage (calotte `Nuque`).
- Vu de dos, deux paumes à 0,8 d'écart laissent un vide : viser ~0,5.
- Soleil : une seule courbe descendante par scène (0,5 = demi-disque ; 0,15 = filet).
- Réverbères (x ±10,9) et arbres de rue (x ±12) : vérifier la première image des plans de rue.

## Son, rendu et contrôles (v2, 22/12/2026)

Depuis `essais/style-roblox/` :

- Son : `../../outils/python/.venv/bin/python episodes/v18-jour-nuit-p1/feuille.py && ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/v18-jour-nuit-p1` (pas de musique ; rire `rire-35.wav` à 130,45 s avec trois échos).
- Image : `bash outils/rendu_jn.sh 0 1 2 3` (quatre morceaux muets dans `out/t4/jourNuit/morceaux/`, concurrency 1), puis `bash outils/assembler_jn.sh` → `out/t4/jourNuit/jour-nuit-p1-v2.mp4` (-15 LUFS).
- Contrôles : `bash outils/controle_jn.sh` (3a, 9a, 9a2 : caméras voulues) ; `bash outils/plans_jn.sh` (liste des plans) ; `outils/sauts_lumiere.py <mp4> out/t4/jourNuit/plans.json` ; `/usr/bin/python3 outils/planches_finales_jn.py <mp4>`.
- Retouches : 30a et 33a sont chacun un seul plan tenu (plus de 30b ni 33b) ; le soleil ne remonte jamais de 30a à 33a.

Pièges :
- Sauts de lumière dans un plan : la clé automatique d'`Eclairage4` change de source quand le sujet ou la caméra bouge (`cleAuto: false` dans les intérieurs et la ville de nuit).
- Aucune lumière sur un seuil (`fenetre > 0.4 ? … : …`) : interpoler couleur et force. Un lot de lumières attribuées aux plus proches (lanternes) doit éteindre en douceur la dernière du lot.
- Sons maison : `read_audio(mono=False)` d'un fichier mono sort 3 dB plus bas que le même fichier passé en stéréo ; la référence de niveau de `compose.py` est la voix en stéréo.

## v2 (22/12/2026)

- Voile du crépuscule : ciel trop beige (`JOUR_STOPS` 0,3 à 1,0), lueur et brume du ciel trop larges, `etal` de `crep` désaturé (`dore` à sat 0,08). Référence : la carte validée (`carte-1a-plein.jpg`) ; mesure `outils/mesure_voile.py`, `bash outils/voile.sh <dossier>`. Sources v1 dans `episodes/v18-jour-nuit-p1/v1/`.
- 1a = la carte validée (six passants de `CarteJourNuit`), seuls les âges d'effacement changent.
- 22b : trois soirs en fondu. Avant d'assembler : `bash outils/soirs_jn.sh` (images du soir précédent, prop `soir`), `assembler_jn.sh` les pose avec ffmpeg et réencode la vidéo. Un `<Img>` de Remotion en surimpression bloque la création du `ThreeCanvas` : ne pas le refaire.
- Contrôle des suspects de `sauts.py` en une planche : `outils/triplets_planche.py <mp4> <jpg> <n,n,…>`.
- Assis de trois quarts face sur la barque sans jambes dans la coque : `lacet` ±106, siège reculé de 0,45 côté lac, tête tournée vers la caméra par `cou`.
