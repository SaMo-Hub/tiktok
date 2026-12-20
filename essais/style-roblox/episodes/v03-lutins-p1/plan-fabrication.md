# « Les lutins », partie 1 (v03) — plan de fabrication (17/12/2026)

Chaîne : `chaines/ville-absurde/` (script : `chaines/ville-absurde/scripts/10-lutins-p1.md`, la partie 2 dans `10b-lutins-p2.md` réutilisera tous les éléments). **Publication le 20/12/2026 à 10 h.**
Kit t4, 9:16, 1080×1920, 30 i/s. Seul Léo parle (narrateur, voix `sacha`) ; 27 lignes, ~85-90 s.
**Sans musique** (règle de la chaîne) : voix + bruitages (neige qui crisse, « pouf » à grelots, clochettes, cliquetis d'atelier, marteaux, porte qui grince, fauteuil qui pivote). Sortie −14 LUFS.
Modèle de mise en scène : `src/t4/Montagne.tsx` (épisode v02, le plus récent) et `src/t4/MurEau.tsx` : structure des plans, relecture, `CartonFin`, sous-titres coupés aux fins de phrase, couche vivante `vif` ≥ 1,3, gestes sur les moments forts, caméra à la main, aucun membre ni mèche devant un visage en gros plan. Troupe en tenue d'hiver (`TroupeHiver.ts`), place enneigée réutilisée de `LIEUX.montagne` (sans la montagne) si possible.

## Nouveaux éléments (références, faits par l'agent Opus avant les scènes, vérifiés dans une fiche)

- **Mamie** (nouveau personnage récurrent) : 1 m 45, petite et ronde, chignon blanc, lunettes rondes, joues roses, gilet prune ; variante **Mère Noël** (manteau rouge du Père Noël trop grand, barbe blanche collée qui se décolle d'un coin) pour la partie 2.
- **Maman** de Léo, **le boulanger**, **Biscotte** (beagle) : réutiliser s'ils existent dans le kit, sinon les créer.
- **Tenue lutin** applicable à n'importe quel `Tenue4` (bonnet vert à grelot, oreilles pointues, col à pointes rouge et vert) + version mini-bonnet pour la banane du boulanger.
- **Manteau du Père Noël** trop grand (papi en p1, mamie et le maire en p2).
- **Effet « pouf »** : nuage blanc + étincelles dorées, ~0,5 s, le personnage passe en tenue lutin au cœur du nuage (et rapetisse un peu : taille × 0,9).
- **Toise en sucre d'orge** géante (rayée rouge et blanc, graduée, trait rouge à 1,50 m) sur la place enneigée ; variante plus petite dans l'atelier (p2).
- **Atelier** : nouveau lieu, halle immense en bois, établis à perte de vue, tapis de jouets, guirlandes, hautes fenêtres sur la neige, escalier en colimaçon qui monte dans le noir.
- **Bureau du Père Noël** : petite pièce chaude, bureau en bois, miroir sur pied, grand fauteuil rouge **pivotant** (dossier haut qui cache entièrement qui est assis), fenêtre sur la neige.
- **Maison** (salon avec sapin, buffet avec la photo encadrée de mamie en lutin, table avec la chaise de papi) : réutiliser un intérieur du kit si possible.
- Accessoires : lettre dorée, affiche « UN CADEAU PAR ÉLECTEUR », sac de croquettes 10 kg, pince à barbecue, peluche-croissant, chaussures vernies à talonnettes énormes, lit du maire, traîneau des lutins.

## Plans

| Ligne | Plans |
|---|---|
| 0 « moins d'un mètre cinquante… lutin » | 0a place enneigée, la toise géante au centre ; un passant passe sous le trait : pouf, il ressort lutin. Texte « MOINS D'1 M 50 = LUTIN ». |
| 1 « boulanger… banane… Pouf. La banane aussi. » | 1a le boulanger à la toise, banane énorme ; 1b pouf : lutin, la banane coiffée d'un mini-bonnet. |
| 2 « Maman… 1 m 51… ne se baisse plus » | 2a maman, raide, ramasse ses clés avec une pince à barbecue. |
| 3 « Le maire… chaussures… même au lit » | 3a le maire au lit, bonnet de nuit, chaussures vernies à talonnettes énormes qui dépassent de la couette (tenir 1 s : indice). |
| 4 « Moi, c'est Léo. 1 m 52. Tranquille. » | 4a Léo contre la toise, tête juste au-dessus du trait ; il souffle, soulagé. |
| 5 « Papi… 1 m 55… mal au dos » | 5a papi sous la toise : il plie les genoux, discrètement, pendant que Léo regarde ailleurs (lisible au téléphone) ; 5b pouf : papi lutin, grand sourire. |
| 6 « Tous les ans… le 25 au matin » | 6a le traîneau du soir plein de lutins décolle ; papi fait coucou ; Léo et Biscotte sur le trottoir. |
| 7 « Mamie… 1 m 45… pas revenue » | 7a la photo encadrée de mamie en bonnet de lutin, sur le buffet (travelling lent). |
| 8 « Papi n'en parle jamais. » | 8a papi (en tenue d'hiver, un Noël d'avant) détourne les yeux de la photo. |
| 9 « le 20 décembre, une lettre » | 9a lettre dorée glissée sous la porte ; Biscotte la renifle. |
| 10 « Commande spéciale… en mars » | 10a gros plan de la lettre (texte lisible) ; carton jaune « EN MARS ». |
| 11 « Signé : le maire. » | 11a signature en grand ; 11b le maire en tribune, bras levés, affiche « UN CADEAU PAR ÉLECTEUR ». |
| 12 « Un Noël sans papi. Le premier de ma vie. » | 12a Léo devant le sapin, la chaise de papi vide à table ; yeux brillants. |
| 13 « j'ai décidé de rapetisser » | 13a Léo face à la toise, poings serrés. |
| 14 « Sans chaussures… la tête rentrée… » | 14a Léo en chaussettes ; 14b Léo la tête rentrée dans les épaules ; compteur « 1,51 » puis « 1,505 » à l'écran, le trait rouge pile à ses cheveux. |
| 15 « Le soir… un centimètre… la science » | 15a la toise sous la lune ; carton jaune « −1 CM LE SOIR ». |
| 16 « le sac de croquettes… 1 m 49 » | 16a Léo écrasé sous le sac de 10 kg ; Biscotte indigné ; compteur « 1,49 ». |
| 17 « Pouf. » | 17a pouf : Léo lutin, oreilles pointues, il se regarde les mains, ravi. |
| 18 « L'atelier… usine immense… gens de ma ville » | 18a plan large de l'atelier, grue lente au-dessus des établis. |
| 19 « peluches en forme de croissant » | 19a le boulanger lutin coud une peluche-croissant. |
| 20 « papi n'était pas à son établi… bonnet » | 20a établi vide, bonnet vert posé sur le tabouret. |
| 21 « vieux lutin… bureau du Père Noël » | 21a vieux lutin barbu qui pointe l'escalier en colimaçon. |
| 22 « la porte était entrouverte » | 22a Léo grimpe ; 22b porte entrebâillée, lumière chaude. |
| 23 « Papi… manteau rouge. Le vrai. » | 23a papi lutin dans le manteau trop grand, devant le miroir (vu par l'entrebâillement). |
| 24 « le grand fauteuil… tourné vers la fenêtre » | 24a le fauteuil rouge de dos, la neige dehors. |
| 25 « Il te va bien, mon chéri. » | 25a gros plan papi qui se fige ; une larme. |
| 26 « Le fauteuil a commencé à tourner. » | 26a le fauteuil pivote lentement, image figée **avant** de voir qui est assis ; noir sec. |
| fin | `CartonFin` : « À SUIVRE… / PARTIE 1 / Qui est dans le fauteuil ? » sur l'image figée. |

Couverture : Léo sous le sac de croquettes devant la toise (vers 16a), texte « MOINS D'1 M 50 = LUTIN ».
Sortie : `chaines/ville-absurde/episodes/2026-12-20-lutins-p1/` (`render.mp4` + `meta.json` sur le modèle de `2026-12-18-montagne-p1`, `pret_a_publier` à false jusqu'à validation de Sacha).
