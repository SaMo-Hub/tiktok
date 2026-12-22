# Style « contour » : le style actuel d'Anime Cube, avec les améliorations du 22/12/2026

Fichier de référence de ce style, pour toute vidéo qui l'utilise, quelle que soit la chaîne. Demande de Sacha : garder les personnages et la lumière, améliorer l'animation des visages, des bouches et des corps, et la caméra. À ne pas confondre avec le style doux sans contour (`EssaiDoux*`), encore à l'essai.
Sources : `docs/veille/2026-12-21-moussa-camera-rythme.md`, `docs/veille/2026-12-22-moussa-7-serrures.md`, `docs/retours-sacha.md` (§ 1 à 3). Voix, musique et rythme : `CLAUDE.md` de la chaîne.
**[acquis]** = déjà dans nos vidéos ; **[nouveau]** = ajouté le 22/12, pas encore éprouvé sur un épisode.

## 1. Image (ne change pas)
- `styleAC(tenue)` sur chaque personnage : contour noir fin, yeux détaillés agrandis, sourcils épais. [acquis]
- `eclAC(lumière du lieu, …)` sur chaque plan ; `flouFond` défini partout (5 en gros plan, 0 = net) ; personnages et textes toujours nets. [acquis]
- `SousTitresAC` : mots clés en jaune, cris plus gros. [acquis]
- Rendu final à 60 i/s avec flou de mouvement (`outils/rendu60_flou.sh`), brouillons à 30 i/s. [acquis]

## 2. Visages
- **Six expressions franches par héros**, préparées sur sa fiche : yeux ronds, plissés « > < », dents serrées, mi-clos, sourire, choc. On les distingue en vignette. [nouveau]
- **L'expression change dans le plan**, sur le mot qui la provoque, jamais seulement à la coupe : au moins un changement par plan de plus de 2 s. Passage en 3 à 6 images, sourcils et paupières d'abord, bouche juste après. [nouveau]
- **Le regard bouge avant la tête** (2 à 4 images d'avance), vers ce dont parle la phrase. Clignement toutes les 2 à 4 s et à chaque changement d'idée. [nouveau]
- Yeux propres et animables : `bibliotheque/three/yeux/` (7 yeux au 22/12 ; à tester sur un visage 3D avant tout épisode). Sinon, yeux actuels de `Yeux5.ts`. [nouveau]
- Jamais une expression qui se fige du début à la fin, jamais de contraction qui tremble.

## 3. Bouches
- Chaque personnage qui parle à l'écran a `qui` branché sur sa propre voix. La bouche s'ouvre et se ferme sur les syllabes, et se ferme dans les silences. [acquis]
- L'ouverture se voit à taille de téléphone, même sous une barbe. [acquis]
- **La forme suit l'émotion** : la bouche qui parle garde l'humeur du plan (coins vers le haut, vers le bas, dents serrées), elle ne revient pas à une bouche neutre entre deux mots. [nouveau]
- **Un cri suit aussi les syllabes** : grande ouverture sur la voyelle forte, puis elle redescend. Jamais bloquée ouverte. [acquis]
- Un personnage muet ou raconté par la voix off ne bouge pas les lèvres, mais son visage réagit. Une seule bouche visible à la fois. [acquis]
- Contrôle : planche à 10 images/s recadrée sur la bouche de chaque réplique, comparée à `mots.json`.

## 4. Corps
- Personne d'immobile, même en gros plan : tête qui penche, buste qui se balance (`vif` ≥ 1,5). [acquis]
- Tout mouvement dépasse puis se pose (ressort) ; sursaut puis tassement sur un cri ; marches qui sautillent. [acquis]
- Un geste du corps entier par phrase, jamais seulement les bras. [acquis]
- **Un plan commence au milieu d'un geste** : l'action est déjà partie à la première image et continue à la dernière. Personne n'attend son tour en pose. [nouveau]
- **Les personnages du fond vivent aussi** : ils réagissent à ce qui se passe devant, en léger décalage. [nouveau]

## 5. Caméra
- Composition pensée pour chaque plan (premier plan, sujet, fond) ; jamais plus de deux gros plans de tête de suite. [acquis]
- **Elle part vite et se pose** : mouvement rapide de 0,2 à 0,3 s, puis avance presque imperceptible pendant la phrase. Les mouvements violents sont réservés aux chocs. [nouveau]
- **Elle découvre au lieu de couper** : un détail flou puis le personnage, des chaussures au visage, un recul brutal vers une salle immense. [nouveau]
- Elle ne traverse jamais un mur visible : elle passe par une ouverture ou derrière un objet. [acquis]

## 6. Raccords
**L'image d'après répond à celle d'avant.** Le plan de fabrication note pour chaque raccord son type et sa raison. [nouveau]
1. Traverser l'objet de la règle.
2. Un objet du décor sert de volet.
3. Le premier plan cache, puis découvre.
4. Le geste continue dans le plan suivant.
5. Même place, autre chose.
6. La forme répond à la forme (un œil, puis un rond).
7. La caméra découvre au lieu de couper.
8. Le monde change sans coupe.

Par minute : 3 à 5 raccords des types 1, 2, 3, 6 ou 8 ; 8 à 10 des types 4, 5 ou 7 ; le reste en coupe sèche sur un mot. Une seule image d'impact (deux images, silhouette sur blanc) par vidéo, sur le plus gros choc. Si l'histoire s'y prête, la dernière image rejoint la première.

## 7. Contrôle avant de montrer
- Planche des raccords (`docs/veille/outils/transitions.py`) : chaque raccord a un lien visible ou une raison d'être sec.
- Planche des visages, une vignette toutes les 0,5 s : au moins quatre expressions différentes par minute pour le héros.
- Planche des bouches (§ 3), collisions et sauts (`outils/sauts.py`), aucun visage brûlé ni trop sombre.

## Journal
- 22/12/2026 : fichier créé. Premier test prévu : `docs/prompt-changer-style.md` (« La fille qui arrête la pluie »).
