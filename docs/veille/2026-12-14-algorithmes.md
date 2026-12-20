# Algorithmes : comment faire percer les vidéos (14/12/2026)

Avant la reprise des vidéos. Sources : 7 vidéos YouTube données par Sacha (transcriptions récupérées par `yt-dlp`), une
recherche web complémentaire (section 3), et nos statistiques publiques relevées ce matin (`stats_tiktok.py`, section 4).

## 1. Les 7 vidéos, ce qu'il faut en garder

| Vidéo | Chaîne, date, vues | Fiabilité |
|---|---|---|
| [Why Your Shorts Get Stuck at 1K Views (I Tested 3,098 Shorts)](https://www.youtube.com/watch?v=mq-lTGn-ykM) | Tested for Creators, 07/12/2026, 202 k | **La meilleure** : 3 098 Shorts de 47 chaînes, chaque Short comparé à la médiane de sa chaîne |
| [How to Escape EVERY YouTube Shorts View Jail](https://www.youtube.com/watch?v=fEeZhVkvywI) | vidIQ, 02/10/2026, 464 k | Études de cas, cite Todd Sherman (responsable des Shorts) |
| [The Entire Shorts Algorithm Explained in 180 Seconds](https://www.youtube.com/watch?v=N-q-XLQymnU) | dmscales, 01/04/2026, 804 k | Praticien ; « trust score », « 30 000 personnes » : invérifiable |
| [How to FORCE YouTube to Push Your Videos](https://www.youtube.com/watch?v=jUoywEFYz74) | radeo, 28/11/2026, 286 k | Praticien ; réglages de chaîne concrets et vérifiables |
| [I Blew Up a Shorts Channel in 7 Days!](https://www.youtube.com/watch?v=QXfugR3ZIAs) | Isaac, 03/10/2026, 1,07 M | Expérience racontée, utile sur l'écriture |
| [Make Viral Stickman Shorts… like Ricks Clips](https://www.youtube.com/watch?v=M_1IGXSQX_g) | Caffeinated Blogger, 18/11/2026, 649 k | Tutoriel IA ; une mesure utile sur RicksClips |
| [How to Make Viral 3D Roblox Shorts Using Claude](https://www.youtube.com/watch?v=xYR6AItHfFI) | Cash Kali, 09/12/2026, 141 k | **Notre niche exacte**, et notre concurrence qui arrive |

### 1.1 Ce qui décide des vues : l'idée et la première seconde (Tested for Creators)

- **77 % de l'écart de vues s'explique par la chaîne**, c'est-à-dire par ce qu'elle fait. 5 chaînes ont presque tous leurs
  Shorts au-dessus de 100 k, 18 n'en ont aucun. Beaucoup utilisent la même animation : **l'animation ne fait pas la
  différence, l'idée oui** (même chaîne, même cuisine, mêmes personnages : 279 vues contre 1,5 M).
- Les gagnants ont **un format compris en une seconde**, répété avec une idée neuve à chaque fois. Exemples cités :
  « une ville avec une règle étrange », « une histoire Roblox où quelque chose tourne très mal ». C'est notre format.
  Les perdants : sujets au hasard, style qui change chaque semaine, histoire déjà connue de tous.
- Deux « bosses » dans la distribution des vues : **~1 000 vues** (près d'un Short sur dix, le premier lot swipe) et
  **20 à 50 k**.
- **Test de la première image, son coupé** : comprend-on ce qui se passe et pourquoi c'est étrange avant le premier mot ?
  Sinon, c'est pour ça qu'on swipe. Mettre le moment le plus fou en première seconde, expliquer après.
- Ce qui **ne change rien** (chaque Short comparé à sa chaîne) : heure et jour de publication (à quelques % près) ; publier
  3 par jour (chaque Short fait autant qu'un jour à 1) ; une pause d'une semaine (aucune pénalité). La durée « idéale de
  35-60 s » fait même un peu moins bien : **aussi long que l'histoire l'exige, pas une seconde de plus**. Hashtags : +5 %.
- **Les succès viennent en série** : après un Short à 5× la normale, les 5 suivants ont **2 fois plus de chances** d'être
  aussi des succès ; après un échec, 2 fois moins. Règle : après un succès, **les 5 suivants dans le même moule** (même
  format, même type d'idée, nouveau rebondissement) ; après une série d'échecs, changer l'idée, pas l'heure.
- Quand changer : la moitié des chaînes qui ont passé 100 k l'ont fait dans leurs **7 premiers Shorts**, 3 seulement après
  plus de 30. Ne pas juger une idée sur 10 vidéos ; sans aucun succès après 20 à 30, changer d'idée.
- Méthode « recette » : médiane des 20 derniers Shorts = la normale ; succès = 3× la normale ; mettre les succès côte à côte
  et chercher ce qu'ils ont en commun (format, première seconde, type d'idée) ; les 5 suivants l'appliquent.
- Une recette n'est pas une copie : YouTube ne paie pas ce qui ressemble à du produit en série ; ses propres personnages,
  idées et voix.

### 1.2 Les trois « prisons » et leur sortie (vidIQ)

| Plafond | Diagnostic | Sortie |
|---|---|---|
| ~1 000 vues (300 à 900) | Le premier public (« seed audience », mot de Todd Sherman) n'accroche pas | **Changer quelque chose de significatif** : le sujet, la présentation, ou les deux. Publier plus de la même chose ne sert à rien. Exemple : même créatrice, même sujet, mais du mouvement à l'écran au lieu d'un fond fixe |
| ~10 000 vues | Bon pour les initiés, pas pour les inconnus qui arrivent ensuite | **Donner une raison de s'intéresser avant le contexte** : mystère, problème à résoudre, décision, souvenir commun, nostalgie. Question à se poser : faut-il déjà être dans la niche pour aimer cette vidéo ? |
| ~30 000 vues | La vidéo marche, mais fuit à un endroit précis | **Trouver la seconde de fuite** dans la courbe de rétention (début, milieu, fin). Pour l'animation, sans visage pour retenir, c'est le rythme qui fait tout. **Finir net** : pas de « merci », pas d'appel à s'abonner |

Les chaînes de contenu IA produit en série tombent à 0 vue malgré 169 k abonnés : YouTube vise précisément ce contenu.

### 1.3 Réglages et confiance du compte (radeo, dmscales) — YouTube

- La « note de confiance » (trust score) **n'existe pas officiellement** (radeo le dit lui-même) ; c'est un mot de
  praticiens. Ce qui est concret et vérifiable :
  - **Compte ancien** de préférence (une chaîne Google inutilisée depuis des années) ;
  - Studio › Paramètres › Chaîne : **pays de résidence**, **mots-clés de la chaîne** (sert tant qu'il n'y a pas de vidéos) ;
  - **« Non conçue pour les enfants »** sauf contenu réellement pour enfants : sinon pas de recommandation aux adultes et
    revenus effondrés. **Point sensible pour nous** (style Roblox), voir section 3 ;
  - **Doublage automatique activé** : YouTube traduit la voix dans d'autres langues. C'est la voie la moins chère vers
    l'anglais (2 à 4 fois mieux payé que le français) ;
  - **Accès aux fonctionnalités** : intermédiaires (vérification du téléphone) et avancées (pièce d'identité ou historique)
    toutes au vert ;
  - Chauffer le compte (s'abonner, regarder, commenter), puis **au plus une vidéo par jour** au départ (radeo ;
    Tested for Creators ne voit pas d'effet négatif à 3 par jour).
- dmscales : la rétention compte plus que tout ; une courbe la plus plate et la plus haute possible, la chute initiale la
  plus faible possible. Les appels à l'action insistants font perdre de la confiance. Dans une niche saturée, YouTube
  favorise les chaînes établies.

### 1.4 Écriture (Isaac, Caffeinated Blogger, Cash Kali)

- **Isaac** : premier Short raté (sujet déprimant, chiffres sans enjeu, pas de chute) ; le deuxième, avec accroche et vraie
  fin, fait 21 k en 24 h. Ses repères de vidéo virale : **80 % « regardé » (non swipé), 90-96 % de rétention**. Même script,
  visuels plus pauvres = échec : le script ne suffit pas. Ouverture qui marche : **« Tu es X et tu as un problème »**, la
  solution se déroule par étapes, la révélation à la fin.
- **RicksClips** (Caffeinated Blogger) : ses « Et si… » sont ses vidéos les plus faibles (~4 M) ; ses histoires vraies où un
  type passe pour un idiot et la physique lui donne raison font ~16 M (4×). Ouverture : **un personnage fait quelque chose
  d'étrange, avec un nombre précis** (« Un golfeur tape 327 bosses dans sa balle »). Un plan par phrase, 4 à 6 s.
- **Cash Kali** : une chaîne Roblox animée, ~30 vidéos, 34 M vues sur une animation de 2 min, 15 à 20 k$/mois annoncés. Ses
  débuts (clips de 30 s, « je suis devenu pirate ») restaient sous 2 M ; fin octobre il passe à **un monde avec une règle
  étrange** (« Ne franchis pas la ligne bleue »), **~2 min**, **un émoji dans le titre**, et tous ses gros succès depuis
  sont ce format. Son tutoriel diffuse un **skill Claude gratuit** qui fabrique ces vidéos en code (titres « Dans ce
  monde… », 87 plans pour 2 min, un plan presque par phrase) : **le format « Dans ce monde » va se saturer**, en anglais
  d'abord. Notre avantage doit venir de l'idée, des personnages récurrents et du français.

## 2. YouTube : le programme partenaire change le 01/02/2027

Annoncé par YouTube le 10/08/2026 selon les relais (aucune page officielle trouvée, à vérifier sur le Centre d'aide) :
nouvelles candidatures à **1 000 abonnés + 8 000 heures sur 365 jours, ou 20 M vues de Shorts sur 90 jours** (au lieu de
4 000 h / 10 M) ; le palier « financement par les fans » reste à 500 abonnés + 3 000 h ou 3 M vues de Shorts ; plusieurs
guides parlent d'un plancher de 10 M vues de Shorts sur 90 jours pour continuer à toucher la part publicitaire des Shorts
(rapports contradictoires pour les partenaires déjà admis). Conséquence : **la pub des Shorts YouTube devient presque
inaccessible pour un compte neuf** ; sur YouTube, la vidéo longue (La Théorie de Max) reste la voie rentable.
Sources : [vidIQ](https://vidiq.com/blog/post/youtube-partner-program-changes-2027/),
[streamer.guide](https://streamer.guide/blog/youtube-partner-program-2027-monetization-changes),
[wavevision](https://www.wavevision.io/blog/youtube-partner-program-changes-2027-what-creators-need-to-know),
[sucmedia](https://sucmedia.com/blog/youtube-monetization-requirements-are-doubling-in-2027-what-changes-and-what-to-do-now),
[postfa.st](https://postfa.st/blog/youtube-monetization-requirements).

## 3. Recherche web complémentaire

Légende : **[O]** officiel, **[É]** étude chiffrée, **[P]** praticien ou rumeur. Aucune source officielle ni étude
indépendante sur la taille des lots de test, ni sur le RPM France de TikTok.

### TikTok
- **[O] Creator Rewards** ([support TikTok](https://support.tiktok.com/en/business-and-creator/creator-rewards-program/creator-rewards-program),
  [Newsroom](https://newsroom.tiktok.com/introducing-the-new-creator-rewards-program?lang=en)) : 18 ans, 10 000 abonnés,
  100 000 vues sur 30 jours, compte personnel, vidéos originales **d'au moins 1 minute**, 1 000 vues qualifiées Pour toi
  avant les premiers gains. Rémunération selon **originalité, durée de lecture, valeur de recherche et engagement**. La
  France est dans la liste des pays. Les vues venues de la recherche ne comptent qu'à partir de **30 s** regardées
  ([Creator Academy](https://www.tiktok.com/creator-academy/en/article/creator-rewards-program-faq-2)).
- **[É] Fréquence** ([Buffer, 08/10/2025](https://buffer.com/resources/how-often-should-you-post-on-tiktok/), 11,4 M de
  posts) : par rapport à 1 post par semaine, +17 % de vues par post à 2-5 par semaine, +29 % à 6-10, +34 % à 11 et plus.
  **La médiane reste à ~500 vues quelle que soit la fréquence** : le gain est tout entier dans les 10 % de posts les plus
  vus. Publier plus multiplie les tirages, pas le niveau moyen.
- **[É] Saturation** : vues par vidéo en baisse de 31 % ([Metricool 2026](https://metricool.com/press-release-tiktok-study-2026/)),
  ~-23 % sur un an ([Socialinsider](https://www.socialinsider.io/blog/tiktok-benchmarks/amp/)).
- **[O] Curseur « Manage topics »** ([Newsroom, 19/11/2025](https://newsroom.tiktok.com/more-ways-to-spot-shape-and-understand-ai-content?lang=en),
  toujours en test le 10/03/2026) : le spectateur peut réduire la part de contenu IA dans son fil. Nos scènes codées ne sont
  pas de l'IA réaliste, mais une voix de synthèse continue pourrait être perçue comme telle (inférence, pas une règle).
- **[P]** Ordre des signaux (complétion et temps regardé, puis partages et enregistrements, puis commentaires, puis likes) :
  consensus de blogs, sans source TikTok. Seuils chiffrés (70 % de complétion…) : invérifiables. Supprimer et republier :
  aucune règle officielle.

### YouTube Shorts
- **[O] Politique « contenu répétitif ou produit en masse »** ([Aide YouTube 1311392](https://support.google.com/youtube/answer/1311392),
  précisée le 15/07/2025) : **non monétisables** les mêmes personnages dans la même situation avec le même résultat à
  répétition, et le contenu IA sur modèle générique sans point de vue propre. **Acceptées** : les séries où chaque vidéo a
  sa propre histoire ou son propre concept, les intros et fins communes. C'est exactement notre règle « une histoire
  différente par vidéo, des personnages qui évoluent ».
- **[O] « Conçu pour les enfants »** ([Aide 9528076](https://support.google.com/youtube/answer/9528076),
  [Aide 9527654](https://support.google.com/youtube/answer/9527654)) : c'est le créateur qui déclare l'audience, mais
  YouTube peut aussi poser l'étiquette. Pointent vers « enfants » : personnages animés qui attirent les enfants, histoires,
  jeux simples ; le contenu mixte qui s'adresse aussi aux enfants compte comme pour enfants. Pointent contre : humour et
  thèmes adultes. Une vidéo « pour enfants » perd commentaires, notifications, playlists, publicité personnalisée ; c'est
  aussi une cause citée de zéro vue dans le fil Shorts. **Notre style cubique pèse du mauvais côté** : seul le ton (thèmes
  adultes, second degré, vocabulaire) le compense, et il ne faut jamais déclarer « pas pour enfants » un contenu qui vise
  réellement les enfants (COPPA).
- **[É] Metricool, 05/08/2026** ([source](https://metricool.com/youtube-shorts-algorithm/), 800 k vidéos) : le fil Shorts
  fait 61,5 % des vues, les abonnés 11,3 % ; **les comptes de moins de 2 000 abonnés gagnent +168 % de vues par Short**
  (plus d'1 M : -74 %) ; hashtags < 1 % des vues ; durée moyenne regardée ~16 s. Une chaîne longue qui publie ~5 Shorts par
  mois gagne 47 % de vues longues, ~35 par mois en perd 26 % (corrélation).
- **[O, via relais]** Todd Sherman : les hashtags ne sont pas nécessaires, l'heure compte surtout pour l'actualité. Rene
  Ritchie : supprimer et réimporter peut passer pour du spam. « View jail » : surnom de créateurs ; une analyse de 32 069
  Shorts ne trouve aucun plafond fixe à 1 000 vues.
- **[P] RPM Shorts France** : 0,02 à 0,10 $ pour 1 000 vues selon les blogs ([AIR](https://air.io/en/monetization/what-rpm-can-you-expect-from-shorts-in-2026),
  [vidIQ](https://vidiq.com/blog/post/youtube-shorts-monetization/)), soit 20 à 100 $ par million.

### Ce qui est invérifiable ou contradictoire
« Trust score », « 30 000 personnes par Short », taille des lots de test, seuils de complétion, test d'abord sur les
abonnés, redécoupage de la politique YouTube en juillet 2026, RPM France des deux plateformes. Seule source fiable pour ces
chiffres : nos propres Studios.

## 4. Nos chiffres (relevé du 14/12/2026, statistiques publiques)

Rien n'a été publié depuis le 02/12 (12 jours). D'après Tested for Creators, une pause ne pénalise pas la reprise.

| Compte | Vidéos | Médiane | Succès (≥ 3× la médiane) |
|---|---|---|---|
| Dans ce monde (@foumaisvrai1) | 7 | 7 394 | **Voix couleur p1 : 60 300 (8,2×)**, 11,6 % de likes |
| Dans mon monde (@flagrantdelire) | 7 | 699 | **Sabre couleur : 21 300 (30×)** ; fruit de la mer à 10 ans : 3 737 (5,3×) |
| Dans cette ville (@histoirefolle37) | 3 | 878 | **Ken = 100 € : 4 220 (4,8×)**, 30 ‰ de partages, 8,3 % de likes |

Échecs : mensonge (856, 0,1×), smiley rouge 1 à 3 (250 à 301 vues : série et enquête), ombre p1 (0,2×), aura (1 506),
lune et GTA (647 et 878).

**La recette qui ressort, en appliquant la méthode de Tested for Creators** : nos trois meilleurs scores hors « Dans cette
ville » sont le même moule, **« à un âge précis, tu reçois un attribut (une couleur, un objet) qui décide de qui tu
deviens »** : la voix qui prend une couleur à 13 ans, la couleur du sabre, le fruit apporté par la mer à 10 ans. C'est aussi
l'exemple montré par Cash Kali (« chaque enfant reçoit une clé à 10 ans »). Les règles punitives ou interdites (mensonge,
aura, ombre, cauchemar) font beaucoup moins. Dans « Dans cette ville », le seul succès est le moule **« chaque fois que tu
fais X, tu gagnes Y € », adulte**, et c'est le seul de nos épisodes qui se partage (30 ‰, comme les vidéos françaises qui
percent).

Après nos deux succès, nous sommes passés à autre chose (ombre, cauchemar, mensonge ; smiley rouge en série) : c'est
l'inverse de la règle « les succès viennent en série ».

## 5. Ce qu'on change pour la reprise (proposition, à valider par Sacha)

1. **Les 5 prochaines vidéos de chaque compte dans le moule de son succès**, nouvelle idée et nouveau rebondissement à
   chaque fois (pas de partie 2, pas de copie : la politique YouTube accepte une série si chaque vidéo a sa propre
   histoire) :
   - Dans ce monde et Dans mon monde : « à X ans, tu reçois / ton … révèle … », le héros hérite du pire ou du plus rare ;
     chaque compte avec ses personnages (Jade et Clémence ; Noa et Zoé) et des attributs différents ;
   - Dans cette ville : « chaque fois que tu fais X, tu gagnes / perds Y € », adulte (Kevin), référence française du moment.
   Ensuite seulement, réessayer d'autres moules, un à la fois.
2. **Test de la première image, son coupé**, ajouté à la relecture plan par plan : on doit comprendre ce qui est étrange
   avant le premier mot. Sinon, mettre le moment le plus fou en tête.
3. **Accroche** : le héros en danger ou un nombre précis dès la première phrase ; la 2ᵉ personne (« tu ») quand elle tient.
4. **Faut-il connaître la niche pour aimer la vidéo ?** Si oui, ajouter une raison universelle de rester (mystère, décision,
   souvenir commun). Plus d'enquête ni de référence à une œuvre (smiley rouge : 250 à 301 vues).
5. **Finir net sur la chute**, sans appel à s'abonner ni « merci ». Durée : ce que l'histoire exige, au-dessus de 61 s pour
   Creator Rewards (nos succès : 104 à 109 s ; « ken » : 66 s).
6. **Une seule variable testée à la fois**, jugée sur 5 à 10 vidéos : en premier, **un émoji dans le titre** (Cash Kali).
   Inutile de toucher à l'heure de publication ou aux hashtags.
7. **Volume** : 3 par jour (plan du 01/12) multiplie les tirages, c'est le haut de la distribution qui bouge. Ne juger un
   format qu'après 20 à 30 vidéos ; la référence est la médiane des 20 dernières vidéos du compte, un succès est à 3× cette
   médiane.
8. **Concurrence** : un skill Claude gratuit qui fabrique des vidéos « In this world… » circule depuis le 09/12. Le format
   va se saturer en anglais d'abord. Notre avantage : personnages récurrents, idées propres, références françaises. Aller
   vite.
9. **YouTube Shorts (à décider)** : publier les mêmes vidéos ne coûte rien et les petits comptes y gagnent le plus de vues
   (Metricool), mais la pub des Shorts devient presque inaccessible après le 01/02/2027 (20 M vues sur 90 jours). Si on le
   fait : compte Google ancien, téléphone et identité vérifiés, pays et mots-clés renseignés, doublage automatique activé
   (version anglaise gratuite), « non conçu pour les enfants » seulement pour les comptes au ton adulte (Dans cette ville),
   jamais pour une série qui vise les enfants.
