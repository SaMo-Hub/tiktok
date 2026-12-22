# « La flamme blanche » — le film 16:9 (a53) — plan de fabrication v1 (21/12/2026)

Vidéo longue YouTube : les 6 parties de la saison 1 (a22 à a27) en une histoire continue, **1920×1080, 30 i/s, ~9 min 30**.
Script validé par Sacha le 21/12 : `script.md` (lisible) et `film.json` (machine : une entrée par ligne de chaque partie,
`etat` = `gardee` / `reecrite` / `coupee`). Format 16:9 validé par Sacha le 21/12.

## Règle n° 1 : ne rien casser des courtes
Les compositions des parties (`src/t4/FlammeBlanche.tsx` a22, `PrixOmbre.tsx` a23, `Tournoi.tsx` a24, `Foudre.tsx` a25, `Finale.tsx` a26,
`FlammeP6.tsx` a27) et leurs fichiers d'épisode (`episodes/a2x-*/lignes.json`, `mots.json`, `bouche.json`…) doivent continuer à rendre
les courtes à l'identique. Les nouvelles voix et minutages vont dans `episodes/a53-flamme-blanche-film/p1` … `p6`. Technique libre
(prop `film` qui choisit le jeu de minutages et le format, ou copie des compositions en `*Film`), mais une image de contrôle d'une
courte doit rester identique au pixel avant/après.

## Étapes
1. **Voix (les 6 parties)** : un `script.json` par partie dans `pN/`, copié de celui de la partie (mêmes lignes, même nombre, mêmes
   voix, mêmes pauses en 3ᵉ champ) avec les textes de `film.json` (`texte`). Les lignes `coupee` gardent leur texte d'origine (elles
   seront retirées au montage). **`vitesse_commune` 1,05 partout** (les parties 1 à 5 étaient à 1,15). Même outil que les parties
   (`outils/voix_episode.py` ; voir le `CLAUDE.md` de l'essai) → `voix.wav`, `lignes.json`, `mots.json`, `bouche.json` par partie.
   Voix : narrateur `sacha`, Côme `come`, l'ombre `ombre`, la mère `mere`, la directrice `directrice` (déjà dans `voix_commune`).
   Une voix stable par personnage. Vérifier à la transcription (mlx-whisper) les 20 lignes réécrites.
2. **16:9** : canevas 1920×1080 (le `ThreeCanvas` est écrit en dur à 1080×1920 dans chaque composition), tous les calques 2D
   (sous-titres, effets plein cadre, flashs, textes à l'écran, cartons) recalés en 16:9. Les plans sont ancrés sur les lignes
   (`L(i, k)`) : avec les nouveaux minutages, ils se recalent seuls ; vérifier qu'aucun geste calé en secondes absolues ne décroche.
3. **Recadrage plan par plan** : en 16:9 on voit ~3 fois plus de largeur. Pour chaque plan, vérifier sur la planche : décor qui
   s'arrête ou vide sur les côtés, figurants coupés ou absents de la foule, objet ou personnage hors scène qui entre dans le champ,
   sujet trop petit. Corriger en élargissant le décor / la foule, en recentrant ou en resserrant la caméra (focale ou distance).
   Le sujet garde la même taille à l'écran qu'en vertical pour les gros plans ; les plans larges profitent de la largeur
   (arène, ville, toits). Pas de bandes noires, pas de flou ajouté (le style de ces parties reste net, sans `flouFond`).
4. **Sous-titres** : gardés (la clarté prime), en bas, une ligne, taille adaptée au 16:9 (environ 1/12 de la hauteur), même police
   Outfit Black ; les mots clés et répliques gardent leurs couleurs actuelles.
5. **Montage** : rendu vidéo de chaque partie, puis on retire au montage le temps des 4 lignes coupées (de leur début au début de la
   ligne suivante, image et voix ensemble) et le carton « À SUIVRE » de la fin des parties 1 à 5. Entre deux parties, 1 s de respiration
   (fin de plan tenue) et un **titre de chapitre** discret en haut à gauche pendant 3 s au début des parties 2 à 6 : « 2 · LE PRIX DE
   L'OMBRE », « 3 · LE TOURNOI », « 4 · LA FOUDRE », « 5 · LA FINALE », « 6 · LA FLAMME BLANCHE » (partie 1 : « 1 · L'ORBE SOMBRE »
   après la première phrase). Fin : le carton de la partie 6 « FIN DE LA SAISON 1 / SAISON 2 : LA DEUXIÈME OMBRE » en 16:9, tenu ~15 s
   (place des écrans de fin YouTube : laisser libre le tiers droit).
6. **Son** : bruitages de chaque partie refaits sur les nouveaux minutages (`feuille.py` de chaque partie, à faire pointer sur `pN/`).
   Musique **originale** composée (`pipeline/musique/compose.py` + `musique.json` de chaque partie, recalés) ; la partie 6 n'en avait
   pas : lui en composer une dans les mêmes sonorités. **Jamais la musique Sethron** (Content ID YouTube). Musique sous la voix
   (≈ -16 à -22 dB comme les parties), bruitages ×0,6, `loudnorm -14` sur le film entier. Rires = voix de Sacha uniquement.
7. **Rendu** : toujours par `outils/rendre_film.py pN [--brouillon]` (22/12 : morceaux de 20 s sans son, reprise après coupure ; ajouter la composition de la partie à `COMPOS` ; plan corrigé = `--refaire DEBUT-FIN`), jamais un rendu d'un seul bloc. Sortie `out/t4/flamme-film/` ; copie finale dans
   `chaines/anime-cube/youtube/flamme-blanche-film/render.mp4`.

## Contrôles avant de rendre la vidéo finale
- Planche **une image par plan** de chaque partie en 16:9 (côtés du cadre bien visibles) : relecture par l'agent `relecteur`, puis la
  session principale relit la planche finale.
- Aucune image en mosaïque, aucun saut, aucune collision, visages lisibles, la mère filmée comme dans a22 (caméra opposée à la bougie).
- Durée de chaque partie et du film, transcription des lignes réécrites.

## Ordre de livraison (découpé le 22/12 à la demande de Sacha : arrêt après chaque phase)
1. Voix des 6 parties — **faite le 22/12**. 2. Recadrage 16:9, une partie à la fois, en images fixes. 3. Brouillon, une partie à la fois.
4. Bruitages et musique. 5. Rendu final par morceaux (lourd, plutôt la nuit). 6. Montage, chapitres, écran de fin.
