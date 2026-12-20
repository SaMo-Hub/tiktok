# Régie — spécification d'interface (niveau 0, écrite par la session principale)

Références à regarder avant de coder : `outils/tableau-de-bord/references/*.jpg` (Buffer mobile en mode sombre, Orca « Activité »). Sacha est presque toujours sur iPhone, en mode sombre. On reprend l'esprit (calme, cartes, une action par écran), pas le pixel.

## Principes
- Mobile d'abord, conçu et vérifié à 390 × 844. Bureau secondaire (≥ 1024 px : navigation en colonne à gauche, file en deux colonnes).
- Jetons uniquement : `src/styles.css` (couleurs `bg-surface`, `text-texte-2`, `bg-accent-fond`…, rayons `rounded-carte`, `rounded-vignette`, tailles `text-grand-titre`, `text-titre`, `text-corps`, `text-corps-2`, `text-legende`). Aucune couleur ni taille en dur. Espacements de Tailwind (échelle 4 px). Marge latérale de page : 16 px.
- Vocabulaire du projet, en français : épisode, série, compte, chaîne, créneau, file, rappel, prêt, mis de côté, publiée. Dates avec `Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris" })`, nombres avec `Intl.NumberFormat("fr-FR")` (espace fine insécable), `tabular-nums` (classe `chiffres`) sur les chiffres.
- Une seule action principale par écran. Les actions secondaires vont dans une feuille du bas (vaul), jamais dans une fenêtre centrée.
- Cibles ≥ 44 px. Aucun état qui dépende du survol (`@media (hover: hover)` seulement pour un bonus souris). Appui : `active:scale-[0.97]` sur boutons et cartes, transition `transform` 140 ms `--ease-sortie`. Jamais `transition: all`.
- Données : TanStack Query. Tout ce qui est visible au démarrage est préchargé à l'ouverture (aujourdhui, file, atelier, idées, comptes) : changer d'onglet n'affiche jamais de chargement. Stale-while-revalidate : on montre l'ancien contenu, petit indicateur discret si rafraîchissement long. Pas de spinner avant 600 ms ; squelette seulement au tout premier chargement, aux dimensions exactes.
- Écritures : optimiste quand c'est réversible (réordonner, ajouter un titre) avec toast « Annuler » ; pour Buffer (lent), bouton avec spinner en ligne et libellé au présent (« Programmation… »), puis toast du même verbe (« Programmé à 17 h ») ; erreur = toast rouge qui dit quoi faire.
- Toasts : sonner, en bas au-dessus de la barre d'onglets, 4 s.
- Vides aimables : une phrase qui dit pourquoi c'est vide et quoi faire, une action si elle existe. Pas d'illustration.
- Mouvement : feuilles 260 ms ease-out (vaul gère), pas d'animation d'entrée sur les listes (vues 50 fois par jour), arc vivant en rotation linéaire continue, `prefers-reduced-motion` respecté (déjà dans styles.css).

## Coquille (L4)
- Grand titre de page (`text-grand-titre`, gras) en haut à gauche, comme Buffer (« Publier ») et Orca (« Activité »). Sous-titre gris optionnel (date du jour sur Aujourd'hui). Zone droite de l'en-tête : une ou deux pilules d'action (40–44 px, `bg-surface-2`).
- Barre d'onglets **flottante** (référence Buffer) : pilule `bg-verre` + `backdrop-blur-xl`, `shadow-flottante`, bord `border-ligne`, hauteur 64 px, à 12 px des bords et au-dessus de `env(safe-area-inset-bottom)`. 5 onglets icône + libellé (13 px) : Aujourd'hui (`Sun`), File (`CalendarDays`), Atelier (`Sparkles`), Idées (`Lightbulb`), Comptes (`ChartColumn`) — lucide-react. Onglet actif : capsule `bg-accent-fond` + `text-accent`, transition de la capsule par `transform` (une capsule unique qui glisse, 260 ms `--ease-deplacement`).
- Pastille sur l'onglet Aujourd'hui quand il y a une alerte grave ; point vivant sur Atelier quand une session tourne.
- Bouton flottant rond 60 px `bg-accent-plein text-sur-accent` à droite de la barre, seulement sur Atelier (« Fabriquer une vidéo », icône `Plus`) et Idées (« Ajouter un titre ») ; la barre se raccourcit pour lui laisser la place comme dans Buffer.
- Sous-onglets flottants (File) : segmented control en pilule `bg-verre` juste au-dessus de la barre, comme « File d'att… / Brouillons / … » de Buffer.
- Contenu : `min-h-dvh`, padding haut `env(safe-area-inset-top) + 12px`, padding bas = barre + 24 px (+ sous-onglets si présents).
- Routage par hash (wouter `useHashLocation`) : `#/`, `#/file`, `#/file/prets`, `#/file/publiees`, `#/file/erreurs`, `#/atelier`, `#/atelier/<id session>`, `#/idees`, `#/idees/<chaine>`, `#/comptes`, `#/comptes/<pseudo>`, `#/video/<chaine>/<dossier>`. Filtre de compte dans la requête : `?compte=flagrantdelire`. Le retour arrière restaure le défilement de chaque onglet.
- Tirer pour rafraîchir sur toutes les listes (hook maison : seuil 70 px, résistance, petit arc qui tourne, `navigator.vibrate` absent sur iOS → rien).
- Balayage horizontal sur les cartes (hook maison, pointer events, `touch-action: pan-y`) : révèle 1 ou 2 actions à droite (largeur 80 px chacune), seuil 40 % ; relâcher au-delà de 70 % déclenche l'action principale. Accessible aussi par le menu ⋮ (jamais la seule voie).
- PWA : `public/manifest.webmanifest` (name « Régie », short_name « Régie », display standalone, start_url « / », background/theme #121212), icônes PNG 180/192/512 et maskable 512 générées depuis `public/icone.svg` (pictogramme simple : un « R » ou une claquette sur fond vert sauge), `apple-touch-icon.png`.
- Client API (`src/lib/api.ts`) : `fetch` JSON, en-tête `X-Regie: 1` sur toute requête non GET, erreurs → `Error` avec le message du serveur (`{erreur}`), tâches longues : `POST /api/actions` renvoie `{tache}`, puis interrogation `GET /api/taches/:id` toutes les 1 s jusqu'à `ok|erreur`.
- SSE (`src/lib/flux.ts`) : `EventSource` avec reconnexion, met à jour le cache TanStack Query.

## Aujourd'hui (L5a)
1. Alertes (seulement s'il y en a) : cartes compactes empilées, icône à gauche, fond `*-fond` selon le niveau (grave = erreur, attention, info = surface-2, bonne = succès), titre 15 px gras + détail 13 px, toute la carte est un lien vers `lien`. Au-delà de 3 : « + N autres » dépliable.
2. « Claude travaille » : lignes façon Orca (voir Atelier) ; max 3 + « Tout voir ». Vide : « Aucune session en cours. » + lien « Fabriquer une vidéo ».
3. « Publications du jour » : frise verticale, une ligne par créneau : heure (tabular, 15 px gras), vignette 9:16 de 40 × 71, titre + compte, statut à droite (pastille). Créneaux passés atténués avec ✓ publiée ; prochain créneau mis en avant (bord accent). Toucher = fiche vidéo.
4. « Comptes » : une ligne par compte : avatar 32 px, pseudo, barre de progression abonnés / 10 000 (barre 6 px arrondie `bg-surface-2` + remplissage `bg-accent-plein`), chiffre « 455 / 10 000 ». Sans relevé : « Pas encore de relevé ».

## File (L5a) — référence Buffer
- En-tête : grand titre « File », à droite pilule « Pause » quand un compte est filtré.
- Rangée d'avatars défilante (filtre) : « Tous » puis un avatar 44 px par compte actif (avatar Buffer ou initiale sur couleur dérivée du pseudo, pastille TikTok noire en bas à droite comme Buffer), pseudo dessous (13 px), badge « 7/10 » en haut à droite. Sélection = anneau accent 2 px. Comptes archivés dans une feuille « Archivées » en bout de rangée.
- Compte filtré : bandeau comme Buffer « 8 places sur 10 dans Buffer » avec anneau de progression, et si en pause : « En pause jusqu'au 21 déc. » + « Reprendre ».
- Jours : titre de section « Aujourd'hui, » en gras + « 18 déc. » en `text-texte-2` (exactement le style Buffer), puis « Demain, 19 déc. », puis « dimanche 20 déc. ».
- Carte de créneau occupé (référence Buffer) : `bg-surface rounded-carte border border-ligne`, padding 16, à gauche avatar 40 (si « Tous ») + épingle `Pin` + heure 17 px gras + pseudo 15 px ; pastille d'état à droite de l'heure : rappel = carré arrondi `bg-rappel-fond` avec icône `Smartphone` (comme Buffer), erreur = `CircleAlert` rouge, envoi = arc vivant, publiée = `CircleCheck` succès ; titre de l'épisode (17 px, gras, 2 lignes) + série (13 px, texte-2) ; à droite vignette 9:16 de 84 × 150 `rounded-vignette` avec bouton lecture rond translucide. Pied de carte : ⋮ à droite (44 px) qui ouvre la feuille d'actions. Toucher la carte = fiche vidéo. Balayage gauche : « Heure » (surface-3) et « Retirer » (erreur).
- Créneau libre : carte pointillée `border-dashed border-ligne-forte` hauteur 64, « Créneau libre · 17 h 00 » + « Programmer » (texte accent) → feuille de choix d'un épisode prêt de la même chaîne.
- Feuille d'actions d'un épisode programmé : Voir la vidéo · Changer l'heure (sélecteur date + heure, créneaux libres proposés en puces + « autre heure ») · Passer en rappel / Passer en automatique (explication d'une ligne : « Buffer te notifie, tu ajoutes le son et tu publies à la main ») · Retirer de la file (rouge ; confirmation dans la feuille : « L'épisode est mis de côté, il ne repartira pas tout seul »). Posts « programmés à la main » : actions Buffer grisées avec explication.
- Sous-onglets flottants : File · Prêts (n) · Publiées · Erreurs (n, rouge si > 0).
  - Prêts : cartes d'épisodes prêts (« Programmer » → feuille de choix d'un créneau libre de sa chaîne) + section « Mis de côté et bloqués » (blocage affiché en clair, « Remettre en file »).
  - Publiées : cartes avec date de publication, « Ouvrir dans TikTok » (lien), stats si dispo.
  - Erreurs : message d'erreur Buffer en clair + « Voir dans Buffer » / « Remettre en file ».
- Feuille « Pause » : date de fin (puces : demain, 3 jours, 1 semaine, date libre), case « Retirer aussi les N posts déjà programmés avant cette date », bouton « Mettre en pause ».

## Fiche vidéo (L5a)
- Page plein écran avec bouton retour (chevron, 44 px) flottant en haut à gauche sur la vidéo.
- Lecteur `<video playsInline controls preload="metadata" poster=vignette>` 9:16, largeur pleine jusqu'à 62dvh de haut, centré, `rounded-carte`.
- Dessous : titre (22 px), série · compte, statut + heure prévue ; rangée d'actions (mêmes actions que la feuille, en pilules) ; légende complète (repliée à 4 lignes, « Voir plus ») ; « Texte de couverture à ajouter » si présent ; statistiques (petites tuiles 2 colonnes façon Buffer Insights : vues, likes, commentaires, partages, enregistrements + courbe des vues) ou « Les statistiques arrivent avec le premier relevé » ; script repliable (police normale, pas monospace) ; « Mon retour » : textarea 16 px, bouton « Envoyer » (désactivé si vide… non : toujours actif, message si vide), liste des retours précédents (date + texte).
- « Ouvrir dans TikTok » si `publication.lien`.

## Atelier (L5b) — référence Orca
- Grand titre « Atelier ». Section « En cours N » (comme « Actifs 5 ») : liste groupée dans une carte `bg-surface rounded-carte` à séparateurs internes indentés. Ligne : à gauche arc vivant (cercle 16 px, bord 2.5 px `border-vivant` dont un quart transparent, rotation linéaire 1 s) ou cloche `Bell` `text-attention` si `attend_reponse` ; titre 17 px gras tronqué ; durée à droite (« 12 min », texte-2, tabular) ; ligne 2 : dernier événement (15 px, texte-2, 1 ligne) ; ligne 3 : astérisque Claude (`Asterisk` couleur rappel) + chaîne ou dossier + puce de phase (« Écriture · Opus », « Fabrication · Sonnet », « Relecture · Opus ») pour la production, ou « Session » pour l'interactive. Toucher = page de la session.
- Section « Machines » : ligne point vert/gris + « MacBook Pro » + « Mémoire 11,2 / 16 Go · 42 Go libres · 2 rendus · 87 % » ; toucher = feuille avec la liste des rendus (commande abrégée + durée) et la batterie. Ligne grisée « PC portable — bientôt ».
- Section « Historique » : lignes avec `CircleCheck` succès ou `CircleX` erreur, titre, date relative, durée, coût (« 1,84 $ » ou « ≈ 1,84 $ »), raison d'échec en 13 px rouge. Groupées par jour.
- Bouton flottant « Fabriquer » → feuille : choix de la chaîne (liste de `chaines_fabricables`, en pause = puce grise « en pause », toujours lançable), titre optionnel (champ 16 px, « Sinon : premier titre de la liste »), interrupteur « Publier dans Buffer » (défaut : oui), bouton principal « Lancer la fabrication ». Si `production.en_cours` : bouton désactivé + « Une production tourne déjà ».
- Page session `#/atelier/<id>` : en-tête collant avec le titre de la session au centre **balayable horizontalement** (idée Orca de Sacha) : balayer gauche/droite passe à la session voisine (sessions en cours puis historique), avec rangée de points / numéros « 2 / 5 » sous le titre et puces numérotées touchables pour sauter directement. Bouton retour à gauche, « Arrêter » (rouge, seulement si `arretable`) à droite → confirmation dans une feuille.
  - Fil : événements lisibles. Texte de Claude = paragraphes 17 px (markdown léger : gras, `code`, listes). Outils = lignes grises 15 px avec icône (`FileText` lire, `Pencil` modifier, `Terminal` commande, `Search` chercher, `Bot` sous-agent) et le résumé ; les actions consécutives se regroupent en « 6 actions » dépliable. Erreurs en rouge. Messages de Sacha (interactive) dans une bulle `bg-surface-2` alignée à droite. Résultat final = carte avec issue, durée, coût.
  - Pied collant : tokens (entrée, sortie, cache) en 13 px + coût + durée.
  - En direct par SSE : nouveaux événements ajoutés en bas ; défilement automatique seulement si on est déjà en bas, sinon pilule « Nouveaux événements ↓ ».

## Idées (L5b)
- Grand titre « Idées », sélecteur de chaîne en puces défilantes (chaînes actives d'abord ; « Archivées » en dernière puce qui ouvre une feuille). Bouton « Générer des titres » (pilule, icône `Sparkles`) dans l'en-tête.
- Bandeau verrou si `verrouillee` : « La production tourne : la liste est verrouillée. » (attention).
- Section « À choisir (15) » si propositions : cartes cochables (case ronde 24 px, toute la ligne touchable), titre 17 px + angle 15 px texte-2 ; compteur collant « 3 / 5 choisis » + bouton principal « Ajouter 3 titres » + secondaire « Écarter les autres » (confirmation). 5 est une cible affichée, pas une limite stricte.
- Section « À faire (n) » : lignes `[ ]` réordonnables par glisser (poignée `GripVertical` 44 px à droite, appui long 150 ms sur la poignée, dnd-kit avec `TouchSensor`/`PointerSensor` + `restrictToVerticalAxis` maison), balayage gauche = « Supprimer » (toast « Annuler » 5 s avant l'appel réel), section (`##`) en légende si elle change.
- Section « En cours » : lignes `[~]` avec arc vivant. Section « Faits » repliée par défaut : lignes `[x]` avec lien vers la fiche vidéo quand `dossier` correspond à un épisode.
- Bouton flottant « Ajouter un titre » → feuille : titre (16 px), angle (optionnel), choix « En tête / À la fin » (défaut en tête), bouton « Ajouter ».

## Comptes (L5b)
- Grand titre « Comptes ». Une carte par compte : avatar 48, pseudo, série publiée en ce moment, deux jauges (abonnés / 10 000 ; vues 30 j / 100 000) avec chiffres, « Arrivée estimée : entre mars et juin 2027 ». Compte introuvable : bandeau attention « Introuvable — renommé ? ».
- Fiche compte `#/comptes/<pseudo>` : grands chiffres (abonnés, vues 30 j) en tuiles 2 colonnes façon Buffer Insights avec variation (+327) ; courbe des abonnés (SVG maison, aire légère `accent-fond` + trait `accent`, axe minimal, points ronds sur les sauts, toucher un point = puce avec la vidéo responsable → fiche vidéo) ; tuiles « Gain moyen / jour » 7 j et 30 j, « Abonnés pour 1 000 vues » ; « Objectif 10 000 » : fourchette d'arrivée + « Pour y arriver le [date] il faut +N abonnés / jour » (champ date 16 px, défaut : dans 90 jours) ; « Vidéos » : classement (rang, vignette 9:16 40 px, titre, vues, ratio « ×6,2 » coloré si ≥ 5), bouton « Faire la suite » sur les vidéos qui percent (ajoute « <titre> — partie 2 » en tête de la liste d'idées de sa chaîne, toast avec lien vers Idées).
- Sans relevé : carte vide aimable « Les chiffres arrivent avec le premier relevé (`outils/suivi/releve.py`). » + liste des comptes suivis (pseudo, série) quand même.

## Bureau (secondaire)
≥ 1024 px : barre d'onglets remplacée par une colonne de navigation à gauche (240 px), contenu centré 720 px max ; File en deux colonnes (jours à gauche, Prêts à droite).
