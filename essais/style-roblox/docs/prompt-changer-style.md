# Prompt : passer une vidéo déjà faite dans le style actuel d'Anime Cube

Demande de Sacha (22/12/2026) : tester ce style sur Ville absurde, à partir d'une vidéo dont le script, la voix et le rendu existent. Lancer depuis `essais/style-roblox`, en nommant la vidéo. Marche pour toute vidéo du kit t4 ; premier test conseillé : « La fille qui arrête la pluie » (finie, pas encore publiée).

```
VIDÉO : celle que je nomme en te lançant. Si je n'en nomme aucune, demande-moi laquelle.
Retrouve toi-même son dossier d'épisode (../../chaines/<chaîne>/episodes/, champ « source » du meta.json = rendu actuel), son atelier (episodes/<code>/) et son code (src/t4/), puis donne-les-moi en une ligne avant de commencer. Si elle n'est pas faite avec le kit t4 (src/t4/), arrête-toi et dis-le-moi. Si elle est déjà publiée, c'est un test seulement.

Refais cette vidéo dans le style actuel d'Anime Cube (contour noir fin, celui de « Le Roi Démon » a52 et « La main vide » a54). C'est un test de style : seule l'image change, animation et caméra comprises. L'histoire, les répliques, la voix, les bruitages, le minutage et l'ordre des plans restent exactement les mêmes. Ne régénère pas la voix, garde la musique telle quelle s'il y en a une, n'en ajoute pas sinon. Ce n'est PAS le nouveau style doux sans contour : ne touche à aucun fichier EssaiDoux*.

À LIRE D'ABORD
- docs/style-contour.md en entier : c'est la référence du style, elle fait foi (visages, bouches, corps, caméra, raccords)
- ../../chaines/anime-cube/CLAUDE.md, puce « Style Moussa City » (flou du fond, sous-titres, personnages, animation, 60 i/s)
- src/t4/StyleAC.ts, src/t4/SousTitresAC.tsx, src/t4/Fluide60.ts, outils/rendu60_flou.sh
- l'atelier de la vidéo (plan-fabrication.md, corrections, relecture) et sa note dans docs/episodes/ si elle existe
- ../../docs/retours-sacha.md, § 1 à 3 et la section de sa chaîne
- le CLAUDE.md de l'essai : par grep, pas en entier

CE QUI CHANGE
1. Personnages : styleAC(tenue) sur chacun (contour noir fin, yeux détaillés agrandis, sourcils épais). Mêmes visages, cheveux, tenues et couleurs : on doit reconnaître chaque personnage tout de suite. Si une tenue très sombre avale le contour, éclaircis-la un peu et signale-le.
2. Lumière : eclAC(lumière du lieu, …) sur chaque plan. Garde l'ambiance de la scène (pluie, nuit, coucher de soleil) : le style nettoie les visages, il ne met pas tout en plein jour.
3. Flou du fond seulement : flouFond défini sur TOUS les plans (5 en gros plan, moins en plan large, 0 = net). Personnages, objets tenus et textes restent nets.
4. Sous-titres : SousTitresAC, mots clés en jaune, cris plus gros.
5. Visages et bouches (style-contour § 2 et 3) : expressions franches qui changent dans le plan, regard qui part avant la tête, bouche qui suit les syllabes et garde l'émotion.
6. Corps (§ 4) : personne d'immobile, mouvements qui dépassent puis se posent, plans qui commencent au milieu d'un geste. Aucune nouvelle collision, aucun saut.
7. Caméra et raccords (§ 5 et 6) : mêmes plans, mêmes durées, mais une caméra qui part vite puis se pose, et des raccords qui se répondent. Écris d'abord la liste des raccords avec leur type, et ne retouche que ceux qui y gagnent.
8. Rendu final à 60 i/s avec flou de mouvement (rendu60_flou.sh), sous-titres rendus à part puis posés après le flou. Vérifie que tout est calé en secondes et non en numéros d'image avant de passer la composition à 120 i/s.

SÉCURITÉ
- Travaille dans de nouveaux fichiers (suffixe AC), ou derrière une option éteinte par défaut. L'ancienne version doit se rendre à l'identique : prouve-le sur 3 images.
- N'écrase ni le rendu actuel, ni le render.mp4, ni le meta.json de l'épisode. Sorties dans out/t4/<vidéo>-ac/.
- Ne publie rien et ne programme rien.
- Rendus par ../../outils/silence.sh ; ../../outils/nettoyer_chrome.sh --voir avant chacun (Chrome sous 6 Go) ; un seul rendu vidéo à la fois ; jamais de npm install.

ÉTAPES (la session principale décide et relit, le sous-agent « fabricant » code et rend)
1. Planche des personnages : ancien | nouveau, en pied et en gros plan.
2. Planche avant | après de 8 plans variés (gros plan, plan large, deux personnages, scène sombre, effet, action, émotion, dernier plan). Ajoute une planche des expressions du héros et la liste des raccords retouchés. Regarde tout toi-même au zoom et corrige. Donne-moi les chemins complets, puis ATTENDS MON ACCORD.
3. Extrait de 10 secondes fini (60 i/s, flou, sous-titres, son), monté côte à côte avec l'ancien. ATTENDS MON ACCORD.
4. Vidéo entière. Relecteur sur toute la vidéo à 4 images par seconde (visages brûlés ou trop sombres, contour qui disparaît, texte flou, collisions, sauts), corrections des seuls plans touchés, puis rendu final.
5. Contrôle : même durée et même son que l'ancienne version, aucun décalage des lèvres ni des sous-titres.

À LA FIN, donne-moi : la vidéo, l'avant / après, le temps de rendu réel, ce qui rend mieux et ce qui rend moins bien dans ce style, et le travail qu'il faudrait pour l'appliquer aux autres vidéos de la chaîne. Note mes retours dans ../../docs/retours-sacha.md.
```
