---
name: analyse-chaines
description: Analyse les chaînes et les vidéos de Sacha à partir des vrais chiffres (vues à âge égal, abonnés, likes, partages, enregistrements, rétention et décrochages de TikTok Studio) et des vidéos elles-mêmes (première image, première phrase, rythme, son, structure de l'histoire, emballage), compare nos vidéos entre elles et à celles de la veille (enregistrés Instagram, favoris TikTok, comptes de référence) et dit pourquoi une vidéo marche mieux qu'une autre, preuves à l'appui. Utilise ce skill DÈS que Sacha demande des stats, des vues, des abonnés, une courbe, un état des comptes, « combien ça a fait », « pourquoi celle-ci a percé et pas l'autre », « qu'est-ce qui a marché », « compare avec la vidéo de X », « analyse la chaîne », « on est à combien des 10 k », ou parle de rétention, de décrochage, de TikTok Studio, même sans le mot « analyse ». Pas pour écrire un script ni pour copier un style visuel (copier-style).
---

# Analyse des chaînes et des vidéos

Le but : savoir **quoi refaire et quoi arrêter** pour gagner des abonnés et des vues qualifiées (voir les règles de décision du `CLAUDE.md` racine). Une analyse qui ne finit pas sur une action testable ne sert à rien.

Tout part de **nos chiffres et des vidéos regardées**, jamais d'une théorie générale sur « l'algorithme » ou de seuils trouvés sur le web (presque tous invérifiables). Une explication n'est retenue que si une mesure la soutient ; sinon on la donne comme une hypothèse, et on dit comment la vérifier.

## Isolation

Depuis une session lancée dans `chaines/<nom>/`, on n'analyse que cette chaîne (son compte, ses épisodes) et la veille. Les comparaisons entre chaînes se font depuis une session lancée à la racine. Les scripts se lancent depuis la racine du dépôt (`cd` vers `~/Documents/PERSO/Tiktok`, avec des chemins absolus).

## Les outils (dans `scripts/`, Python 3.9, rien à installer)

| Script | Rôle |
|---|---|
| `courbes.py` | Comptes (abonnés, rythme par jour, date estimée des 10 k, abonnés pour 1 000 vues) et vidéos **à âge égal** : vues à J+1, J+3, J+7, vitesse récente, rapport à la médiane du compte sur 30 jours, likes, partages, enregistrements et commentaires pour 1 000 vues, petite courbe. `--chaine`, `--compte`, `--episodes a,b`, `--comptes`, `--json`. |
| `fiche.py` | Fiches **côte à côte** : nos épisodes (`chaines/<nom>/episodes/<dossier>`) et des vidéos de veille (`docs/veille/<dossier>:<id>`), mêmes mesures pour tous (contexte, chiffres, Studio, durée, fin de la 1ʳᵉ phrase, instant où la règle est dite, 1ʳᵉ coupe, plans par minute, débit, voix contre fond, silences, chocs, 1ʳᵉ et dernière phrase, chemin de la planche). `--analyser` mesure nos vidéos qui ne l'ont jamais été (Whisper, ~25 s par vidéo, résultats gardés dans `suivi/analyse/<chaine>/`). |
| `studio.py` | `ajouter` enregistre un relevé de TikTok Studio dans `suivi/studio.jsonl` ; `decrochages <épisode>` donne la part encore là à 3 s, 10 s, mi-vidéo et fin, puis **les plus fortes pertes avec la phrase dite à ce moment**. |
| `stats_tiktok.py` | Chiffres publics frais d'une chaîne ou d'une vidéo (si le relevé du jour manque ou pour une vidéo hors suivi). |
| `minutage.py` | Minutage de la voix d'un épisode (phrase par phrase), quand on n'a que les fichiers de voix et pas le rendu. |

Données déjà là : `suivi/videos.jsonl` et `suivi/comptes.jsonl` (relevé automatique chaque jour par `outils/suivi/releve.py`, quotidien depuis le 18/12/2026, plus clairsemé avant), `suivi/resume.json`. Veille : `docs/veille/*/` (sorties de `analyse_videos.py` : `asr/`, `coupes/`, `son/`, `planches/`) et `docs/veille/ai-creative/fiches.md`.

## Déroulé

### 1. Comprendre la question

Quatre cas, qui se combinent souvent :
- **État** : « on en est où ? » → `courbes.py` (comptes + dernières vidéos), réponse en quelques lignes.
- **Comparer nos vidéos** : « pourquoi le Mur d'eau a fait 859 k et la Boule à neige 4 k ? »
- **Comparer à la veille** : « qu'est-ce qu'ils font que nous ne faisons pas ? »
- **Pourquoi une vidéo** a marché ou non.

Si Sacha ne nomme pas les vidéos, prends celles qui répondent le mieux à la question : la meilleure et la plus faible récentes d'une même chaîne, de même format, à âge comparable.

### 2. Les chiffres, à âge égal

`python3 <skill>/scripts/courbes.py --chaine <nom>`. On compare des vues **au même âge** (J+1, J+3), jamais un total d'une vidéo de 4 jours contre une vidéo d'hier. Si le dernier relevé n'est pas d'aujourd'hui et que ça compte, lance `outils/suivi/releve.py` (un relevé par jour au plus).

Ce que disent les ratios :
- **likes ‰** : la vidéo a plu à ceux qui l'ont vue.
- **partages ‰, enregistrements ‰** : elle se propage ; c'est ce qui fait sortir une vidéo de sa première vague.
- **commentaires ‰** : le mystère ou la question finale a pris.
- **abonnés pour 1 000 vues** (compte) : les vues se transforment en abonnés, donc la chaîne grossit.
- **×médiane** : une vidéo à plus de 5× la médiane du compte est un succès à décortiquer ; une à moins de 0,5× est un échec à expliquer.

### 3. La rétention (TikTok Studio)

Pour tout « pourquoi », la rétention est la meilleure preuve : elle montre **à quelle seconde** les gens partent. Relève-la dans TikTok Studio par Chrome pour chaque vidéo comparée : une page ouverte, deux fonctions collées, un appel pour toutes les vidéos d'un compte (méthode vérifiée, code et pièges : `references/studio.md`). Enregistre avec `studio.py ajouter`, puis lance `studio.py decrochages <épisode>`. Une vidéo relevée il y a moins de 2 jours n'a pas besoin d'être relue, sauf si elle a moins de 4 jours (ses chiffres bougent encore).

Si Studio n'est pas accessible (Chrome non connecté, mauvais compte), dis-le en une ligne et continue sans : les conclusions deviennent alors des hypothèses.

### 4. Les vidéos elles-mêmes

`python3 <skill>/scripts/fiche.py <cible> <cible> … --analyser` met les vidéos côte à côte. Puis **regarde la planche** de chaque vidéo comparée (une image par vidéo, sa toute première image en haut à gauche) : une veille et une comparaison se regardent toujours, on ne juge jamais sur le seul titre ni sur les seuls chiffres. Au plus 6 planches par analyse ; pour aller plus loin sur une seule vidéo, tire 3 ou 4 images précises (`ffmpeg -ss <t> -i render.mp4 -frames:v 1`) aux moments de décrochage.

Regarde les quatre familles de causes, dans cet ordre (c'est l'ordre où le spectateur les rencontre) :

1. **Les 3 premières secondes** : la première image se comprend-elle sans le son (la règle se *voit*) ? Quand la première phrase finit-elle, quand la règle est-elle dite, quand vient la première coupe ? Le texte à l'écran ? Un décrochage Studio avant 3 s désigne presque toujours cette partie.
2. **Rythme et son** : plans par minute, débit de voix, silences (la voix qui s'arrête et laisse respirer), chocs sonores, voix contre fond. À comparer à la médiane de la veille du même genre (`docs/veille/outils/comparer.py <dossier>`), pas à une norme.
3. **Histoire et structure** : lis le script de l'épisode (`chaines/<nom>/scripts/`, ou `essais/style-roblox/episodes/<code>/script.json`) et relève l'instant de la règle, des « victimes », de l'enjeu personnel, de l'indice semé, de la relance du milieu, et la fin (chute qui récompense ou cliffhanger, question qui fait commenter). Superpose les décrochages Studio à ces instants : une perte forte au milieu se trouve souvent là où l'histoire explique au lieu d'avancer.
4. **Emballage et contexte** : couverture et texte de couverture, légende, compte et nombre d'abonnés à ce moment, jour et heure, mode (rappel avec un son TikTok ajouté à la main, ou auto avec musique), série et numéro de partie, sujet de saison.

### 5. Raisonner sans se tromper

Les comparaisons de vidéos sont pleines de pièges. Avant de conclure, élimine ceux-ci :

- **Âge** : comparer à J+1 ou J+3, jamais les totaux d'âges différents.
- **D'où viennent les vues (le piège le plus gros)** : regarde toujours `pour_toi_%` et `profil_%` dans Studio avant de juger une vidéo sur ses vues. Mesuré le 21/12/2026 : après le Mur d'eau (97,7 % « Pour toi »), la Montagne, les Lutins et la Boule à neige ont fait 82 à 99 % de leurs vues **depuis le profil** (des visiteurs venus du succès qui parcourent le compte). 117 k vues ne voulaient pas dire que TikTok poussait la vidéo. Seules les vues « Pour toi » disent si l'algorithme aime une vidéo, et la rétention du trafic profil (des gens qui feuillettent) n'est pas comparable à celle du trafic « Pour toi ».
- **Partie 2 et suivantes** : leur audience vient en partie de la partie 1 (profil, abonnés). Juge une suite sur son rapport à sa partie 1 et sur sa part « Pour toi », pas sur ses vues brutes.
- **Effet de compte** : après un succès (le Mur d'eau, 17/12), le compte a beaucoup plus d'abonnés ; les vidéos suivantes partent avec un public plus grand. Comparer des vidéos publiées avant et après un succès demande de le dire.
- **Version publiée ≠ `render.mp4`** : en mode rappel, Sacha ajoute un son TikTok dans l'appli ; nos mesures du son portent sur le fichier sans ce son.
- **Une seule vidéo ne fait pas une règle.** Une cause vue sur une vidéo est une hypothèse ; vue sur 3 vidéos ou plus, ou mesurée dans Studio (un décrochage net à une phrase précise), c'est une conclusion. Dis toujours lequel des deux.
- **Une variable à la fois** : si deux vidéos diffèrent sur cinq points, on ne sait pas lequel a joué. Dis-le, et propose le test qui isole le point le plus probable.

### 6. La réponse (courte, ici dans le terminal)

Pas de fichier ni de page : Sacha veut une réponse courte. Ce modèle :

```
**Verdict** : une ou deux phrases, la cause principale.

<petit tableau ou courbes copiées de courbes.py, 3 à 8 lignes utiles seulement>

**Pourquoi** (du plus sûr au moins sûr)
1. <cause> — preuve : <chiffre, décrochage Studio à X s, image> (mesuré | vu sur N vidéos | hypothèse)
2. …

**À faire** : 1 à 3 actions concrètes pour les prochaines vidéos, chacune testable sur 5 à 10 vidéos,
avec l'effet attendu (vues, abonnés).
```

Garde les chiffres exacts (pas d'arrondi qui change le sens), écris les secondes et les dates en clair, et cite la phrase dite ou décris l'image quand c'est elle la preuve.

### 7. Garder ce qui est confirmé

Les données restent (`suivi/studio.jsonl`, `suivi/analyse/`). Quand une leçon est **confirmée** (mesurée dans Studio ou vue sur au moins 3 vidéos), ajoute-la en une ligne datée dans `docs/lecons-chiffres.md` (crée-le s'il n'existe pas), avec les vidéos qui la prouvent ; une leçon déjà présente reçoit la nouvelle date et les nouvelles vidéos au lieu d'être dupliquée. Les sessions qui écrivent les scripts s'en servent. Une hypothèse n'y va pas.
