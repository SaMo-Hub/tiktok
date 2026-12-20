# Analyse des scripts : 67 vidéos « style Roblox », 16 chaînes

Analyse faite le 19/11/2026 à partir de `voix.json`, `info.json`, `asr/` (horodatage mot à mot) et `cuts/`. Les citations font 15 mots au plus, et aucun script n'est recopié.

## Méthode et limites (à lire avant les chiffres)

- **Corpus** : 67 vidéos, 16 chaînes, 62 en anglais et 5 en français (`ah.vraiment`). Durée médiane 109 s, médiane des vues 1,18 M.
- **Biais de sélection** : 22 vidéos viennent de ta collection (médiane 2,54 M) et 45 sont « d'autres vidéos de la chaîne » (médiane 0,73 M). Les meilleures sont donc surreprésentées.
- **Biais d'âge** : les vidéos ont entre 0,4 et 34 jours. 17 ont moins de 2 jours (6 moins d'un jour), donc leurs vues sont sous-estimées. Je le signale chaque fois que ça compte.
- **Indice relatif (« rel »)** : vues de la vidéo divisées par la médiane de sa chaîne. Il compare des vidéos sans mélanger la taille des audiences. rel = 2 veut dire deux fois mieux que d'habitude pour cette chaîne.
- **Annotations à la main** : accroche, fin, thèmes, déclencheurs et seconde du retournement ont été codés en lisant les 67 transcriptions (tableau dans `../ana/annot.py`). Les mesures automatiques (mots par phrase, personne, temps des verbes, personnages nommés) sont des heuristiques sur les transcriptions Whisper. Les fins de fichier où Whisper « hallucine » sur la musique ont été retirées.
- **Petits nombres** : une catégorie à moins de 5 vidéos ne donne qu'un indice. C'est noté « (n faible) ».
- **Partages ‰** = partages pour 1 000 vues ; **comm ‰** = commentaires pour 1 000 vues.

---

# 1. Analyse par chaîne

Les chaînes sont classées par leur vidéo la plus vue.

## 1. @rearend_stories : 4 vidéos, de 71 k à 14,5 M (médiane 0,75 M)

- **Concept et promesse** : du fantastique triste en « In this town ». Toujours la même famille : un narrateur de 12 ans, sa petite sœur **Lily, 7 ans**, de la neige. La promesse : une règle magique liée à la mort, et un sacrifice entre frère et sœur.
- **Accroche** : la règle du monde liée à la mort, puis une 2ᵉ phrase qui donne un nom au phénomène : « When someone dies, they get one more day. We call it the visit. »
- **Structure (The Visit, 120 s)** :
  - 0-27 s : la règle et 6 sous-règles (pas de reflet dans les miroirs, des empreintes qui fondent). L'interdit tombe à 16 s : « And there's one rule. »
  - 27 s : le héros (« I'm 12. My little sister Lily is 7 »).
  - 30 s : l'histoire d'avant (Lily est tombée dans l'étang gelé).
  - 41 s : le déclencheur (« Today was Lily's visit »).
  - 45-72 s : l'escalade par des **indices plantés** (le chien qui gémit, le père qui « mémorise un visage », Lily qui marche dans ses empreintes).
  - 63 s : Lily court vers l'étang.
  - 82-97 s : le **retournement**, à 79 % de la voix : « It was never Lily's visit. It was mine. »
  - 98-119 s : les adieux (« Stay off the ice. Forever. ») et une image finale (le soleil se couche, Lily rentre seule).
- **Humour** : presque aucun, seulement des éclats tendres : « When she asked why Mom was crying, I said onions. » / « She wiped her nose on her mitt. » La même image revient dans Watch.
- **Procédés récurrents** :
  - Même distribution dans 4 vidéos sur 4 (12 ans / Lily 7 ans).
  - « There's one more rule ».
  - Chiffres précis qui font enjeu (« 17 hours », « One turn, one year », « 70 years »).
  - Une phrase reprise à la fin : « Her voice cracked on years », dite deux fois.
  - Un code rythmique (« Tap, tap. Pause. Tap. »).
- **Fin** : retournement tragique suivi d'un rappel (callback). Dans 3 vidéos sur 4, le narrateur ou son double meurt.
- **Commentaires et partages** : les indices plantés donnent envie de revoir la vidéo. La légende porte une morale (« be grateful beforehand »). The Visit : **33 ‰ de partages**, 12 % de likes. Commentaires modestes (0,7 ‰).
- **Thèmes et public** : deuil, fratrie, sacrifice. Public de 13 à 25 ans, amateur d'« edits tristes ».
- **Meilleure ou moins bonne** :
  - The Visit (14,5 M, 120 s) a **un seul retournement, clair, tard** (79 %), qui donne un sens nouveau à tous les indices.
  - Knocks (71 k en 3 jours, 156 s, 504 mots) a un double retournement trop compliqué à suivre à l'oral : le monstre tape sur le mur pour qu'on compte quatre coups. Ses plans durent 4,2 s en moyenne contre 2,4.
  - Watch (1,2 M) a deux retournements, à 53 % et 76 %. Clay twin (329 k) a le sien à 67 %.
  - Leçon : un seul retournement, le plus tard possible.

## 2. @craftee_films : 6 vidéos, de 1,2 M à 11,6 M (médiane 5,6 M, la plus haute du corpus)

- **Concept et promesse** : une idée simple, poussée jusqu'à sa conséquence la plus folle, puis résolue par une astuce. Ton familial, mi-comique mi-émouvant, à la Pixar. Débit rapide (4,45 mots/s) et phrases plus longues que la moyenne (8,5 mots) : la qualité de l'idée compense.
- **Accroche** : elle varie. Exploit absurde à la 1ʳᵉ personne (« I sneezed on the world chess champion's board in the park. »), règle avec délai (« whatever you do to someone, happens to you. Exactly 24 hours later. »), paradoxe amoureux (« She thinks I'm asleep. »).
- **Structure (Chess, 110 s)** :
  - 0-7 s : l'exploit, puis l'aveu d'incompétence « I don't even know how the horse moves ». Cette phrase revient à 54 s et à 92 s.
  - 13 s : une **question-mystère posée à voix haute** : pourquoi le champion est-il content de perdre ?
  - 18-56 s : 4 victoires absurdes (il donne sa reine, renverse le plateau, mange son fou, gagne en haut de la grande roue).
  - 57 s : le nouveau défi (le supercalculateur « Deep King »).
  - 72-76 s : l'explication, à 68 % : « He didn't lose to a sneeze. He escaped through one. »
  - 77-100 s : le climax, avec les mêmes astuces.
  - **108-109 s : un dernier retournement dans les 2 dernières secondes** : « His king didn't move. He had glued it. »
- **Structure (Karma, 150 s)** :
  - 0-20 s : la règle et un exemple chiffré (il klaxonne une mamie, un klaxon lui explose au visage à son propre mariage).
  - 21 s : « Except Ryan. »
  - 26-44 s : les farces horodatées (« Monday, 9.14am »).
  - 46 s : la petite sœur Lily.
  - 74-87 s : la faute.
  - 90-100 s : le retournement (il ressent ce qu'elle ressent).
  - 113-122 s : le mot au crayon.
  - 132-149 s : rappel de « Lily? Lily? Lily? » et morale.
- **Humour** : contre-pieds logiques et chiffres absurdes : « He stared at it for 40 minutes, sweating » / « Then I ate my own bishop. » / « my dad does 10 once a week, in his pajamas ».
- **Procédés récurrents** :
  - Listes de 3 ou 4 exemples chiffrés.
  - Personnages secondaires nommés (Mr. Hughes, Mr. Lane, Mayor Paul, Old Des, Mr. Hale).
  - Une petite sœur (Lily, Poppy, Ellie, Mo) dans 4 vidéos sur 6.
  - Une enquête en 3 indices (« I noticed three things »).
  - La **solution vient de la règle elle-même** : le lévrier court après ce qui va le plus vite, le maire est un Z.
- **Fin** : rappel de la réplique du début dans 3 vidéos (« Come on, slowpoke »), punchline dans 2, cliffhanger d'horreur dans 1 (Eye).
- **Commentaires et partages** :
  - La tendresse entre frère et sœur fait les partages (Karma : 12,5 ‰ de partages, 11 % de likes).
  - La question-mystère retient le spectateur.
  - Les commentaires restent faibles (0,06 à 0,56 ‰).
- **Thèmes et public** : famille, justice, ingéniosité. Tous publics de 8 à 35 ans.
- **Meilleure ou moins bonne** :
  - Chess fait 11,6 M (34 jours en ligne).
  - Fake Sleep fait 1,2 M (rel 0,22) : c'est la seule vidéo courte (35 s). Sa chute est bonne, mais le format court plafonne sur cette chaîne.
  - Name Menu (2,5 M), Eye (5,2 M) et Slowpoke (6,0 M) ont moins de 2 jours : classement provisoire.

## 3. @thedrizzleshow : 4 vidéos, de 0,55 M à 10,5 M (médiane 3,75 M)

- **Concept et promesse** : une **mini-série dans un univers partagé**, autour de « In this town, everybody is out partying, except me ». Chaque épisode suit un autre habitant de la même ville : le travailleur acharné, le fêtard, celui qui fait défiler des vidéos au lit. Satire de la culture « grindset » face à la fête.
- **Phrase et son signature** : la réplique « by the way » et un son répété. Whisper l'entend « hush hush hush » ou « push push push » ; la légende l'écrit « huss huss huss ». C'est sans doute un son tendance.
- **Accroche** : la règle avec une exception, « In this town, everybody is out partying, except me. » La 2ᵉ phrase enchaîne sur un exemple absurde : « once because somebody found a nice rock ».
- **Structure (Burger, 91 s)** :
  - 0-9 s : la règle et 3 exemples.
  - 9-14 s : le héros prépare un entretien pour emballer des burgers.
  - 17-42 s : l'entraînement en rafales d'un seul mot (« Fold. Fold. Tuck. Roll. »).
  - 37 s : le son signature.
  - 43-57 s : l'entretien raté (« Can you cook a burger? »), à 63 %.
  - 64-74 s : il recommence à s'entraîner.
  - 75-89 s : le climax (400 burgers en une minute).
  - 87-90 s : la réplique revient avec tout son sens : « While you were out partying, I said. By the way. »
- **Humour** : la répétition sèche et l'ellipse : « I wrap my neighbor's cat. The cat is fine. The cat is warm. » / « Day five, my thumb has a muscle. » / « I have seen it from nine angles. »
- **Procédés récurrents** :
  - Phrases parmi les plus courtes du corpus (4,2 mots en moyenne dans Burger).
  - Récit **au présent**.
  - Chiffres ronds qui reviennent (400 personnes, 5 h du matin).
  - Éléments qui passent d'un épisode à l'autre : le chat emballé, « Bun Town ».
- **Fin** : la phrase d'accroche est inversée (« Now everybody… stays in… except me. I am out partying. ») et le son signature revient.
- **Commentaires et partages** : **41 à 59 ‰ de partages** (record avec @bloxy et @nvl). Le spectateur se reconnaît dans la fête contre le travail ou dans le défilement sans fin. Le son se réutilise, et l'univers donne envie de voir les autres épisodes.
- **Thèmes et public** : 15-25 ans, culture mème, sport et productivité.
- **Meilleure ou moins bonne** :
  - Les 3 épisodes de la série font 3,2 M à 10,5 M (dont deux de moins de 2 jours).
  - Sinking House fait 554 k : une histoire « In this town » classique (maison qui s'enfonce, maire corrompu), **sans son ni réplique signature**, avec des phrases de 9,6 mots et une fin ouverte. Résultat : 0,5 ‰ de partages et 3 commentaires.
  - Leçon : c'est la marque de la série qui porte la chaîne.

## 4. @stickman.deadzone : 5 vidéos, de 0,87 M à 9,8 M (médiane 1,83 M)

- **Concept et promesse** : une romance de lycée inspirée de l'anime (Shoko, Kaguya, Mikasa, Marin), racontée **du lundi au vendredi**. Un super-pouvoir ou un quiproquo empêche l'aveu, et parfois un coup de poignard arrive à la fin. Anglais britannique (nan, mum, maths, Year 7).
- **Accroche** : un paradoxe intime en 2 phrases : « my crush tells me she loves me. She thinks I can't hear her » ou « My crush can read minds… So I think about potatoes. »
- **Structure (Headphones, 96 s)** :
  - 0-8 s : le paradoxe et sa raison absurde (le chien a mangé le fil des écouteurs).
  - 10-20 s : le portrait (« the prettiest girl in school and the shyest »).
  - 21 s : « It started on Monday ».
  - 21-60 s : une scène de 10 à 12 s par jour (lampadaire, baleines, alarme incendie, bus).
  - 31-34 s : l'enjeu est dit clairement : si elle apprend qu'il entend, elle ne le dira plus.
  - 61-78 s : vendredi, aveu réciproque, à 66 %.
  - **82 s : « Her gravestone has a little whale on it. »**, à 85 %.
  - 85-94 s : **la vidéo boucle sur la première phrase** : il marche toujours avec ses écouteurs, et il l'entend.
- **Humour** : un gag absurde qui revient tout le long (les baleines, les pommes de terre) : « I panicked. Whales. » / « I said cluck. » / « Roast jacket hash browns curly fries. »
- **Procédés récurrents** :
  - Du lundi au vendredi dans 5 vidéos sur 5.
  - « the prettiest girl in school » dans 3 sur 5.
  - Un **objet-symbole planté dans les 30 premières secondes** puis réutilisé : écouteurs, écharpe tricotée d'un seul fil, lettre, compteur de mots.
  - La « nan » qui fait rire.
  - Des chiffres (« 42 boys have told her it was them », « 9,012 words »).
- **Fin** : rappel de la 1ʳᵉ phrase dans 5 vidéos sur 5. Une fin tragique, un vote A/B (« Comment A or B. »), une question implicite (« You can guess which. »).
- **Commentaires et partages** :
  - Headphones repose sur un **non-dit** : la mort n'est jamais dite. On la devine par la tombe et par « skipped ahead… across the road ».
  - Résultat : **21 042 commentaires (2,1 ‰, record du corpus)** et 477 k partages (48 ‰).
  - Le vote A/B de Love Letter ne fait que 0,43 ‰ de commentaires.
- **Thèmes et public** : romance pour les 13-20 ans, fans d'anime (Kaguya-sama, Komi).
- **Meilleure ou moins bonne** :
  - Headphones (9,8 M en 2,9 jours) est la seule qui **fait croire à une fin heureuse avant de tuer**.
  - Les 3 fins heureuses font 0,87 M à 1,9 M.
  - Attention : 3 vidéos sur 5 ont moins d'un jour, donc la comparaison reste fragile.

## 5. @goopie.yt : 4 vidéos, de 2,2 M à 9,2 M (médiane 3,3 M)

- **Concept et promesse** : la logique des « simulateurs » de Roblox, mise en récit. Une règle économique (lancer de la nourriture, commettre un crime, voler des œufs), un héros nul qui « grinde » jusqu'à devenir « the richest kid in town », puis une menace plus grande. Vocabulaire de jeu vidéo (Rank, Ding!, +$2,000). Débit lent (3,3 mots/s), phrases de 5,5 mots.
- **Accroche** : la règle suivie d'une démonstration immédiate : « In this town, you earn money by breaking the law. Watch this. » Ou la récursion : « In this town, there's a town! And in that town, there's another town! »
- **Structure (Crime, 130 s)** :
  - 0-6 s : la règle et « Ding! Plus $2,000. »
  - 7 s : « My name is Toby ».
  - 11-17 s : **un barème en questions-réponses** (« Steal a wallet? $100… Rob a bank? $1,000,000. »).
  - 18-44 s : la ville transformée, puis le boss (Mr. Midnight).
  - 45-54 s : le héros est dernier du classement.
  - 55-84 s : le montage d'ascension, chiffres multipliés par 10 à chaque palier.
  - 87-111 s : le boss se laisse voler.
  - 115-127 s : le retournement, à 91 % (« New biggest crime. Robbing Toby. »), puis un cliffhanger.
- **Town-in-town (121 s)** :
  - Il parle directement au spectateur (4ᵉ mur) : « Sounds pretty cool, right? Trust me, it's a nightmare. »
  - Le retournement à 87 % : « A phone. And behind it, a face. Yours. »
  - La fin : « Don't scroll! Okay, good. You're still here. »
- **Humour** : « Seven towns down, a house just exploded! Sorry! » / la grand-mère sportive (« She does 500 pull-ups before breakfast. ») / « I named him Kevin. He makes one coin a day. »
- **Procédés récurrents** :
  - « My name is X, and in my town… » dans 4 vidéos sur 4.
  - Une grand-mère qui s'entraîne dans 3 sur 4.
  - Un animal minable nommé Kevin dans 2 sur 4.
  - Un rival (Vince).
  - « That's when I understood ».
  - Onomatopées (Ding!, Boom!) et chiffres qui explosent.
- **Fin** : menace plus grande dans 2 vidéos, 4ᵉ mur et question dans 1, fin heureuse dans 1.
- **Commentaires et partages** : le spectateur devient un personnage du récit. Town-in-town fait 22,6 ‰ de partages, les autres de 2 à 8 ‰.
- **Thèmes et public** : enfants et préados qui jouent à Roblox (Pet Simulator, jeux de « grind »).
- **Meilleure ou moins bonne** :
  - Town-in-town (9,2 M) cumule le 4ᵉ mur, la récursion et un retournement méta.
  - Eggs (2,2 M) est la seule **fin heureuse sans menace finale**. C'est la même structure qu'Animals (3,4 M), avec le même héros Eli : la différence tient à la dernière minute.

## 6. @kaenost : 4 vidéos, de 50 k à 5,7 M (médiane 0,16 M)

- **Concept et promesse** : du fantastique mélancolique à règle (des rumeurs qui deviennent vraies, des morts qui reviennent). C'est une petite chaîne : sa meilleure vidéo fait 36 fois sa médiane.
- **Accroche** : la meilleure ouvre sur une **annonce choc à la 1ʳᵉ personne**, avant même la règle : « Someone started a rumor that I'm dead. In my town, that's a problem. »
- **Structure (Rumor, 106 s)** :
  - 0-3 s : l'annonce choc.
  - 3-8 s : une règle chiffrée (500 personnes qui y croient sur 900 habitants, et c'est vrai).
  - 9-25 s : des exemples (le monstre du lac, Mr. Dunn dédoublé).
  - 26-33 s : le héros, avec un **indice planté** (« I don't remember being small »).
  - 34-45 s : il s'efface.
  - 46-68 s : deux tentatives ratées, et une **maxime** à 58 s : « You can't beat a rumor with the truth. »
  - 66-80 s : une fausse victoire.
  - 82-104 s : le retournement, à 96 % : « I was the rumor. » Il vient de détruire lui-même ce qui le faisait exister.
- **Humour** : rare : « By Friday, there were two of him » / « It fell through my hand. »
- **Procédés récurrents** : chiffres précis, personnages nommés (Mrs. Alma, Tess Moran), maxime facile à répéter.
- **Fin** : retournement tragique et ironique dans 2 vidéos, révélation (prince perdu) dans 1, horreur dans 1.
- **Meilleure ou moins bonne** :
  - Rumor fait 5,7 M en 13 jours.
  - One Child fait 50 k, mais en 0,7 jour : trop tôt pour conclure. Elle est quand même très longue (154 s, 653 mots), glauque, et son retournement arrive à 60 %.
  - **Dad came back (188 k)** reprend presque la chute de The Visit (« It was never his plate. It was mine. »), publiée 6 jours plus tôt par @rearend : même idée, 77 fois moins de vues. **Le concept seul ne suffit pas** : l'exécution et le fait d'être le premier comptent.

## 7. @bloxy_story : 5 vidéos, de 12,6 k à 5,3 M (médiane 22 k)

- **Concept et promesse** : romance comique courte (51 à 75 s). « In this world » et un chiffre au-dessus de la tête. Un trio de « baddies » revient d'une vidéo à l'autre (Nia, Zoe, Ava). Légendes appâts (« My DIH is too small »).
- **Accroche** : une règle sous-entendue sexuelle, avec un barème : « everyone's d-size is displayed above their head. Most guys are a 5, maybe a 6. »
- **Structure (DIH, 59 s)** :
  - 0-15 s : la règle et 4 exemples hiérarchiques (« The mayor is a 7, that's how he got elected. »).
  - 16 s : le héros (« Me? I'm a 3 »).
  - 20-24 s : 3 refus en 3 phrases.
  - 25 s : Charlie.
  - 27-46 s : des **indices** (un chapeau même à l'intérieur, les deux sacs portés d'une main, le bocal ouvert).
  - 53-55 s : la chute, à 93-97 % : « She took off her hat, 14. Then she took off her hair. »
- **Humour** : « They screamed. I screamed. A pigeon screamed. » / « So now I follow her everywhere. For medical reasons. »
- **Procédés récurrents** : le trio Nia/Zoe/Ava dans 4 vidéos sur 5, « Me? » pour faire entrer le héros, du lundi au vendredi (Name), une dernière phrase très courte.
- **Fin** : punchline dans 3 vidéos, fin mignonne dans 2.
- **Commentaires et partages** :
  - La chute de DIH n'est pas dite : le spectateur conclut lui-même. Résultat : **397 k partages (75 ‰)**.
  - Attention : cette chute peut se lire comme transphobe. C'est un risque réel pour une chaîne qui démarre.
- **Meilleure ou moins bonne** :
  - DIH fait 5,3 M et Name 1,2 M, toutes deux avec une chute qui pique.
  - Aura (15 k) et Tight (12,6 k) sont des romances mignonnes sans chute (« She smiled… »). Même chaîne, même voix : **400 fois moins de vues**.

## 8. @noirfilmsanimations : 5 vidéos, de 219 k à 4,2 M (médiane 3,05 M)

- **Concept et promesse** : des formats longs (161 à 180 s, environ 650 à 700 mots) dans deux registres :
  - des fables morales sur l'école, **à la 3ᵉ personne** (Lonelier = Stronger, Shirt) ;
  - de l'horreur « liminale » (Endless Stairs, inspirée des Backrooms ; 3:33 ; les loups).
- **Accroche** : la règle, puis trois exemples en questions-réponses : « Sit alone at lunch? You can bench press a fridge. »
- **Structure (Lonelier, 162 s)** :
  - 0-13 s : la règle et ses 3 exemples, puis l'inversion (« nerds don't get shoved into lockers. Popular kids do. »).
  - 14-40 s : deux héros opposés.
  - 41-58 s : les indices (des stylos qui cassent) et le bras de fer.
  - 75-125 s : le retournement, à 76 % (Max est seul chez lui, ses parents se disputent, il a un carnet de blagues).
  - 126-159 s : la réconciliation et la morale.
- **Structure (Stairs, 170 s)** : le héros n'apparaît qu'à 47 s. Fausse victoire à 131 s (« It's over! »), retournement à 96 % : « Someone tapped it before. »
- **Humour** : « Left on read for a week? You can bend steel. » / « The P.E. teacher cried. » / la blague « Provolone ».
- **Procédés récurrents** :
  - Un duo opposé raconté à la 3ᵉ personne (2 vidéos sur 5).
  - Un grand-parent sage (3 sur 5).
  - Des jours numérotés (« Day 7… Day 98 »).
  - Une morale en dernière phrase.
- **Fin** : morale dans 2 vidéos, retournement d'horreur dans 2, révélation d'identité dans 1.
- **Meilleure ou moins bonne** :
  - Stairs (4,2 M) et Lonelier (3,7 M) sont en tête.
  - Wolves (219 k) a **9 personnages nommés**, et sa révélation (« I was the cub ») se voit venir : les indices sont trop appuyés (« little furnace », « good ears »). Elle fait 1,5 ‰ de partages.
  - 3:33 (1,07 M) dure 180 s avec des plans de 4,2 s.

## 9. @greenbrorant : 4 vidéos, de 0,73 M à 3,6 M (médiane 0,96 M)

- **Concept et promesse** : de l'horreur de village (un monstre qui copie les visages, un parasite, des jumeaux) et une comédie romantique à retournement. Débit rapide (4,6 mots/s), phrases longues (9 mots).
- **Accroche** : « In this town, there's only one girl. And somehow, she became my roommate. » ou « In this town, everyone is hunting me. They think I'm the monster. »
- **Structure (Only girl, 106 s)** :
  - 0-4 s : la règle et l'enjeu personnel.
  - 4-16 s : des surenchères chiffrées (10 000 $, une Lamborghini).
  - 20-34 s : l'obstacle (le frère de Rose).
  - 35-57 s : des gags de siège (500 garçons, de fausses livraisons de pizza).
  - 58-70 s : les indices (une photo avec deux chaises vides, une pièce d'argent).
  - 90-104 s : le retournement à **98 %** (il a effacé toutes les autres filles par un vœu), puis la vidéo coupe net.
- **Humour** : « someone launched a giant teddy bear through my window » / « 20 boys in pizza uniforms rushed inside. »
- **Procédés récurrents** : indices visuels plantés, narrateur qui ment (Hunting : « They were right about me. I am the monster. »), maire coupable, petite sœur Lily.
- **Fin** : révélation entre 84 et 98 % dans les 4 vidéos.
- **Meilleure ou moins bonne** :
  - La comédie à chute noire fait 3,6 M en 106 s.
  - Twins fait 730 k : 153 s, 719 mots, et une tragédie qu'on voit venir.
  - Les 3 vidéos d'horreur plafonnent entre 0,73 et 0,96 M (n faible).

## 10. @nvlanimation : 4 vidéos, de 269 k à 3,0 M (médiane 1,49 M)

- **Concept et promesse** : de l'humour adulte « In my town » en low-poly. Un chiffre gênant flotte au-dessus de la tête, et l'argot internet est partout (penjamin, blinker, carts, « gooning »). Vidéos très courtes : 44 à 61 s, 106 à 171 mots, **2,6 mots/s (le débit le plus lent)**, plans de 3 à 4 s.
- **Accroche** : « In my town, your pee-pee size floats right above your head. » Ou une question : « Could a monkey survive hitting a blinky on a penjamin? »
- **Structure (Size, 44 s)** :
  - 0-6 s : la règle, et qui la voit (« Your boss, your mom, your dentist »).
  - 7-19 s : deux archétypes avec prénom (Carl et son gros pick-up ; Gary de la compta).
  - 19 s : « Me? I'm a 5 ».
  - 23 s : un rebond.
  - 31-35 s : le retournement, à 73 % (« They're centimeters. »).
  - 41 s : la chute, « Please don't do the math. »
- **Humour** : « Carl drives the biggest truck in town. Carl is a 2. » / « Nobody has ever cut Gary in line. » / « Sir, just give them the penjamin. »
- **Procédés récurrents** : une information par phrase, des pauses qui laissent le temps de rire, des archétypes avec prénom (Carl, Gary, Bart, Dave).
- **Fin** : une punchline dans les 4 vidéos, dont une qui pousse le spectateur à faire le calcul.
- **Commentaires et partages** : double sens et calcul à faire font 29 à **83 ‰ de partages**. No Goon November détient le record du corpus, porté par un sujet de saison.
- **Thèmes et public** : hommes de 16 à 30 ans, humour mème.
- **Meilleure ou moins bonne** : Size fait 3,0 M. Carts fait 269 k, mais en 0,9 jour ; son jeu de mots (« carts » de vapoteuse, « Bart ») ne parle qu'à ceux qui connaissent l'argot américain.

## 11. @gnevx5 : 4 vidéos, de 72 k à 2,0 M (médiane 0,14 M)

- **Concept et promesse** : comédie de malentendu au lycée, avec un double sens.
- **Accroche** : « In this town, when you turn 18, you get cracked. Nobody tells you how. » ou « I got my crush pregnant. »
- **Structure (Cracked, 152 s)** :
  - 0-8 s : une règle-énigme volontairement ambiguë.
  - 9-47 s : des indices trompeurs (« He sat down very carefully. », « Louder than I expected. », un sac avec une serviette).
  - 48-107 s : le rendez-vous et l'angoisse.
  - 108 s : « Crack! »
  - 119-123 s : la révélation à 78 % (c'est un chiropracteur).
  - 129-135 s : l'explication du faux indice.
  - 143-150 s : une fausse fin (« Now let's crack those toes. »).
- **Humour** : « Do you prefer gentle or firm? » / « She gave me a thumbs up. Traitor. »
- **Procédés récurrents** : dialogues courts (5 mots par phrase), malentendu tenu jusqu'au bout.
- **Fin** : punchline suivie d'une relance.
- **Commentaires et partages** : un double sens tenu 2 minutes fait **50 ‰ de partages**.
- **Meilleure ou moins bonne** :
  - Cracked fait 2,0 M.
  - Superhero fait 72 k : des gags sans enjeu, et une fin « Comment what my baby sister should learn next. » qui n'obtient que 7 commentaires (0,1 ‰). **L'appel direct à commenter n'a rien déclenché.**
  - Pregnant (125 k) révèle son malentendu dès 17 s (13 % de la vidéo) : la tension retombe tout de suite.

## 12. @dalestalez : 4 vidéos, de 395 k à 2,0 M (médiane 0,80 M)

- **Concept et promesse** : deux formats :
  - la satire « everybody's locked in, except me » (mème « chud », culture de la salle de sport) ;
  - une **série d'horreur interactive** où les spectateurs votent la suite (« 1 or 2? »).
- **Accroche** : « In this town, everybody's locked in, except me. », suivi d'un rire signature (« Ha, ha, ha »).
- **Structure (Chud, 75 s)** :
  - 0-3 s : la règle et le son.
  - 4-16 s : 4 exemples absurdes (« Even his dog is on creatine. »).
  - 16-20 s : le héros (« I wake up at 3 p.m. »).
  - 21-38 s : le panneau du club de course (1 203 inscrits), et un indice : les mères ne finissent jamais leur phrase.
  - 39 s : le Wi-Fi est coupé.
  - 51-58 s : le compte à rebours.
  - 61-69 s : le retournement, à 86 % : « I wasn't the town's loser. I was the town's reason. »
  - 74 s : « So I did. For the town. »
- **Humour** : « Mr. Banks next door deadlifts his own mailbox. » / « It's 40 feet from my door. »
- **Série à vote** : épisode 1 à 1,06 M, épisode 2 à 533 k, Last Town à 395 k (1,1 jour). Les commentaires montent à 2,4-2,75 ‰ (10 fois la médiane du corpus), mais les partages restent à 1,2-1,6 ‰.
- **Fin** : vote dans 3 vidéos, ironie dans 1.
- **Meilleure ou moins bonne** : Chud (2,0 M) mêle satire et inversion de statut. Last Town (395 k) est une histoire de zombies de 109 s, avec un vote.

## 13. @ah.vraiment (français) : 5 vidéos, de 207 k à 1,45 M (médiane 0,44 M)

- **Concept et promesse** : satire sociale française. Soit le portrait-charge d'un type de personne (Didier, raciste qui s'ignore ; Mathieu, « pas gay » ; Laurence, islamophobe ; Jérémy, smicard qui défend les milliardaires), soit un faux tutoriel de couple. 52 à 68 s, 3,9 mots/s, plans de 1,5 s.
- **Accroche** : une **anaphore de déni** : « Didier n'est pas raciste. Mais avec les Asiatiques, c'est pas pareil. »
- **Structure (Didier, 63 s)** :
  - Six couplets « Didier n'est pas raciste. Mais… », à 0, 12, 18, 28, 37 et 46 s (un toutes les 9 s environ).
  - Chaque couplet = un comportement, puis un **contre-fait qui le ridiculise** (« Lin est née à Lyon. »).
  - Escalade du travers bénin à la faute grave : il change de trottoir pendant le Covid, alors que Lin a soigné sa mère.
  - 53-62 s : l'arroseur arrosé, au Japon, à 97 % : « Didier s'est vexé. Il a trouvé ça raciste. »
- **Humour** : « Didier écrit « ça va » avec un S. » / « Il a demandé une contre-expertise. » / « L'algorithme, lui, a compris. » / « Bon, je te dois 50 euros. »
- **Procédés récurrents** :
  - L'anaphore (6 ou 7 répétitions).
  - Des prénoms qui situent une génération (Didier, Laurence, Jérémy).
  - Des chiffres très français : 1 450 €, 12 € le 20 du mois, une Clio de 2004, le loto depuis 1997.
  - Un appel à s'abonner glissé dans le récit vers 40-45 s (3 vidéos sur 5).
- **Fin** : retournement ironique, ou punchline d'un tiers (la mère, le père, le patron), entre 90 et 99 %.
- **Commentaires et partages** : on reconnaît quelqu'un et on le tague (« c'est ton oncle »), d'où **20 à 57 ‰ de partages**. Le sujet clivant donne 0,4 à 0,9 ‰ de commentaires.
- **Meilleure ou moins bonne** :
  - Didier fait 1,45 M : un personnage, des contre-faits, et un retour de bâton final.
  - Conseils de couple fait 207 k : une liste « Étape 1… Étape 7 », sans personnage, à la 2ᵉ personne, avec une chute devinable.
  - Les 3 vidéos qui coupent le récit pour demander l'abonnement font 0,42 M de médiane, les 2 autres 0,87 et 1,45 M (n = 5, simple indice).

## 14. @krafz_films : 4 vidéos, de 0,6 M à 1,27 M (médiane 1,14 M)

- **Concept et promesse** : des histoires « In this town » d'émotion familiale (réincarnation en oiseau, larmes qui se changent en or), une romance légère, et un pastiche de shōnen (des yeux qui donnent des pouvoirs).
- **Accroche** : « In this town, when you cry, your tears turn into gold coins. Clink. »
- **Structure (Birds, 178 s, 832 mots, record du corpus)** :
  - 0-16 s : la règle et sa contrepartie (les souvenirs s'effacent).
  - 17 s : « I died a few years ago ».
  - 35-62 s : trois oiseaux qui ont **chacun un trait distinctif**, et ce sont des indices (le gris protège, la brune garde le plus gros morceau pour lui, la jaune tape trois fois).
  - 72-117 s : le retour à la maison.
  - 117-157 s : le retournement à 88 % (toute la famille est morte ; les oiseaux sont sa famille).
  - 163-176 s : l'envol.
- **Tears (158 s)** : une onomatopée qui revient 15 fois (« Clink »). Retournement à 54 %, puis un second mouvement (la dernière larme du père).
- **Humour** : rare : « the gray bird tried stealing an entire sandwich » / « Owen, this is the third time this week. »
- **Procédés récurrents** : une onomatopée-leitmotiv (Clink ; Tap, tap, tap), des indices portés par le caractère des personnages, un professeur qui revient (Mr. Carter).
- **Fin** : tragique dans 2 vidéos, heureuse dans 1, cliffhanger dans 1.
- **Meilleure ou moins bonne** : Birds fait 1,27 M. Eye Power fait 603 k : un cliché de shōnen (l'élu aux yeux bleus), des dialogues de classe génériques, et un suspense sans conclusion. Les 4 vidéos ont moins de 2,1 jours : classement provisoire.

## 15. @bonk_films3 : 4 vidéos, de 99 k à 1,26 M (médiane 0,45 M)

- **Concept et promesse** : le vocabulaire mème des ados (hypergamie, « mog », « looksmaxxing », l'escargot immortel) détourné en **fable tendre**. Légende fixe : « Follow for a new town every day ».
- **Accroche** : « all of the girls like only the same three boys. It's called hypergamy. »
- **Structure (Hypergamy, 103 s)** :
  - 0-16 s : la règle et le graphique d'Otis.
  - 16 s : « I'm the one at the bottom ».
  - 17-46 s : des preuves comiques, puis le paradoxe (« They are not even the top three. »).
  - 47-53 s : il traverse la place.
  - 54-73 s : **10 réponses en accéléré** (« Six, seven, eight, nine, hi. »).
  - 79-85 s : le retournement, à 80 % : « Only three boys had ever crossed the square. »
  - 86-100 s : rappel final (« June says it's called saying hi. »).
- **Humour** : « Kai still eats crayons. » / « I got one card, and it was from my mom. »
- **Procédés récurrents** : un ami théoricien (Otis), une enquête menée sous forme de série, un mème du moment retourné en morale.
- **Fin** : morale et rappel dans 1 vidéo, tragique avec boucle dans 1 (« I couldn't, so they chose me. »), fin tendre dans 2.
- **Commentaires et partages** :
  - Retourner un sujet clivant de la « manosphère » en morale donne **81 ‰ de partages** et 0,97 ‰ de commentaires.
  - La question en légende (« Mom or Dad: who would you pick? ») ne fait que 0,07 ‰ de commentaires.
- **Meilleure ou moins bonne** : Hypergamy fait 1,26 M. Mog (162 k en 1,6 jour) a des **phrases de 11,8 mots**, les plus longues du corpus, et 2,3 ‰ de partages. Snail est trop récente (0,8 jour).

## 16. @clipmemz : 1 vidéo, 1,18 M (55 s)

- Une mini-romance (« In this world, everyone gets one lie a day. ») racontée en 22 s de voix (73 mots). Retournement vers 20 s (« Good. Because I don't like you either. »). L'audio d'un anime (*Your Lie in April*) prend ensuite le relais : c'est un format « edit ».
- 68 ‰ de partages, 1,8 ‰ de commentaires.
- **Une seule vidéo : rien de généralisable**, sauf que le croisement avec un anime connu fait partager.

---

# 2. Synthèse transversale

## 2.1 Cinq gabarits de script réutilisables

Les temps sont calculés pour un débit de 4 mots/s, la médiane mesurée. Une phrase fait 6 mots en médiane.

### Gabarit A : « La règle tragique »

- **Modèles** : The Visit (14,5 M), Rumor (5,7 M), Birds (1,27 M).
- **Format** : 100 à 120 s, 400 à 480 mots, environ 65 phrases.

| Temps | Temps fort | Phrases et mots |
|---|---|---|
| 0-3 s | La règle (« Dans cette ville, quand… ») et une 2ᵉ phrase qui la nomme ou la chiffre | 2 phrases, 15 à 20 mots |
| 3-25 s | 4 à 6 sous-règles ou exemples, dont **l'interdit** (« Et il y a une seule règle. ») | 8 à 12 phrases, 60 à 90 mots |
| 25-35 s | Le héros et l'être cher (« J'ai 12 ans. Ma petite sœur en a 7. ») | 2 ou 3 phrases, 15 à 25 mots |
| 35-45 s | Le déclencheur | 1 ou 2 phrases |
| 45-80 s | L'escalade : **3 ou 4 détails étranges** qu'on verra et entendra (indices) | 20 à 25 phrases de 4 à 8 mots, 120 à 150 mots |
| 80-95 s (environ 80 %) | **Le retournement** en 2 phrases courtes (« Ce n'était pas sa visite. C'était la mienne. ») | 2 à 4 phrases, au plus 12 mots |
| 95-115 s | Les adieux : une réplique de l'autre personnage, le rappel d'un détail planté, une dernière image | 6 à 10 phrases, la dernière en 6 mots au plus |

### Gabarit B : « Le crush du lundi au vendredi »

- **Modèles** : Headphones (9,8 M), Scarf (1,9 M), Fake Sleep (1,2 M).
- **Format** : 60 à 100 s, 250 à 440 mots.

| Temps | Temps fort | Phrases et mots |
|---|---|---|
| 0-4 s | Le paradoxe (« Tous les matins, elle me dit qu'elle m'aime. Elle croit que je n'entends pas. ») | 2 phrases, 20 mots au plus |
| 4-20 s | Le portrait (« la plus belle fille du lycée, et la plus timide »), la raison absurde, **l'enjeu dit clairement** (« Si elle apprend que j'entends, elle arrêtera. ») | 5 à 7 phrases, 50 à 60 mots |
| 20-65 s | Du lundi au jeudi : 4 scènes de 10 à 12 s. Chaque jour, un gag et le gag qui revient (les baleines) | 40 à 50 mots par jour |
| 65-80 s (70 à 85 %) | Vendredi : l'aveu ou la récompense | 6 à 8 phrases |
| 80-95 s | Le retournement (elle savait / elle n'est plus là) et la **reprise exacte de la 1ʳᵉ phrase** | 3 à 6 phrases |

### Gabarit C : « Tout le monde X, sauf moi »

- **Modèles** : Burger (10,5 M), Doomscroll (3,2 M), Chud (2,0 M).
- **Format** : 60 à 90 s, 220 à 320 mots, 4 à 6 mots par phrase.

| Temps | Temps fort | Phrases et mots |
|---|---|---|
| 0-3 s | « Dans cette ville, tout le monde fait la fête. Sauf moi. » et le son signature | 1 ou 2 phrases, 10 mots |
| 3-12 s | 3 exemples, le 3ᵉ absurde (« une fois parce que quelqu'un avait trouvé un joli caillou ») | 3 phrases |
| 12-40 s | L'obsession du héros en rafales d'un à trois mots, et un gag répété (« Le chat va bien. Le chat est au chaud. ») | 20 à 30 phrases très courtes |
| 40-55 s (60 à 65 %) | L'échec ou le rebond (une seule question qui fait tout rater) | 4 à 6 phrases |
| 55-80 s | Le climax chiffré (400 personnes, une minute) | 6 à 10 phrases |
| 3 à 5 dernières secondes | La phrase d'accroche retournée, et le son signature | 2 phrases |

### Gabarit D : « Le simulateur / l'ascension »

- **Modèles** : Town-in-town (9,2 M), Chess (11,6 M), Crime (3,2 M).
- **Format** : 110 à 135 s, 400 à 500 mots.

| Temps | Temps fort | Phrases et mots |
|---|---|---|
| 0-6 s | La règle économique et une démonstration (« Regarde. Ding ! Plus 2 000 euros. ») | 3 ou 4 phrases |
| 6-20 s | « Je m'appelle X. » et un **barème en 4 questions-réponses** | 8 phrases, 40 mots |
| 20-45 s | La ville transformée : grand-mère, maire, voisin, en 4 ou 5 gags | 10 à 15 phrases |
| 45-55 s | « Et moi ? J'étais le plus nul de la ville. » et un animal ou objet minable avec un prénom (Kevin) | 4 phrases |
| 55-90 s | Le montage d'ascension : 4 ou 5 paliers chiffrés, chacun multiplié par 10 | 15 à 20 phrases |
| 90-110 s | Le boss ou l'épreuve finale, puis la victoire | 10 phrases |
| 110-130 s (environ 90 %) | **Une fausse fin, puis une menace plus grande** ou le 4ᵉ mur, et une coupe sèche | 5 à 8 phrases |

### Gabarit E : « Le portrait-charge » (format français)

- **Modèles** : Didier (1,45 M), Mathieu (0,87 M).
- **Format** : 50 à 65 s, 200 à 250 mots.

| Temps | Temps fort | Phrases et mots |
|---|---|---|
| 0-4 s | « [Prénom] n'est pas [X]. Mais… » et une nuance qui le trahit | 2 phrases, 12 mots |
| 4-50 s | 5 ou 6 couplets de 7 à 9 s : la formule, un comportement (1 phrase), un contre-fait (1 ou 2 phrases courtes). La gravité monte | 25 à 30 mots par couplet |
| — | Aucune demande d'abonnement au milieu (indice sur n = 5) | — |
| 50-62 s (environ 95 %) | La situation se retourne contre lui, ou un proche révèle tout (« Enfin, on attend depuis 15 ans. ») | 3 phrases, la dernière en 8 mots au plus |

Une **variante « vote »** existe (@dalestalez, @stickman Love Letter) : un gabarit A coupé avant le retournement, qui finit sur « 1 ou 2 ? Je ferai ce que la majorité choisit. ». Elle multiplie les commentaires par 4 à 10 mais fait peu de vues (rel 0,74) et de partages (1,5 ‰) : à garder pour fidéliser, pas pour percer.

## 2.2 Règles d'écriture mesurées sur les 67 vidéos

| Règle | Mesure (médiane, quartiles entre parenthèses) | Lien avec les vues |
|---|---|---|
| **Durée** | 109 s (66-141) | Médiane des vues selon la durée : moins de 60 s, 0,42 M (n = 11) ; 60-90 s, 1,13 M ; 90-120 s, **1,66 M** ; 120-150 s, 1,67 M ; plus de 150 s, 1,08 M. En vues relatives, 60-90 s (1,24) et 90-120 s (1,13) sont les meilleures tranches. |
| **Nombre de mots** | 438 (232-582) | Pas de lien net (rho = -0,12). |
| **Débit** | 4,07 mots/s (3,5-4,5). Les extrêmes : @nvl 2,6, @craftee 4,45 | Pas de lien (rho = -0,10). La comédie très courte ralentit pour laisser rire. |
| **Mots par phrase** | 6 (moyenne 6,6). **33 % des phrases font 4 mots ou moins**, seulement 3 % en font 15 ou plus | Lien faible : rho = -0,17 avec la part de phrases longues. La plus mauvaise de @bonk a 11,8 mots par phrase. |
| **Personne grammaticale** | 1ʳᵉ personne du singulier dans 58 vidéos sur 67 (87 %). 3ᵉ personne dans 8 (dont 4 en français, plus Karma, Lonelier, Shirt et Monkey). 2ᵉ personne dans 1 | Les 3 récits anglais à la 3ᵉ personne font 3 à 8,4 M (n faible) : ce sont des fables à duo, avec une morale. |
| **Temps des verbes** | La règle se dit **au présent** (43 % de formes au passé dans l'introduction), l'histoire **au passé** (85 % dans le corps). La bascule tombe à l'entrée du héros | @thedrizzleshow reste au présent du début à la fin. |
| **Accroche** | La 1ʳᵉ phrase finit à 2,7 s. Les 2 premières phrases font 17 mots (15-23) | — |
| **Entrée du héros** | 10 s (0-23). Dans les ouvertures « In this town » : 16 s et 65 mots | **Quart le plus performant** (vues relatives) : 9 s et 33 mots. **Quart le moins performant** : 17 s et 65 mots. |
| **Déclencheur** | à 30 % de la durée (19-40 %) | — |
| **Retournement principal** | **à 81 % de la voix** (71-89 %) | Quart le plus performant : **86 %**. Le moins performant : 76 %. rho = +0,30, la corrélation la plus forte après les partages. Les 5 retournements placés avant 60 % : rel 0,92. |
| **Nombre de rebondissements** | 1 retournement majeur, plus éventuellement une fausse fin juste avant | Les vidéos à deux retournements, ou à retournement compliqué, font moins bien (Watch, Knocks, Clay twin). |
| **Chute** | Dans les 5 dernières secondes, en une phrase courte (« Then she took off her hair. ») | — |
| **Rythme des plans** | Un changement de plan toutes les 1,7 s (1,5-2,2) | Pas de lien (rho = 0). Plans de plus de 4 s dans 3:33, Knocks et chez @nvl. |
| **Personnages nommés** | 2 (1-4), estimation automatique | Quart haut : 4 ; quart bas : 2. Au-delà de 8 (Wolves : 9), on se perd. |
| **Partages ‰** | 7,3 (2,5-26) | **Meilleur prédicteur** de la performance relative (rho = +0,41). Quart haut : 29 ‰, quart bas : 2,7 ‰. |
| **Ouverture « In this town / world »** | 49 vidéos sur 67 (73 %), médiane 1,19 M, rel 1,00 | C'est la **norme du genre, pas un avantage** en soi. |
| **Du lundi au vendredi** | 13 vidéos, médiane 1,83 M | Structure fiable pour la romance. |
| **Petite sœur** | 9 vidéos, médiane 1,27 M (rel 1,06). « Lily » revient dans 6 vidéos de 4 chaînes différentes | C'est le moteur émotionnel le plus copié. |

## 2.3 Types d'accroche, classés par médiane des vues

| Type d'accroche | Exemple (15 mots au plus) | n | Médiane des vues | Médiane rel | Partages ‰ |
|---|---|---|---|---|---|
| **Règle + « sauf moi »** | « everybody is out partying, except me. » | 4 | **3,75 M** | **1,83** | **49** |
| Paradoxe intime (je + crush/secret) | « She thinks I can't hear her because of my headphones. » | 7 | 1,21 M | 1,00 | 5,6 |
| Règle du monde seule | « when someone dies, they get one more day. » | 45 | 1,18 M | 0,99 | 4,3 |
| Annonce choc, en pleine action | « Someone started a rumor that I'm dead. » | 5 | 0,96 M | 1,20 | 8,2 |
| Question (n = 1) | « Could a monkey survive hitting a blinky on a penjamin? » | 1 | 0,95 M | 0,64 | 53 |
| Portrait anaphore (français) | « Didier n'est pas raciste. Mais… » | 3 | 0,87 M | **1,99** | 29 |
| Adresse directe ou tutoriel (français) | « Tu veux rendre ta femme folle de toi ? » | 2 | 0,32 M | 0,72 | 38 |

À retenir :

- L'accroche « sauf moi » met tout de suite le narrateur en opposition avec son monde, et c'est la seule à cumuler vues et partages (n faible).
- Avec une règle seule, ce qui fait la différence se joue **à la 2ᵉ phrase** : un nom (« We call it the visit »), un délai (« Exactly 24 hours later »), un chiffre (« Most guys are a 5 »), une démonstration (« Watch this ») ou la récursion.
- Les règles purement descriptives plafonnent : « In this world, there are four kingdoms » fait 126 k, l'aura 15 k.

## 2.4 Types de fin, classés par médiane des vues

Une vidéo peut avoir plusieurs étiquettes.

| Type de fin | n | Médiane des vues | Médiane rel | Partages ‰ | Comm ‰ | Exemple |
|---|---|---|---|---|---|---|
| Fausse fin puis coup final | 2 | 6,81 M | **8,4** | 29 | 0,32 | « He had glued it. » ; « Now let's crack those toes. » |
| 4ᵉ mur et question au spectateur | 1 | 9,25 M | 2,8 | 23 | 0,40 | « Have you ever checked your basement? » |
| Morale | 4 | 3,37 M | 1,35 | 13 | 0,36 | « Not to dodge karma. To feel it. » |
| Ironie (le héros cause son propre malheur) | 5 | 2,00 M | **2,5** | 20 | 0,44 | « Didier s'est vexé. Il a trouvé ça raciste. » |
| Cliffhanger, menace plus grande | 7 | 3,38 M | 0,98 | **2,2** | 0,10 | « something very, very big was waiting… » |
| Punchline | 15 | 1,20 M | 1,14 | **41** | 0,52 | « Please don't do the math. » |
| Rappel de la 1ʳᵉ phrase (callback) | 17 | 1,26 M | 1,00 | 13 | 0,39 | « Come on, slowpoke. Go. » |
| Tragique (mort, sacrifice) | 13 | 1,09 M | 1,20 | 7 | 0,33 | « Her gravestone has a little whale on it. » |
| Boucle vers le début | 3 | 1,07 M | 1,64 | 2 | 0,07 | « I still walk to school every morning in my headphones. » |
| Vote A/B, « partie 2 » | 4 | 0,80 M | 0,74 | 1,5 | **1,43** | « 1 or 2? Whatever most of you pick. » |
| **Fin heureuse sans piquant** | 13 | 0,87 M | **0,65** | 5,6 | 0,26 | « She smiled and said, keep it. » |
| Appel explicite à commenter | 1 | 0,07 M | 0,53 | 2,4 | 0,10 | « Comment what my baby sister should learn next. » |

À retenir :

- **La fin heureuse et sage est la plus mauvaise catégorie** (rel 0,65 sur 13 vidéos).
- Quand une fin heureuse marche, elle porte une pointe : rappel, ironie, ou morale qui renverse le point de vue.
- Le cliffhanger garde les vues mais fait peu partager.
- Le vote fait commenter, pas partager.

## 2.5 Thèmes récurrents (au moins 2 vidéos)

| Thème | n | Médiane des vues | Médiane rel | Partages ‰ | Remarque |
|---|---|---|---|---|---|
| Fête contre travail (grindset) | 2 | 7,39 M | 1,97 | 49 | Une seule chaîne (n faible) |
| Progression et argent (« simulateur ») | 3 et 7 | 3,24 M et 2,17 M | 0,98 | 5 | Fait de bonnes vues avec un public jeune, mais peu de partages |
| École | 6 | 2,15 M | 1,11 | 13 | — |
| **Sexe / sous-entendu** | 5 | 2,03 M | **2,01** | **50** | Le plus partagé, et le plus risqué (modération, image de la chaîne) |
| Mort | 8 | 1,23 M | 1,38 | 10 | — |
| Romance de lycée | 17 | 1,20 M | 1,00 | 5,7 | Le thème le plus fréquent. Il ne marche qu'avec une chute (DIH, Headphones) |
| **Sacrifice** | 4 | 0,96 M | **1,60** | 18 | Les partages viennent de la tristesse |
| Fratrie | 15 | 0,95 M | 0,76 | 4,6 | Partout en toile de fond, rarement suffisant seul |
| Horreur | 13 | 0,95 M | 0,76 | 2,2 | Bonne rétention, très peu de partages |
| Mème internet (mog, gooning, chud, hypergamie…) | 7 | 0,95 M | 0,64 | 26 | Ça partage beaucoup quand le mème est retourné en morale (Hypergamy 81 ‰) |
| Satire sociale (français) | 5 | 0,44 M | 1,00 | 29 | Petite chaîne |
| Pouvoir corrompu (le maire) | 3 | 0,95 M | 0,45 | 4 | Le maire coupable est un cliché qui ne porte plus |
| Parents | 11 | 0,39 M | 0,96 | 2,3 | — |

## 2.6 Déclencheurs d'interaction

| Déclencheur | n | Médiane rel | Partages ‰ | Comm ‰ | Exemples tirés des fichiers |
|---|---|---|---|---|---|
| **Non-dit** (le spectateur conclut seul) | 4 | **3,70** | 39 | 0,34 | La tombe à la baleine (21 k commentaires) ; « Then she took off her hair. » ; « Please don't do the math. » ; « You can guess which. » |
| **Fausse fin** | 8 | 2,43 | 9 | 0,21 | « It's over! It's finally over! » puis des monstres tombent du ciel ; « I was the richest… » puis une carotte géante ; « It worked. » puis il s'efface |
| Identification (« c'est moi » / « c'est mon oncle ») | 9 | 1,99 | 29 | 0,44 | Doomscroll (« I have seen it from nine angles »), Didier, Hypergamy |
| **Réplique répétable** | 13 | 1,50 | 29 | 0,44 | « by the way » ; « Ha, ha, ha » ; « n'est pas X, mais » ; « Lily? Lily? Lily? » ; « Clink » ; les pommes de terre |
| Sujet clivant | 6 | 1,50 | 39 | **0,72** | Racisme ordinaire, homophobie refoulée, hypergamie |
| **Double sens** | 7 | 1,36 | **50** | 0,26 | « you get cracked » ; « Princess is a hamster » ; « pee-pee size » |
| Énigme ou calcul | 2 | 1,23 | 17 | 0,30 | « I noticed three things » ; « They're centimeters. » |
| Tristesse | 13 | 1,21 | 10 | 0,35 | The Visit (33 ‰), Karma, Birds |
| Indices plantés | 21 | 1,00 | 4 | 0,22 | Miroirs couverts, empreintes, main gauche, « little furnace ». Nécessaires pour que le retournement soit crédible, mais ils ne font pas partager à eux seuls |
| 4ᵉ mur | 3 | 0,86 | 23 | 0,43 | « And behind it, a face. Yours. » ; « You told me to climb out the window. » |
| Vote A/B ou 1/2 | 4 | 0,74 | 1,5 | **1,43** | « Comment A or B. » ; « Whatever most of you pick. That's what I'll do. » |
| Appel à s'abonner dans le récit | 3 | 0,97 | 26 | 0,82 | « abonne-toi à Ah vraiment ! » (n faible) |
| Question en légende | 2 | 1,00 | 2 | 0,04 | « Mom or Dad: who would you pick? » : ça n'a rien produit |
| Appel explicite à commenter | 1 | 0,53 | 2 | 0,10 | 7 commentaires |

À retenir :

- **Ce qui fait partager** : le double sens, l'identification, la réplique répétable, le non-dit.
- **Ce qui fait commenter** : le vote, le sujet clivant, le non-dit (Headphones : 2,1 ‰, record du corpus).
- **Ce qui ne marche pas** : demander directement de commenter.

## 2.7 Ce qui marche en français, et ce qui passe d'une culture à l'autre

**Ce que montre @ah.vraiment**, la seule chaîne française (5 vidéos, donc à prendre avec prudence) :

- Le **portrait-charge d'un type social français** reconnaissable fait le mieux : Didier 1,45 M, Mathieu 0,87 M. Il marche grâce à :
  - un prénom générationnel ;
  - une anaphore de déni ;
  - des contre-faits précis et très locaux (« né à Lyon », 1 450 €, une Clio de 2004, le loto depuis 1997) ;
  - une chute qui retourne la situation contre le personnage.
- Les partages sont très élevés (20 à 57 ‰) : on tague quelqu'un qu'on connaît.
- **Ce qui marche moins** :
  - le faux tutoriel à la 2ᵉ personne, sans personnage (207 k) ;
  - le monologue politique (Jérémy, 425 k) ;
  - l'appel à s'abonner en plein milieu (indice).
- Aucune chaîne française du corpus ne fait d'histoire « In this town » narrative. **C'est un créneau libre**, mais rien ici ne prouve qu'il marche en français.

**Ce qui passe tel quel** (le ressort est universel) :

- La règle du monde et ses conséquences logiques (mort, karma, mots comptés, larmes en or).
- La petite sœur sacrifiée, le crush du lundi au vendredi.
- Le héros nul qui devient le meilleur.
- La fausse fin, le non-dit, la réplique répétable.
- Le 4ᵉ mur (« ne swipe pas »).

**Ce qui passe en l'adaptant** :

- *Prom*, *Year 7*, les numéros de classe, le *mailman*, la *snow day* : remplacer par le lycée, la 6ᵉ, le bac, le facteur, le car scolaire.
- Les dollars : passer aux euros, avec des montants français crédibles (SMIC, RSA, loyer).
- *Bun Town* : un fast-food reconnaissable mais inventé.
- Les prénoms anglo-saxons. « Kevin », déjà utilisé comme prénom comique par @goopie, est en plus connoté en France : c'est un bonus.

**Ce qui passe mal ou est risqué** :

- **L'argot de niche américain**, qui ne se traduit pas : *penjamin*, *carts*, *gooning*, *chud*.
  - En France, « aura », « mewing », « looksmaxxing », « hypergamie » et « mog » sont connus des 13-20 ans.
  - « locked in » et le « grindset » se comprennent.
- **Le sous-entendu sexuel** (DIH, pee-pee size) : très partagé en anglais, mais plus exposé en français, à la fois à la modération TikTok et au risque d'image. La chute de DIH peut se lire comme transphobe : à ne pas reprendre.
- Les sujets identitaires (racisme, religion, orientation) ne marchent que si l'on se moque **du personnage qui a le préjugé**. Jamais de la cible.

---

# 3. Dix règles d'écriture prioritaires pour nos scripts

1. **Viser 75 à 110 s et 300 à 450 mots, à environ 4 mots/s.** C'est la tranche de 60 à 120 s qui a la meilleure médiane (1,13 à 1,66 M). Une comédie à chute unique peut descendre à 45 à 60 s, mais alors à 2,6-3 mots/s, avec des pauses pour rire.
2. **Poser la règle en une phrase de 15 mots au plus, finie avant 3 s, puis la préciser à la 2ᵉ phrase** par un nom, un délai, un chiffre ou une démonstration (« Regarde. »). Deux phrases de 17 mots au total.
3. **Mettre le narrateur en opposition avec son monde dès la 1ʳᵉ phrase** quand c'est possible : « Tout le monde X. Sauf moi. » (3,75 M de médiane), ou un paradoxe intime (« Elle croit que je n'entends pas. »).
4. **Faire entrer le héros avant 10 s et 35 mots.** Au plus 4 exemples de la règle, dont 1 absurde et 1 interdit. Les vidéos qui performent le mieux présentent le héros à 9 s, les moins bonnes à 17 s.
5. **Écrire court : 6 mots par phrase en médiane, au moins un tiers de phrases de 4 mots ou moins, aucune phrase de plus de 15 mots.** Narration à la 1ʳᵉ personne : la règle au présent, l'histoire au passé. Au plus 4 personnages nommés.
6. **Un seul retournement majeur, placé entre 80 et 90 % de la durée et dit en 2 phrases courtes** (« Ce n'était pas sa visite. C'était la mienne. »). Le précéder d'une fausse victoire. Ne jamais le placer avant 60 %, ni l'empiler avec un second.
7. **Planter 3 indices visibles et entendus avant 60 %**, que le retournement réinterprète tous. Ils doivent être assez discrets pour qu'on ne devine pas la fin (Wolves l'a prouvé à ses dépens).
8. **Finir sur une phrase de 8 mots au plus, dans les 3 dernières secondes, qui pique** : ironie, punchline, non-dit, ou rappel de la 1ʳᵉ phrase. Jamais de fin heureuse et sage : c'est la plus mauvaise catégorie (rel 0,65 sur 13 vidéos).
9. **Prévoir un déclencheur de partage par script** : une réplique répétable qui revient au moins 3 fois, un double sens, ou un non-dit que le spectateur reconstitue. Ne jamais demander « commente » : ça a donné 7 commentaires. Réserver le vote 1/2 aux séries déjà installées : il multiplie les commentaires par 4, mais les vues tombent à 0,74.
10. **Construire une série reconnaissable**, comme @thedrizzleshow (3 épisodes à 3,2-10,5 M, et une vidéo à 0,55 M dès qu'il sort du format) : même phrase d'ouverture, même son ou réplique signature, un personnage récurrent (petite sœur, Kevin, la « nan »), une ville partagée d'un épisode à l'autre. En français, s'ancrer dans des types sociaux et des chiffres locaux (prénoms générationnels, euros, lycée), et se moquer du personnage qui a le préjugé, jamais de sa cible.
