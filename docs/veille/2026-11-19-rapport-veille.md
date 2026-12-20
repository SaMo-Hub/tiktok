# Veille approfondie TikTok, États-Unis et France (19/11/2026)

**Sources**
- Recherches directes dans TikTok (Chrome, compte de Sacha) : environ 50 requêtes en anglais et en français, ~2 800 vidéos vues dans les résultats.
- Statistiques publiques des **400 vidéos** les plus aimées : 220 en anglais, ~100 en français. On y lit les vues, les ratios, la durée, la musique, le pays et les abonnés du compte.
- Vues des 6 à 20 dernières vidéos de **51 comptes faceless**.
- Recherche web sur la musique, la distribution et les tendances, avec un niveau de preuve noté pour chaque point.

**Données brutes** dans ce dossier :
- `2026-11-19-us-videos.json` et `2026-11-19-fr-videos.json` (vidéos) ;
- `2026-11-19-comptes.json` (comptes) ;
- outil de relevé : `outils/fetch_videos.py`.

**Biais à garder en tête** : on ne voit que ce qui a marché (biais du survivant), et l'échantillon est tiré de la recherche TikTok, pas du fil Pour toi. Les médianes des comptes, sur leurs vidéos récentes, corrigent en partie ce biais.

---

## 1. Ce que font les vidéos qui percent : les chiffres à viser

| | Vidéos qui percent, médiane EN | Médiane FR | Nos chaînes |
|---|---|---|---|
| Likes | 10 % | 12,7 % | 2 à 4 % |
| Partages | 6 ‰ | 9 ‰ | 0 à 1 ‰ |
| Enregistrements | 9 ‰ | 14 ‰ | ~2 ‰ |
| Durée | 61 s | 63 s | 62-70 s |
| Son original | 88 % | 65 à 86 % | 100 % |

- **La durée n'est pas notre problème.** Les vidéos qui percent font surtout 60 à 90 s. La tranche de 30 à 60 s a les meilleurs partages. Au-delà de 130 s, seules les histoires longues (Reddit, feuilletons) tiennent.
- **La musique n'est pas notre problème non plus** : 85 % des vidéos qui percent ont leur son original (voir section 4).
- **L'écart est dans les réactions** : on nous regarde, on ne nous like pas, on ne nous partage pas, on ne nous enregistre pas.

## 2. Les sujets qui marchent, et pourquoi

Les 400 vidéos sont classées par thème d'après leur texte et leurs hashtags. Le tri est grossier : un tiers reste non classé.

| Thème | Vidéos | Vues médianes | Likes % | Partages ‰ | Enreg. ‰ | Abonnés par vidéo du compte |
|---|---|---|---|---|---|---|
| Histoires Reddit / storytime | 15 | 8,5 M | 8 | 3 | 9 | 2 560 |
| Horreur / mystère | 8 | 6,0 M | 8 | 6 | 10 | 1 570 |
| Corps / santé | 28 | 4,5 M | 10 | 6 | 11 | 970 |
| « What if » / « Et si » | 52 | 3,9 M | 9 | 5 | 7 | 1 240 |
| Survie / zombie / apocalypse | 18 | 3,0 M | 8 | 5 | 9 | 2 460 |
| Humour, types de personnes, couple | 68 | 2,9 M | **14** | **15** | 13 | 1 050 |
| Choix / dilemme interactif | 9 | 2,5 M | 10 | 4 | 12 | **2 710** |
| Histoire / POV d'époque | 51 | 2,3 M | 11 | 4 | 11 | 950 |
| Argent / finance | 4 | 1,9 M | 13 | 10 | **31** | énorme (financepanthere : 354 k abonnés en 5 vidéos) |

### Trois moteurs différents, à ne pas confondre
1. **Les vues** viennent du « What if », du corps, des histoires Reddit et de l'horreur. Ces vidéos sont faites pour le fil Pour toi : une question qu'on ne peut pas laisser sans réponse.
2. **Les partages** viennent de l'humour du quotidien, des types de personnes et des couples : 15 ‰ de partages, 14 % de likes. On les envoie à quelqu'un (« c'est toi »). C'est le moteur d'on-en-connait-tous-un.
3. **Les abonnés** viennent des **séries interactives** (choix, survie, horreur) et de la **finance** : ce sont les meilleurs rapports abonnés par vidéo. On s'abonne pour connaître la suite, ou parce que c'est utile.

Une chaîne qui veut 10 000 abonnés a besoin d'**au moins deux moteurs** : un sujet qui fait des vues, et une série ou un personnage qui fait s'abonner.

## 3. Les comptes à étudier (médiane des vues récentes, pas leur meilleure vidéo)

| Compte | Pays | Format | Abonnés | Vidéos | Vues médianes récentes |
|---|---|---|---|---|---|
| hoodieguyofficial1 | US | « Comment on faisait dans la Rome antique », humour, **personnage récurrent** (le gars à capuche) | 3,7 M | 115 | **3,9 M** |
| lunarcheeseee | US | « What if the Moon crashed into Earth », catastrophes en 3D réaliste | 446 k | **10** | 2,8 M |
| financepanthere | **FR** | « Le saviez-vous ? », finance, personnage récurrent (la Panthère rose, sous droits !) | 354 k | **5** | 1,9 M |
| officialhistorydude | US | histoire racontée avec un avis tranché (« Henry VIII était dégoûtant ») | 104 k | 22 | 1,35 M |
| bob.figures.it.out | US | sketchs de couple animés | 306 k | 30 | 1,15 M |
| man_ia_c | **FR, en anglais** | « What if electrons disappeared for 5 seconds? » | 325 k | 27 | 1,1 M |
| camillereddit | FR | histoires Reddit en français, 5 min | 164 k | 58 | 1,0 M |
| playmalo.com | US | horreur interactive « Part 1 », tu décides | 145 k | 33 | 0,9 M |
| thirdperiod.zombie | US | **zombies dans ton école, chaque partie finit sur un choix OUI / NON** | 54 k | **4** | 0,86 M |
| cavebro | US | « Day 1 of surviving the Ice Age » | 137 k | 20 | 0,83 M |
| choix_compagnon | FR | « choisis ton compagnon pour cette nuit », horreur | 51 k | 41 | 0,54 M |
| psychodeclic | FR | psychologie du quotidien (« pourquoi tu es patient avec tout le monde sauf tes parents ») | 28 k | 29 | 0,2 M |
| stellasciences | FR | « Partie 42 : tu savais que… » | 50 k | 47 | 0,34 M |
| boblemillionaire | FR | « Les aventures de Bob », finance | 149 k | 21 | 0,08 M |

À noter :
- **man_ia_c est publié depuis la France, en anglais** : 325 000 abonnés. Un créateur français peut viser le marché américain.
- **Le « What if » scientifique est très encombré aux États-Unis** : une quinzaine de comptes, de 19 000 à 2,8 M de vues médianes. Ceux qui gagnent ont des catastrophes en 3D réaliste ou une idée très visuelle (« la voiture qui double de vitesse toutes les secondes »).
- **Les drames de fruits en IA s'essoufflent** : fruitdramaofficiel1 a 439 k abonnés mais ne fait plus que 14 000 vues médianes. Mode passée.
- **thirdperiod.zombie** prouve le concept d'à-toi-de-choisir bien fait : 4 vidéos, 54 000 abonnés, 1,2 M de vues sur la partie 2. Ses ingrédients :
  - un décor que tout le monde connaît (ton école) ;
  - un dessin 2D simple, faisable en code ;
  - la couverture « PART 3 — DO YOU TAKE MAYA WITH YOU? YES / NO » ;
  - la bio « Every part ends with a choice. Follow for part 5 ».

## 4. Musique : garder nos compositions

**Ce qui est établi (officiel)**
- Le son fait partie des informations que TikTok utilise pour classer une vidéo, sans aucun bonus annoncé pour un son tendance.
- TikTok évite d'enchaîner deux vidéos avec le même son et écarte les vidéos trop semblables : un son saturé n'est pas un avantage.
- Buffer ne peut pas ajouter un son de la bibliothèque TikTok (son aide le dit). L'API de publication de TikTok n'a pas non plus de champ pour le son.

**Mesuré ici** : 85 % des vidéos qui percent utilisent leur son original. Les 15 % restants sont surtout des fonds libres de la bibliothèque (Chopin, ambiance horreur), pas des tubes.

**Douteux**
- « Un son tendance donne +15 à 25 % de portée » : chiffre sans échantillon ni méthode.
- « Mettre un son tendance à volume zéro » : jamais testé nulle part.

**Pour Creator Rewards** : une musique protégée peut rendre une vidéo inéligible. Notre musique composée ne pose aucun problème de droits.

**Conclusion** : garder la musique composée. Si Sacha veut en avoir le cœur net, il peut publier 5 vidéos **à la main** avec un son tendance et les comparer à la médiane de la chaîne.

## 5. Comment TikTok fait passer une vidéo (ce qui est sûr, ce qui ne l'est pas)

**Officiel (Newsroom, Transparency Center, règles de la communauté)**
- **Les signaux** : interactions (likes, partages, abonnements, commentaires), informations de la vidéo (texte, son, hashtags) et réglages de l'appareil, qui pèsent moins.
- **Regarder une vidéo longue jusqu'au bout** est cité comme un signal fort.
- **Le nombre d'abonnés n'est pas un facteur direct.**
- **Pas de recommandation** pour le contenu « non original ou réutilisé sans rien de nouveau ». Les vidéos trop semblables entre elles sont écartées.
- **Étiquette IA** : obligatoire seulement pour un contenu réaliste. Les utilisateurs peuvent réduire les contenus IA dans leur fil. Dans l'échantillon, les 19 vidéos étiquetées IA ne font pas moins de vues.
- **Publication par API ou par Buffer** : aucune pénalité documentée.

**Mesuré**
- **Fréquence** (étude Buffer : 11 millions de posts, 150 000 comptes) : publier plus ne relève pas le plancher, la médiane reste à ~500 vues. En revanche, ça multiplie les chances d'un pic : les meilleurs 10 % passent de ~3 700 à ~14 400 vues à 11 posts par semaine et plus. Publier beaucoup sert à **tirer plus de billets**, pas à monter la moyenne.
- **Durée** (Fanpage Karma, 32 000 vidéos) : les réactions culminent entre 30 et 90 s.

**Non établi (rumeurs)** : poids chiffrés des signaux, heure idéale, nombre de hashtags, effet de supprimer une vidéo, « shadowban ». Les promesses chiffrées sur la voix de synthèse et les sous-titres viennent de vendeurs d'outils.

**Ce qu'on en tire pour nos vidéos**
1. **Les deux premières secondes** décident si la vidéo est montrée à plus de monde. Image 0, phrase 1 et texte à l'écran doivent promettre la même chose.
2. **Le partage et l'enregistrement** sont les réactions qui coûtent le plus au spectateur, donc celles qui comptent le plus. Il faut une raison concrète d'envoyer la vidéo (« c'est toi ») ou de la garder (c'est utile, ou c'est une série).
3. **Varier les formats d'une vidéo à l'autre** : le filtre de similarité pénalise un gabarit répété.
4. **Les mots-clés dans le texte et dans la voix** : la recherche TikTok est un vrai canal (avis de praticiens, non prouvé officiellement), et presque gratuit à soigner.

## 6. Les chaînes à monter

Chaque chaîne a un **moteur de vues**, un **moteur d'abonnés** (série ou personnage récurrent nommé) et un **modèle prouvé**. Toutes sont faisables en animation codée avec notre voix, sauf la version anglaise, qui demande une voix anglaise.

| # | Chaîne | Moteur de vues | Moteur d'abonnés | Modèle prouvé | Ce qu'on a déjà |
|---|---|---|---|---|---|
| 1 | **À toi de choisir, refaite** : huis clos d'horreur ou de survie, chaque partie finit sur un choix OUI / NON | danger immédiat dans un lieu connu (école, immeuble, métro) | « PARTIE 3 », vote, « abonne-toi pour la partie 4 » | thirdperiod.zombie (54 k en 4 vidéos), playmalo (145 k), choix_compagnon (FR, 51 k) | la chaîne existe (Zone rouge) ; à corriger : couverture « PARTIE N + question OUI / NON », compte nettoyé |
| 2 | **L'argent, expliqué** (nouvelle) | « Pourquoi les riches… », « Ce que 1 000 € deviennent… », vrais chiffres | personnage récurrent (un animal en costume, à nous) ; enregistrements très élevés | financepanthere (FR, 354 k en 5 vidéos), boblemillionaire (149 k), null.monolith (US, 191 k) | rien : nouveau compte |
| 3 | **Comment on faisait avant**, avec un héros récurrent (refonte de fou-mais-vrai) | « Comment tu te lavais à Rome », « Avant le papier toilette » : un geste du quotidien | le même héros dans chaque époque | hoodieguyofficial1 (3,7 M, 3,9 M de médiane), cat.explains.it, fastjourney0 (FR) | nos mécanismes ont été les seuls succès de fou-mais-vrai |
| 4 | **Et si toi en série** (refonte d'et-si-toi) | le corps et l'argent tout de suite (frigo, nez, pas = 1 €) | héros nommé, épisodes numérotés sur la même idée | etsianimation (même concept, 13,5 k), hinaetsaki (île, 47 k) | nos 6 vidéos à plus de 3 × la médiane |
| 5 | **On en connaît tous un** (inchangée) | identification | personnage nouveau à chaque vidéo : à compléter par un personnage récurrent | somniorhum, bob.figures.it.out | meilleurs ratios de l'espace |
| 6 | **Version anglaise pour les États-Unis** du format qui gagnera en France (« What if » sur le corps ou choix interactif) | marché 4 à 5 fois plus grand | idem | man_ia_c (FR en anglais, 325 k) | pipeline à dupliquer, voix anglaise à créer |

**À trancher par Sacha**
- **Ordre conseillé** : 1 et 4 d'abord (on a déjà les chaînes et les comptes), puis 2 (nouveau compte, à réchauffer), puis 3, puis 6.
- **Combien de chaînes en même temps** : le Mac tient 2 sessions en parallèle. Quatre chaînes à 1 vidéo très travaillée par jour, puis 2 par jour dès qu'un format sort des vidéos à 100 000, valent mieux que six à 2 par jour sans relecture.
- **Personnages sous droits** (Panthère rose, Italian brainrot) : jamais. Nos personnages sont à nous.
- **Politique** (« Et si X gagnait en 2027 ») : fait 1,8 à 1,9 M en France, mais c'est un choix de ligne.

## Ce qu'on ne sait toujours pas
- La rétention de nos propres vidéos (TikTok Studio) : c'est la donnée qui manque le plus.
- Le compte de l'ami de Sacha.
- Les règles exactes de Creator Rewards sur l'IA et l'originalité (pages officielles illisibles hors appli).
