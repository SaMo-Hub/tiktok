# Ville absurde (nom provisoire, chaîne créée le 16/12/2026)

Histoires courtes « Dans cette ville, [règle absurde]… » au ton **comique et tendre** : une règle qui s'applique à toute la
ville, montrée en une seule image, une petite histoire de famille, une chute en une phrase sur la règle. C'est le **type B**
de la veille `docs/veille/2026-12-16-ai-creative.md`. Le type A (pouvoirs, rangs, katana, « system error ») va sur la chaîne
magie, pas ici.

- **Plusieurs types de vidéos (décision de Sacha, 20/12/2026)** : la chaîne n'est pas une chaîne à thème. Elle publie deux familles : **D** mondes coupés en deux (le moule du « Mur d'eau ») et **E** comédie de règle absurde (registre de Moussa City), plus les règles d'amour ou de temps déjà aimées (`docs/plan-2026-12-20-chaines.md`). Léo n'apparaît que de temps en temps, avec des seconds rôles neufs à chaque vidéo (« elle se ressemble un peu trop », Sacha, 20/12).

- **Compte** : `@flagrantdelire` (choix de Sacha le 17/12/2026 : le compte avec le plus d'abonnés), Buffer compte `principal`, chaîne `ville-absurde` de `outils/publication/config.json`, créneaux 7 h 30 et 17 h (10 h et 17 h le week-end). « Dans mon monde » n'y publie plus (`buffer_channel_ancien`).
- **Fabrication** : dans `essais/style-roblox/`, en Three.js style « cubique fait maison » (`src/t3/`, gabarit de qualité
  `Mensonge.tsx`, voir le CLAUDE.md de l'essai et celui de `chaines/dans-ce-monde/` pour les 6 étapes). Données d'épisode :
  `essais/style-roblox/episodes/vNN-<slug>/`. Ici ne vivent que les scripts (`scripts/`), les idées (`idees/`) et les épisodes
  prêts à publier (`episodes/<AAAA-MM-JJ-slug>/render.mp4` + `meta.json`, contrat de `buffer_publier.py`).
- **Personnages avant l'animation (décision de Sacha, 18/12/2026)** : tout nouveau personnage et **chaque variante** (lutin, Père Noël, pyjama…) passe d'abord par une fiche en gros plan (face, 3/4, profil), regardée par la session principale : lunettes sur les yeux, barbe et moustache sous le nez, bonnet et oreilles en place, rien qui traverse. On n'anime qu'après (défaut de la Mère Noël des « Lutins » : lunettes au-dessus des yeux, barbe mal placée).
- **Voix** : edge-tts par personnage (`essais/style-roblox/outils/voix_episode.py`) : `narr` (Léo), `papi`, `mere`, `maire`, `boulanger`.
- **Scripts** : `scripts/NN-<slug>.md` (texte, qui parle, image de chaque temps fort, légende). La fabrication les convertit en
  `script.json`.

## État au 17/12/2026

- **« Le mur d'eau », partie 1** rendue (v5, 108,6 s) : `episodes/2026-12-17-mur-eau-p1/` (`render.mp4`, `meta.json`, `pret_a_publier` à false tant que Sacha n'a pas validé). Fabrication : `essais/style-roblox/episodes/v01-mur-eau/` et `src/t4/MurEau.tsx` (kit t4). Voix : Léo = `sacha`, Nina = `assets/voix/nina/`. Série prévue en 3 parties + mini-film YouTube : `idees/serie-mur-eau.md`.
- **« Le mur d'eau », partie 3 (fin)** rendue le 19/12 (v2, 99,6 s) : `episodes/2026-12-19-mur-eau-p3/` (`pret_a_publier` false jusqu'à validation). Fabrication : `essais/style-roblox/episodes/v05-mur-eau-p3/` (plan, `script.json`), `src/t4/MurEauP3.tsx` ; notes `essais/style-roblox/docs/episodes/v05-mur-eau-p3.md`. La réplique de papi est dite par Léo au discours indirect (pas de voix de vieil homme dans les voix de base).
- **« La boule à neige »** (épisode unique, 99,2 s) : `episodes/2026-12-20-boule-neige/`, programmé dans Buffer le 20/12 à 17 h (rappel, notification à 16 h). Script `scripts/11-boule-neige.md` ; fabrication `essais/style-roblox/episodes/v06-boule-neige-p1/`, `src/t4/BouleP1.tsx` ; décor de la boule, la petite fille et le Père Noël (aux deux échelles) documentés dans `essais/style-roblox/docs/episodes/v06-boule-neige.md`, réutilisables.
- **« La corde de lettres », partie 1** rendue le 19/12 (v4, 92 s) : `episodes/2026-12-19-corde-p1/` (`pret_a_publier` false jusqu'à validation). Fabrication : `essais/style-roblox/episodes/v09-corde-p1/` (plan, `script.json`, fiches), `src/t4/CordeP1.tsx` (entrée de rendu `src/index-corde.tsx`), décor `LieuCorde.tsx` (`LIEUX.corde` : ville sur les nuages, brouillard, ville grise, corde de lettres, seau), troupe `TroupeCorde.ts` (Céleste, Mathilde, facteur, figurants d'en haut et d'en bas), objets `ObjetsCorde.tsx` ; notes `essais/style-roblox/docs/episodes/v09-corde-p1.md`. Indices semés pour la p2 : Mathilde qui tricote du papier au pied de la corde (6a, 12c, 13a), « Ma chère M. » sur la lettre, la boîte à ruban de Céleste (16a). Le maire signe « Firmin » (lettre de 1966 et factures, même paraphe).
- **« La corde de lettres », partie 2 (fin)** rendue le 20/12 (v9, 79,4 s ; v3 refusée par Sacha pour sauts, coupures et corps qui se traversent, corrigée en 6 passes avec contrôles chiffrés et relectures denses, voir `corrections-v*.md` de l’atelier) : `episodes/2026-12-22-corde-p2/` (sortie prévue mar 22/12 17 h, rappel ; `pret_a_publier` false jusqu'à validation ; couverture 16d à 61,2 s, le maire qui pleure). Fabrication : `essais/style-roblox/episodes/v12-corde-p2/` (plan, `script.json`, fiches, `corrections-v1.md`), `src/t4/CordeP2.tsx` (entrée `src/index-corde2.tsx`) ; variantes 1966 (maire à 18 ans sans moustache, Mathilde à 18 ans) dans `TroupeCorde2.ts`, objets `ObjetsCorde2.tsx`, bureau du maire `BureauMaire.tsx`, sépia `SepiaCorde.tsx`, ballons / mètre ruban / baguette dans `bibliotheque/three/objets/ObjetsFete.tsx` ; notes `essais/style-roblox/docs/episodes/v12-corde-p2.md`. **Porte vers une saison 2** : par la fenêtre du maire, une 2ᵉ corde argent et or qui descend d'au-dessus des nuages, avec un seau. Piège : la poulie (mât + bras + corde pendante) filmée seule évoque un gibet : jamais en silhouette, la p2 l'habille en treuil de puits.
- **« La minute grise », partie 1** validée par Sacha le 20/12 (v6, 104,8 s, `pret_a_publier` true) : `episodes/2026-12-19-minute-grise-p1/` (couverture 21a à 77,3 s). Fabrication : `essais/style-roblox/episodes/v07-minute-grise-p1/` (plan, `script.json`, fiches), `src/t4/MinuteGrise.tsx` (entrée `src/index-v07.tsx`) ; décor `LieuMinuteGrise.tsx` (ville coupée jour / nuit, tour de l'horloge) et troupe `TroupeMinuteGrise.ts` (Lune, mamie de la tour et maman à la même mèche blanche, papi à la clé au soleil), réutilisables pour la p2 (`13b`, code `v10`) ; notes `essais/style-roblox/docs/episodes/v07-minute-grise.md`.
- Ce premier épisode change la troupe : Léo (côté sable) et Nina (côté eau), papi, le maire, la mère de Nina, le gardien (`essais/style-roblox/src/t4/TroupeVille.ts`).

- **« Le pont d'une seule fois », partie 1** rendue le 19/12 (v2, 86,8 s) : `episodes/2026-12-21-pont-p1/` (`pret_a_publier` false jusqu'à validation ; date provisoire ; `couverture.jpg` dédiée). Fabrication : `essais/style-roblox/episodes/v08-pont-p1/` (plan, `script.json`, fiches), `src/t4/PontP1.tsx`, entrée réduite `src/index-pont.tsx` ; décor `LieuPont.tsx` (rive hiver / rive été, pont, l'étroit, nuit), troupe `TroupePont.ts` (Lou = tête `nina20` recoiffée, Léo été et en pull, maman à l'écharpe rayée, maire en ski), notes `essais/style-roblox/docs/episodes/v08-pont-p1.md`.
- **« Le pont d'une seule fois », partie 2 (fin)** validée par Sacha le 20/12 (v4, 77,4 s, après correction des têtes qui tremblaient et des corps qui se traversaient) : `episodes/2026-12-21-pont-p2/`, programmée dans Buffer le lun 21/12 à 13 h (rappel, notification à 12 h ; `couverture.jpg` = maman et mamie dans l'écharpe nouée). Fabrication : `essais/style-roblox/episodes/v11-pont-p2/` (plan, `script.json`, fiches, `revue/`), `src/t4/PontP2.tsx` (entrée `src/index-pont.tsx`) ; nouveaux personnages réutilisables dans `TroupePontP2.ts` : **papa** de Léo (récurrent : tête alias `fig3`, iris ambre de Léo, oreilles décollées), papa et maman à 12 ans, maman à 18 ans, **mamie** = la mère de maman (tête `MAMIE`, en tenue d'hiver, et à 45 ans) ; décors (pont bancal, ponts de la ville, pont en baguettes, péage du maire, pont en carton, fenêtre de Léo, champ de fleurs de Lou) ; notes `essais/style-roblox/docs/episodes/v11-pont-p2.md`. Porte vers une saison 2 : au fond de la dernière image, un vieux pont de pierre à lanterne qui ne touche aucune rive.
- **Séries dans le moule du « Mur d'eau » (validées par Sacha le 19/12/2026)**, 2 parties chacune : « La minute grise » (`scripts/13`, `13b`), « Le pont d'une seule fois » (`14`, `14b`), « La corde de lettres » (`15`, `15b`), « Les lunettes de papi » (`16`, `16b`), « Le train de 1936 » (`17`, `17b`). Toutes les filles (Lune, Lou, Céleste, Rose, Suzanne) gardent la voix `nina` (choix de Sacha) ; femmes adultes = `mere`. Pourquoi ce moule : `idees/veille-2026-12-19-favoris.md` et la rétention du Mur d'eau p1 (pertes surtout dans les 6 premières secondes, milieu solide).

## Le monde et la troupe (personnages récurrents)

- **Léo**, 12 ans, narrateur. L'exception à chaque règle, sans être un héros : par flemme, par hasard, par torticolis.
- **Papi**, complice de Léo, plein de secrets. Il est derrière la règle une fois sur trois, pas plus, pour que ce ne soit pas toujours la même chute.
- **Maman**, pressée, à cheval sur les règles. **Le maire**, qui triche toujours avec la règle à son avantage. **Le boulanger**, riche et malin.
- **Biscotte**, le chien de Léo (beagle). Aucun rapport avec le chien des comptes de référence.
- **Personnages récurrents secondaires (décision de Sacha, 20/12/2026)** : les histoires ne tournent pas toujours autour de papi et maman. On crée des proches qu'on ne voit pas à chaque vidéo : **Sami**, le meilleur pote de Léo, du même âge (nom provisoire, à créer avec fiche en gros plan), et une fille que Léo aime (à créer). Dans une histoire d'amour, Léo est concerné lui aussi, pas seulement papi.
- Jamais d'histoire de sport. Léo ne joue jamais dans une histoire à sous-entendu sexuel.

## Recette d'un épisode (veille du 16/12/2026)

1. **0-4 s** : « Dans cette ville, [règle] », sur un plan large qui *montre* la règle (un œil géant à la fenêtre, une file de 4 km).
2. **4-15 s** : trois victimes en rafale (boulanger, maire, maman…), une phrase chacune, un gag chacune.
3. **Avant 15 s** : « Moi, c'est Léo », l'exception.
4. **Avant 40 s** : l'enjeu, concret et personnel (papi, maman, Biscotte).
5. **Au milieu** : un indice semé à l'image, que le spectateur peut voir et que Léo rate (le chapeau sur le portemanteau).
6. **Fin** : une **série n'est pas obligatoire** (décision de Sacha, 18/12/2026). Une histoire tient en **un seul épisode** quand on n'a pas de cliffhanger vraiment fort ; elle finit alors sur une chute qui récompense (le but atteint, un détail du début qui revient). On ne fait une série, et donc un cliffhanger, que si la coupure est forte (on coupe juste avant le moment clé, sans le montrer, et on finit sur une question) et que la suite a de quoi tenir ; une série peut alors avoir autant de parties que l'histoire le mérite. 2 ou 3 mystères pour nourrir les commentaires restent bienvenus.
7. **Durée** (Sacha laisse le choix, 20/12/2026) : **65 s au moins** (plus d'une minute pour les vues qualifiées de Creator Rewards, avec une marge) et pas plus que ce que l'histoire demande : on s'arrête tôt dès qu'elle le permet. Viser 70 à 85 s pour une partie 1 ou un épisode unique (voix de Sacha ~4 mots/s, donc 280 à 340 mots). L'enjeu est dit dès la première phrase, avec la règle.

## Son

Pas de musique composée dans les vidéos de cette chaîne (décision de Sacha, 16-17/12/2026) : voix et bruitages seulement ; Sacha ajoute lui-même un son dans l'appli TikTok s'il le veut.

**Vidéos du matin (décision de Sacha, 18/12/2026)** : Sacha ne se lève pas à 7 h 30. Les vidéos du créneau du matin (7 h 30, 10 h le week-end) partent donc **seules**, en publication automatique (`"rappel": false` dans leur `meta.json`), avec un morceau du catalogue `musique/` (CC0, `attribution` nulle) mixé très bas : musique normalisée à −34 LUFS sous une voix à −14 (ffmpeg `loudnorm` + `amix`, fondu de 1 s au début et de 2,5 s à la fin). L'original est gardé en `render-sans-musique.mp4`, le morceau est noté dans `meta.json` (`musique`) et change d'un épisode à l'autre. Les vidéos du soir (17 h) restent en brouillon-rappel : Sacha y ajoute lui-même un son TikTok.

## Rythme

**Grille de Sacha (17/12/2026)** : chaque soir à 17 h une partie de la série « Le mur d'eau » (désert contre océan : p1 17/12, p2 18/12, p3 19/12), chaque matin à 7 h 30 une partie d'une autre série (« La montagne de cadeaux » : p1 18/12, p2 19/12 ; puis « Les lutins », `scripts/10-lutins-p1.md` et `10b-lutins-p2.md`, écrite le 17/12 : p1 20/12, p2 21/12). Chaque partie finit sur un cliffhanger. Après « Le mur d'eau », le soir du 20/12 : « La boule à neige », en **un seul épisode** (`scripts/11-boule-neige.md`, fabrication `v06`).


Feuilletons en parties seulement quand le cliffhanger est fort, sinon un épisode unique (décision de Sacha, 18/12/2026). **Une série s'écrit en entier avant la sortie de sa partie 1** (décision de Sacha, 17/12/2026 : histoire cohérente, chaque mystère semé tôt a sa réponse). **Depuis le 20/12/2026, la suite sort le lendemain** (décision de Sacha) : les parties 2 se fabriquent en même temps que les parties 1, sans attendre les chiffres. Grille des fêtes : matin = autre gabarit (auto, musique), 13 h = suite de la veille, 17 h = nouvelle histoire « deux mondes ». Les deux vidéos
d'une même journée ne suivent pas le même gabarit (tendre / comique / merveille / court).

## Maintenance de ce fichier

Garde ce CLAUDE.md à jour. Dès qu'une nouvelle fonctionnalité, dépendance, partie d'architecture, convention ou commande importante apparaît ou change, mets à jour la section concernée du fichier. N'ajoute que des informations utiles et durables, jamais de détails éphémères.
