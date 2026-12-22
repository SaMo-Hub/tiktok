# v16 « La fille qui arrête la pluie » (ville-absurde, 22/12/2026)

Épisode unique, adaptation fidèle de « The Rain Never Stops » (legend_rbxx). Script `chaines/ville-absurde/scripts/18-fille-pluie.md`
(36 lignes, 518 mots, mot pour mot). Narration à la 2ᵉ personne : le « tu » à l'écran est **Malo** (pas Léo, qui n'apparaît pas).
Fait d'une traite le 22/12/2026 sans validation intermédiaire (demande de Sacha). Livré : `chaines/ville-absurde/episodes/2026-12-24-fille-pluie/`
(129,7 s, v3 après correction des collisions, `pret_a_publier` false jusqu'à validation).

## Fichiers

- Atelier : `episodes/v16-fille-pluie/` (`plan-fabrication.md`, `script.json`, voix, `feuille.py` → `musique.json` → `bruitages.mp3`,
  fiches `fiches/*.jpg`, relectures `relecture/`, images de l'original `reference/`).
- Montage : `src/t4/FillePluie.tsx` (squelette, sous-titres, audio, compositions `FillePluie` et `RelectureFillePluie`), plans du lot A
  `FillePluieA.tsx` (lignes 1-17), du lot B `FillePluieB.tsx` + `FillePluieBObjets.tsx` (lignes 18-36), commun `FillePluieCommun.tsx`.
  Entrées réduites : `src/index-v16.tsx` (épisode), `index-v16-fiche.tsx` (fiches), `index-v16-decor.tsx` (banc des décors `TestFillePluie`).
- Troupe réutilisable (`TroupeFillePluie.ts`, `TenuesFillePluie.ts`, `AccessoiresFillePluie.tsx`, yeux 181 Malo, 185 Sora, 183 Nao,
  184 mamie) : Malo (sweat anthracite à capuche relevée, nuage cousu), Sora (ciré jaune, cheveux bleu nuit-violet ; `soraEau(k,t)` = corps
  qui devient eau, 0,3 main → 0,85 bras et bas du ciré), Nao (lunettes rondes, veste verte), mamie, papa, fillette, sauveteur, mariés,
  figurants à parapluie, voisins. Poses `PRIER` (`expr:"calme"`), `CHUTE_VENTRE`, `naoBrasCroises`.
- Décors (`LieuFillePluie.tsx`, `MatFillePluie.ts`, `FXFillePluie.tsx`) : toit au petit portail rouge et flaque-miroir, laverie, salon
  (nuit / gris / inondation / matin), rame de train, ville inondée (eau-miroir depuis la v2 du lot B), mer de nuages et îlot de prairie,
  mariage, kermesse, balcons. Effets : `TrouCiel`, `RayonSoleil`, `FlaqueCiel`, `PluieForte`, `GouttesVitre`, `MerNuages`, `RayonsFenetre`.
  Briques versées à la bibliothèque : `effets/Pluie.tsx`, `objets/ObjetsPluie.tsx` (parapluie, machine à laver, bateau pneumatique,
  citadine, panneau), `decors/RameTrain.tsx`.

## Leçons

- **Deux fabricants en parallèle sans conflit** : un fichier de plans par lot (`FillePluieA.tsx` / `FillePluieB.tsx`), squelette et commun
  possédés par le lot A, bruitages par le lot B. Assemblage final sans re-rendu : concaténation des deux mp4 (`-c:v copy`, coupure à
  `FRAMES_LOT_A`) + voix et bruitages mixés par ffmpeg (`amix normalize=0` + `alimiter limit=0.82`, la somme touchait 0 dB).
- **Image choc** : le trou de ciel doit lire bleu franc (bleu plus large que le bord blanc, nuages dedans), colonne dorée sans pluie dedans,
  mains jointes sous la bouche. Gag du caleçon : blanc franc, cœurs rouge vif, rayon doré, alentour sombre, aucune goutte devant.
- **Mer de nuages** pâle vue de dessus : la filmer rasante, horizon dans le cadre, contrastes francs.
- **Ville inondée** : un sol d'eau mat se lit comme un pavé ; il faut un miroir sombre qui reflète façades et ciel, des ondulations, une
  ligne d'eau sur les façades et des objets qui flottent.
- **Train** : poignées, barres et poteaux passent devant les visages ; les masquer plan par plan (`SansPoignees`).
- **Mannequin des bancs de décor** : `TestFillePluie` pose `LEO` comme silhouette d'échelle ; ne jamais montrer ces images comme
  personnages de l'épisode (Sacha l'a pris pour le narrateur).

- **Collisions (retour de Sacha le 22/12 sur la v1 : « gros problèmes de collision »)** : la mesure corps contre corps n'avait tourné
  que sur le lot B, rien ne mesurait le corps contre le décor ni un bras contre son propre corps. Pires cas : bras de la fillette dans le
  visage du papa (22b), mariée dans le marié (17b), bras croisés de Nao qui se traversent (8a), mains enfoncées l'une dans l'autre
  (12b-16a, 36a), Malo dans les machines (4a) et dans la table basse (28a), menton dans la manche (19b, 36a). Outils :
  `outils/controle_fille_pluie_tout.sh` (tous les plans : corps contre corps + `soi` = main contre son propre torse, approximation en
  cylindres qui signale aussi des mains posées sur la poitrine, à trancher à l'image), `controle_fille_pluie_b_decor.sh` (banquette,
  canapé, table, coussins), `opti_fille_pluie_22.sh verif` (occultation du visage du papa). Puis relecture dense dédiée aux collisions.
- **Assemblage** : deux lots concaténés en `-c copy` doivent avoir la même base de temps (1/90000) ; un lot en 1/15360 a figé les
  horodatages de toute la seconde moitié (v2). Vérifier le pas entre images (0,0333 s partout) avant de livrer.

## Défauts connus (non bloquants)

- Pas de flou de fond ni de bascule de mise au point (2a, 2c, 9b).
- 17c : sol de la kermesse (`KermesseFP`, dessus à y = 0) confondu avec le pavé de `Ville_Soleil` → scintillement, masqué par un sol posé
  dans le plan ; à corriger dans `LieuFillePluie.tsx` (remonter le sol de la kermesse de 0,02).
- Mains jointes et mains posées lues comme deux blocs (12b, 13, 27a) ; 18a/18b presque au même axe ; 22a petit ; une mèche détachée
  sur le ciré de Sora en gros plan.
