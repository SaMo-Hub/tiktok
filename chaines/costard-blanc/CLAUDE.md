# Costard blanc (nom provisoire, chaîne créée le 20/12/2026)

- **Plusieurs types de vidéos (décision de Sacha, 20/12/2026)** : la chaîne n'est pas une chaîne à thème. Elle prend la famille **F** (couple, amitié, argent, sans fantastique) des enregistrés de Sacha, et un peu de comédie de règle quand la règle touche le couple (`docs/plan-2026-12-20-chaines.md`).

Histoires de couple et de mauvaises décisions, racontées à la 1ʳᵉ personne par un jeune riche en costume blanc, avec sa copine et leur bande. Inspiration : **@Toromation** (YouTube et Instagram), avatars Roblox à visages anime. On reprend le **style**, pas ses personnages : nos héros ont leur propre signature, nos histoires sont écrites par nous, et rien n'est jamais calqué sur ses vidéos (ni plan, ni réplique, ni chute).

- **Compte** : pas encore créé, ni branché à Buffer ou à la production du matin. Quand il le sera : compte TikTok personnel, compte neuf à réchauffer (voir `CLAUDE.md` de la racine, « Pause d'une chaîne »).
- **Langue** : français d'abord. Une version anglaise est à étudier : la vue anglaise vaut 2 à 4 fois la vue française (règle 2 de la racine).
- **Fabrication** : dans `essais/style-roblox/`, kit t4, **corps `Perso4` habituel, seules les textures changent** (règle de Sacha du 20/12/2026 : jamais de corps ni de costume modélisé dans Blender). Ici ne vivent que les scripts (`scripts/`), les idées (`idees/`) et les épisodes prêts à publier (`episodes/<AAAA-MM-JJ-slug>/render.mp4` + `meta.json`, contrat de `buffer_publier.py`).
- **Retours de Sacha** : section « Nouvelle chaîne façon @Toromation » de `docs/retours-sacha.md` (à lire avant tout script, plan ou rendu).

## Personnages (noms proposés le 20/12/2026 : Dorian, Romy, Inès ; à valider par Sacha)

Ne jamais reprendre les noms de Toromation : sa copine s'appelle Mia dans ses vidéos (« Mia, I want to break up »), d'où l'abandon de « Mia » ; « Jade » est déjà l'héroïne de « Dans ce monde ».

Code : `essais/style-roblox/src/t4/TroupeToro.ts`, `TenuesToro.ts`, `AccessoiresToro.tsx` (le mot « toro » des fichiers est un nom de travail : il ne doit jamais apparaître à l'écran ni dans une légende). Visages : `essais/style-toro/visages-chaine/` (SVG en calques), copiés dans `essais/style-roblox/public/visages-toro/v3/`. Fiches : `essais/style-roblox/out/t4/toro/` (`fiche.jpg`, `fiche-visages.jpg`, `comparaison.jpg`, `bouches-toro.jpg`) ; détail technique : `essais/style-roblox/docs/personnages-t4.md` § 12.

- **Dorian, le héros (« toro » dans le code)** : jeune, riche, blasé et narquois. Cheveux blancs très fournis, yeux mi-clos à iris gris-bleu clair et pupille noire, blanc des yeux pur, **sourcil droit de l'écran fendu**, bouche en trait fin au coin gauche relevé (bouches à nous). Costume blanc croisé peint (revers à pointe, chemise noire ouverte, chaîne d'or à grosses perles, pin's étoile doré) ; jamais de croix ni de rayures.
- **Romy, sa copine (« mia » dans le code)** : blond très pâle, chignon haut décoiffé, grands yeux ronds émeraude à **reflet en étoile**, **grain de beauté** sous l'œil. Tenue définitive à faire (la camisole actuelle est provisoire).
- **Inès, la brune (« jade » dans le code)** : carré brun à frange, yeux ambre, bouche à petit croc. Rôle à définir (amie, rivale). Tenue définitive à faire.

## Âges et voix (20/12/2026)

- Lycéens, ~16 ans (pas 20 ans : retour de Sacha). Pas de voiture conduite par eux (chauffeur, limousine, scooter).
- Dorian = voix `dorian` (narrateur et répliques) et Romy = voix `romy`, créées par Sacha dans ElevenLabs le 20/12/2026 (nonchalantes, confiantes, insolentes ; `assets/voix/`) ; Inès = voix `ines` (« Voice 4.1 », blasée, traînante, moqueuse). Prompts ElevenLabs : décrire une « young adult, around 19, very youthful voice » (un âge mineur est refusé), « Native French speaker… no English accent », et coller soi-même le texte français.

## Règles de la chaîne

- **Pas de musique** (Sacha, 21/12/2026) : voix + bruitages seulement. Bouches qui bougent sur la voix, expressions franches et fréquentes, corps animé sur chaque réplique. Voix : répliques générées dans ElevenLabs v3 avec balises d'émotion puis découpées (le clone local est jugé plat).

- **Animation calée sur la référence (décision de Sacha, 21/12/2026)** : règles chiffrées à la fin de `docs/veille/2026-12-21-toromation-animation.md` (plan médian 0,7 s, 80-100 plans, coupe à chaque réplique, zoom avant sur ~80 % des plans, expressions en coupe sèche, sous-titres karaoké 1-3 mots, écrans de téléphone, bulle de pensée, flashs/aberration/glitch rares, fin muette en montage-récompense). Très gros plans de visage autorisés sur 5-10 % des plans (exception à la règle du kit t4).

- Le titre est une **mauvaise décision ou un test** à la 1ʳᵉ personne (« J'ai… »), compris dès la première image ; chaque épisode est une histoire complète avec un retournement final et une question qui fait commenter.
- Première vidéo : « J'ai fait semblant d'être pauvre pour tester ma copine » (titre validé par Sacha le 20/12/2026), à soigner au maximum (règle « première vidéo ultra virale » de la racine).
- Les personnages évoluent d'un épisode à l'autre (règle 5 de la racine : jamais le même squelette avec un nouveau titre).

## À faire

1. Script du premier épisode (`scripts/01-pauvre-pour-tester.md`).
2. Coupes de cheveux propres à la chaîne, en mèches fines et duveteuses, au niveau de la référence (le plus gros écart restant).
3. Tenues définitives de Mia et Jade ; bouche « cri » du héros à rouvrir (elle ressemble à un rire).
4. Noms des personnages et de la chaîne, compte TikTok.
