# a30 « La nuit des cendres » (La deuxième vie, partie 3) — notes du 20/12/2026

Sortie : `out/t4/dv3/deuxieme-vie-p3-v1.mp4` (83,2 s, 67 plans, -14 LUFS). Fichier d'épisode : `src/t4/DeuxiemeVieP3.tsx`, entrée `src/index-a30.tsx` (`DeuxiemeVieP3`, `RelectureDV3`).
Bête, puits, beffroi, grenouille : `BeteDV3.tsx`, `LieuxDV3.tsx`, `episodes/a30-nuit-des-cendres/decors-dv3.md` (autre fabricant).
Chaîne : voix (`voix_episode.py`) → `feuille.py` + `compose.py` (bruitages) → `musique_dv3.py` → `outils/planches_dv3.sh` (planches, 18 plans) → `outils/assembler_dv3.sh rendre|mixer` (`TOTAL` = images voix + 30 ; 2 processus, ~3 min) → `controle_images.py`, `brulures.py` (python du venv qwen-tts : numpy + PIL), `planche_rythme.py <mp4> <jpg>`.
Pièges relevés :
- Caméra à |x| > 5,5 pour z < 26 = dans une maison ; la Bête fait ~21 de haut, sa gorge est à (0,3 ; 23 ; 19,5) : toute caméra de rue proche du corps est dans la Bête (image d'aplat orange). Le plan 13d (queue puis mur) reste difficile à cadrer : caméra derrière la queue, z = −36.
- Un plan noir sans raison = caméra dans un volume (7a avec z = 47 côté colline) : reculer d'un mètre.
- Lina assise dans le seau levé traverse le tambour du puits (à 3,35) : elle sort posée sur le sol (`SeauSol`).
- `prononcer` : « gardes ont fui » était dit « gardons fuient » ; `{"gardes": "gardes,"}`. Lina l24 : prise `excitee`.
- Le noir avant le carton = `FIN_DV3` (voix + 0,12 s) − 0,12 s.
- Musique : thème de la série (même grille et mêmes arpèges que a29, donc même contrôle d'originalité déjà passé) ; section Z = silence net, N = nappe grave.

## v2 (20/12/2026) : plans de la Bête et lisibilité
Sortie `out/t4/dv3/deuxieme-vie-p3-v2.mp4` (`TOTAL=2497 V=v2 bash outils/assembler_dv3.sh rendre|mixer` ; `V` = suffixe du fichier).
Plans refaits : 0a (accroche : tête de profil qui rugit, `B_ACCROCHE` lacet 50, caméra au sud de la place), 1c (main sur la poignée,
caméra visée sur `mainPos`), 2a, 2b, 3c (draps gris par-dessus le doudou sombre du décor), 6a, 7a, 9a et 17c (corde molle, anse
couchée, Lina décalée), 13a-14c (sauts), 16a-16d (`B_COUP` : tête levée, la gorge regarde vers l'avant ; `EpeeVers` = lame seule qui
entre selon −n jusqu'à la garde), 18a-21a (œil DROIT : la tête morte est couchée sur le flanc gauche), 20a, 22a, 22b, 27a, 27b.
Pièges :
- Le rocher de la mine (boîte 10 × 16 × 22 centrée en (−7,5 ; 9,4 ; 56)) remplit x −12,5 → −2,5, z 45 → 67 : caméra à z > 44,5 dans
  cette bande = image noire (7a et 22a de la v1).
- `racine: [dy, avant, côté]` : `racine: [-20, 0, 0]` enfonce le personnage de 20 sous le sol (Kael disparu en vol, 13d de la v1).
- Une flamme posée par `mainPos` (repère de la main recalculé) peut tomber loin de la main dessinée : passer l'effet en `objetD`
  (les `Sprites` suivent le repère du parent).
- Kael accroché à la patte : `KPATTE(rep(B_PATTE(1), t))` (mêmes props que le rendu) ; caméra au sud, pas à |x| > 5,5 pour z < 26.
- La gorge de la Bête regarde vers l'avant quand elle lève la tête (normale de l'écaille ≈ +z) : un coup « vers le bas » est
  impossible, l'épée entre à l'horizontale (16d).
Résultat v2 : 83,2 s, 69 plans (médiane 1,23 s), −14,2 LUFS ; `controle_images.py` : seules images noires = le noir voulu avant le carton
(82,0-82,2 s), aucune image suspecte ; `brulures.py` : visage moyen 0,09 % (3 images > 1 %, max 1,4 %). Deuxième passe (retours de la
relecture) : 2b contre-plongée à 5 figurants, 3c lit vu de côté, 16c Kael de face sous la mâchoire (K16 = écaille + n × 3 − 4,2 en y,
sinon sa tête entre dans la mâchoire), 16d lame un peu vers le bas (`DIR16`) et caméra penchée, 18a/20a caméra haute (l'œil ouvert
regarde le ciel : une caméra basse ne le voit pas), plus aucune épée dans les mains de Kael après 16d, 22b Kael placé pour que sa main
tienne la poignée (`mainPos` à l'origine puis décalage). Boîtes de la tête (arcades, joues) en matière sans carte de relief : une face
sortait en carré noir plein sur la tête couchée.

v3 (20/12/2026) : `out/t4/dv3/deuxieme-vie-p3-v3.mp4` (83,2 s, 68 plans, −14,2 LUFS), seuls 20a, 22b, 27b refaits (morceaux p8, p9, p11) : 20a vue de l'ouest (tête couchée à gauche, Kael à droite, `CielRouge dir 90`), 22b plan moyen au puits caméra haute (le bras ne cache plus le visage), 27b plan large, lumière du lieu baissée (`force` 0,5, `lisere` 0,12) pour que la Bête morte reste sombre.
