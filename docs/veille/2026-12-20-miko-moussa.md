# Veille du 20/12/2026 : Miko (thèmes, scripts, intros) et Moussa City (style)

Demande de Sacha : étudier **mikorobloxx** pour ses thèmes, ses scripts et surtout ses intros, et **cityofmoussa** pour son style. Ce sont les deux comptes français les plus présents dans ses favoris TikTok récents.

Méthode : statistiques publiques de toutes leurs vidéos (`fetch_videos.py`). Ensuite, 16 vidéos de Miko et 7 de Moussa téléchargées, transcrites et découpées en planches (`analyse_videos.py`), puis supprimées. On garde les transcriptions, les coupes, le son et les planches dans `miko-2026-12-20/` et `moussa-2026-12-20/`.

## Miko (@mikorobloxx) : 100 k abonnés, 120 vidéos, en français

### Le tournant : passer de 40 s à 2 min 15

| Période | Vidéos | Vues médianes | Durée médiane | Likes ‰ |
|---|---|---|---|---|
| Septembre à octobre | 51 | **29 k** | 41 s | 81 |
| Depuis le 03/11 | 69 | **355 k** | 136 s | 143 |

Même compte, même style d'image : les vues médianes ont été **multipliées par 12** quand il est passé à des histoires complètes de 2 min à 2 min 30. Ses 15 meilleures vidéos (de 700 k à 1,7 M) durent toutes entre 121 et 147 s, sauf une à 74 s.

Il publie environ une vidéo par jour. Le titre est la règle du monde (« Ne Vous Excusez Surtout Pas », « Mes Yeux Sont Devenus Noirs »), suivi d'un émoji, avec seulement `#robloxstories #roblox`.

### Il traduit des histoires anglaises

Les scripts gardent des traces américaines : « le 4 juillet », « le parc de trampoline », des prénoms comme Josh, Kai, Sam, Naila ou « Monsieur Jack ». Ses histoires sont donc, très probablement, des vidéos anglaises du format « In this town… » traduites et revoicées. **C'est exactement la méthode que Sacha veut automatiser**, et elle a fait passer ce compte à 100 k en 7 semaines.

### L'intro (les 20 premières secondes) : toujours le même moule

1. **0 à 3 s : la règle du monde en une phrase**, toujours « Dans cette ville, … » ou « Dans ce monde, … », avec une menace de mort dans la même phrase :
   - « Dans ce monde, si tu te coupes les cheveux, tu meurs. »
   - « Dans cette ville, une fois par an, un enfant doit affronter un monstre dans un jeu. »
   - « Dans ce monde, quand vous mourez, vous devenez ce qui vous a tué. »
2. **3 à 15 s : les règles précises, en 3 à 5 phrases très courtes**, souvent chiffrées ou en liste (« Doré signifie pur. Bleu signifie loyal. Rouge signifie meurtrier. »). On voit comment la ville vit avec : « Alors ici, personne ne se touche. Les poignées de main sont interdites. »
3. **Dans les 10 premières secondes, le narrateur se met dans l'histoire** (« Cette année, c'est mon tour. », « Et moi, je n'ai jamais menti de toute ma vie. »), souvent avec un proche en jeu : le père, la mère, le meilleur ami.
4. **Vers 15 à 18 s, une phrase charnière lance l'histoire** : « Jusqu'à cette nuit où… », « Tout a commencé l'été de mes douze ans. », « Voilà pourquoi je ne laissais personne s'approcher, jusqu'au premier jour de l'été. »

Aucune intro ne commence par une question, un « abonne-toi » ou un résumé : la règle tombe dès le premier mot.

### Le corps et la fin

- **Toujours à la première personne, toujours un enfant** (10 à 12 ans), dans un village ou une petite ville. Les adultes font peur ou mentent ; le danger est un monstre, la mort ou la règle elle-même.
- **Les exemples d'abord** : avant l'action, 2 ou 3 exemples de la règle appliquée à d'autres (Josh a choisi cache-cache, Léa l'orthographe…). C'est drôle et ça fait monter la peur.
- **Un objet planté tôt sert à la fin** : le miroir de grand-mère sous un drap, la radio de maman, la télécommande de papa.
- **La chute retourne la règle** et la redit souvent mot pour mot dans la dernière phrase : « Le monstre n'a toujours pas perdu. Cela fait juste 3 ans qu'il essaie de gagner. » ; « Pour une fois, je disais la vérité. » ; « Les anciens avaient raison, le sol nous emporte. »
- **Le ton** : horreur pour enfants, ou émotion (amour, sacrifice d'un parent). Beaucoup de fins tristes ou glaçantes, quelques fins heureuses.
- **Le rythme** : 4,3 mots par seconde, phrases de 1 à 3 s, une coupe d'image toutes les 1,5 à 2,5 s.

### Ses thèmes (les 15 meilleures)

Le jeu contre le monstre (1,7 M), l'un d'entre nous n'est pas humain (1,4 M), le seul humain (1,4 M), se couper les cheveux c'est mourir (1,1 M), ne pas toucher le sol (1,1 M), les yeux de la couleur du cœur (1 M), les morts deviennent ce qui les a tués (956 k), on rétrécit quand on ment (934 k), ne jamais dire pardon (921 k), le jeu de l'ombre (913 k), la question (888 k), la ville parfaite (803 k), à minuit quelqu'un devient un monstre (773 k), ne les laissez jamais entrer (708 k), s'il te manque une patte tu meurs (703 k).

On y retrouve trois familles :
- **Le monstre caché parmi nous** (pas humain, seul humain, monstre à minuit, ne les laissez pas entrer) ;
- **Une règle de mort liée au corps** (cheveux, sol, pardon, patte, ombre, mensonge) ;
- **Le jeu ou le vote mortel** (le jeu, la question, pile ou face).

### Son image

C'est du Roblox filmé (village de type Brookhaven, avatars du catalogue), avec un monstre noir aux yeux blancs et au grand sourire, et des cartons de texte (« Les trois règles »). Les sous-titres sont blancs et gras, un mot à la fois, au centre. La première image est un mouvement flou de transition.

## Moussa City (@cityofmoussa) : 77,6 k abonnés en moins d'un mois

Le compte a démarré le 24/11 et publié 77 vidéos, 3 à 6 par jour. Vues médianes : 68 k ; meilleures : 1,4 M, 1,1 M, 1 M, 1 M. Durée médiane : 113 s.

### Son style

- **Ce n'est pas du Roblox : c'est de la 3D faite maison, très proche de notre approche Three.js.** Personnages à tête cubique arrondie, visages simples (deux points, sourcils, joues roses), pulls en maille texturée. Des rues parisiennes pastel : boulangerie, immeubles haussmanniens, arbres orange. Tout est très coloré et lumineux, comme un jouet.
- **Pour les histoires de pouvoirs** (Bankai, ninjas, souffles) : un autre décor plus plat, façon anime (village japonais blanc, ombres franches), avec de gros effets rouges et noirs.
- **Un héros récurrent, Moussa**, un garçon noir au pull vert floqué du numéro 10, présent dans presque toutes les vidéos. Ses répliques reviennent d'une vidéo à l'autre : « Enfin, presque. Tiens, [insulte], garde la monnaie. »
- **L'humour de rue français et les mèmes** : on paie avec des insultes, interdit d'être un « Flocko », tout le monde est « d'humeur rococo », bloqué en 2018, bar mitzvah, le rap. Les règles partent souvent d'un mème ou d'un son tendance.
- **Le son compte beaucoup** : une musique ou un son de mème très fort, souvent aussi fort que la voix (l'écart descend à 0 dB sur « rococo »), et des bruitages toutes les 2 à 3 s.
- **Une voix lente** : 2 à 3 mots par seconde, deux fois moins vite que Miko. Les images et les sons portent l'histoire.
- **Les intros** suivent le même moule que Miko (« Dans cette ville, [règle]. »), mais les exemples sont des gags rapides (« Connard, 10 euros. Bâtard, 50. »). La chute est souvent une petite morale (« Parfois, il vaut mieux être original que copier bêtement. »).

## Ce qu'on en retient pour nous

1. **Les vidéos de 2 min à 2 min 30 sont le format gagnant en français** : 12 fois plus de vues chez Miko qu'en 40 s. C'est aussi le format de nos meilleurs modèles anglais.
2. **Le moule d'intro de Miko est à suivre presque à la lettre** : la règle et la mort en une phrase, 3 à 5 règles courtes, « et moi… » avant 10 s, « jusqu'au jour où… » vers 15 s. Pas de question, pas d'appel à s'abonner.
3. **La méthode de Sacha est validée par Miko** : traduire et réécrire les vidéos anglaises enregistrées a fait passer son compte de 0 à 100 k. Notre écart : réécrire l'histoire et la chute, pas seulement traduire (règle 5 sur l'originalité).
4. **Le style de Moussa montre qu'une 3D faite maison, colorée et lumineuse, avec un héros récurrent, bat le Roblox filmé en vitesse de croissance** (77 k en 26 jours). C'est notre direction t4, en plus coloré et plus « jouet ».
5. **Deux registres à ne pas mélanger** : Miko, c'est l'horreur et l'émotion (Anime Cube et histoires de pouvoirs) ; Moussa, c'est la comédie de rue et les mèmes (Ville absurde). Pour éviter que Ville absurde se ressemble, on peut varier comme eux : un héros récurrent, mais une règle et des seconds rôles neufs à chaque vidéo.
