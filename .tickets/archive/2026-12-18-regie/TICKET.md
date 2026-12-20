# Régie : tableau de bord mobile des chaînes

## Ticket d'origine
Prompt « créer « Régie », le tableau de bord des chaînes » de Sacha (18/12/2026), collé dans `/ticket`. Résumé : web app privée, mobile d'abord (iPhone, PWA), qui remplace Buffer, le Terminal et le Finder pour piloter les chaînes. 5 onglets : Aujourd'hui, File, Atelier, Idées, Comptes, plus une fiche vidéo. Hono + Vite/React/TS/Tailwind, un seul processus Node < 150 Mo, données = fichiers du Mac, accès par Tailscale seulement, lancé par launchd.

## Contexte
- Espace `~/Documents/PERSO/Tiktok` (voir le `CLAUDE.md` de la racine). Publication : `outils/publication/buffer_publier.py` + `config.json`. Production : `outils/production/production_quotidienne.py` + `config.json`, journaux `~/.tiktok-production/`.
- Au 18/12/2026, **la production automatique est en pause sur toutes les chaînes** (`a_partir_du` 2099). Les vidéos sortent de sessions Claude Code interactives (Orca) dans `essais/style-roblox` et `chaines/<nom>`. Chaînes branchées dans Buffer : `ville-absurde` (@flagrantdelire, rappel), `anime-cube` (@foumaisvrai1, rappel), `dans-cette-ville` (@etsitoivideo).
- `outils/suivi/releve.py` n'existe pas encore (seul `outils/suivi/comptes.json`).
- Références d'interface : `outils/tableau-de-bord/references/` (Buffer mobile en mode sombre, Orca « Activité »).
- Cadrage design : niveau 0 (ticket déjà détaillé écran par écran ; skill `design-engineer` chargé par la session principale).

## Décisions
- Pas de prototype : code direct (réponse de Sacha).
- L'Atelier montre la production automatique **et** les sessions Claude Code interactives des dossiers Tiktok (réponse de Sacha). « Arrêter » ne vaut que pour la production automatique.
- Statistiques : on ne lit que `outils/suivi/comptes.jsonl` et `videos.jsonl` ; tant qu'ils n'existent pas, états vides (réponse de Sacha : attendre `releve.py`).
- Ajouts gardés : alerte « rappel à publier » (post en mode rappel dont l'heure est passée et pas publié), alerte disque < 15 Go et Mac sur batterie.
- **Demande hors appli de Sacha** : la génération de titres propose 15 titres dans `idees/propositions.json` au lieu de les ajouter ; Sacha en choisit 5 depuis l'appli. Repli sans surveillance : si plus aucun titre « pas fait » au moment de produire, les 5 premières propositions sont prises automatiquement.
- Captures de Sacha = référence : Buffer pour File/Aujourd'hui/Comptes (mode sombre, accent vert sauge, barre d'onglets flottante, sous-onglets flottants, cartes avec vignette à droite, pastille orange « rappel », bandeau « N places »), Orca pour l'Atelier (liste groupée « En cours », arc vivant, durée, dernier événement, cloche, « Machines »). Idée Orca de Sacha : dans une session, balayer le nom en haut passe à la session voisine (choix par défaut).
- Coût des sessions : exact pour la production (`total_cost_usd` du `result`), estimé « ≈ » pour les sessions interactives (table de prix dans `config.json` de l'appli ; écriture de cache = 1,25 × entrée, valeur par défaut, non vérifiée).
- « Retirer de la file » = **mettre de côté** (`pret_a_publier: false`, `statut: "mis de côté"`) : sinon `buffer_publier.py` le reprogrammerait au passage suivant (choix par défaut). « Remettre en file » l'annule.
- « Pause » : écrit `pause_jusqu_au` dans `outils/publication/config.json` ; option « retirer aussi les posts déjà programmés avant cette date » (ils repassent prêts et repartent après la pause).
- « Changer l'heure » et « Rappel ↔ Automatique » : on recrée le post Buffer avec la même vidéo Cloudinary puis on supprime l'ancien (l'API GraphQL de Buffer utilisée par le script n'a pas de modification documentée). Impossible pour un post « programmé à la main » sans `media.url` : message clair.
- Accès : serveur sur `127.0.0.1:4747` seulement ; le téléphone passe par `tailscale serve` (HTTPS du tailnet, jamais funnel). Repli : écoute aussi sur l'IP Tailscale. Protection : liste blanche d'en-têtes `Host`, en-tête `X-Regie: 1` obligatoire sur toute requête qui écrit (bloque CSRF et DNS rebinding depuis un navigateur du Mac). Aucun secret côté navigateur : tout passe par le Python qui lit le Trousseau.
- Node 25 lance le TypeScript du serveur directement (suppression des types native) : pas de tsx, pas d'étape de build serveur. Syntaxe TS « effaçable » seulement.
- Pas de git (le dossier n'est pas un dépôt) : rien à committer.

## Hors périmètre
- Lire/répondre aux commentaires (bouton « Ouvrir dans TikTok »). Piste : l'onglet Communauté de Buffer les affiche déjà.
- Discuter avec Claude depuis l'appli. PC portable comme 2ᵉ machine (structure prête, une seule machine).
- Lecture des `retours.jsonl` par la production du matin (à brancher, signalé à Sacha).
- Écrire `releve.py`.

## Critères d'acceptation
- [x] `node server/index.ts` sert l'appli construite ; pic RSS mesuré 113 Mo (3 passes sur les 5 écrans), 79 Mo au repos. Une heure de navigation réelle reste à observer.
- [x] Aujourd'hui : alertes (blocage, rappel passé, file vide < 24 h, disque, batterie, production en échec), sessions en cours, publications du jour, jauges.
- [x] File : filtre par compte (avatars), jours groupés, cartes, créneaux libres, sous-onglets File/Prêts/Publiées/Erreurs, compteur N/10, actions (voir, heure, retirer, programmer, rappel, pause, remettre).
- [x] Atelier : sessions production + interactives, fil en direct (SSE), tokens et coût, historique, machine Mac (mémoire, disque, rendus, batterie), « Fabriquer une vidéo », « Arrêter ».
- [x] Idées : listes par chaîne, propositions à choisir, ajouter/supprimer/réordonner les « pas fait » sous verrou, générer des titres.
- [x] Comptes : fiches, jauges, courbe, gains, arrivée estimée (fourchette), rythme nécessaire, abonnés/1 000 vues, classement, « Faire la suite » ; état vide propre sans relevé.
- [x] Fiche vidéo : lecteur `playsinline` avec Range, légende, script, stats, « Mon retour » → `retours.jsonl`.
- [x] PWA installable, safe areas, `100dvh`, mode sombre système, cibles ≥ 44 px, champs ≥ 16 px.
- [x] Captures 390 × 844 de chaque écran, regardées par la session principale.
- [x] Production : propositions de titres + `--forcer-titres` + repli automatique.
- [ ] launchd + Tailscale + section dans `CLAUDE.md` de la racine. → launchd et CLAUDE.md faits ; Tailscale arrêté sur le Mac, `tailscale serve --bg 4747` à lancer quand Sacha le relance.

## Lots
| Lot | Objectif | Fichiers possédés | Dépend de | Modèle | Statut |
|---|---|---|---|---|---|
| L0 | Socle : package.json, install, tsconfig, Vite, tokens Tailwind, config.json | `outils/tableau-de-bord/{package.json,tsconfig*.json,vite.config.ts,index.html,config.json,src/styles.css}` | rendus finis | session principale | validé |
| L1 | Pont Python Buffer + idées + verrous | `outils/tableau-de-bord/server/regie.py` | contrat | opus | validé |
| L2 | Serveur Hono (données, SSE, médias, actions via regie.py) | `outils/tableau-de-bord/server/**` sauf `regie.py` | L0, L1 (contrat) | sonnet | validé |
| L3 | Production : propositions de titres | `outils/production/production_quotidienne.py` | contrat | sonnet | validé |
| L4 | Coquille front (onglets, routes, feuilles, toasts, PWA, tirer pour rafraîchir, balayage) | `src/{main.tsx,App.tsx,ui/**,lib/**}`, `public/**` | L0 | sonnet | validé |
| L5a | Écrans Aujourd'hui, File, fiche vidéo | `src/ecrans/{Aujourdhui,File,Video}*` | L4 | sonnet | validé |
| L5b | Écrans Atelier, Idées, Comptes | `src/ecrans/{Atelier,Session,Idees,Comptes}*` | L4 | sonnet | validé |
| L6 | launchd, Tailscale, CLAUDE.md | `outils/tableau-de-bord/lancer.py`, plist, `CLAUDE.md` racine | L2, L5 | session principale | validé sauf Tailscale (arrêté sur le Mac) |

## Journal
- 10:15 captures rangées, contrat écrit ; rendus d'autres sessions en cours → install différée.
- 10:19 L0 : dépendances installées dans un creux sans rendu (`--before=2026-12-01`, versions figées : hono 4.13.23, react 19.3.1, vite 8.4.0, tailwind 4.3.5, typescript 7.0.2).
- 10:25 L3 validé (propositions.json, `--forcer-titres` qui ignore aussi `a_partir_du`, repli automatique de 5 titres). L1 (opus), L2 et L4 (sonnet) lancés. DESIGN.md écrit.
- 10:34 L1 validé (regie.py, 13 commandes, dry-run sur les vrais épisodes, aucune écriture réelle ; schéma Buffer : schedulingType, notificationStatus, Channel.avatar existent). Précisions de contrat envoyées à L2 (ligne = index 0, champs optionnels).
- 10:50 L2 livré : données justes (3 alertes réelles dont disque 8,8 Go), mais pic RSS 237–248 Mo → renvoyé (cible < 150 Mo) + `attend_reponse` 3 h.
- 10:55 L4 validé après correction par la session principale : tsconfig (TS 7 sans `baseUrl`), chemins d'API alignés sur le serveur (`/api/episodes`, `/api/sessions`, `/api/atelier/flux`). Captures sombres relues. L5a et L5b lancés (ports 4795/4796, Chrome 9334/9335).
- 10:58 L6 préparé : `lancer.py` + `com.smoricet.regie.plist`. Tailscale arrêté sur le Mac : `tailscale serve` à activer quand Sacha le relance.
- 11:05 L2 validé : pic RSS mesuré par la session principale 113 Mo (79 Mo au repos), `attend_reponse` 3 h.
- 11:40 L5a validé après 3 retouches (sessions vivantes / t'attendent séparées, « Racine Tiktok », heure prévue par défaut). L5b relu, 5 retouches renvoyées.
- 11:45 Une autre session a écrit `outils/suivi/releve.py` : relevés dans `suivi/` à la racine (pas `outils/suivi/`), champ `publiee`. Serveur corrigé par la session principale (chemins, `publiee`, percée limitée aux vidéos de moins de 7 jours, rendus sans les lanceurs shell, nombres à la française).
- 12:00 L5b validé (fiche compte : plantage sur date mal formée corrigé côté serveur et écran, arrivées > 3 ans en clair, multiplicateur extrême en mots). Limite d'erreur globale ajoutée dans App.tsx. Libellé « +140 sur 7 jours » corrigé (« depuis le 27 nov. » : trou dans les relevés).
- 12:05 Service launchd `com.smoricet.regie` installé et lancé : lit Documents et Buffer sous launchd. Contrôles : écoute 127.0.0.1 seulement, Host inconnu 403, POST sans X-Regie 403, Range 206, chemin piégé 400. Aucune écriture réelle pendant tout le ticket (pas de retours.jsonl, aucune ligne « [régie] » dans le journal de publication).

## Rapport
**Fait** : la Régie tourne sur le Mac (http://127.0.0.1:4747) en service launchd. 5 onglets + fiche vidéo + page de session, sur les vraies données (Buffer, épisodes, sessions Orca et production, idées, relevés `suivi/`). Actions Buffer (heure, rappel, retirer = mettre de côté, programmer, remettre, pause), idées (ajouter, supprimer, réordonner, choisir/écarter les propositions, générer), « Fabriquer une vidéo », « Arrêter », « Mon retour ». Production : propositions de 15 titres à choisir (`propositions.json`, `--forcer-titres`, repli automatique de 5).

**Fichiers** : `outils/tableau-de-bord/` (nouveau : `server/` dont `regie.py`, `src/`, `shared/types.ts`, `public/`, `config.json`, `lancer.py`, `com.smoricet.regie.plist`, `references/`), `outils/production/production_quotidienne.py` (propositions de titres), `CLAUDE.md` racine (section Régie + génération de titres), `~/Library/LaunchAgents/com.smoricet.regie.plist`.

**Vérifications** : tsc front et serveur, build (JS 175 Ko gzip), captures 390 × 844 sombre et clair de chaque écran relues par la session principale, mémoire, sécurité, dry-run de chaque action Buffer sur les vrais épisodes.

**Non vérifié en vrai** (volontairement, ce sont les publications de Sacha) : l'exécution réelle des actions Buffer et des écritures d'idées depuis l'interface ; les gestes au doigt (balayage, glisser, tirer pour rafraîchir) n'ont été vus qu'en émulation tactile. À essayer par Sacha sur un épisode sans enjeu.

**Décisions prises sans demander** : retirer = mettre de côté ; recréer le post pour changer l'heure/le mode ; `--forcer-titres` ignore `a_partir_du` ; « En cours » et « T'attendent » séparés (fenêtre de 3 h) ; percée = vidéos de moins de 7 jours ; arrivée > 3 ans affichée en clair ; tas Node plafonné à 64 Mo ; routage par hash maison (wouter gardait `?compte=` dans le chemin).

**Reste** : Tailscale (arrêté) puis `tailscale serve --bg 4747` et installation sur l'iPhone ; lecture de `retours.jsonl` par la production (hors mission) ; commentaires TikTok (piste : onglet Communauté de Buffer) ; 2ᵉ machine.

**Constats** : disque à ~10 Go libres (< 15 Go exigés par la production) ; ville-absurde réglée en rappel mais ses posts programmés sont en automatique (`rappel: false` dans leurs meta.json) ; dans-cette-ville n'a rien de programmé.
