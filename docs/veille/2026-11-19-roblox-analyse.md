# Les vidéos « style Roblox » disséquées (19/11/2026)

**Corpus**
- 67 vidéos de 16 chaînes : les 22 enregistrées dans la collection Instagram « Ai Creative » de Sacha, et les 3 à 4 plus vues de chacune de ces chaînes.
- Téléchargées en qualité réduite, avec l'accord de Sacha, puis supprimées.

**Méthode**
- Son transcrit en local (Whisper large-v3-turbo, horodatage mot à mot).
- Coupes détectées par ffmpeg (`scene > 0,32`).
- 16 images par vidéo, et la première image des 67.
- Mesures de la voix (débit, pauses, hauteur) et du niveau du fond sonore.

**Fichiers**
- Analyse des scripts par chaîne, gabarits et règles chiffrées : **`2026-11-19-roblox-scripts.md`**.
- Les 67 premières images, de la plus vue à la moins vue : `2026-11-19-roblox-premieres-images.jpg`.

**Limites**
- Les vues Instagram ne sont pas comparables aux vues TikTok.
- 17 vidéos ont moins de 2 jours.
- La collection est biaisée vers les succès : 2,5 M de vues médianes, contre 0,7 M pour les autres vidéos des mêmes chaînes.

## 1. Deux familles d'image, et les plus vues ne sont pas sur Roblox
| Famille | Chaînes | Ce qu'on voit |
|---|---|---|
| **Vrai Roblox Studio** | craftee_films, stickman.deadzone, bloxy_story, kaenost, dalestalez, greenbrorant, noirfilmsanimations, krafz_films, bonk_films3 | Avatars du catalogue, cartes Roblox réalistes (rues anglaises, lycées, hôpitaux), éclairage « Future » du moteur |
| **Cubique fait maison** (Blender ou équivalent) | **thedrizzleshow, rearend_stories, goopie.yt, nvlanimation, gnevx5, ah.vraiment** | Corps en blocs façon Roblox, couleurs plus saturées, éclairage doux ; ah.vraiment peint ses visages et ses textures en pixels |

Les deux familles marchent. La famille faite maison a la meilleure vidéo du corpus (rearend_stories, 14,5 M) et la meilleure médiane de série (thedrizzleshow, 3,75 M). Un rendu cubique à nous est donc crédible dans ce genre.

## 2. Le montage
- **34 plans par minute**, soit un plan toutes les **1,7 s**, sans ralentir du début à la fin (33,8 / 35 / 33,6 plans par minute par tiers).
  - Chez nous : et-si-toi 8,2 s, on-en-connait 6,6 s, fou-mais-vrai 2,7 s.
- **2 coupes dans les 5 premières secondes.** Le dernier plan dure environ 2 s, puis la vidéo s'arrête net.
- Le rythme est le **minimum du genre**, pas ce qui distingue les gros succès : les plus vues et les moins vues ont le même.
- **Les types de plans qui reviennent** :
  - **plan large du monde à l'image 0** : vue aérienne de la ville, de la rue ou de la place, avec « In this town » écrit ;
  - **gros plan sur un visage** à chaque réaction (environ un plan sur quatre) ;
  - **plan par-dessus l'épaule** dans les dialogues ;
  - **vue subjective des mains** (thedrizzleshow emballe des burgers) ;
  - **plongée totale** façon carte, avec des traits qui relient les personnages (bonk_films3 : qui aime qui) ;
  - **écran coupé en trois bandes** (goopie.yt) ;
  - **gros plan sur un objet** qui porte le gag (panneau, bouton, horloge).
- **Mouvements de caméra** : surtout des plans fixes avec un léger travelling avant, des transitions par mouvement flou (kaenost), quelques grands-angles en contre-plongée.

## 3. L'image
- **L'animation est limitée** : les personnages se tiennent debout, font un geste, marchent. **L'émotion passe par le changement de visage** (texture de la face) : goutte de sueur, joues rouges, sourcils froncés, larmes, yeux exorbités. Tout est faisable par du code.
- **Les gags sont écrits dans le décor**, il faut les lire pour rire :
  - « SENIORS: IT'S ALMOST YOUR TURN (don't ask) » ;
  - « THE CRACKING PLACE — ages 18+ » ;
  - un bouton « PRESS IF THEY TRY TO LEAVE » ;
  - une couronne « I LOST TO A TOASTER » ;
  - un « TOWN RULEBOOK — Rule 1 : … CENTIMETERS ».
- **Habillage à l'écran** :
  - **chiffres au-dessus des têtes** (bloxy_story, nvlanimation, clipmemz : la règle du monde rendue visible) ;
  - compteurs et tableaux (« LOCKED IN 1 203 ») ;
  - étiquettes de prénom (« DIDIER », « PETER ») ;
  - tampons (« PAS RACISTE ✓ ») ;
  - photos Polaroid (« NÉE À LYON ») ;
  - toise (« 60 ANS ») ;
  - réveil « 6:59 ».
- **Décors** : banlieue américaine en plein jour très saturée, lycée avec casiers, cafétéria, hôpital, fête de nuit avec guirlandes, neige. **La même ville revient d'un épisode à l'autre.**
- **Sous-titres** :
  - **1 à 3 mots à la fois**, centrés vers les deux tiers de la hauteur ;
  - typo arrondie très grasse, blanche avec contour ou ombre noire ;
  - **un mot-clé en couleur** (jaune, vert, rouge ou cyan) ;
  - certaines chaînes affichent un seul mot jaune à la fois ;
  - ah.vraiment met une petite ligne blanche avec le mot-clé en bleu ;
  - le sous-titre est là **dès l'image 0**.

## 4. La voix
| Mesure | Médiane (étendue) | Remarque |
|---|---|---|
| Débit | **4 mots/s** (3,3 à 4,7) | Rapide. ah.vraiment, en français : 3,9 mots/s |
| Pauses de plus de 0,4 s | **0 à 2 par minute** | Tous les blancs sont coupés au montage |
| Début de la voix | dès l'image 0 | Aucun silence avant le premier mot |
| Fin de la voix | 0,1 à 0,3 s avant la fin de la vidéo | La vidéo s'arrête sur le dernier mot, ce qui favorise la relecture |
| Hauteur | 170 à 220 Hz pour la plupart | Voix jeunes et enjouées. Plus graves pour ah.vraiment (124), nvlanimation (128) et rearend_stories (140) |
| **Histoires tristes** (rearend_stories, nvlanimation) | 2,7 à 3,5 mots/s, **6 à 17 pauses par minute**, 2 s de silence final | **L'émotion ralentit la voix et laisse respirer.** La comédie, elle, enchaîne |

Narrateur à la **1ʳᵉ personne dans 87 % des vidéos** : la règle est dite au présent, l'histoire au passé (voir le fichier des scripts).

## 5. Le son
- Entre deux mots, le fond sonore (musique et bruitages) reste **5 à 10 dB sous la voix**. Nous le réglons **20 dB dessous** : chez eux, la musique et les bruitages sont beaucoup plus présents.
- Mesure approximative : les micro-blancs entre les mots contiennent un peu de résonance de la voix.
- **Son ou réplique signature** répété : « huss huss huss » chez thedrizzleshow (le commentaire le plus liké en parle, 237 k likes).

## 6. Légendes et hashtags
- **Légende courte** : le titre de l'histoire, souvent la 1ʳᵉ phrase (« In this town, … »), et un ou deux émojis.
- La question en légende ne produit rien (2 vidéos).
- **3 à 5 hashtags.** Les plus fréquents : `#roblox` (38 vidéos sur 67), `#robloxstory`, `#robloxanimation`, `#inthistown`, `#fyp`, `#funny`, `#crush`, `#storytime`. Chez ah.vraiment : `#humour #satire #absurde`.
- **Un succès se décline** : thedrizzleshow a enchaîné « …except me » (10,5 M), « …including me (the neighbor's POV) » (4,3 M) et « Just one more reel » (3,2 M).

## 7. Les scripts, en bref (détail dans `2026-11-19-roblox-scripts.md`)
- **Durée** : 75 à 110 s, 300 à 450 mots, 6 mots par phrase, un tiers des phrases de 4 mots ou moins.
- **Accroche** : règle et 2ᵉ phrase qui la précise (un nom, un délai, un chiffre ou une démonstration), finie avant 3 s. La plus forte est « Tout le monde X. Sauf moi. » (3,75 M de médiane, 49 ‰ de partages, sur seulement 4 vidéos).
- **Le héros entre avant 10 s** : 9 s dans les vidéos qui marchent le mieux, 17 s dans les moins bonnes.
- **Un seul retournement, à 80-90 % de la durée**, dit en 2 phrases courtes, précédé d'une fausse victoire. **3 indices plantés** avant 60 %.
- **Fin** : une phrase de 8 mots au plus qui pique (ironie, punchline, non-dit, rappel de la 1ʳᵉ phrase). **La fin heureuse et sage est la pire catégorie** (0,65 fois la médiane de la chaîne, sur 13 vidéos).
- **Partages** (le meilleur indicateur de réussite) : double sens, identification, réplique répétée, non-dit. Le vote A/B fait commenter mais pas partager. « Commente ! » ne marche pas.
- **5 gabarits** :
  - A, la règle tragique ;
  - B, le crush du lundi au vendredi ;
  - C, tout le monde X, sauf moi ;
  - D, le simulateur ou l'ascension ;
  - E, le portrait-charge en français.
- **En français** : seule ah.vraiment existe, en portrait-charge. **Personne ne fait encore d'histoire « Dans cette ville… » en français** : c'est un créneau libre, mais rien ne prouve encore qu'il marche.
