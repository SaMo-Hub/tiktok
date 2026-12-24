# « L'Ordre de Yomi », partie 1 (a62, Anime Cube, 24/12/2026)

Série originale : des pompiers qui maîtrisent l'eau contre l'Ordre de Yomi, qui écrit le nom d'un mort sur un vivant pour le faire revenir. Script `episodes/a62-ordre-de-yomi/script.md`, plan `plan-fabrication.md`, voix, musique (`musique_a62.py`) et bruitages (`bruitages_a62.py`, lit `sons.json`) dans le même dossier.

## Où est quoi (`src/t4/`)
- `YomiTroupe.tsx` : personnages (`KAITO`, `MIO`, `GORO`, `AYAME`, `SHIZUKA`, `DAICHI`, `HANA`, `MERE`, `INVITES`, `kuroma(i, gueule)`, `mariek(gueule)`). `Acteur` = un personnage, `Anime` = son enveloppe de style.
- `YomiRendu.tsx` : style fusion (`Fusion` garde les matières et ajoute ombre violette + liseré froid ; contour noir par `Contour4` ; `Finition` = occlusion, flou de fond, halo).
- `YomiCore.tsx` : moteur de plans (`PlanY`, `mot(ligne, "mot")`, `parle`, `film`). `YomiJeu.tsx` : poses et courbes. `YomiFX.tsx` : eau et encre. `YomiEglise.tsx` : église, parvis, porte qui éclate, neige.
- `YomiAcro.tsx` + `YomiVol.ts` : **acrobaties**. `numero(clés)` relie des poses datées par des courbes continues (place, bascule `rx`, cap `ry`, vrille `rz` en degrés cumulés, pression `jet`) ; `Acrobate` l'affiche, `Eaux` fait partir l'eau des semelles (chaque goutte garde la direction du pied à l'instant où elle sort) ; `frappes` + `composer` = arrêt sur impact ; `Dome`, `Pointes`, `Debris`, `Tourbillon`, `Arc`, `Brume`.
- Plans : `YomiLotA` (0-23 s), `YomiLotB` (équipe), `YomiLotC` (mariés, fin), `YomiLotK` (numéros de Kaito).

## Pièges
- Tête en bas : donner la hauteur du bassin (`b: true`), sinon le corps s'enfonce dans le sol.
- `camera()` ajoute ~0,75 m à toutes ses hauteurs ; pour un nouveau plan, prendre `camera0()` (hauteurs vraies).
- Combat filmé de face : un ennemi ne doit jamais attendre entre la caméra et le héros. Il surgit de côté 0,5 s avant le contact (`Proie`).
- Face-à-face petit / géant en 9:16 : jamais de profil (il faudrait trop de recul) ; se placer derrière l'épaule du petit, 35° de côté.
- Un numéro par plan : un numéro qui couvre plusieurs plans déborde aux coupes.
- La brume (`Brume`) a une taille en pixels : sur une petite planche elle paraît 3 à 6 fois trop épaisse. La juger en 1080.
- Effets en gros plan : `Couronne` haute ressemble à une cuve (h ≤ 0,3 près de la caméra) ; `Eclat` passe par-dessus tout, le garder sous 3 m et 0,15 s.

## Commandes (depuis `essais/style-roblox`)
- Planche : `INDEX=src/index-a62-film.tsx outils/planche_a62.sh Lot sortie.jpg 8 '{"liste":[9.5,22.6],"w":300}'` (ou `t0`, `pas`, `n`).
- Brouillon 60 i/s pour chercher les sauts : `outils/brouillon_a62.sh [début fin]`.
- Final : `outils/rendre_a62.sh image [morceaux]` puis `outils/rendre_a62.sh monter`.

## Piège : images entièrement noires (24/12/2026)

Deux images de l'explosion (67,25 s et 67,35 s) sortaient noires, sous-titre intact, et de façon reproductible : un seul pixel invalide (`normalize` d'un vecteur nul sur une goutte écrasée) que `Bloom` répand sur toute l'image. Corrigé dans les shaders (`YomiFX`, `YomiAcro`) et par l'effet `Garde` de `YomiRendu`, monté avant tous les autres : il remplace les pixels invalides. À garder sur tout rendu avec `Bloom`. Contrôle : `ffmpeg -i x.mp4 -vf blackdetect=d=0:pix_th=0.06 -f null -` ne suffit pas à cause du sous-titre, comparer la luminosité moyenne de chaque image à celle de ses voisines.
