# Style RicksClips : personnages, jeu, composition, décors

Analyse du 27/10/2026, demandée par Sacha après l'épisode 5 (« on ne ressent pas, ce n'est pas encore au niveau de RicksClips »). Trois Shorts décomposés image par image (planches à 1,5 ou 2 images par seconde) :

| Short | Fichier | Planches |
|---|---|---|
| « Your Brain's Secret Idea Zone » (39 s, 9,1 M de vues) : le sujet de l'épisode 5 | `references/idee-original/original.mp4` | `references/idee-original/planches/` |
| « The Burglar Who Only Moved Furniture » (58 s, 2,9 M) | `references/autres/nzbkkEZFM8g/original.mp4` | `…/planches/` |
| « The Job Nobody Wants in Japan » (61 s, 8,9 M) | `references/autres/0m6G8pDtzNs/original.mp4` | `…/planches/` |

Images nettes de personnages : `references/personnages/quatre.png`. Compléter avec `grammaire-ricksclips.md` (rythme, caméra, transitions) et `STYLE.md`.

On reprend la **manière**, jamais les personnages, les décors ni les textes.

**À appliquer dans le code** : marionnette `remotion/src/characters/Toon.tsx` (`rig: 'toon'` dans l'apparence), gestes `gestureToon` et inclinaison de tête dans `src/three/acting.tsx`. Épisode de référence : `src/episodes/sieste3/` (épisode 5).

## 1. Le personnage

| Élément | RicksClips | Notre réglage (`Toon.tsx`) |
|---|---|---|
| Proportions | Tête ronde ≈ **un tiers** de la hauteur ; corps en **pilule** à peine plus haut que la tête ; **vraies jambes en bâton**, aussi longues que le corps. Jamais de robe jusqu'au sol. | Tête de rayon 70 centrée à -317 (sommet à -385) ; pilule de -272 à -108 ; hanches à -126. |
| Tête | Blanche, **teintée par la lumière de la scène** : pêche sous une ampoule chaude, bleutée la nuit ou sous l'eau. Léger modelé, contour brun-noir épais. | Dégradé radial, contour 8 (à l'échelle 100) ; le panneau prend la lumière du décor 3D. |
| Visage | Traits **petits et groupés au centre** : deux points ou ovales noirs, sourcils = petites barres épaisses, bouche minuscule bas placée. Beaucoup de blanc autour. | Yeux à ±32, bouche à +42 (repère de rayon 100). |
| Corps | Couleur unie = le vêtement, modelé doux (reflet d'un côté, ombre de l'autre), **détails de costume** : poches, ceinture, étoile, cravate, nœud papillon, badge, gilet matelassé. | Tenue dessinée dans le repère de l'ancienne robe, ramenée dans la pilule (`translate(0 -126) scale(0.6)`). |
| Membres | Bras et jambes **fins, noirs**, courbés ; mains = **boules noires** ; petits pieds ou chaussures. Les bras s'allongent autant que le geste l'exige. | Membres courbés (`Limb`), mains de rayon 10,5, petits pieds ovales. |
| Signes du rôle | Cheveux en casque avec une raie, lunettes rondes, casquette de police, cagoule, chignon, frontale, batte. C'est **l'accessoire** qui dit qui est qui. | `hair`, `face`, `outfit` de chaque apparence (`cast.tsx`). |

## 2. Les émotions

L'expression change **sur presque chaque mot important**, et c'est elle qui porte l'émotion (la voix est neutre). Les paupières et les sourcils font l'essentiel, la bouche reste petite.

| Émotion | Dessin RicksClips | Nom dans `Toon.tsx` |
|---|---|---|
| Neutre, écoute | deux points, sourcils plats | `neutre` |
| Blasé, pince-sans-rire | paupières mi-closes (trait + demi-pupille), bouche en trait | `blase` |
| Sûr de lui, malin | une paupière mi-close, un sourcil levé, sourire en coin | `malin`, `sournois` |
| Complice | **clin d'œil** + sourire en coin + joues roses | `clin` |
| Content | yeux ^^, bouche en D, joues roses | `joie` |
| Fou rire | ^^, grande bouche ouverte avec dents et langue, larmes | `rire` |
| Triomphe, « j'ai trouvé » | yeux ovales, **grand sourire à dents**, bras levé avec l'objet | `grin` + geste `leve` ou `bras` |
| Endormi | yeux en traits fermés, petite bouche ronde | `endormi` |
| Rêve, bien-être | yeux fermés, petit sourire, joues roses | `reve` |
| Surprise | **yeux ronds cerclés**, sourcils très hauts, bouche en O | `choc` |
| Inquiet, pris en faute | yeux ronds à petite pupille, **bouche ondulée**, goutte de sueur | `inquiet` |
| Peur | yeux ronds, dents serrées, goutte | `peur` |
| Rire forcé, gêne | yeux ^^ + dents en grille | `grimace` |
| Gêne, embarras | points, sourcils inquiets, bouche ondulée, joues roses | `gene` ; ajouter `flush` (rougeur rouge sur le visage) |
| Colère | sourcils en V, bouche en arc inversé, rougeur | `colere` + `flush` |
| Réflexion | regard en l'air sur le côté, un sourcil levé, bouche de travers | `pense` + geste `menton` |

**Petits signes** posés autour de la tête : goutte de sueur, Z Z Z, ondes de choc en arcs (impact, sonnerie), étincelle sur un objet brillant, toile d'araignée (attente), rougeur.

## 3. Le jeu (animation)

- **La tête penche** indépendamment du corps : 10 à 30° pour l'ironie, le doute, l'endormissement (la tête tombe), le regard en coin. Prop `tilt` des `Act`. Elle vit en continu : petit balancement, **hochement quand le personnage parle**, bascule dans le fou rire (automatique dans `Perso`).
- **Le corps penche** fortement quand il agit : le cambrioleur se plie à 45° sur le canapé, le policier se penche pour regarder dessous (prop `lean`).
- **Un geste par plan** au moins, qui illustre la phrase : bras levé avec l'objet (« l'idée ! »), main au menton, main sur la tête (panique), poings sur les hanches, doigt levé (explication), bras écartés (sursaut), main qui tient un objet (bille, téléphone, batte). Gestes disponibles : `ventre`, `montreG`, `montreD`, `explique`, `leve`, `bras`, `tete`, `invite`, `lit`, `ecrit`, `clavier`, `menton`, `hanches`, `doigt`.
- **Poses** : debout, assis (pieds écartés devant la chaise, `pose: 'assis'`), en marche avec rebond, couché dans un lit (vue du dessus), pieds sur le bureau. Les jambes jouent : elles se replient dans le sursaut (`feet`).
- **Réaction des seconds rôles** : au fond du plan, un autre personnage réagit à ce que fait le premier (le père inquiet derrière le policier qui rit, les collègues qui pouffent). Jamais de figurant immobile.
- **Changement d'expression net**, sans fondu : on passe d'un dessin à l'autre sur le mot (« awake » → yeux ronds, « purpose » → clin d'œil).
- Les personnages ne parlent pas : le narrateur cite ; la bouche s'anime seulement quand la phrase leur prête une parole (`talk`).

## 4. La composition

- **Un sujet net par plan**, souvent **centré et frontal** (personnage assis face caméra sous son ampoule), ou **décentré et coupé par le cadre** en gros plan (la tête énorme du patron dans l'encadrement de la porte).
- **Gros plans très serrés** : la tête remplit la moitié de l'image, le haut du crâne parfois coupé ; ils arrivent sur les mots d'émotion.
- **Plans d'objet en macro** : le pied du canapé et le mètre ruban, la bille qui brille, l'horloge, le bouton « FIRE ». L'objet du récit a toujours son très gros plan.
- **Points de vue inattendus** : à travers le judas (fisheye), vue subjective (ses mains qui tiennent les billes vues de ses yeux), vue du dessus sur un lit, en plongée dans une pièce entière, depuis le sol.
- **Métaphores visuelles** pour expliquer une idée abstraite, au lieu d'un graphique : le sommeil comme un **océan** avec des paliers (AWAKE / LIGHT SLEEP / ? ? ? / DEEP SLEEP) dans lequel le personnage coule, les idées comme des **fiches reliées par des fils rouges** sur un tableau de liège, les stades du sommeil comme un **ascenseur** à cadran, le corps **en rayons X** (cerveau visible, nerf jusqu'à la main). Au moins une métaphore par épisode explicatif.
- **Seconds rôles en profondeur** : un personnage au premier plan, un autre qui réagit au fond, dans l'encadrement d'une porte.
- **Texte dans le décor** : post-it « DON'T MOVE! », plaque « CAREER DEVELOPMENT ROOM », calendrier « NOV FRI 11 », enseigne « MENLO PARK LABORATORY ». Le décor raconte.

## 5. Les décors

- **Dessin cartoon cerné**, aplats saturés et dégradés doux, volumes simples mais **pièces très meublées** : tableaux, plantes, lampes, étagères pleines, tapis à motif, papier peint.
- **Palette franche par lieu** : cuisine jaune et damier turquoise, bureau bleu et blanc, placard vert carrelé, labo boisé chaud, nuit bleue saturée.
- **Lumière motivée et visible** : ampoule nue avec son **cône de lumière** sur le personnage, lampe de chevet qui fait une flaque chaude dans la nuit bleue, soleil couchant qui entre par la fenêtre en rectangles orange, rayons de poussière.
- **Fond sombre et vignette** autour du sujet quand l'histoire est intime (la pièce noire, l'ampoule, le tapis à cercles concentriques).
- Les objets du récit sont **plus brillants et plus détaillés** que le reste (billes chromées avec étincelle, assiettes).

## 6. Liste de contrôle « personnages » avant chaque rendu

- [ ] Tous les personnages utilisent `rig: 'toon'` (jambes, petite tête, petits traits).
- [ ] Chaque plan avec un personnage a : une expression choisie pour **le mot** sur lequel il tombe, une inclinaison de tête, un geste.
- [ ] Les expressions changent au moins une fois dans les plans de plus de 2 s.
- [ ] Au moins un clin d'œil ou un sourire en coin, un sursaut (yeux ronds), un triomphe (grand sourire, bras levé) quand l'histoire s'y prête.
- [ ] Un second rôle réagit au fond dans les plans à plusieurs.
- [ ] Gros plans serrés sur les mots d'émotion ; macro sur l'objet du récit.
- [ ] Une métaphore visuelle pour l'idée abstraite de l'épisode.
- [ ] Une source de lumière visible par décor, la tête des personnages prend sa couleur.
