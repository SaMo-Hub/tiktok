# v16 « La fille qui arrête la pluie », version AC (style contour d'Anime Cube) : test de style

Prompt d'origine : `docs/prompt-changer-style.md`. Référence du style : `docs/style-contour.md` (fait foi). Sacha a demandé le 22/12 de tout faire d'affilée, sans accord intermédiaire.
Ancienne version intouchable : `out/t4/fillePluie/fille-pluie-v3.mp4`, `chaines/ville-absurde/episodes/2026-12-24-fille-pluie/`. Sorties : `out/t4/fille-pluie-ac/`.
Inchangés : histoire, voix, bruitages, minutage, ordre et durée des plans. Pas de musique. Aucun fichier `EssaiDoux*` touché.

## 1. Architecture (une couche posée par-dessus, éteinte par défaut)
- `src/t4/ModeAC.ts` : registre `MODE_AC = {actif: false, transformer: null}` sans import lourd. `src/index-v16-ac.tsx` importe D'ABORD un module qui l'allume, puis le montage. L'entrée `index-v16.tsx` ne l'allume jamais.
- `FillePluieCommun.tsx` : `act()` passe son résultat à `MODE_AC.transformer` s'il est actif. C'est AVANT `tendre` : les mains gardent donc leurs contacts. `en()` devient `bouche60` en mode AC.
- `src/t4/FillePluieAC.tsx` : (a) `styleAC` sur chaque tenue, mémoïsé (attention : `soraEau` et `figurantPluie` créent une tenue à chaque image ; ne rien recréer de lourd) ; (b) table `JEU_AC[plan][nom]` : pistes d'expression, de regard, et angles ADDITIFS (cou, taille, racine, épaules) fonctions de t ; (c) table `PLAN_AC[plan]` : `ecl`, `flouFond`, `vue`, `zooms`, surcouche de raccord ; (d) `ScenePluieAC` et la composition, qui lit le temps par `useVideoConfig().fps`.
- `formeRD` n'est PAS appliqué : mêmes corps, mêmes têtes, sinon tous les contacts réglés sont à refaire.
- Certains appels d'acteur se font à un instant fixe pour cadrer la caméra (`visage(soraTrain(T14A,1))`) : la transformation reste une fonction pure de (nom, t), sans état.
- Preuve de non-régression : 3 images de l'ancienne entrée avant et après (1a, 14a, 30a), comparées au pixel.
- Tout est en secondes ; vérifier `VisageAnime` (`tremble`), `VifDoux`, FX, `Pluie.tsx`, `SousTitresAC` à 120 i/s. Coupes calées par `caler60`.

## 2. Personnages
- `styleAC(tenue)` pour tous, figurants compris. Iris : Malo gris-bleu, Sora miel, Nao brun-ambre (régler `sat` pour qu'aucun ne vire à l'orange vif ou au rouge). Lunettes de Nao : agrandir pour rester autour des yeux agrandis (réglage propre au mode AC).
- Malo : sweat anthracite et cheveux noirs avalent le contour. Éclaircir LÉGÈREMENT le sweat en mode AC (vers #4a4f5e, encore anthracite), cheveux un rien bleutés. Pas plus : on doit le reconnaître.
- Contour : absent des mains et bras d'eau de Sora (transparents), présent ailleurs. Vérifier qu'il ne fait pas de paquets noirs en gros plan (défaut vu sur a54 : bandage).
- Six expressions par héros sur la fiche : Malo (neutre, surpris, gêné, tendre, triste, déterminé), Sora (calme, tendre, joie, clin, triste, inquiète), Nao (mépris, colère, cri, surpris, joie, étonné). Distinctes en vignette.

## 3. Lumière
`eclAC(ECL_FP[lum] + ecl du plan, …)`, en gardant l'ambiance :
- pluie, inondée, salonGris : contre-jour bleu pâle #cfe0ff ; clé #f0f0f6 ; `cle.i` 1,8 ; visages propres mais ville grise et mouillée. Rester gris-bleu, pas de crème.
- 1a, 1b, 2b, 7a : contre-jour doré #ffd98a sur Sora seulement (le rayon).
- laverie, salonNuit : contre-jour #ffc890. Nuit reste nuit (dehors bleu, fond sombre), visage lisible.
- train : contre-jour bleu nuit #9ab8ff, visage chaud.
- salonMatin, ete, ciel : contre-jour crème ; surveiller les visages brûlés, baisser `face` à 2,4 si besoin.
- Peau de Sora et de Malo jamais blanche brûlée (< 250 sur les trois canaux hors reflets).
`flouFond` : gros plan 5, plan taille 4, à deux 3, plan large 1 à 1,5, insert d'écran, triptyque et vues de ville 0. Sujets multiples : mettre dans `sujets` / `net` le plus lointain qui doit être net (Nao du 9b, papa du 22a, Sora du 32c). Le trou de ciel (1a), la flaque (6a, 31a), l'horloge (28a), le calendrier restent lisibles.

## 4. Sous-titres
`SousTitresAC`, mots clés = la liste JAUNES actuelle, affichages « 12 € » et « 5 € » gardés, hauteur `st` de chaque plan gardée. Cris en rouge : « Malo ! » (29) et le « gratuitement ? » de Nao (9), rien d'autre. Aucun mot sur une tête.

## 5. Jeu et caméra, plan par plan
Règles : l'action est lancée à la 1re image ; expression qui change SUR le mot (fondu 3 à 6 images) ; le regard part 0,08 à 0,12 s avant la tête ; dépassement puis pose (ressort) ; clignements toutes les 2 à 4 s ; respiration partout. Caméra : elle parcourt 60 à 70 % de son trajet en 0,25 s, puis avance presque imperceptible ; mêmes cadrages d'arrivée. Les plans déjà animés par un travelling long (1b, 3a, 12a, 17a, 21b, 36b) gardent leur vitesse.
Les plans à contact (12b, 13a, 13c, 14a, 16a, 18, 19, 20b, 22b, 27a, 36a) : jeu par le VISAGE, le cou et le regard seulement ; additifs ≤ 4° ; aucune main déplacée.

| Plan | Jeu | Caméra |
|---|---|---|
| 1a | Sora serre les mains, épaules qui montent puis se posent sur « fille » ; souffle visible | recul rapide 0,25 s depuis le visage puis lent ; le trou de ciel est là dès l'image 1 |
| 2a | passant qui baisse son parapluie sous une rafale | zoom sec sur « disparu » gardé |
| 2b | paupières closes → ouvre les yeux sur « une », petit sourire | avance rapide puis lente |
| 2c | Malo jette un œil, est surpris, détourne le regard gêné sur « amoureux » | se pose vite |
| 3a | Malo frissonne, relève les yeux une fois | travelling gardé |
| 3b | regarde les pièces, sourcils qui tombent sur « douze » | avance vite |
| 3c | sac qui tangue plus | découvre de bas en haut si le sac reste cadré |
| 4a | ouvre, s'arrête net (dépassement), yeux ronds sur « Sora » | |
| 4b | Sora se penche vers lui sur « proposé », joie | |
| 4d | recule d'un coup sur « Gratuitement », yeux ronds, puis petit doute | avance sèche 0,2 s sur le mot |
| 5a | Sora pince le linge sur « habits », rit ; Malo sourit et la suit des yeux | |
| 6b | regard d'abord vers le bas (la flaque), puis lève la tête, goutte dans l'œil : plissé sur « pleuvait » | montée plus vive |
| 7a | tendre → concentrée (yeux clos, sourcils froncés) sur « mains » | |
| 7c | choqué → yeux fuyants, honte ; épaules au cou | |
| 8a | Nao plissé, tape du pied, sourcil qui monte sur « question » | arrive vite |
| 9a | colère → cri sur « loyer » → dents serrées ; bouche sur les syllabes | |
| 9b | Sora surprise → sourire coupable, regard qui fuit | |
| 10a | Malo concentré → fier sur « site » ; Sora joie, Nao méfiant → impressionné, décalés de 0,2 s | |
| 12a/b | Sora lutte contre le sommeil : deux clignements lourds, puis dort ; Malo se fige, yeux ronds sur « épaule », puis sourire | |
| 13a | Malo baisse les yeux, inquiet sur « gelés » | |
| 13c | hésite, puis tendre | |
| 14a | un œil s'ouvre avant l'autre, malice | |
| 15a | surpris → gêné, rougit | plus serré : très gros plan |
| 16a | clin d'œil sur « jamais », puis tendre | |
| 17a-d | joie franche, sauts décalés des figurants ; mamie rit | |
| 18a/b | 18a : Malo tendre, cherche sa main des yeux ; 18b : les deux regards tombent sur les mains à « passent », choc de Malo sur « travers », Sora déjà triste (elle savait) | pose sèche sur « travers » |
| 19a/b | regarde sa main, relève des yeux brillants sur « Malo » ; bouche qui garde le chagrin | |
| 20b | Malo déterminé, Sora baisse les yeux puis acquiesce | |
| 22a | têtes qui suivent la descente | |
| 22b | papa inquiet, fillette peur → surprise ; sauveteur déterminé | cadrage inchangé (réglé au millimètre) |
| 23a | Sora ne regarde pas Malo, puis lève les yeux sur « disparu » | |
| 24a | « Quoi ? » : tête qui se tourne d'un coup, yeux ronds | |
| 25b | sourire triste qui casse sur « disparaîtrai », larme | lente, très gros plan |
| 26a | choc → déterminé, avance le buste sur « laisserai » | contre-plongée qui monte vite |
| 27a/b | paupières qui tombent trois fois, se rouvrent, puis se ferment | 27b : très lente |
| 28a | dort → sursaut sur « réveilles » → perdu | |
| 28c/d | tourne la tête, cherche ; regarde sa main : choc sur « vide », puis douleur | |
| 29a | cri joyeux, essoufflé, bouche sur les syllabes, geste du corps entier | avance sèche sur « trouvée » |
| 30a | Nao pointe la flaque des yeux ; Malo arrive en courant et freine | |
| 31b | choc → émotion, yeux brillants → déterminé (il a compris) | très gros plan |
| 32a-c | élan, plongeon ; en chute : yeux ronds → plissés par le vent → déterminé | |
| 33a | Sora se retourne, surprise → inquiète | |
| 34a | déterminé, petit sourire sur « ramener » | |
| 35a | sourire triste, regard qui tombe sur « pleuvoir » | |
| 36a | Malo tendre ; Sora surprise → larmes de joie, décalée de 0,3 s | |

## 6. Raccords (toutes les coupes restent au même instant, à 1/60 s près)
Une surcouche se joue dans les 0,15 à 0,25 s de chaque côté de la coupe, sans la déplacer.
| Raccord | Type | Comment |
|---|---|---|
| 1b→2a | 5 même place | sec |
| 2b→2c | 4 geste | la tête de Sora qui se relève continue |
| 2c→3a | 3 le premier plan cache | un parapluie sombre passe devant l'objectif : trois mois plus tôt |
| 3c→4a | 2 volet | le sac plein cadre, puis le battant de la porte |
| 4b→4c | 6 forme | — → rond du hublot centré |
| 4c→4d | 6 forme | le hublot rond → yeux ronds de Malo |
| 5b→6a | 7 la caméra découvre | bascule rapide du portail vers la flaque |
| 6a→6b | 1 l'objet de la règle | on s'enfonce dans le bleu de la flaque, on ressort sous le ciel gris |
| 7a→7b | 8 le rayon | la lumière du rayon envahit l'image puis tombe sur le caleçon |
| 7b→7c | 5 | sec (chute comique) |
| 9b→10a | 3 | la nuit tombe : ombre qui monte, pas un fondu |
| 10a→11a | 7 | avance dans l'écran du portable |
| 11a→12a | 6 forme | le rectangle de l'écran → la rame |
| 13a→13b | 4 | sec |
| 16a→17a | 1 rayon | lumière chaude qui balaie |
| 17a→b→c→d | 2 volet | un parapluie qui se ferme, un ballon ou un enfant passe devant |
| 17d→18a | 8 | la lumière s'éteint d'un cran : retour à la nuit |
| 18a→18b | 4 | le geste de la main continue |
| 20a→20b | 5 | sec |
| 20b→21a | 1 eau | gouttes qui couvrent la vitre |
| 21a→21b | 7 | la caméra passe par la fenêtre |
| 22b→23a | 1 eau | rideau d'eau sur la vitre |
| 25a→25b | 6 | le soleil rond → l'œil de Sora |
| 27b→28a | 6 œil | paupières qui se ferment (noir par le haut et le bas) → s'ouvrent sur le soleil |
| 31a→31b | 7 | la caméra remonte de la flaque au visage |
| 32a→32b | 1 l'objet de la règle | eau bleue plein cadre, on ressort au-dessus des nuages |
| 32c→33a, 34a, 35a | sec | répliques |
| 36b | — | dernière image : elle répond à la première (Sora sous le ciel bleu) |
Image d'impact (deux images, silhouettes sur blanc) : une seule, 18b sur « travers ».
Un raccord qui ne se lit pas ou qui cache un mot, un visage qui parle ou l'info du plan : retour à la coupe sèche, et on le note.

## 7. Rendu
Brouillon 30 i/s, relecture à 4 i/s, corrections. Final 120 i/s par tranches (`FRAMES` pair→impair, coupées sur un début de plan), `rendu60_flou.sh` sans sous-titres ; sous-titres rendus à part à 60 i/s en transparence, posés après le flou. Son copié tel quel de `fille-pluie-v3.mp4` (`-map 1:a -c:a copy`). Un seul rendu vidéo à la fois.

## 8. Corrections après la planche des 8 plans (session principale, 22/12)
- **Contour dans les cheveux** : en plan moyen ou large, les mèches de Sora et de Nao font des paquets noirs (2c, 5a, 12a, 36a, 18a). Épaisseur : 6 en gros plan, 4 à 4,5 en plan taille, 3 à 3,5 en plan en pied ou large.
- **1a** : l'image choc (trou de ciel bleu entier + Sora qui prie dessous) doit être complète dès l'image 1, mains sous le visage. Pas de départ sur le visage : partir 12 % plus serré que l'arrivée, sur le même axe, et se poser en 0,25 s.
- **2c, 36a** : la capuche cache le visage de Malo ; l'ancien cadrage montrait œil et joue. Retrouver au moins cette visibilité (2c : rotation de 72°). 36a : yeux OUVERTS et doux (« sourire »), pas l'expression « tendre » aux yeux fermés.
- **9a** : Nao crie yeux ouverts et furieux (colère, bouche grande ouverte), pas yeux fermés.
- **14a** : Sora = « clin » puis « joie » / « tendre », gentille et espiègle, comme l'ancienne version. Jamais « malice » (yeux mi-clos).
- **28d** : yeux visibles sous la frange (tête moins baissée, yeux ouverts « choque » sur « vide ») ; pas de yeux fermés sur « dégouline ».
- **5b / 6b / 7b / 9b** : la pluie de premier plan floue ne doit jamais cacher un visage.
- Histoire tendre entre adolescents : regards et sourires pudiques, rien d'appuyé.
