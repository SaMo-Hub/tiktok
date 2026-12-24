# File d'attente commune des rendus (23/12/2026)

Tout `remotion render` ou `still` attend son tour tout seul : `file.js` est appelé par chaque `remotion.config.ts`. Aucun script à modifier.

- **Nombre de rendus selon la mémoire libre, de 1 à 4** (demande de Sacha, 23/12/2026) : un rendu de plus part si au moins 40 % de la mémoire est libre, sans tension signalée par macOS, et 20 s après le départ précédent (le temps de voir sa mémoire monter). Sinon on n'en ajoute pas ; un rendu lancé n'est jamais coupé, et il y en a toujours au moins un. Réglages en tête de `file.js` (`PLACES_MAX`, `LIBRE_MIN`, `MONTEE`).
- Tout programme gourmand compte, puisqu'on lit la mémoire réelle : le générateur de musique IA (`outils/musique-ia`, 10 à 17 Go) réduit la file à presque rien tant qu'il tourne.
- Un seul final à la fois, deux s'il y a au moins 3 places ou si aucun essai n'attend. Final = vidéo pleine taille de plus de 300 images ; le reste (demi-taille, `--sequence`, extraits courts, images fixes) est un essai.
- Les morceaux d'un même film (même composition) se suivent : le film commencé le premier finit le premier.
- Une image fixe (`still`) passe devant les essais. La place suivante est gardée au film final qui attend.
- Les rendus lancés hors de la file (scripts `.mjs`, ancienne configuration) sont comptés s'ils apparaissent comme `remotion render`.

| Commande | Effet |
| --- | --- |
| `node outils/file-rendus/file.js` | voir les rendus en cours et en attente |
| `node outils/file-rendus/file.js urgent <vidéo 1> <vidéo 2>…` | ordre de priorité ; un bout du nom de `videos.json` (`dos "mur interdit"`), sinon une expression régulière cherchée dans la composition ou la sortie. Remplace l'ordre précédent ; les vidéos non citées passent après |
| `node outils/file-rendus/file.js normal` | revenir à l'ordre normal |
| `FILE_RENDUS=non <commande>` | passer hors file : seulement si Sacha le demande |
| `node outils/file-rendus/test.js` | tester les règles |

**Lancer un rendu en arrière-plan** (`run_in_background`) : l'attente peut dépasser les 10 minutes d'une commande au premier plan. Un rendu qui attend n'est pas bloqué, ne pas le relancer. Pendant l'attente, le processus s'appelle `attente-rendu`, pour que les anciens scripts qui comptent les rendus ne le comptent pas.

État dans `~/.tiktok-rendus/` (un ticket par rendu ; ceux des processus morts sont ignorés). Une nouvelle chaîne Remotion doit appeler `attendreSonTour()` à la fin de son `remotion.config.ts`.

**Visible dans la Régie** (onglet Sessions, section « Rendus »). `videos.json` donne le nom lisible de chaque vidéo : ajouter une ligne pour un nouvel épisode, sinon le nom vient de la composition.
