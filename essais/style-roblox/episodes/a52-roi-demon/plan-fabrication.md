# « Le Roi Démon » partie 1 (a52) — plan de fabrication v1 (21/12/2026)

Chaîne Anime Cube. **Première vidéo au style Moussa City** (sert de test : la qualité prime sur la vitesse).
Script = traduction fidèle de la vidéo d'origine (framethesis.studio, `reference/`), noms japonais : Haru (héros, narrateur),
Aiko, le Grand Prêtre Tenzo. Voix faite : `voice.mp3` (97,4 s, RYTHME OK), `lignes.json`, `mots.json`, `bouche.json`.
Musique : `musique.wav` faite par `musique_a52.py` (Sethron sur l'intro, l'épée qui s'allume et la fin ; « 7 Weeks » chill de 9,1 à 83 s). 9:16, 1080×1920, **composition à 120 i/s, sortie 60 i/s avec flou de mouvement**.
Sortie : `out/t4/roi-demon/roi-demon-p1-v1.mp4`.

## Références (à lire avant de coder)
- Personnages : `docs/episodes/a52-roi-demon.md` § Personnages, planches `out/t4/roi-demon/fiche.jpg`, `fiche-visages.jpg`.
- Décors et objets : même doc § Décors, planche `out/t4/roi-demon/decors.jpg` (`LieuxRoiDemon.tsx`, `ObjetsRoiDemon.tsx`).
- Style Moussa : `chaines/anime-cube/CLAUDE.md` (puce « Style Moussa City »), `src/t4/StyleAC.ts` (`styleAC`, `eclAC`),
  `src/t4/Fluide60.ts` (`bouche60`, `caler60`/`cale60`), `src/index-fluidite.ts` + `DeuxiemeVieP3Fluide.tsx` (exemple complet 120 i/s),
  `outils/rendu60_flou.sh`, `src/t4/SousTitresAC.tsx` (banc `TestSousTitresAC`), `Anim4.ts` (`ressortT`, `cles`, `chevaucher`, `vie4`),
  relevé d'animation de Moussa : `../../docs/veille/moussa-2026-12-21/anim/bounce.jpg`, `jeu-heros.jpg`, `jeu-degaine.jpg`.
- Exemple d'épisode t4 récent (structure des plans, `L()`/`M()`, relecture) : `src/t4/FlammeP6*.tsx`, entrée `src/index-a27.ts`, `docs/episodes/a27-flamme-p6.md`.

## Règles de cet épisode (toutes obligatoires)
1. **Temps en secondes** : la composition déclare `fps={120}`, tout lit `useVideoConfig().fps`, jamais de 30 en dur. Débuts de plans
   calés par `caler60` ; bouche par `bouche60(bouche.json, t)`. Entrée réduite `src/index-a52.tsx` (rien dans `src/index.ts`).
2. **Caméra Moussa** : la caméra avance dans TOUS les plans (≈ 4 % de l'image / s), coup de zoom rapide (0,15-0,25 s, ressort) sur les
   mots marqués ⚡ ; aucun plan fixe ; deux plans consécutifs ne gardent jamais le même axe sur un même sujet (≥ 30°).
3. **Animation bouncy** : personne n'est jamais immobile, même en très gros plan (tête qui penche d'un côté puis de l'autre, buste qui
   se balance, visage qui change pendant le plan) ; couche vivante `vif` ≥ 1,5 ; tout geste par `ressortT` avec **plus de dépassement
   que d'habitude** (z ≈ 0,35-0,45) puis pose ; un geste du corps entier par phrase ; sur un cri : sursaut (0,1 s) puis tassement ;
   marches qui sautillent (tête et buste montent/descendent à chaque pas, bras larges). **Avant de tout fabriquer** : rendre le plan 16
   (marche de Haru) et le plan 60 (cri d'Aiko) seuls, planche à 30 i/s comparée à `bounce.jpg`, et me la renvoyer.
4. **Personnages** : tous en `styleAC` (yeux détaillés agrandis, contour, sourcils épais) ; **lumière `eclAC(ECL_RD.<lieu>, …)` sur
   chaque plan, `flouFond` défini sur TOUS les plans** (5 en gros plan, 3 en plan moyen, 0 en plan large ou sur un insert d'objet
   devant un fond utile) ; visages éclairés de face, jamais brûlés, jamais de voile coloré.
5. **Sous-titres** : `SousTitresAC` rendus **à part**, à 60 i/s sur fond transparent (`--image-format=png`, ProRes 4444 ou suite PNG),
   superposés APRÈS le flou. `motsCles` : `["Roi Démon", "cinq cents ans", "héros", "Haru", "sixième", "un pour cent", "sommet",
   "chiens", "moins mille", "Aucun pouvoir", "Aucun avenir", "Aiko", "yeux rouges", "lunettes de soleil", "Tenzo", "épée sacrée",
   "brûlera", "soleil", "dix pour cent"]` ; `cris` : ligne 32 (Aiko). Jamais sur un visage ni sous ~1 450 px. Aucun autre texte à
   l'écran (le bulletin est un objet du décor), pas de carton titre, pas de « À suivre ».
6. **Pas de plan de moins de 0,3 s ; coupe au début d'un mot** (temps de `mots.json`) ; flash blanc de 1-2 images (à 60 i/s) sur 41 et 49.
7. **Contrôles avant de me rendre quoi que ce soit** : `outils/sauts.py` (zéro suspect non expliqué, puis `triplets.py`),
   `outils/controle_images.py` (aucune image noire/NaN), `brulures.py` (visages), contrôle des distances corps/corps et corps/décor
   (modèle `outils/controle_corde2.sh` + `ESPION4`), planche à 4 images/s sur les plans à plusieurs personnages.

## Plans (t = début en s dans la voix ; ⚡ = coup de zoom ; TGP = très gros plan ; silences en **gras**)

| n | t | fin | Phrase / silence | Image |
|---|---|---|---|---|
| 1 | 0,00 | 2,07 | « Dans ce monde, tous les cinq cents ans, » | Classe, plan large en légère contre-plongée : Haru, petit, blasé à son pupitre du fond près de la fenêtre ; **derrière lui, sur le mur, son ombre portée est celle du Roi Démon** (cornes, ailes en lambeaux : ombre d'une silhouette invisible, `OmbreSeule`). Avancée lente. Première image = image choc, pas de carton. |
| 2 | 2,07 | 3,57 | « le Roi Démon ⚡renaît. » | Gros plan Haru (3/4), paupières mi-closes, il bâille à moitié ; l'ombre cornue floue derrière (`flouFond` 5). Coup de zoom sur « Roi ». |
| 3 | 3,57 | 5,36 | « Et un héros naît pour le tuer. » | **Contre-plongée centrée et symétrique** sur l'épée sacrée plantée dans son socle au milieu du parvis doré, soleil derrière la garde, scintillement qui court sur la lame. Avancée. |
| 4 | 5,36 | 8,10 | « Le dernier Roi Démon a brûlé la moitié du monde. » | Il y a 500 ans : ville en flammes, ciel rouge-orangé, le Roi Démon géant (silhouette noire, cornes, cape déchirée) se dresse au milieu, braises. Plan large, avancée. |
| 5 | 8,10 | 9,21 | **silence** | TGP n° 1 : les yeux rouges du Roi Démon s'allument dans le noir (flash), flammes qui rugissent. Coupe sec sur « Moi ». |
| 6 | 9,21 | 11,55 | « Moi, c'est Haru. Je suis le ⚡Roi Démon. » | Classe, plan poitrine : Haru tourne la tête vers la caméra (ressort), regard blasé ; sur « Roi Démon », l'ombre de sa main sur le pupitre prend des griffes une seconde. |
| 7 | 11,55 | 13,57 | « Je suis aussi en sixième. » | Contrechamp large de la classe : le prof au tableau (maths), 12 élèves, Haru minuscule au fond qui lève une main molle. Gag. |
| 8 | 13,57 | 14,97 | « Si quelqu'un l'apprend, » | Rue : rang de paladins qui marchent vers la caméra (plan bas), capes, pas synchrones. |
| 9 | 14,97 | 16,51 | « tout le royaume viendra me chercher. » | Les paladins tournent la tête d'un coup vers la caméra (ressort) → Haru, gros plan, déglutit, regard de côté. |
| 10 | 16,51 | 18,42 | « Alors je garde mon pouvoir à un pour cent. » | Insert : main de Haru sur le pupitre, une minuscule étincelle rouge sombre entre ses doigts ; il serre le poing, elle s'éteint en fumée. |
| 11 | 18,42 | 20,74 | « Un pour cent, c'est déjà un problème. » | Plan poitrine : le crayon de Haru se brise net entre ses doigts, le pupitre craque sous son coude ; il regarde, impassible. |
| 12 | 20,74 | 21,82 | « J'ai éternué en cours de » | Gros plan Haru : anticipation de l'éternuement (tête en arrière, yeux plissés, épaules qui montent). |
| 13 | 21,82 | 22,93 | « ⚡maths. » | Plan moyen : l'éternuement (corps entier projeté en avant), onde de souffle qui balaie les feuilles, les cheveux des voisins, la fenêtre vole en éclats vers l'extérieur. Flou de mouvement fort. |
| 14 | 22,93 | 24,45 | « La montagne derrière l'école a perdu son » | Vue par la fenêtre brisée : la grande montagne enneigée, son sommet tranché net qui glisse (`sommet` 0 → 0,6). |
| 15 | 24,45 | 25,53 | « ⚡sommet. » | Le sommet tombe derrière la montagne, nuage de poussière ; contrechamp rapide (0,5 s) : toute la classe collée à la fenêtre, bouche ouverte ; Haru, derrière, regarde le plafond. |
| 16 | 25,53 | 26,80 | « Tous les chiens de la ville » | Rue pavée, plan bas : Haru marche en sautillant, cartable à l'épaule, mains dans les poches. |
| 17 | 26,80 | 28,05 | « s'inclinent quand je passe. » | Travelling latéral : 5 chiens s'aplatissent un à un à son passage (`incline` en cascade, ressort), oreilles basses. |
| 18 | 28,05 | 29,28 | « Alors en cours d'épée, » | Cour d'escrime : le garçon moqueur attaque à l'épée de bois, Haru en garde molle. |
| 19 | 29,28 | 30,12 | « je perds exprès. » | Haru se laisse tomber en arrière (chute exagérée, rebond au sol), son épée de bois tourne en l'air. |
| 20 | 30,12 | 30,60 | « Tous » | Rafale : Haru assis par terre, l'épée retombe sur sa tête. |
| 21 | 30,60 | 31,00 | « les » | Rafale : Haru à plat ventre. |
| 22 | 31,00 | 31,42 | « matchs. » | Rafale : Haru suspendu à la barrière, tête en bas. |
| 23 | 31,42 | 32,98 | (garçon) « Son aura, c'est moins mille. » | Gros plan du garçon moqueur, rictus, il pointe Haru (bras du côté opposé à la caméra) ; deux élèves derrière se tiennent les côtes (rire muet). |
| 24 | 32,98 | 34,82 | « Mon prof a écrit sur mon bulletin » | Insert : la plume rouge écrit sur le bulletin, main du prof. |
| 25 | 34,82 | 37,32 | « ⚡Aucun pouvoir. Aucun avenir. » | Le bulletin en gros (texte lisible, objet du décor), coup de zoom sur « Aucun » ; puis le bulletin baisse et révèle Haru qui le lit, blasé. Visage qui change dans le plan (un sourcil qui monte). |
| 26 | 37,32 | 39,77 | « Seule Aiko s'assoit avec moi à la cantine. » | Cour de la cantine sous l'arbre : Haru seul au bout du banc ; Aiko arrive en sautillant et s'assoit à côté (rebond), sourire. |
| 27 | 39,77 | 42,41 | « Elle me donne toujours la moitié de sa boule de riz. » | Insert : les mains d'Aiko cassent la boule de riz en deux et tendent la moitié ; contrechamp court : Haru la prend, presque un sourire. |
| 28 | 42,41 | 43,81 | « Son père était paladin. » | Gros plan Aiko de 3/4, sourire qui s'efface. |
| 29 | 43,81 | 45,81 | « Il est mort en combattant les démons. » | Insert : sa main serre la médaille de paladin à son cou ; elle baisse les yeux. |
| 30 | 45,81 | 48,35 | « Aiko dit qu'un jour, elle fera payer les démons. » | Aiko se lève d'un bond sur le banc, poing levé, déterminée (corps entier, dépassement) ; à côté, Haru s'étouffe avec son riz. |
| 31 | 48,35 | 50,32 | « Elle dit que les démons ont les ⚡yeux rouges. » | **TGP n° 2** : les deux yeux de Haru (bruns) plein cadre qui s'écarquillent, une goutte de sueur. |
| 32 | 50,32 | 51,48 | « Alors je porte des lunettes de soleil » | Insert : Haru chausse ses lunettes de soleil rondes d'un geste sec (ressort). |
| 33 | 51,48 | 53,64 | « sur toutes les photos de classe. » | Photo de classe : gradins, tout le monde sourit, Haru au milieu en lunettes noires, Aiko à côté qui fait un signe de victoire ; flash de l'appareil (blanc, 1-2 images). |
| 34 | 53,64 | 57,21 | « Elle ne doit jamais savoir ce que je suis. » **+ silence** | Plan de 3,6 s, cantine : Aiko rit à côté (de profil, flou), Haru la regarde, sourire qui s'éteint, il baisse les yeux ; au sol, son ombre prend des cornes puis redevient normale. La musique se coupe. |
| 35 | 57,21 | 59,52 | « Puis le Grand Prêtre Tenzo est venu à l'école, » | Parvis : les grandes portes s'ouvrent, cortège de paladins, Tenzo au milieu (mitre, étole), contre-plongée ; les élèves alignés tournent la tête. Le drop repart. |
| 36 | 59,52 | 60,83 | « avec l'⚡épée sacrée. » | Insert : Tenzo plante l'épée sacrée dans le socle au centre du cercle doré (choc, étincelles, onde de poussière). |
| 37 | 60,83 | 62,70 | « C'est lui qui a mis fin à la guerre des démons. » | Place : la statue de Tenzo, épée levée, contre-plongée centrée, avancée. |
| 38 | 62,70 | 64,20 | « Toute la ville l'adore. » | Foule qui acclame, pétales qui volent ; Tenzo sourit et salue de la main (aimable). |
| 39 | 64,20 | 66,40 | (Tenzo) « Le Roi Démon est dans cette ⚡école. » | Gros plan Tenzo : le sourire s'efface pendant la phrase ; coup de zoom sur « école ». |
| 40 | 66,40 | 68,58 | (Tenzo) « Quand on le trouvera, on le brûlera. » | Contrechamp : les élèves en rang, terrifiés ; puis Tenzo plus serré, yeux plissés, dur. |
| 41 | 68,58 | 70,40 | (Tenzo) « Lui, et tous ceux qui l'ont caché. » | **TGP n° 3** : les yeux de Tenzo plein cadre. Sur « caché », coupe sur Aiko qui serre sa médaille. |
| 42 | 70,40 | 72,15 | **silence** | Haru dans le rang, gros plan : il regarde sa main, une étincelle rouge s'en échappe, il la cache dans sa manche. Coupure de la musique. |
| 43 | 72,15 | 73,67 | « L'épée sacrée choisit le héros. » | **Contre-plongée centrée et symétrique** sur l'épée dans le socle (comme le plan 3), avancée. |
| 44 | 73,67 | 75,43 | « Puis elle trouve le Roi Démon. » | Insert : la lame en gros, et dans son reflet, le visage de Haru au loin. |
| 45 | 75,43 | 78,01 | « Tous les élèves ont fait la queue pour la toucher. » | Plongée sur la longue file d'élèves vers le socle ; un élève pose la main, rien. |
| 46 | 78,01 | 78,65 | « Elle est restée » | Rafale : une main touche la poignée, rien. |
| 47 | 78,65 | 79,63 | « éteinte pour tout le monde. » | Rafale : deux autres mains, rien ; la dernière est celle du garçon moqueur, qui grimace. |
| 48 | 79,63 | 81,39 | **silence** | Aiko s'avance vers le socle, la file la regarde ; Haru dans la file, inquiet (passage calme de la musique). |
| 49 | 81,39 | 82,99 | « Puis Aiko l'a touchée. » | Insert : la main d'Aiko se referme sur la poignée. |
| 50 | 82,99 | 84,28 | « Elle s'est allumée comme le ⚡soleil. » | Flash blanc : l'épée s'embrase d'or (`allume` 0 → 1), Aiko la soulève, cheveux soufflés, contre-plongée. |
| 51 | 84,28 | 85,20 | **silence** | Plan large : le parvis baigné d'or, les élèves reculent, Tenzo sourit. |
| 52 | 85,20 | 86,15 | **silence** | Haru plisse les yeux dans la lumière, main devant le front (bras du côté opposé à la caméra, visage visible). |
| 53 | 86,15 | 88,73 | « Puis l'épée a tourné dans sa main, toute seule… » | Insert : l'épée tourne seule dans la main d'Aiko (`tourne`), Aiko surprise, elle résiste. |
| 54 | 88,73 | 89,65 | « et elle s'est pointée sur ⚡moi. » | La pointe vient droit sur l'objectif, coup de zoom ; dernier drop (climax). |
| 55 | 89,65 | 90,40 | **silence** | Champ-contrechamp de plus en plus serré : Haru (gros plan). |
| 56 | 90,40 | 91,05 | **silence** | Aiko (plus serré), bouche ouverte. |
| 57 | 91,05 | 91,55 | **silence** | Tenzo (plus serré), yeux qui se plissent. |
| 58 | 91,55 | 92,07 | **silence** | **TGP n° 4** : yeux de Haru qui s'écarquillent. |
| 59 | 92,07 | 94,74 | « Mon pouvoir a sauté à ⚡dix pour cent. » | Haru plan poitrine : aura rouge sombre qui éclate autour de lui, cheveux soulevés, dalles qui se fendent sous ses pieds ; sur « cent », il chausse d'un geste ses lunettes de soleil (objet planté). |
| 60 | 94,74 | 96,40 | (Aiko) « Haru… pourquoi elle te montre, toi ?! » | Gros plan Aiko, l'épée d'or tendue, cri : sursaut puis tassement. |
| 61 | 96,40 | fin | (fin de la réplique) | Insert de fin : Haru en lunettes de soleil, une lueur rouge déborde autour des verres, goutte de sueur. Coupe nette sur la fin du son. |

## Son
- Voix `voice.mp3` ; musique `musique.wav` (déjà au bon niveau, ne pas la retoucher) ; bruitages à faire par `feuille.py` (copie du modèle
  a43/a30 + `outils/musique/bruitages.py`) : ombre cornue (souffle grave, 1), feu (4-5), étincelle (10, 42), crayon qui casse et bois
  qui craque (11), éternuement = voix de Sacha « Atchoum ! » si possible, sinon souffle (13), vitre qui éclate (13), roche qui se fend et
  avalanche (14-15), pas sur pavés (16), épées de bois (18-22), chute (19), plume (24), portes (35), épée plantée (36), foule (38),
  allumage solaire (50), rotation de l'épée (53), aura et dalles qui craquent (59). Bruitages à 0,6.
- Mix : `amix` voix + bruitages 0,6 + `musique.wav`, puis `loudnorm -14`. Pas de rires synthétiques (règle des rires : voix de Sacha seulement).

## Rendu
1. Relecture rapide (30 i/s suffit pour les planches) : 3 instants par plan → relecteur.
2. Rendu final : `FRAMES=a-b CONC=2 bash outils/rendu60_flou.sh src/index-a52.tsx RoiDemon out/t4/roi-demon/image60.mp4` (par tranches si
   besoin), sous-titres à part à 60 i/s transparents, superposition, son, `out/t4/roi-demon/roi-demon-p1-v1.mp4`.
