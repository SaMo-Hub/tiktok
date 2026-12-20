# Chaîne « Anime Cube »

Chaîne créée le 16/12/2026 : histoires de pouvoirs en style anime cubique (personnages R6 façon Roblox, rendu « t4 » au niveau de la série de référence « The Black Orb »). Plusieurs séries ; la première est **« La flamme blanche »** (Milo, l'ombre et la lumière).

- **Plusieurs types de vidéos (décision de Sacha, 20/12/2026)** : la chaîne n'est pas une chaîne à thème. Elle publie trois familles : **A** pouvoirs et combats, **B** seconde vie et vengeance, **C** monstres et règles de mort (`docs/plan-2026-12-20-chaines.md`). **Nouvelles vidéos sur le modèle de Miko** (`docs/veille/2026-12-20-miko-moussa.md`) : une histoire complète par vidéo de 2 min à 2 min 30 ; « Dans ce monde, » + une règle concrète et mortelle en une phrase, 3 à 5 règles courtes, le héros (« et moi… ») avant 10 s, « jusqu'au jour où… » vers 15 s ; un ou deux noms seulement ; un nouveau héros à chaque vidéo ; un objet planté tôt qui sert à la fin ; une chute qui retourne la règle. Plus de nouvelle série en plusieurs parties ni d'histoire de « rang zéro » en boucle. Deux vidéos d'une même journée ne viennent jamais de la même famille.

- **Compte** : TikTok de fou-mais-vrai (`@foumaisvrai1`, à renommer `@animecube.fr` dans l'appli), Buffer compte `principal`, chaîne `anime-cube` dans `outils/publication/config.json`, créneaux (décision de Sacha, 20/12/2026) : **vacances de Noël jusqu'au 03/01/2027 = 10 h (matin), 14 h (après-midi), 17 h (soir) tous les jours**, ensuite semaine 7 h 30 / 18 h et week-end 10 h / 17 h (grille `temporaire` dans `outils/publication/config.json`). Attention : `buffer_publier.py` prend le premier créneau libre ; pour viser un créneau précis, laisser `pret_a_publier` à false puis `regie.py remettre` et `regie.py programmer --heure` (`outils/tableau-de-bord/server/`). Prompts de lancement des sessions par série : `prompts-sessions.md`.
- **Musique (19/12/2026, demande de Sacha)** : quand Sacha ne peut pas ajouter le son dans TikTok, la vidéo porte une musique **originale** composée en code dans l'esprit de « Numbers » de Temporex (même tempo ~92, même son d'arpège rêveur, autre grille et autre mélodie, aucune suite de 4 notes reprise), mixée ~10 dB sous la voix, et part en publication automatique (`"rappel": false` dans le `meta.json`). Modèle : `essais/style-roblox/episodes/a29-deuxieme-vie-p2/musique_dv2.py` + `musique-notes.md`. Jamais le morceau original (détection TikTok). « Dans ce monde » n'a plus que `buffer_channel_ancien`.
- **Fabrication** : tout se fait dans `essais/style-roblox/` (kit `src/t4/`, épisodes `episodes/aNN-*`, voir son `CLAUDE.md`). Ici ne vivent que les épisodes **prêts à publier** : `episodes/<AAAA-MM-JJ-slug>/` avec `render.mp4` (copie du rendu final) et `meta.json` (contrat de `buffer_publier.py` : `pret_a_publier`, `texte_tiktok`, `etiquette_ia`).
- **Première phrase = « Dans ce monde, … »** (règle de Sacha, 19/12/2026) : chaque vidéo, partie 1 comme partie 2 et suivantes, commence par « Dans ce monde, » suivi de la règle ou du paradoxe du monde (modèle : toutes les parties de « La flamme blanche »). Pas d'accroche « in medias res » à la place ; l'image choc reste sur la première image.
- **Rires = voix de Sacha** (règle de Sacha, 18/12/2026) : tout rire, de personnage ou de foule, se fait avec son clone, jamais avec des rires synthétiques (voir le CLAUDE.md de la racine).
- **Débit de la voix** : `vitesse_commune` 1,05 (et non 1,15) depuis le retour de Sacha du 18/12/2026 sur « Le cadeau vide » (« ça va un peu trop vite »). Une règle de monde (échelle de rangs ou de rubans) se pose lentement, palier par palier, avec un texte à l'écran par palier : le spectateur doit tout comprendre au premier visionnage.
- **Une voix stable par personnage (retour de Sacha, 20/12/2026, « La lame rouge » p1)** : deux répliques de suite d'un même personnage avec deux références d'émotion différentes (`nina:chuchote` puis `nina:peur`) sonnaient comme deux voix et se comprenaient mal. Dans une vidéo, un personnage garde la même référence ; l'accroche personnelle d'une héroïne passe au narrateur (3ᵉ personne) plutôt que de risquer une voix qui change.
- **Voix** : narrateur = voix de Sacha (clone, `outils/voix/`) → `etiquette_ia: false` (décision de Sacha du 18/12/2026 : aucune vidéo publiée avec l'étiquette IA, le script de publication l'ignore de toute façon).
- **Séries** : « La flamme blanche » (a22 à a25 dans l'essai, une partie par jour à 18 h ; parties 5 et 6 = a26, a27). Depuis le 17/12/2026, Sacha ne valide plus personnages ni décors : l'épisode se fait d'une traite, la session principale relit la planche finale. Bible et suite : `essais/style-roblox/episodes/a22-flamme-blanche/script.md`.
- **Série 2 : « La deuxième vie »** (17/12/2026, seconde vie / boucle temporelle, Kael, Lina, Aurel) : saison de 6 épisodes écrite (`a28` à `a33`), `essais/style-roblox/episodes/serie-deuxieme-vie.md`.
- **Série 3 du soir : « La lame rouge »** (20/12/2026, mystère de famille : Yuna, son grand-père forgeron aveugle, Darius, le directeur ;
  la lame rouge tranche les démons cachés sous un visage humain) : saison de 6 parties écrite (`a43` à `a48`,
  `essais/style-roblox/episodes/serie-lame-rouge.md`), une partie par jour à 17 h à partir du mercredi 23/12, à la suite de « La flamme
  blanche ». Narrateur à la 3ᵉ personne (voix de Sacha), Yuna = `nina`, Darius = `come`, le grand-père = `grandpere` (voix créée par
  Sacha le 20/12), le directeur et le démon = `ombre`, la mère = `mere`.
- **Série 4 de l'après-midi : « Le Système »** (20/12/2026, rang zéro + interface de jeu : au-dessus de chaque tête un écran, celui de
  Noa dit ERREUR ; quêtes absurdes qui le rendent plus fort ; Bao, Séraphin, les Correcteurs) : saison de 6 parties écrite (`a37` à `a42`,
  `essais/style-roblox/episodes/serie-systeme.md`), une partie par jour à 14 h à partir du mercredi 23/12, à la suite du « Cadeau vide ».
  Voix : Noa = narrateur (`sacha`), Séraphin = `come`, Bao = `bao` (ElevenLabs, créée par Sacha le 20/12), le Système = `directrice`
  (×1,3), les Correcteurs = `ombre`. Références (troupe, écrans `EcranTete`, décors) : `essais/style-roblox/docs/episodes/a37-systeme.md`.
- **Vacances de Noël (décision de Sacha du 18/12/2026) : 3 vidéos par jour, 3 séries en même temps** (matin, après-midi, soir).
  Séries retenues : « Le cadeau vide » (mini-série de Noël, a34-a36, `essais/style-roblox/episodes/serie-cadeau-vide.md` ; les 3 parties sont
  programmées dans Buffer le 20, 21 et 22/12 à 14 h, en mode rappel (avancées le 20/12 à la demande de Sacha ; les dossiers
  `episodes/2026-12-2{2,3,4}-cadeau-vide-p*` gardent leur ancienne date). Pour une heure hors créneau : `regie.py remettre`
  puis `regie.py programmer --heure` (`outils/tableau-de-bord/server/`), car `buffer_publier.py` prend le premier créneau libre),
  « Le Système » et « La lame rouge » (soir, voir plus haut). **Liste partagée entre sessions, avec qui fait quoi : `series.md`** (la lire et
  y inscrire son nom avant de prendre une série).

## Maintenance de ce fichier

Garde ce CLAUDE.md à jour. Dès qu'une nouvelle fonctionnalité, dépendance, partie d'architecture, convention ou commande importante apparaît ou change, mets à jour la section concernée du fichier. N'ajoute que des informations utiles et durables, jamais de détails éphémères.
