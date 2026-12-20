# Charte visuelle — Cartoon explainer

Référence : RicksClips, Short « Why Cashiers Keep Winning The Lottery » (VKsamN3Fk4U, 57,8 s, 2,1 M vues), analysé image par image le 2026-10-24. Images dans `references/frames/` (planches à 1 image/s, séquences de caméra à 4 images/s, miniatures).

> On reprend la **grammaire visuelle et narrative**, jamais les personnages, noms, textes ou décors de RicksClips.

## 1. Rendu global : « 2D dans de la 3D »

- Les **décors sont en 3D au rendu cartoon** : vraie perspective, plafonds en dalles, comptoirs en volume, voiture et bateau en 3D low-poly. Contours sombres épais, aplats peints avec dégradés doux et légère texture de grain.
- Les **personnages sont en 2D plate** (découpes vectorielles) posés dans la scène comme des panneaux, avec une ombre portée douce au sol.
- La **caméra bouge en permanence** : travellings avant, panoramiques, plongées, contre-plongées, vues subjectives, vues du dessus. Peu de coupes franches : la détection n'en trouve qu'une dizaine en 58 s. Les changements de plan passent par des mouvements continus ou des **fondus enchaînés** rapides (environ 6 images).
- Un plan dure en moyenne **1,5 à 2 s** à l'écran, puis la caméra change de cadrage.
- Lumière d'ambiance forte et éclairage cinéma : halos (bloom) sur les lampes, rayons de stores vénitiens pour les scènes d'enquête, vignette noire en « spot » pour un moment sournois.

### Grammaire de référence (à lire avant chaque épisode)

**`references/grammaire-ricksclips.md`** détaille, avec horodatages, le rythme (≈ un plan toutes les 2 s, coupes sur les mots), les trois transitions autorisées, le catalogue de mouvements de caméra, les règles de composition (premier plan qui encadre, trois profondeurs, lignes de fuite, plans d'échelle avec foules), les ambiances de lumière par séquence, le jeu des personnages, et une **liste de contrôle** à passer avant chaque rendu.

### Niveau de qualité (référence : `references/analyse-ricksclips-jarre.md`)

- Décors **en vraie 3D (Three.js), grands et détaillés**, au rendu cartoon (trait encré, lumière chaude, halos). Jamais d'image générée par IA.
- **Une ambiance de lumière par séquence** (bougies dorées, nuit bleue, aube orangée) ; les personnages prennent la teinte de la scène et ont un liseré lumineux côté source.
- **Un sujet net par plan** : arrière-plan flou ou sombre, avant-plans flous possibles.
- Personnages **intégrés** : ombre de contact, taille juste par rapport au décor, gros plans recadrés par le bord de l'image.

### Varier d'un épisode à l'autre

Chaque épisode a son **lieu**, son **angle de caméra** et sa **composition d'ouverture**, différents de ceux des épisodes précédents (le pilote Agloe ouvre en plongée sur un bureau, deux personnages derrière, document au premier plan). Ce qui reste commun : les beans, les sous-titres, la palette chaude et le rendu. Avant de proposer une image de contrôle, la comparer aux ouvertures déjà faites.

## 2. Personnages « bean »

> **Mise à jour du 27/10/2026** : le gabarit de référence est désormais la marionnette **toon** (`remotion/src/characters/Toon.tsx`, `rig: 'toon'`) : tête d'un tiers de la hauteur, corps en pilule, **jambes en bâton**, petits traits groupés, tête qui penche. L'analyse complète des personnages, des émotions, du jeu, de la composition et des décors RicksClips est dans **`references/style-personnages-ricksclips.md`**, à lire avant chaque épisode. Le tableau ci-dessous décrit l'ancienne marionnette à robe longue (épisodes 1 à 4).

| Élément | Règle |
|---|---|
| Tête | Grand cercle blanc cassé `#F4F1EC`, ombré en bas, environ 40 % de la hauteur du perso. Contour brun-noir `#2A1D17`, épais (environ 2,5 % du diamètre). |
| Corps | Pilule (capsule) de couleur unie = le vêtement. Ex. polo rouge `#C8141C` avec badge prénom et logo, ciré jaune, costume marron avec cravate jaune. |
| Membres | Bâtons noirs fins. Mains = petites boules noires. Pieds quasi absents. |
| Cheveux et accessoires | Formes simples posées sur la tête : mèche brune `#783C0C` avec épi, cheveux bouclés, chapeau de pêcheur avec leurres, casquette de police, lunettes avec chaînette, moustache. Ce sont eux qui identifient le personnage. |
| Visage | Yeux en points ou ovales noirs, sourcils épais en traits, bouche très expressive (D ouverte, dents en grille pour la grimace, trait plat). Paupières mi-closes = blasé ou sournois. Yeux ronds à pupille = choc. Yeux en ^^ = joie. |
| Emotes | Goutte de sueur, traits de mouvement, étoiles. |

Bibliothèque minimale d'expressions : neutre, blasé, sournois, choc, joie (^^), grimace (dents), parle (bouche ouverte ou fermée pour le lip-flap), endormi.

## 3. Décors et accessoires

- Lieux du quotidien très détaillés et saturés : boutique appât + loto (mur vert olive `#909C48`, lambris bois, néons), bureau de la loterie (turquoise), salle d'attente jaune « OUR WINNERS », chambre bleue de nuit, route au coucher du soleil.
- **Le texte dans le décor raconte l'histoire** : enseignes (« BAIT · GAS », « PRIZE CLAIMS »), ticket « REEL BIG CASH », écran de caisse « $1,000,000 », tableau « CLERKS / EVERYONE ELSE ».
- Séquence rêvée : bascule vers une palette magenta et violet (`#6E39C1`, `#1053AD`, rose `#FCDEF4`), lune géante, feux d'artifice, yacht. Retour au réel par un flash blanc.

## 4. Sous-titres

- **1 à 3 mots** à la fois, calés mot à mot sur la voix. Casse normale avec ponctuation (« Sorry, », « a winner. »).
- Blanc `#FFFFFF`, sans-serif très grasse et arrondie (candidats libres : Montserrat ExtraBold ou Black, Nunito Black), contour noir épais et légère ombre portée.
- Centrés horizontalement, à **environ 70 % de la hauteur**. Taille d'environ 7 % de la largeur (environ 75 px en 1080×1920).
- Pas de mise en couleur des mots-clés, pas d'emoji.

## 5. Narration et structure

- Voix off masculine, conteuse, rythmée, à la 3ᵉ personne et au présent ou passé simple. Les personnages ne parlent pas, le narrateur cite leurs répliques.
- Structure observée :
  1. **Cold open in medias res** (0–3 s) : la situation absurde, chiffre choc (« un ticket gagnant à un million »).
  2. Mini-histoire avec un personnage nommé (le caissier ment, garde le ticket, rêve).
  3. **Retournement** : le client était un agent infiltré.
  4. **Le fait réel** derrière l'histoire : les enquêteurs ont remarqué que les caissiers gagnent statistiquement plus, d'où ces tickets appâts.
  5. **Fin en boucle** : le dernier plan reprend le cadrage du premier (nouveau caissier « TRAINEE »), pour enchaîner sans couture sur le replay.
- Titres : histoire ou mystère concret (« Why X Keep Y », « The X That/Who… », « Levels of… », « X vs Y »). Voir `references/ricksclips-titres.md`.

## 6. Son

- Loudness mesurée : **-15 LUFS intégrés**, plage dynamique très serrée (LRA 2 LU) : voix compressée et très présente.
- Musique discrète sous la voix, bruitages ponctuels (caisse, porte, pas, feux d'artifice). À choisir dans des banques libres de droits.

## 7. Production (traduction technique)

- Décors : soit images IA avec **parallaxe 2.5D** (carte de profondeur, puis caméra qui bouge dans l'image), soit **scènes 3D toon** (`@remotion/three`, MeshToonMaterial + contour, assets low-poly CC0) pour les lieux récurrents. Voir `CLAUDE.md`.
- Personnages : marionnettes SVG (React) rendues comme des panneaux dans la scène.
- Transitions : mouvements de caméra continus et fondus enchaînés courts. Éviter les volets et effets « templates ».
