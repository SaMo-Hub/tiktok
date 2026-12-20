# Production automatique — « À toi de choisir »

Lu par les sessions `claude -p` de `outils/production/production_quotidienne.py` (5 h, 2 épisodes par jour).
Les règles du `CLAUDE.md` de la chaîne s'appliquent ; ce fichier dit comment produire **seul** un épisode de feuilleton.

## Titre

Le titre imposé nomme la série et l'épisode (« Le sac · épisode 3 », « Zone rouge · épisode 3 »). **Le numéro est indicatif** :
tu produis toujours **l'épisode qui suit le dernier épisode de cette série présent dans `episodes/`** (le `meta.json` donne `serie` et
`episode`). Un titre « Nouvelle série · … » ouvre une nouvelle série (voir plus bas).

### 1. Le vote de l'épisode précédent

1. Trouve l'épisode précédent de la série (dernier dossier dont `meta.serie` est la série du titre).
2. S'il n'est **pas encore publié** (`publication.statut` différent de « publiée ») : ne produis rien. Crée quand même un dossier
   `<date>-<n>-<serie>-attente` avec un `meta.json` `"pret_a_publier": false`, `"blocage": "épisode précédent pas encore publié : vote impossible"`.
3. Sinon, compte le vote : `python3 pipeline/votes.py episodes/<précédent>`. Il écrit `vote_resultat` dans le `meta.json` du précédent
   (gagnant, %, `phrase`). Si le lien manque ou que l'API ne répond pas après les essais du script : prends `vote.si_egalite`
   et écris toi-même `vote_resultat` avec `"regle": "non compté : <raison>"` et `"phrase": "Vous avez choisi <MOT>."`.
4. **Le gagnant est la loi** : l'épisode raconte ce choix-là et ses conséquences, même s'il casse ce que tu aurais préféré.

### 2. Écrire l'épisode (skill `narration-virale`, grille ≥ 17/20)

- Lis d'abord `series/<serie>.md` (la bible : personnages, faits déjà utilisés, fils ouverts, journal des épisodes).
- **Première phrase = la conséquence du vote**, en action, moins de 2 s (« Tu as menti. Il a souri. »). Jamais de « Bonjour », jamais
  de résumé long : un spectateur qui arrive par cet épisode doit comprendre en 5 s (une phrase de rappel au plus).
- Une **escalade** de 6 à 9 temps, mais / donc, une relance toutes les 8-10 s ; **un vrai fait français** au moins (carte
  `CarteChiffre`, chapitres numérotés), **deux sources** notées dans `script.md` et `commentaire_sources` ; un calcul se signale comme calcul.
- Les jauges de la série bougent aux moments forts (valeurs reprises de l'épisode précédent, notées dans la bible).
- **Fin = nouveau vote** : une question, deux mots à commenter, chacun avec son enjeu en une phrase (« *Avouer*, c'est perdre deux
  millions. »), puis « Écris ton choix en commentaire. La majorité écrit l'épisode N. ». Les deux options doivent être **jouables**
  et mener à des épisodes intéressants. Varie la forme d'un épisode à l'autre (dilemme moral, fuite/cachette, confiance en
  quelqu'un, sacrifice).
- 200 à 260 mots dits (voix Max ≈ 3,1 mots/s) : 65 à 90 s de vidéo. Nombres écrits `*[1 000 €](mille euros)*` (étoiles autour
  du crochet seulement).
- Ton : suspense et humour pince-sans-rire ; « Zone rouge » reste **cartoon, jamais gore** (pas de sang, pas de morsure montrée,
  pas de mort à l'écran) ; « Le sac » ne donne **aucun mode d'emploi** réel de blanchiment ou de fraude (les faits montrent
  pourquoi ça ne marche pas : contrôles, seuils, peines).

### 3. Fabriquer

Depuis le dossier de la chaîne ; dossier de l'épisode `episodes/<AAAA-MM-JJ>-<1 pour le-sac | 2 pour zone-rouge>-<serie>-e<NN>`
(le 1 et le 2 gardent « Le sac » à 7 h 30 et « Zone rouge » à 19 h) :

1. `script.md` (bloc de code = le texte dit, `# titre de bloc` pour les temps ; sous le bloc : écran de vote, couverture, sources).
2. Voix : `pipeline/.venv/bin/python pipeline/tts_edge.py episodes/<dossier>`, puis
   `python3 ~/.claude/skills/narration-virale/scripts/minutage.py episodes/<dossier>` ; corrige si l'accroche ou la durée sont en alerte.
3. Composition `remotion/src/episodes/<Serie>E<NN>.tsx` sur le modèle de l'épisode précédent (`SacE01.tsx`, `ZoneRougeE01.tsx`) :
   plans ancrés sur les mots (`A.debut(n)`, `A.mot(n, "mot")`), `Hud` avec `jaugeA`, `SousTitres`, `BandeSonCompose`, plan final
   « couverture » de 0,4 s + `…Couverture` (titre `TitreCouverture` : « ÉPISODE N » + titre court). Réutilise et enrichis les
   décors/personnages de la série (`src/decors`, `src/persos`) ; un nouveau personnage récurrent va dans `src/persos/` et dans la bible.
   Déclare les deux compositions dans `src/Root.tsx`, puis `../../../node_modules/.bin/tsc --noEmit -p .` dans `remotion/`.
4. Planche : `cd remotion && node scripts/planche.mjs <Compo> ../episodes/<dossier>/planche.png --toutes 2.5 --colonnes 7 --largeur 300`,
   relue image par image (texte coupé, superposition HUD / sous-titres / carte, personnage hors cadre, plan vide).
5. Musique : `musique.json` écrit avec `pipeline/feuille_musique.py` (`Ancres`, `duree_video()`), ambiances de la série
   (Le sac : tension, enquete, revelation ; Zone rouge : tension, enquete, regle, comique, revelation ; une `sirene` `fr`, des `toc`…),
   puis `pipeline/.venv/bin/python pipeline/musique/compose.py episodes/<dossier>`.
6. Rendu : `cd remotion && ../../../node_modules/.bin/remotion render src/index.ts <Compo> ../episodes/<dossier>/brut.mp4`
   (relancer une fois si Chrome échoue au lancement), puis `python3 pipeline/finaliser.py episodes/<dossier> --duree-max 95`.
   Extrais 6 images du `render.mp4` (ffmpeg) et relis-les.
7. Supprime `ecoute.mp3`, `brut.mp4` éventuel et les `.cache` de rendu ; garde `render.mp4`, la voix, la musique, les json.

### 4. meta.json

`titre`, `serie` (`le-sac` | `zone-rouge`), `episode`, `composition`, `duree_s`, `couverture` : `{"image_s": <durée − 0,2>, "texte": "ÉPISODE N · …"}`,
`vote` : `{"options": [A, B], "synonymes": {…}, "si_egalite": <l'option la plus porteuse>, "minimum": 20}`,
`texte_tiktok` = **la `phrase` du vote précédent** + une phrase d'accroche + « Nouveau ? Commence par l'épisode 1 (épinglé). » +
la question du vote + 3 à 5 hashtags (`#atoidechoisir` + `#lesac` ou `#zonerouge` + 1 ou 2 larges) ; `commentaire_sources` (« Histoire
fictive. » à la fin), `etiquette_ia: false`, `statut`, `publication: null`, `pret_a_publier` selon la QA.

### 5. La bible

Ajoute à `series/<serie>.md`, section « Journal » : date, dossier, résultat du vote reçu, résumé en 3 lignes, jauges en fin
d'épisode, fait utilisé (+ sources), question posée et options, fils ouverts. C'est la mémoire des épisodes suivants.

### Fin de saison et nouvelle série

Une saison dure **8 épisodes** (les références : l'épisode 1 fait l'essentiel des vues, au-delà de 10 plus personne). L'épisode 8
est une **finale** : vraie chute, sans vote de suite, qui annonce « Nouvelle série demain ». Le titre suivant de ce créneau sera
« Nouvelle série · <nom> » : un **nouvel épisode 1 autonome**, accroche la plus forte possible (règle de la première vidéo :
≥ 18/20), nouvelle bible dans `series/`, nouveaux décors si besoin, même héros « Toi ».

## Nouveaux titres

Ajoute les épisodes suivants des deux séries **en alternance** (« Le sac · épisode N », « Zone rouge · épisode N »), en reprenant
la numérotation après le plus grand numéro déjà présent dans la liste pour chaque série, angle = « suite du vote de l'épisode N−1 ».
Une série qui a atteint son épisode 8 est remplacée, à son tour d'alternance, par « Nouvelle série · <nom provisoire> » avec un
angle en une phrase : une situation à la 2ᵉ personne, un fantasme ou un danger universel, compréhensible en 2 s, où un vrai
chiffre français peut entrer (ex. « Tu reçois un héritage d'un inconnu », « Ton immeuble est coupé du monde par la neige »).
Jamais d'histoire reprise d'un autre créateur.
