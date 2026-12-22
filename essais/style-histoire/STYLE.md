# Bible du style : Historically (étude de référence, jamais publiée)

Chaîne YouTube « Historically » (UCoZd78hRUdxxsuGiABuHF_A) : longues « [No AI] » de 10 à 40 min (1 à 11 M de vues) et courts verticaux 1080 × 1920 à 60 i/s. Vidéo de référence désignée par Sacha le 21/12/2026 : le court « Why RISK a DUEL? » (4JTpX2wPYu4, 8,2 M de vues). Corpus : 10 courts récents dans `ref/brut/` (planches à 1 image/s : `ref/planches/<id>-1s.jpg`), plus `ref/golfe.mp4`, `ref/rome.mp4`, `ref/china.mp4`. Images retenues : `ref/choix.json`.

## 1. Les 5 traits qui font le style (visages)

Visage type de **toute la chaîne** (relevé de 58 visages sur 22 vidéos, `ref/visages-chaine/releve.tsv`, mesuré le 22/12/2026 sur 12 visages alignés de 11 vidéos). Andrew Jackson (« Why RISK a DUEL? ») est un cas particulier, pas la base.

1. **Tête = disque blanc `#fcfcfc` cerné d'un contour brun très sombre `#1d1311`**, uniforme, ~4 % du diamètre (2,7 à 5,3 % mesurés sur les bords nets), avec une **ombre propre en aplat gris-lavande** (`#a79e9f` à `#bbb0b4` sous lumière neutre) en croissant collé au contour, le plus épais en bas ou en bas sur un côté ; l'éclairage de la scène teinte ensuite tout le visage (rose, bleu, gris : ne pas copier).
2. **Traits petits et groupés en bande autour de l'équateur** : yeux à l'équateur (médiane 2 % de D sous le centre), écartés de la moitié du diamètre, bouche presque à la même hauteur, entre les yeux ; tout le reste du disque est blanc.
3. **Œil de base = petit ovale noir plein, sans reflet ni blanc** (13-15 % de D). Ses variantes : mi-clos (demi-ovale ou barre plate sous une paupière plate qui déborde vers l'extérieur avec un petit cil relevé), fermé (arc épais à cil), vide (ovale blanc cerné de noir, pour le choc et les pleurs), plissé (trait incliné, « > < »). Relevé : arc fermé 14, demi-ovale 14, ovale 13, point 7, vide 7 sur 58.
4. **Sourcils absents par défaut** (21 sur 58) ; quand il y en a, c'est un trait court sombre effilé, fin (15) ou épais (18), incliné selon l'émotion (V de la colère, « / \ » de l'inquiétude). Pas de sourcils gris fourchus (1 sur 58 : Jackson).
5. **Bouche courte** : trait sombre (22 sur 58), ondulé (7) ou petit arc ; ouverte (15), c'est une forme arrondie à contour sombre, intérieur rouge sombre, langue rose. **Rien d'autre** : ni nez, ni joues ; les marques d'émotion (gouttes de sueur, larme bleue, veine rouge) sont posées hors des traits.

## 2. Références

Voir `ref/choix.json` (expression, vidéo, instant, centres des yeux).

## 6. Visage

Gabarit de comparaison : 1024 × 1024, centres des yeux en (362, 480) et (662, 480) (écart 300 px). Références alignées : `ref/j1/alignees-chaine/<expr>.png` (12 expressions, `ref/choix.json` → `visages_chaine`). Mesures du 22/12/2026 sur ces images : cercle de tête ajusté (RANSAC) sur le bord intérieur du contour, masques des traits sombres ; D = diamètre intérieur de la tête. Brique : `briques/visage/` (`NOTES.md`), données `outils/expressions.py`. Les anciennes mesures (Jackson seul) sont dans l'historique git et dans `outils/expressions_jackson_v7.py`.

**Tête** : disque, D = 1,7 à 2,3 fois l'écart des yeux (8 références où le contour se voit : 503 à 688 px pour 300 d'écart ; base 590). Ligne des yeux entre 14 % de D au-dessus et 17 % au-dessous du centre selon que la tête se lève ou se baisse ; tête droite de face : 0,5 à 8 % sous le centre ; médiane 1,7 % (base : centre de tête 10 px au-dessus de la ligne des yeux). Le « grand front » vient de la petitesse des traits, pas d'yeux très bas.
**Contour** : 2,7 % (heureux), 3,3 % (joie), 4,8 % (triste), 5,3 % (princesse) de D sur les bords qui touchent un fond clair ; base 4 % (24 px pour D 590). `#1d1311`.
**Ombre propre** : croissant (disque moins disque décalé), le plus épais vers 70-170° (bas, bas-gauche), épaisseur max 14-20 % de D en lumière douce, 30-35 % quand la scène éclaire de côté ; base 16 % vers 110°, `#b4a8ab`.
**Yeux** : écart des centres 44 à 60 % de D (médiane ~50 %). Ovale neutre plein `#231b19` : 12,8-15 % × 7,7-14 % de D (rapport ~0,75), base 80 × 62 px (13,6 × 10,5 %), coin côté nez un peu relevé (0-20°). Mi-clos : barre plate 23-24 % × 6-7 % (blasé n° 55, inquiet n° 54) ou demi-ovale ~16 % sous paupière plate qui déborde de ~24 px vers l'extérieur avec un cil relevé de ~20 px (princesse n° 14) ; en colère la coupe penche de ~20° vers le nez. Fermé : arc épais (~12 px, 2 % de D) de 18-20 % de large, bout extérieur relevé. Vide : ovale blanc cerné (anneau ~12 px), 13-17 % × 16-18 % (triste), plus petit et horizontal pour la peur. Plissé (agacé) : trait de ~27 % de large incliné de ~18°, plus gras côté nez, petite paupière basse dessous.
**Sourcils** (si présents) : trait sombre de 9-18 px (1,5-3 % de D), effilé ; colère : coins épais (26 px) posés sur le haut des yeux, en V ; peur : traits presque verticaux entre les yeux ; blasé n° 55 : barres plates ~100 px au-dessus des yeux.
**Bouche** : trait de 10-17 px (~2 % de D), centre 1,5 à 6,5 % de D sous la ligne des yeux, largeur 18 à 36 % de D (médiane ~26 % ; base 148 px), droit avec un petit crochet au bout, petit arc « ⌒ » ou vague. Ouverte : centre 12 à 20 % sous les yeux ; joie « D » de 47 % de large, colère « O » 21 × 25 %, peur trapèze ; contour 12-17 px, intérieur rouge sombre `#8a4a47`, langue `#e0a2a0`.
**Marques** (calque à part) : larme bleue `#2c5d8f` (~150 px), goutte de sueur bleu clair cernée, veine rouge `#d8261b` en quatre crochets sur le front.

## 17. Ce qu'on ne copie pas

Personnages historiques tels qu'ils les dessinent (Jackson, Dmitri…), logo « No AI », mascotte narratrice, titres et habillage de la chaîne. La version publiée gardera le style et changera la signature (forme de l'œil, sourcil, couleurs, coiffures).
