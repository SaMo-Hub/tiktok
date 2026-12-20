# Créer un personnage pour « Et si tu… » sans tout refaire

Guide écrit le 15/12/2026 à la demande de Sacha (« faut que tu saches comment créer un personnage, on va pas refaire toutes ces étapes à chaque perso »). Il rassemble tous ses retours des 14 et 15/12/2026, avec la raison de chaque choix. **Règle : un nouveau personnage se fabrique avec ce guide, d'un seul jet, puis se vérifie sur les planches de contrôle ; on ne rouvre pas les choix de style ci-dessous sans que Sacha le demande.**

## 1. Le style retenu, et pourquoi

| Choix | Pourquoi (retour de Sacha) |
|---|---|
| **Personnage dessiné en 2D, posé sur un décor 3D** (`remotion/src/plat/Heros.tsx`, projeté par la caméra 3D) | Les volumes 3D assemblés « se voyaient » (séparations aux épaules, aux poignets, contour irrégulier). Un dessin a un contour propre partout. |
| **Pensé en volume quand même** : `tour` (0 face, 0,5 trois-quarts, 1 profil) fait tourner tête et corps ; **le bras du fond passe derrière le torse** ; **le bras de devant sort du vêtement** sans trait à l'épaule | Sur l'essai « marionnette », les deux bras étaient devant le torse (« il fait un truc bizarre ») et la manche n'était pas reliée au t-shirt (« rien qui les relie »). |
| **Notre propre personnage, pas une copie de TOI** | Décision du 14/12 : la copie conforme servait d'étalon, puis « on crée notre propre personnage ». |
| **Tête en galet crème** (`peau` `#ffe0c2`), **oreilles**, **frange en dents et épi** pour le héros | Têtes blanches demandées au début, puis peau crème retenue avec la tête « formes ». Sacha a préféré ces cheveux à ceux de la tête « autocollant ». |
| **Gros yeux blancs ovales à grosse pupille noire** (`formeYeux: 1`), **sans joues** (`joues: ""`) | Planche des formes d'yeux : il garde « le 5 », puis la tête « formes » entière plutôt que la tête autocollant. |
| **Les deux yeux collés seulement grands ouverts** (normal, surpris) ; écartés dès qu'une paupière les coupe (blasé, colère, triste) ou qu'ils sont fermés | « À certaines émotions les yeux peuvent être trop collés » : sous une paupière, les deux se fondaient en un bandeau. |
| **Les deux yeux restent visibles de profil** | « Il n'y a qu'un œil qui apparaît, c'est très chelou. » |
| **Trait noir `#141018` de 5 px** (`reglerTrait("#141018", 5)`) et **ombre dure** décalée (`ombreDure`) | Inspiré des émoticônes de jeu (DA « autocollant ») ; le trait de 9 était « un peu gros », 5 validé. |
| **Couleurs franches et saturées** | Demandé dès le premier essai (« sature plus les couleurs »). |
| **Mains rondes à gestes** (`moufle`, `index`, `ouverte`, `poing`) ; l'**index part du bord de la main**, pointé de côté | Un index dressé au milieu du poing se lit comme un doigt d'honneur. |
| **Jambe arrêtée à la cheville**, recouverte par la chaussure | « Les jambes dépassent des pieds » : le bout arrondi passait sous la semelle. |
| **Personnage couché = le vrai personnage basculé** (`couche: -90`), tête redressée aux trois quarts | Les silhouettes plates dessinées à part ne ressemblaient pas à nos personnages ; une tête tournée de 90° est illisible. |
| **Têtes de passagers (bus, fenêtres) = la même tête** (`teteSeule`, `passagersBus`) | Les têtes en boule 3D « n'étaient pas du tout dans le style des autres personnages ». |

## 2. Les proportions (à respecter pour tout le monde)

- Hauteur d'un ado debout : **3,1 unités** (`PX2` = 168 px du dessin par unité). Grosse tête, petit corps : **hanches 0,9, épaules 1,75, yeux 2,3, main ≈ 0,35**.
- Taille par rôle (`s`) : bébé 0,3 ; enfant de 3 ans 0,45 ; 7 ans 0,6 ; Lina (9 ans) 0,74 ; 12 ans 0,85 ; ado 1 ; adulte 1,02 à 1,1 ; costaud 1,14 à 1,16 avec `carrure` 1,2 à 1,26 ; personne âgée 0,9 à 0,94.
- **Le décor et les objets se règlent sur le CORPS, pas sur la hauteur totale** : assise 0,7 à 0,75, table 1,2 à 1,25, dossier 1,5, lit 0,8, comptoir 1,4 à 1,5, aucun siège au-dessus des épaules ; un objet tenu se règle sur la main (bocal 0,45, mug 0,3). Un objet n'est plus gros que nature que si l'histoire le dit (bus, pile de valises, éléphant). Pour le lire, on fait un gros plan, on ne l'agrandit pas. Raison : « la taille des personnages est beaucoup trop petite comparée aux éléments ».

## 3. La recette d'un nouveau personnage (une seule passe)

1. **Une phrase de rôle** : âge, place dans l'histoire, un trait de caractère (ex. « Papy René, il a toujours froid »).
2. **La silhouette d'abord**, reconnaissable en ombre chinoise : `s` et `carrure` selon le rôle, **une coiffure qui n'est pas déjà prise** par un personnage du même épisode (`epi`, `carre`, `couettes`, `ras`, `couronne`, `long`, `chignon`, `meche`, `brosse`), un **accessoire signature** s'il le faut (`lunettes`, `moustache`, `casquette`, `cravate`).
3. **La tenue** : `hautType` selon le rôle (`sweat` ado, `tee` enfant ou costaud, `chemise` parent, `gilet` personne âgée, `veste` costume) ; **une couleur dominante saturée qui n'est pas celle d'un autre personnage récurrent** (Toi orange, Lina turquoise, Enzo rouge, Papa bleu, Maman rose, Papy vert) ; `bande` ou `logo` pour varier sans ajouter de pièce.
4. **Les réglages communs, sans y toucher** : `{...STYLE}` de `plat/Troupe2D.ts` (`formeYeux: 1`, `joues: ""`, `ombreDure`, `peau: PEAU`).
5. **L'ajouter à `plat/Troupe2D.ts`** avec une ligne de commentaire (qui il est).
6. **La vérification, obligatoire** : rendre `FicheTroupe` (`../../../node_modules/.bin/remotion render src/index.ts FicheTroupe out/troupe --sequence --image-format=png --frames=0-1`) et regarder : silhouette distincte des voisins, rien qui dépasse (pieds, mains, cheveux), deux yeux visibles, couleur pas déjà prise. Puis le poser dans un décor (banc d'échelle des lieux) à côté d'un meuble pour vérifier l'échelle, et rendre **une suite d'images** d'un plan où il bouge (un défaut de rendu ne se voit jamais sur une image isolée).

Figurants : `eleve(i)` (`film/Univers.tsx`) fabrique un élève varié et stable à partir d'un numéro (peau, cheveux, coiffure, couleurs, manches, motifs) ; pour des adultes, reprendre une silhouette de la troupe avec d'autres couleurs.

## 4. La mise en scène des personnages (retours sur le film)

- **Taille à l'écran** : plan moyen par défaut, le personnage à 50-60 % de la hauteur, caméra basse (1,3 à 1,8) ; gros plan pour les réactions, fond flou ; plan d'ensemble seulement pour situer un lieu ou un exploit, jamais deux de suite. Contrôle : composition `AuditTailles`.
- **Toujours une action** : au moins un geste enchaîné par plan (`jouer()` de `film/Anim.ts`), bouche sur la voix (`parle: true`, lissée entre les mots), clignement automatique.
- **Contrôle du mouvement** avant de montrer une vidéo : `pipeline/glitchs.py` sur le rendu complet, puis regarder la planche des alertes les plus fortes.

## 5. Le son (retours du 15/12/2026)

- Musique composée par `pipeline/musique/compose.py`, **une seule nappe calme sans mélodie vive** sur tout le film ; une mélodie différente par chapitre (sifflet, fifre, pizzicati, clochettes) a été jugée « insupportable ».
- **Pas d'aigus** : boîte à musique une octave sous l'original, mélodie en MIDI 60-76, musique coupée au-dessus de **2 200 Hz** au mixage (réglage choisi par Sacha), environ 22 dB sous la voix.
