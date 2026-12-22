# v19 « La maison la plus haute » partie 1 (ville-absurde, 22/12/2026)

« Dans cette ville, plus tu es riche, plus ta maison est haute. » 92,1 s, version publiable v3 : `chaines/ville-absurde/episodes/2026-12-23-maison-haute-p1/` (`render.mp4`, `meta.json`, `couverture.jpg` = image 2158 à 71,93 s sans sous-titres). Script et plan : `episodes/v19-maison-haute-p1/` (`plan-fabrication.md`, `corrections-v1.md`, `script.json`, `lignes.json`, `mots.json`, `feuille.py` des bruitages).

## Fichiers et compositions
- Entrée de rendu `src/index-v19.tsx` : `MaisonHaute` (épisode, 2762 images à 30 i/s) et `RelectureMaisonHaute` (props `liste: [[plan, 0..1]…]`, `pas`/`t0` pour une planche dense, `sansTexte`). Rendu : `../../node_modules/.bin/remotion render src/index-v19.tsx MaisonHaute out/t4/maisonHaute/x.mp4 --concurrency=1 --frames=A-B` (trois morceaux de ~920 images, puis `ffmpeg concat` en recodant l'audio).
- `src/t4/MaisonHaute.tsx` : plans (`PLANS`, horloges `L(i)` / `M(ligne,"mot")`), `FIN_LOT_A` sépare les plans 1-15 des plans 16-30. `LieuMaisonHaute.tsx` (décor), `ManoirsMaisonHaute.tsx`, `MatMaisonHaute.ts`, `TenuesMaisonHaute.ts`, `TroupeMaisonHaute.ts`, `AccessoiresMaisonHaute.tsx` (clé à trois dents `CleOr`, `EcranGeant`, porte-clés), `FicheMaisonHaute.tsx` / `TestMaisonHaute.tsx` (fiches de personnages).

## Décor et repères `MH`
Ville en hauteur (tours de riches sur des nuages, immeubles bas au sol, fosse au bord à z = 45 : la caméra reste en z < 44), manoir posé au centre (112, −9, −45), façade z −27, portique −24, marches z −21,9, portes z −27,4, sol FY = −9. Caisse de Léo x −11,5..−0,5, z −20,5..−11,5, seuil de la clé `MH.seuil = [-4.2,-8.55,-10.7]`. Options du décor (toutes à valeur par défaut neutre) : `ampouleDec`/`ampouleI` (ampoule de la caisse décalée avec tout son pendule), `manoirsEchelle`, `trousA`/`trousB`, `sansHerbes`, `sansPelouse`, `ecrans` (nombre d'écrans de façade allumés, `ECRANS_MH` exporté : 4 devant z −189 et 2 plus haut z −248 sont les plus lisibles). Champ vertical étroit : hFOV ≈ 0,56 × vFOV.

## Personnages réutilisables
- **Sami** (12 ans, meilleur pote de Léo, récurrent possible) : œil 161 (rond, sans cils, iris brun chaud), peau brun moyen, cheveux noirs frisés, gros sourcils `VISAGE_PERSO.mhsami`, polo bleu ciel, short beige, baskets blanc et or, montre dorée, sac à dos bleu à porte-clés dinosaure. `LEO_BAS` (Léo « d'en bas », même tête et œil 15).
- Vigile (œil 162, lunettes noires), milliardaire (œil 163, `MILLIARDAIRE_COUPE`), `enfantRiche`, `habitantBas`/`HABITANTS_BAS`, `foule()`, figurants nommés. Les yeux 161 à 163 sont rangés à part dans `yeuxMaisonHaute.json` (`outils/yeux2/exporter_maison_haute.py`), ajoutés à `YEUX5` : `yeux5.json` n'a pas bougé.

## Briques ajoutées à la bibliothèque
`bibliotheque/three/objets/Dinosaure.tsx` (`PorteClesDino` : petit T-rex de profil pendu à un anneau ; la v1 de face se lisait comme une grenouille), plus ajouts dans `ObjetsVille.tsx`, `ObjetsFete.tsx`, `effets/Etincelles.tsx`. Catalogue à jour.

## Outils de contrôle
`outils/sauts.py` (suspects de saut par image), `outils/triplets.py` (trois images autour d'un suspect), `outils/controle_images.py` (images noires ou en mosaïque), `outils/brulures.py` (lumière brûlée, `--planche`), `outils/planche_rythme.py`, `outils/controle_maison_haute.sh` (contrôles chiffrés de la partie A : distances, contacts). Son : `episodes/v19-maison-haute-p1/feuille.py` (bruitages +9 dB, boum +15 dB ; voix −22,3 LUFS, bruitages environ 13 LU dessous).

## Pièges rencontrés
- **Image noire isolée vers 71,4 s** : contournée par l'écart `eps` (`getInputProps().eps`, 0,0004 s par défaut) ajouté au temps de la scène ; `controle_images.py` doit rester à « noires : aucune ».
- **Deux fabricants dans le même fichier** (`MaisonHaute.tsx`) : l'un les plans avant `FIN LOT A`, l'autre après ; relire avant chaque modification, ajouter des options au décor sans changer les défauts, dossiers de relecture séparés (`rl-tmp-lotA` / `rl-tmp-lotB`). Une restauration depuis une sauvegarde d'un état intermédiaire peut écraser l'autre : à éviter.
- **Sous-titres et `sauts.py`** : les mots qui changent à l'écran et les clignements remontent comme suspects (d petit, bloc faible) ; ne vérifier avec `triplets.py` que les valeurs fortes. Sous-titres à 1300-1380 px, jamais sur un visage.
- Caméra : un point de vue à z ≥ 45 est dans la paroi de la fosse (image beige). La foule de base (`FOULE_BASE`) exclut des cercles autour des personnages : ajouter `FouleCentre` pour un plan de foule dense.
- 30b : le lustre du hall dessinait une auréole au-dessus de la tête de Léo ; l'axe de caméra a été tourné de 42° (30c est à −40°) pour sortir tout décor de dessus sa tête.
- 27a : écrans de façade tous allumés avant « tous » (78,28 s) : plan large fixe sur 6 écrans, un allumage toutes les 0,18 s.
