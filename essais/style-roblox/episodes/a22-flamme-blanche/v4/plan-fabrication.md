# « La flamme blanche » partie 1 (a22) — plan de fabrication (16/12/2026)

Voix déjà faite : `episodes/a22-flamme-blanche/` (`voice.mp3`, `mots.json`, `lignes.json`, `bouche.json`, `words.json`).
**v4 (17/12/2026)** : narrateur = clone de la voix de Sacha (`voix_commune` de `script.json`), fin réécrite (directrice), 73,0 s.
Les temps du tableau sont ceux de la voix v3 (`lignes-v3.json`, edge-tts, 63,9 s) : `FlammeBlanche.tsx` les convertit vers la voix
actuelle par `recalage.json` (`python3 outils/recalage.py episodes/a22-flamme-blanche --musique`). Les plans 35-38 (nouvelle fin) sont
datés directement depuis `lignes.json` / `mots.json` (`LV`, `motV`). 9:16, 1080×1920, 30 i/s.

## Distribution (src/t4/Troupe4.ts)
- Milo : `MILO` (paysan, écharpe) pendant **tout** l'épisode (il n'a pas encore l'uniforme).
- Côme `COME`, Naïa `NAIA`, Bastien `BASTIEN`, Zéphine `ZEPHINE`, la mère, la directrice, gardes A/B : constantes créées le 16/12 (noms exacts dans Troupe4.ts).
- Figurants : `figurant(graine, {maison})` pour les tribunes et les élèves qui passent à l'orbe ; villageois `figurant(g, "village")`.
- Visages = images figées (pas d'expression, pas de clignement) : **l'émotion passe par la caméra, la pose et la lumière**, jamais par un changement de visage. Bouches : pas de bouche animée sur visage-image ; un personnage qui parle est filmé de 3/4 ou en gros plan avec un léger mouvement de tête (hochement sur l'énergie de `bouche.json`).
- Membres pliables (`brasD: [lever, écarter, coude, torsion]`, `jambeD: [hanche, genou]`, `objetD`) : s'en servir pour des poses vivantes (pointer du doigt, bras levés dans la foule, main tendue vers l'orbe, poing).

## Lieux et lumière
`Decors4.tsx` / `Lieu*.tsx` (salle, arène, chaumière, terrasse de nuit, cour de nuit, village, vide) + `<Eclairage4>` (clé prise sur la vraie source, voir CLAUDE.md « Lumière t4 » et « Décors t4 »). L'orbe de la salle est la boule lumineuse rose de `LieuSalle` : il faut pouvoir **changer sa couleur** (rouge, bleu, vert, violet, gris éteint, lueur blanche) et la lumière qu'elle projette.

## Plans (t = début en s)

| # | t | Voix | Lieu / cadrage | Jeu, effets |
|---|---|---|---|---|
| 1 | 0,0 | « À quinze ans, tu poses la main… » | salle, gros plan bas sur l'orbe grise, une main d'élève (figurant feu) entre dans le champ | caméra qui avance lentement ; accroche visuelle immédiate |
| 2 | 2,1 | « Et la couleur qui s'allume décide… » | même axe, plus large | l'orbe s'allume d'un coup en rouge (flash, halo, la salle se teinte) |
| 3 | 3,64 | « Rouge, le feu. » | contre-plongée élève feu | gerbe de feu (`Feu`) au-dessus de l'orbe |
| 4 | ~4,8 | « Bleu, l'eau. » | élève eau, 3/4 | orbe bleue, colonne d'eau en volumes stylisés (nouvel effet `Eau`, facettes comme `Glace`/`Feu`) |
| 5 | ~6,0 | « Vert, la terre. » | élève terre, plongée | orbe verte, dalles qui se soulèvent (`Debris`, `AnneauImpact`) |
| 6 | ~7,2 | « Violet, la foudre. » | Zéphine, gros plan | orbe violette, `Eclairs` |
| 7 | 8,51 | « Et si rien ne s'allume… » | salle, contrechamp de la porte, plongée | villageois (figurant village) emmené par les deux gardes vers la grande porte |
| 8 | ~10,0 | « …Pour toujours. » | dehors : la porte se referme sur lui (vue de la salle) | lumière qui se resserre, silence de 0,3 s |
| 9 | 11,36 | « Moi, c'est Milo… » | chaumière, plan large, nuit | la mère penchée sur la couture à la table, une bougie ; Milo assis en face |
| 10 | ~13,4 | « …avec une seule bougie. » | gros plan bougie + mains de la mère (aiguille) | flamme qui vacille |
| 11 | 15,14 | mère : « Ta lumière sera la plus belle. » | gros plan mère 3/4, bougie de côté | hochement léger sur la voix |
| 12 | ~16,8 | « Tu verras. » | gros plan Milo, écharpe, visage doré d'un côté | caméra qui s'approche |
| 13 | 18,48 | « Le jour de la cérémonie… » | salle, grand plan large en grue, tribunes **pleines** de figurants des 5 maisons, bannières | travelling arrière qui découvre la salle |
| 14 | 20,35 | « Naïa a fait monter une vague… » | Naïa à l'orbe, contre-plongée vers les vitraux | orbe bleue, vague d'eau qui monte jusqu'aux vitraux |
| 15 | 21,82 | « Bastien a fendu le sol en deux. » | Bastien, plan moyen, caméra basse | orbe verte, fissure + dalles soulevées, secousse caméra |
| 16 | 22,95 | « Puis Côme, le fils du gouverneur. » | Côme marche dans l'allée vers l'orbe, plan moyen de face | élèves qui s'écartent |
| 17 | ~24,3 | « Sa flamme a léché le plafond. » | contre-plongée extrême | orbe rouge, colonne de feu jusqu'aux voûtes, bougies flottantes qui vacillent |
| 18 | 25,95 | « Toute la salle s'est levée… » | tribunes, plan moyen | figurants debout bras levés (coudes pliés), léger décalage entre eux |
| 19 | 27,0 | Côme : « Dépêche-toi, le paysan… » | Côme revient et bouscule Milo (épaule), puis gros plan Côme 3/4 | Milo vacille d'un pas |
| 20 | 29,76 | « J'ai posé la main. » | très gros plan main de Milo sur l'orbe grise | main qui se pose lentement |
| 21 | 30,62 | « J'ai fermé les yeux. J'ai attendu. » | Milo de profil, tête baissée, caméra lente | la salle floue derrière, silence musical qui monte |
| 22 | 32,55 | « Rien. Pas une étincelle. » | plan large de la salle, Milo minuscule devant l'orbe éteinte | musique coupée, aucune lumière dans l'orbe |
| 23 | 34,51 | directrice : « Aucun pouvoir. Au suivant. » | directrice en contre-plongée sur l'estrade | lumière froide sur elle |
| 24 | 36,96 | Côme : « Même la bougie de ta mère… » | Côme dans la foule, il pointe Milo du doigt (bras tendu) | figurants autour qui se tournent |
| 25 | 38,98 | « Toute la salle riait. » | tribunes qui rient (épaules qui sautent, têtes en arrière) | |
| 26 | ~39,9 | « Sauf l'orbe. » | gros plan orbe éteinte | **une minuscule lueur blanche** s'allume au centre, presque rien |
| 27 | 40,76 | « Parce que dedans, quelque chose venait d'ouvrir les yeux. » | travelling avant dans l'orbe → bascule dans le vide | transition par le blanc / la lueur |
| 28 | ~41,8 | (suite) | vide, Milo seul, petit, plongée | des dizaines d'yeux (`Yeux`) s'ouvrent dans le noir autour de lui |
| 29 | 42,95 | orbe : « Mille ans que personne… » | vide, contrechamp : un grand œil / regard face à Milo | voix grave, anneaux (`AnneauxVide`) qui pulsent sur la voix |
| 30 | 45,55 | orbe : « Elle ne s'allume pas devant eux. Elle les éteint. » | vide, cercle de petites flammes colorées (rouge, bleu, vert, violet) autour de Milo | sur « Elle les éteint », elles s'éteignent une à une, il ne reste qu'une lueur blanche dans sa main |
| 31 | 49,42 | « Je ne l'ai dit à personne… » | chaumière, nuit, la mère endormie sur la table, bougie presque consumée | Milo qui passe derrière elle sans bruit |
| 32 | 51,5 | « Cette nuit-là, sur le toit, j'ai ouvert la main. » | terrasse de nuit, Milo de dos face au château et à la ville, lune | il lève la main paume ouverte (coude plié) |
| 33 | 53,23 | « Et toutes les flammes de la ville se sont éteintes… » | plan très large : château, fenêtres, réverbères, torches | **toutes** les lumières s'éteignent en vague, du plus loin au plus près, en 1,5 s |
| 34 | 55,18 | « Il ne restait qu'une lumière. La mienne. » | gros plan Milo, étoile blanche à 4 branches dans la paume, visage éclairé par en dessous | halo blanc, seule source de l'image |
| 35 | ligne 25 | « Et là-haut, dans la tour de la directrice, une fenêtre s'est rallumée. » | plan large château et ville tout noirs | **une** fenêtre de la plus haute tour se rallume sur « rallumée » (`FenetreHaute`) ; lente poussée de caméra vers elle |
| 36 | ligne 26 | directrice : « La dernière fois qu'un élève a eu la lumière blanche… » | gros plan 3/4 de la directrice **derrière la fenêtre, vue du dehors** (`FenetreDirectrice` : pan de tour percé d'une ogive, pièce sombre derrière) | une bougie sur le rebord, vieux registre ouvert ; `mepris` puis `determine` sur « blanche » ; bouche sur sa voix ; caméra qui avance à peine |
| 37 | ligne 27 | « il a fallu reconstruire… » | insert large, rapide : la ville noire en contrebas, vue de la tour | menace sous-entendue |
| 37b | « la ville. » | retour sur elle, 3/4 de l'autre côté | `determine` |
| 38 | ligne 28 | « Trouvez-le. Avant le tournoi. » | gros plan serré de la directrice | sur « tournoi » elle se penche et souffle la bougie : **noir immédiat** (`T_NOIR`), coupure 0,3 s après le dernier mot ; musique coupée sur le noir, un seul choc sourd |

## Habillage, son, rendu
- Sous-titres comme `Lanterne.tsx` (mots de `mots.json`, style de la référence : un mot ou deux, blanc, contour noir, gros, centrés sous le visage, jamais sur un visage).
- Musique et bruitages : `episodes/a22-flamme-blanche/musique.json` + `outils/musique/compose.py` (comme a21) : tension au début, calme dans la chaumière, montée pendant la cérémonie, **silence** plans 20-22, mystère dans le vide, grande montée plan 32-34, puis tension qui monte sur la directrice (plans 36-38), coupure sur le noir avec un choc sourd. Baisser la musique de -12 dB sur les chutes, coupure nette seulement plan 22. Bruitages : flash de l'orbe, feu, eau, roche, éclairs, porte, rires, souffle du vide, extinction en vague, « ting » de la lumière.
- Composition `FlammeBlanche` + `RelectureFlamme` (une image au milieu de chaque plan) dans `src/t4/FlammeBlanche.tsx`, sur le modèle de `src/t4/Lanterne.tsx`.
- Rendu final `out/t4/flamme/flamme-blanche-p1-v4.mp4` (v3 gardée), `loudnorm` à -14 LUFS ; planche de relecture `out/t4/flamme/relecture.jpg`.
- Durée ≥ 61 s (règle Creator Rewards).
