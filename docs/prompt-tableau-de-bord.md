# Prompt : créer « Régie », le tableau de bord des chaînes

> À coller dans une session Claude Code neuve, lancée depuis `~/Documents/PERSO/Tiktok/outils/tableau-de-bord/` (créer le dossier et son lien `.claude/settings.json` → `../../.claude/settings.json` avant). Ajouter dans `outils/tableau-de-bord/references/` des captures d'écran de l'appli mobile Buffer (file d'attente, calendrier, fiche d'un post, création) et de l'appli mobile Orca (liste des sessions, session en cours) : elles font partie du brief.

---

## Ce que tu vas construire

Une web app privée, **pensée d'abord pour le téléphone**, qui me sert de régie pour mes chaînes vidéo automatisées. Je ne veux plus ouvrir Buffer, ni le Terminal, ni les dossiers : tout se voit et se pilote d'ici. Nom de travail : « Régie ».

Je m'appelle Sacha. Je produis des vidéos courtes (TikTok d'abord, puis Shorts, Reels…) avec Claude Code. Chaque matin, un script lance des sessions Claude qui écrivent, fabriquent (Remotion + Three.js) et relisent les épisodes, puis Buffer les publie sur TikTok. Le but est de gagner de l'argent : chaque compte TikTok doit atteindre **10 000 abonnés et 100 000 vues sur 30 jours** (seuils de Creator Rewards). L'appli doit me dire à tout moment où on en est, ce que Claude est en train de faire, et me laisser corriger le tir depuis mon téléphone.

Lis d'abord `../../CLAUDE.md` (racine de l'espace) : il décrit tous les outils, les comptes et les règles. Tu n'as pas à lire les `CLAUDE.md` des chaînes.

## Les écrans (mobile d'abord)

Barre d'onglets en bas, 5 onglets au plus. Ordre de priorité :

1. **Aujourd'hui** (accueil)
   - Alertes en haut, seulement s'il y en a : une vidéo qui perce (plus de 5 fois la médiane de son compte), une production en échec, un épisode bloqué (`blocage`), une file Buffer qui sera vide dans moins de 24 h, un compte introuvable (renommé ?).
   - Ce que Claude fait maintenant (sessions en cours, voir « Atelier »).
   - Les publications du jour, avec l'heure et la miniature.
   - Une jauge par compte : abonnés vers 10 000.

2. **File** (inspiration directe : la file d'attente de Buffer mobile)
   - Rangée d'avatars des comptes en haut pour filtrer (comme Buffer), « Tous » par défaut.
   - Liste groupée par jour (« Aujourd'hui », « Demain », « Lun. 21 déc. »), une carte par créneau : couverture 9:16, titre, série, heure, statut (programmée, rappel à publier à la main, publiée, erreur). Créneau vide visible et tapable.
   - Sous-onglets : File · Prêts (épisodes `pret_a_publier` pas encore programmés) · Publiées · Erreurs.
   - Actions sur une carte (balayage façon Buffer + feuille du bas) : voir la vidéo, changer l'heure, retirer de Buffer, programmer un épisode prêt sur un créneau, passer en mode « rappel » (`schedulingType: notification`).
   - Compteur « 7/10 posts en attente » par chaîne : l'offre gratuite de Buffer limite à 10.
   - Pause d'une chaîne (`pause_jusqu_au`) en un geste.

3. **Atelier** (inspiration directe : la liste des sessions d'Orca et la vue d'une session en cours)
   - Sessions de production en cours : chaîne, épisode, phase (écriture Opus → fabrication Sonnet → relecture Opus), durée, dernier événement, indicateur vivant. En touchant une session : son fil d'événements en direct (lu dans le `.jsonl`), lisible, sans le bruit des outils, avec les tokens et le coût.
   - Historique des sessions (réussite, échec et raison).
   - Machines : le Mac aujourd'hui, un PC portable demain. Pour chacune : en ligne ou non, mémoire, disque libre, rendus en cours.
   - Bouton principal « Fabriquer une vidéo » : choisir la chaîne, titre optionnel, publier ou non. Lance `production_quotidienne.py --chaine <nom> --nombre 1 [--sans-publication]`. Bouton « Arrêter » sur une session.

4. **Idées**
   - Par chaîne, la liste des titres (`idees/liste-videos.md`) : pas fait, en cours, fait (avec lien vers l'épisode).
   - Ajouter, supprimer, réordonner par glisser les titres « pas fait ». Bouton « Générer des titres » (`--titres-seulement`).
   - Le script de production est le maître de ce fichier : ne modifier que les lignes `- [ ]`, sous verrou, jamais pendant que la production tourne sur cette chaîne.

5. **Comptes**
   - Une fiche par compte TikTok (pas par chaîne : les séries changent de compte). Série publiée en ce moment.
   - Jauges : abonnés / 10 000 et vues 30 jours / 100 000.
   - Courbe des abonnés dans le temps, avec les vidéos qui ont fait les sauts marquées dessus.
   - Gain moyen par jour sur 7 et 30 jours, date d'arrivée estimée à chacun des deux rythmes (afficher une fourchette, la croissance vient par à-coups), rythme nécessaire pour atteindre l'objectif à une date que je choisis.
   - Abonnés pour 1 000 vues (l'indicateur qui dit si une série fidélise).
   - Classement des vidéos du compte, ratio à la médiane, bouton « Faire la suite » sur une vidéo qui perce (ajoute « … partie 2 » en tête de la liste d'idées de sa chaîne).

**Fiche vidéo** (ouverte depuis partout) : lecteur vertical (`render.mp4`, `playsinline`, requêtes Range), légende, script, statistiques et leur courbe, et un champ **« Mon retour »** qui s'ajoute à `chaines/<nom>/retours.jsonl` (`{date, episode, texte}`) : la production du matin le lira (ce branchement côté production est hors de ta mission, signale-le simplement à la fin).

**Plus tard, pas dans la première version** : lire les commentaires et y répondre. L'API officielle de TikTok ne l'ouvre pas aux comptes personnels (vérifie avant de conclure) ; prévoir un bouton « Ouvrir dans TikTok » en attendant. Discuter avec Claude depuis l'appli : idem, plus tard.

## Design et ergonomie

- **Charge le skill `design-engineer` avant toute ligne d'interface**, et regarde les captures de `references/` avant de dessiner quoi que ce soit.
- **Buffer mobile est la référence principale** : calme, clair, beaucoup de blanc, une action par écran, des cartes propres, la file groupée par jour, les avatars de comptes comme filtre, des états vides aimables, des feuilles du bas plutôt que des fenêtres. **Orca est la référence pour l'Atelier** : liste de sessions vivantes, fil d'une session lisible en direct.
- **Mobile d'abord, vraiment.** Je regarderai l'appli presque toujours sur iPhone. Conçois et teste chaque écran à 390 × 844 avant le bureau. Concrètement :
  - PWA installable sur l'écran d'accueil (manifest, icône, `display: standalone`, `theme-color`), marges de sécurité (`env(safe-area-inset-*)`), `100dvh`, pas de `100vh`.
  - Barre d'onglets en bas, actions principales dans la zone du pouce, cibles de 44 px au moins, aucun état qui dépende du survol.
  - Champs en 16 px au moins (sinon iOS zoome), pas de surlignage gris au toucher, pas de sélection de texte sur les boutons.
  - Feuilles du bas, gestes de balayage sur les cartes, tirer pour rafraîchir sur les listes.
  - Mode sombre suivant le système.
  - Rapide sur la 4G : rien qui charge au toucher si on peut le précharger ; mises à jour en direct de l'Atelier par SSE.
- Sur ordinateur : la même appli, avec une colonne de navigation à gauche et la file en deux colonnes. Secondaire.
- Tout en français, avec les vrais mots du projet (épisode, série, compte, créneau, file, rappel).
- Avant de coder : un prototype cliquable des écrans Aujourd'hui, File, Atelier et Comptes au format téléphone (skill `proto`), que je valide.

## Architecture imposée

- **Le Mac est le serveur.** Toutes les données sont des fichiers sur ce Mac : l'appli les lit et les écrit, elle n'a pas de base de données à elle (un petit cache SQLite ou JSON est permis).
- **Mémoire très limitée** : le Mac (16 Go) rend des vidéos 3D en même temps. Un seul processus Node léger (cible < 150 Mo) : **Hono** pour l'API et le service des fichiers, front **Vite + React + TypeScript + Tailwind**, construit en statique et servi par Hono. Pas de Next.js, pas de serveur de dev qui tourne en permanence.
- Dossier `outils/tableau-de-bord/` avec son propre `package.json`, versions figées (`--save-exact`). **Il n'est pas un workspace de la racine.** Avant tout `npm install`, vérifier qu'aucun rendu ne tourne (`ps -eo command | grep -E "remotion|pipeline/"`) : les rendus partagent le disque et la mémoire.
- **Accès depuis le téléphone par Tailscale** uniquement : le serveur n'écoute que sur `127.0.0.1` et l'adresse Tailscale du Mac, jamais sur Internet. Aucun secret envoyé au navigateur.
- **Lancement par launchd**, au démarrage. Piège connu : un programme lancé par launchd ne peut pas lire `~/Documents` (TCC) sauf s'il a l'Accès complet au disque. L'interpréteur `/Applications/Xcode.app/Contents/Developer/Library/Frameworks/Python3.framework/Versions/3.9/bin/python3.9` l'a déjà : soit il lance `node` (qui hérite du droit), soit on donne l'Accès complet au disque à `node`. Modèle de plist : `outils/publication/com.smoricet.tiktok-publication.plist`.
- Buffer : API GraphQL, jeton dans le Trousseau (`security find-generic-password -s buffer-api-token -a <cle_trousseau> -w`, une clé par compte Buffer, voir `comptes` dans `outils/publication/config.json`). Lis `outils/publication/buffer_publier.py` : il contient déjà les requêtes et les pièges (le filtre `startDate` seul renvoie une liste vide). Après toute action sur Buffer, le `meta.json` de l'épisode doit rester cohérent, exactement comme le fait ce script ; le plus sûr est de réutiliser ses fonctions ou de l'appeler.

## Données à lire (contrats existants, ne pas les casser)

| Quoi | Où |
| --- | --- |
| Épisodes | `chaines/<chaine>/episodes/<dossier>/meta.json` + `render.mp4`. Champs utiles : `pret_a_publier`, `statut`, `blocage`, `texte_tiktok` ou `legende` + `hashtags`, `couverture.image_s`, `rappel`, `publication` (`buffer_post`, `prevue`, `media`, `statut` programmée/publiée/erreur, `lien`, `publiee_le`). |
| Publication | `outils/publication/config.json` (comptes Buffer, chaînes → `buffer_channel`, `creneaux`, `temporaire`, `pause_jusqu_au`, `rappel`, `horizon_jours`) ; journal `~/.tiktok-publication.log`. |
| Production | `outils/production/config.json` (chaînes, `episodes_par_jour`, `a_partir_du`…) ; journaux `~/.tiktok-production/production.log` et un `.jsonl` par session (suffixes `-ecriture`, `-fabrication`, `-relecture`), format stream-json de `claude -p`. |
| Idées | `chaines/<chaine>/idees/liste-videos.md` : `- [ ] Titre — angle`, `[~]` en cours, `[x]` fait avec `` `dossier` ``. |
| Statistiques | `outils/suivi/releve.py` (en cours d'écriture) remplit chaque jour `suivi/comptes.jsonl` (`{date, heure, pseudo, id, abonnes, likes, videos, source}`) et `suivi/videos.jsonl` (`{date, video_id, pseudo, chaine, episode, vues, likes, commentaires, partages, enregistrements}`) ; comptes suivis et objectifs dans `outils/suivi/comptes.json`. Anciens relevés épars : `chaines/*/analyses/stats.jsonl`. |

Une chaîne active n'est pas une chaîne du dossier : n'affiche que celles qui ont un `buffer_channel` ou une production non suspendue (`a_partir_du` dans le futur = en pause), les autres vont dans un filtre « Archivées ».

## Ordre de travail

1. Prototype cliquable mobile (4 écrans) → validation par Sacha.
2. Serveur + lecture seule de tout (aucune écriture) : File, Atelier, Idées, Comptes, fiche vidéo. Je l'utilise quelques jours.
3. Actions : Buffer (déplacer, retirer, programmer, pause), idées (ajouter, réordonner), « Fabriquer une vidéo », « Arrêter », retours.
4. Lancement par launchd, Tailscale, installation sur l'iPhone.
5. Plus tard : PC portable comme deuxième machine, commentaires.

Chaque étape se termine par des captures au format téléphone (390 × 844) que tu regardes toi-même avant de me les montrer. Session principale (Opus) : conception, plan, relecture. Code d'après le plan : sous-agent `fabricant` (Sonnet). Ajoute une section à `../../CLAUDE.md` qui décrit l'appli, ses commandes et ses pièges.
