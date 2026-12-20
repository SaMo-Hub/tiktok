# a25 « La foudre » (La flamme blanche, partie 4) — notes de fabrication (17-18/12/2026)

Sortie : `out/t4/flamme4/foudre-p4-v1.mp4` (71,0 s = scène 68,2 s + carton 2,7 s ; 77 Mo, -14 LUFS, une piste audio stéréo 48 kHz), planches `planche-v1.jpg` (un plan par image, 101 plans), `rythme-v1.jpg` (107 plans détectés, médiane 0,6 s, 1,5 plan/s), `brulures.jpg`. Brut sans carton : `foudre-brut.mp4`. Script `episodes/a25-flamme-blanche-p4/script.json` (28 lignes, texte inchangé), plan `plan-fabrication.md`, sons `feuille.py` (bruitages seuls, aucune musique : Sacha ajoute un son TikTok).

## Chaîne
1. Voix : `PATH=/opt/homebrew/bin:$PATH ../../outils/python/.venv/bin/python outils/voix_episode.py episodes/a25-flamme-blanche-p4` (344 s, voix Sacha, Côme, ombre, mère, directrice) ; contrôle mlx-whisper OK (« arène » entendu « reine », « Côme » « Com » : défaut de Whisper, pas de la prise). Copie `voice.mp3` dans `public/ep/a25-flamme-blanche-p4/`.
2. Sons : `python3 episodes/a25-flamme-blanche-p4/feuille.py` puis `../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a25-flamme-blanche-p4`, copie de `bruitages.mp3` dans `public/ep/…`. Les temps de `feuille.py` recopient ceux de `FoudreSim.ts` (à recaler ensemble).
3. Relecture : `python3 outils/relecture_foudre.py out/t4/flamme4/x.jpg 4a,4b,… [0.2,0.55,0.9] --w 220` (≈ 15-25 s pour 8 plans).
4. Rendu : `outils/silence.sh ../../node_modules/.bin/remotion render src/index.ts Foudre out/t4/flamme4/foudre-brut.mp4 --concurrency=1` (≈ 4-5 min), `controle_images.py` (aucune image noire ni corrompue), `brulures.py` (visage moyen 0,54 %, quelques images de flash d'orage du début > 1 %), carton `CartonFin` (`fond` = plan 27b à 0,55 sans texte, `partie` 5, `titre` « LA FINALE »), assemblage ffmpeg `concat` brut + carton + silence stéréo, `loudnorm=I=-14:TP=-1.5`, ré-encodage crf 22.

## Architecture
- `FoudreSim.ts` : horloge (`L`, `M`), repères (Milo `MP` z 10, Zéphine `ZS` z 15,5, `ZP` z 19,5), les dix coups (`COUPS`, `dispM`, `posCoup`, `fenetre`), poses de Milo en une seule suite `cles` (`miloCorps` + `miloBras` pour l'épée), sauts (`SAUTS`, `teteSaut`, `blanches`), `miloEtat`, `zephEtat`/`zephAng`, ombre (`ombreK`). Tout est fonction du temps absolu ; `Duel` (Foudre.tsx) dessine tout et chaque plan ne fait que le filmer.
- `ObjetsFoudre.tsx` : `Eclair` (prismes dentelés + halo, re-tiré toutes les 2 images), `EclairsCorps`, `ImpactFoudre`, `MarquesBrulees`, `OmbreLevee` (silhouette noire plate via `NoirPlat`, six yeux sans lumière `PetitOeil`, vrilles), `Torches` (4 InstancedMesh pour cent torches, flamme en goutte `LatheGeometry`), `CordesLumiere` (sillages qui poussent), `EclairBrise` (arc figé puis éclats tétraédriques violets), `PlanchesPorte`, `Menottes`, `SableTombant`, lieu `Couloir` (`LIEUX.couloir`, origine 36000).
- Additifs dans les modules partagés (rendu a22-a24 inchangé) : `Perso4` prop `fantome.corps` ; `LieuArene` props `torches`, `torchesBlanches`, `torchesEchelle` ; `LieuChaumiere` prop `sansPorte` ; `Decors4` entrée `couloir` ; `Root.tsx` compositions `Foudre`, `RelectureFoudre`.

## Pièges relevés
- **Zéphine masque les caméras** : après le blitz elle se tient en `ZS` (z 15,5) entre Milo (z ~10-13) et toute caméra placée du côté +z ; filmer le visage de Milo agenouillé depuis x = ±7 (az ±50°) ou depuis le côté, jamais du centre. Milo à genoux, tête baissée (`tombeGenoux`) : on ne voit que la frange ; la clé `KNEEL_LOOK` relève la tête dès « Elle va te tuer ».
- **`GrandOeil5` embarque une lumière ponctuelle de 70** : quatre yeux teintaient le sol en rose ; les yeux supplémentaires de l'ombre sont des plans `PetitOeil` sans lumière.
- **Une silhouette `silhouette` de Perso4 est éclairée** (violet lavande) : la rendre noire plate avec `NoirPlat` (remplace les matières standard, garde les yeux basic).
- **`FaceCam` ne marche pas dans `objetD`** : les flammes bleues de Côme sont posées en coordonnées monde (`mainCome19`, `mainComeCoul` via `repereMain4`).
- **`Poussiere5` rend de grosses boules rose-brun** en gros plan : fumée supprimée des impacts, poussière de la porte réduite (n 6, taille 0,7).
- Les planches de la porte vont vers −x : les arrêter au sol (`min(a, 0.6)`), sinon elles glissent jusqu'à la caméra.
- Une caméra à moins de ~6 d'un effet à `Halo`/`pointLight` brûle l'image (insert de torche blanche, onde de lumière de la main) : 15 d'une torche, `Lumiere5 rayons` remplacé par anneaux + étincelles.
- Jetons de `M(i, "mot")` : « l'arène », « J'étais », « au-dessus », « Laisse-moi » (avec apostrophe/trait d'union) ; un mot absent lève une erreur au rendu de tout plan qui l'utilise (vérifier avec une relecture de ces plans).
- Disque : ~5-11 Go libres ; chaque rendu laisse un bundle de ~55 Mo dans `$TMPDIR/remotion-webpack-bundle-*`.

## Écarts au plan / défauts connus
- Plans 4-6 : Zéphine est visible 0,25 s par coup (1-2 images à l'écran), le reste est un trait de foudre ; la « silhouette qui se dissout en arc » est un flash + arc, pas une dissolution du modèle.
- Cent torches allumées dès le début (le dévoilement du plan 11 est une plongée + flammes agrandies, sans allumage en chaîne) ; les flammes blanchissent surtout par la lumière et les halos.
- Ligne 24 : le plan « Milo passe devant Côme » dure 0,6 s (la ligne n'en fait que 0,53), pas 1,5 s.
- Ligne 25 : la mère est assise à la table (pas dans un lit) ; les gardes entrent à deux.
- Visages de Zéphine pâlis par les flashs d'orage des plans 0c/0d (quelques images, brûlé visage max 25 %, moyenne 0,54 %).
- 26a : table et bras du garde au premier plan ; la directrice n'est visible que de loin.
