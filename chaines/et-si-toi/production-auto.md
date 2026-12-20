# Production automatique — Et si toi

Lu par `outils/production/production_quotidienne.py`, qui lance chaque matin une session sans surveillance par épisode. La production est déjà autonome sur cette chaîne (CLAUDE.md, « Production autonome ») : ce fichier ne fait que fixer les choix qu'une session interactive aurait posés à Sacha.

## Titre

Le titre de l'épisode est imposé par le script, pris dans `idees/liste-videos.md` (ne pas modifier cette liste). Pas deux épisodes de suite sur le même ressort visuel : regarder les derniers dossiers d'`episodes/` pour varier l'ouverture et les décors.

## Nouveaux titres

- Toujours la forme « Et si tu… ? » (pouvoir, don, règle du monde qui change), à la 2ᵉ personne, une question qui donne envie de savoir **le prix à payer**.
- **Priorité aux règles branchées sur un geste ou une situation que tout le monde vit** (02/11/2026) : un pas, une minute de retard, un message laissé en vu, le réveil, la batterie du téléphone, un mensonge. Le spectateur doit s'y reconnaître et penser à quelqu'un à qui envoyer la vidéo (« c'est toi »). C'est le ressort de « Et si chaque pas te rapportait un euro ? », la seule vidéo de la chaîne avec de vrais partages (19 300 vues contre ~1 000 de médiane). Les pouvoirs imaginaires sans prise sur le quotidien (téléportation, QI) : un titre sur trois au plus.
- S'inspirer de ce qui marche (`references/ifverse-titres.md`, `references/ifinity-titres.md`, triés par vues) en adaptant, jamais en traduisant mot à mot.
- Des pouvoirs concrets, visuels et faciles à montrer en stickman (argent, temps, corps, relations, travail, école), chacun avec un retournement possible.
- Un ressort par titre : pas deux titres sur le temps, le sommeil ou l'argent de suite.
- L'angle (une phrase) donne le prix ou le retournement prévu, et la situation vécue où l'on se reconnaît.

## Fabrication

- **Narration** (skill `narration-virale`, ajouté le 02/11/2026) : lire `~/.claude/skills/narration-virale/SKILL.md` et l'appliquer au script **avant la voix** (test de l'idée, accroche, relances, chute et fin, emballage), puis passer sa grille de relecture : 16/20 au moins, sinon réécrire. Après la voix, `python3 ~/.claude/skills/narration-virale/scripts/minutage.py episodes/<dossier>` : corriger toute alerte sur l'accroche ou la durée avant de lancer les plans. Les règles de ce fichier, du `STYLE.md` et du `CLAUDE.md` priment en cas de conflit.
- Suivre le pipeline du CLAUDE.md d'une traite : `script.md` → `scenes.json` → voix (`pipeline/tts.py` : narration en voix commune Max via `outils/voix/`, repli automatique sur edge-tts Henri +5 % ; répliques de personnages toujours en edge-tts ; la synthèse Max prend plusieurs minutes, c'est normal) → plans → planche-contact → rendu → loudnorm en deux passes → QA. **Durée de la commande de voix** : 3 à 15 min (chargement du modèle, synthèse, alignement ; plus si une autre chaîne tient le verrou `~/.tiktok-voix.lock`). La lancer avec le délai maximal de l'outil Bash (`timeout` 600000) ou en arrière-plan (`run_in_background`) puis attendre la fin : le délai par défaut de 2 min la couperait en plein calcul. Ne pas la relancer tant qu'elle tourne : le cache `.voix-max/` garde les phrases déjà faites.
- **Héros expressif** (02/11/2026) : sur chaque temps fort (révélation, prix à payer, chute), une réaction exagérée du rig (`panique`, `ebahi`, `gene`, `fier`, `fouRire`, `sanglots`, `rage` dans `rig/Face.tsx`, avec sueur, larmes, joues, veine ou éclats animés), au moins trois par épisode. Pas de visage neutre plus de quelques secondes sur le héros.
- Réutiliser rig, poses, décors et habillages existants ; un nouveau décor ou une nouvelle tenue se vérifie sur une image fixe avant le rendu complet.
- **Musique** (depuis le 03/11/2026 : plus de morceau du catalogue commun) : **chaque épisode a sa musique originale**, composée par `pipeline/musique/compose.py` (synthèse numpy/scipy : aucune attribution, aucun risque de revendication). Ne pas utiliser `musique/` ni `Musique` / `Sfx` d'`ui/Outils.tsx` pour un nouvel épisode. Les anciens épisodes gardent ce qu'ils ont.
  1. **Après la voix** (`words.json` et `voice.mp3` existent), écrire `episodes/<dossier>/musique.json` calé sur les scènes de `words.json` (`scenes[].start/end` en secondes) et sur les plans (`shot` de `scenes.json` : une section par changement d'ambiance, jamais plus d'une section par plan). Choisir `tonalite` (mineure de préférence, ex. `"ré mineur"`, `"sol mineur"`), `tempo` (92-116), `graine` (change à chaque épisode), `"sous_voix_lu": 20` et `"remontee_db": 5` (niveau validé par Sacha : musique ~20 LU sous la voix, un peu plus haut dans les blancs ; ne pas monter).
  2. **Ambiances** : `mystere` (accroche : nappe feutrée, boîte à musique), `revelation` (le pouvoir se révèle, lumineux), `revers` (le prix à payer : grave, battement sourd de timbale), `comique` (gag, personnage récurrent comme Léo), `enquete` (montée en cartes, enchaînement de cas, pizz), `calme` (moment tendre), `tension` (le retournement, monte jusqu'à la chute), `final` (accord de chute sur la dernière phrase), `silence`. Une ambiance par temps fort : accroche `mystere`, pouvoir `revelation`, prix `revers`, cartes en `enquete` ou `comique`, chute `tension` puis `final` (ou `silence` si la fin boucle sur la première phrase). Ne pas répéter la même suite d'ambiances que l'épisode précédent. Une `stab` (accord percuté) sur le coup de théâtre ; une `montee` (roulement) qui arrive sur la chute.
  3. **Bruitages** : mettre dans `bruitages` (`whoosh`, `impact`, `pop`, `ding`, `tampon`, `tictac`, `clic`, `coulisse`, `foule`, `grincement`, `boing`, `papier`, `sirene`) ceux que l'image appelle (tampon de la carte, impact du poing, pièces en `ding`…), calés sur l'instant visible (`t_s` = début du plan + décalage de l'animation). Ils remplacent les `<Sfx>` de `sfx.sh`.
  4. **Composer** (depuis ce dossier) :
     `/Users/smoricet/Documents/PERSO/Tiktok/outils/python/.venv/bin/python pipeline/musique/compose.py episodes/<dossier> --mix mix.mp3`
     (le `pipeline/.venv` de la chaîne n'a pas scipy). Il écrit `musique.mp3`, `bruitages.mp3`, `musique-cues.md` (niveaux mesurés) et `mix.mp3` dans le dossier de l'épisode. Relire `musique-cues.md` : musique ~20 LU sous la voix pendant la parole, aucune crête > -1 dBTP sur le mix ; sinon corriger la feuille et relancer (15 s). Copier `musique.mp3` et `bruitages.mp3` dans `remotion/public/episodes/<slug>/` (comme `voice.mp3`).
  5. **Poser le son** dans `Episode.tsx`, à volume 1, sans composant `Musique` : `<Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} /> <Audio src={staticFile(`episodes/${SLUG}/musique.mp3`)} /> <Audio src={staticFile(`episodes/${SLUG}/bruitages.mp3`)} />`. Le baissement sous la voix mot par mot est déjà dans `musique.mp3`. Le `loudnorm` deux passes à -14 LUFS du pipeline s'applique ensuite comme d'habitude.
  6. `meta.json` : `"musique": {"fichier": "musique.mp3 (composée pour l'épisode)", "attribution": null}`. Rien à ajouter à la légende.
  Exemple minimal :
  ```json
  {"tonalite": "ré mineur", "tempo": 100, "graine": 27, "sous_voix_lu": 20, "remontee_db": 5,
   "sections": [{"debut_s": 0, "fin_s": 4.1, "ambiance": "mystere"},
                {"debut_s": 4.1, "fin_s": 12.1, "ambiance": "revelation"},
                {"debut_s": 12.1, "fin_s": 41.8, "ambiance": "revers"},
                {"debut_s": 41.8, "fin_s": 62.6, "ambiance": "tension"},
                {"debut_s": 62.6, "fin_s": 64.7, "ambiance": "final", "cale": false}],
   "evenements": [{"t_s": 12.1, "type": "stab"}, {"t_s": 62.6, "type": "montee", "duree_s": 1.2, "accent": true}],
   "bruitages": [{"t_s": 5.1, "type": "impact"}, {"t_s": 18.0, "type": "tampon"}]}
  ```
  Format complet (options `cale`, `niveau_db`, `progression`, `melodie`, `tempo`, `tonalite`, événements `stop`) : en-tête de `pipeline/musique/compose.py`.
- 61 s ou plus. Voix Max (07/11/2026, mesuré sur `gros-mot-un-euro`, 188 mots) : débit **≈ 3,0 mots/s pauses comprises**, soit ~5 % plus rapide que Henri (2,8 mots/s). Écrire **205 à 215 mots** (cartes et pauses comprises) pour viser 68-72 s ; en dessous de 195 mots, la vidéo risque de passer sous 61 s. Contrôler `duration` de `words.json` après la voix et rallonger le script si < 64 s. Fin en boucle (la dernière phrase relance la première).

## Publication (fichiers seulement)

- `meta.json` selon le contrat commun, avec `texte_tiktok` : légende qui finit sur une question, hashtags fixes `#etsitoi #etsi #superpouvoir <sujet> #stickman #animation #pourtoi`, puis le crédit musique s'il y en a un.
- `description.txt` : copie exacte de `texte_tiktok`.
- `couverture.image_s` : l'image la plus lisible en vignette (le stickman et le pouvoir visibles).
