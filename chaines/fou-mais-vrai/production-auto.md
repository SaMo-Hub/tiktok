# Production automatique — Fou mais vrai

Lu par `outils/production/production_quotidienne.py`, qui lance chaque matin une session sans surveillance pour **deux épisodes par jour** (une session par épisode). Sacha a demandé le 27/10/2026 une production **sans validation** : l'image fixe et la voix à faire valider sont remplacées par tes propres contrôles.

## Titre

Le titre de l'épisode est imposé par le script, pris dans `idees/liste-videos.md` (ne pas modifier cette liste). Si son angle indique un épisode déjà commencé, reprendre son dossier et son code au lieu de repartir de zéro.

1. Identifier le sujet exact (Short RicksClips d'origine si le titre en vient), puis **vérifier chaque fait sur une source fiable** et les noter dans `sources.md` de l'épisode. Version populaire contestée : rester sur ce qui est documenté.
2. Réécrire le script en français à partir des faits : jamais le texte, les personnages ni les visuels de RicksClips.
3. Abandonner (`"pret_a_publier": false` + `blocage`) si les faits ne tiennent pas.

## Nouveaux titres

- Reprendre d'abord les titres des Shorts RicksClips **les plus vus** qui ne sont pas encore dans la liste (`references/ricksclips-titres.md`, adaptations françaises dans `../../titres.md` à la racine de l'espace). Vues à rafraîchir avec `yt-dlp --print "%(view_count)s" <url>` si possible.
- À défaut, des curiosités vraies du même type : histoire, objet, métier, combine, loi absurde, cerveau, racontées avec un personnage et un retournement. Éviter l'explication scientifique pure.
- Angle : le sujet réel en une phrase, et le titre d'origine avec ses vues s'il vient de RicksClips.

## Fabrication — style v2 (standard depuis le 03/11/2026)

Sacha a validé le style v2 sur l'épisode 15 (« c'est parfait », 03/11/2026). **Épisode de référence à copier : `remotion/src/episodes/tickets3/`** (`Episode.tsx` pour le montage, `shots.tsx` pour la caméra, les plans et les réglages de rendu, `cast.tsx` pour les apparences). Règles et API : section « Style v2 » du `CLAUDE.md`, chiffres mesurés dans `references/claude-animated-shorts/reports/`.

- **Script** (skill `narration-virale`, à lire et appliquer **avant la voix**, grille ≥ 16/20 ; les règles ci-dessous priment sur le skill) :
  - **61 à 75 s**, soit ~215-250 mots prononcés avec la voix Max (3,3-3,45 mots/s ; ~240-260 mots avec le repli Henri), nombres comptés comme ils seront dits. Viser **~230 mots** : 264 mots donnent 76,5 s avec Max, trop long.
  - Accroche = **paradoxe énoncé comme un fait**, 6 à 10 mots, moins de 2 s, sans date ni contexte ; la 2ᵉ phrase pose la promesse.
  - Une relance concrète toutes les 8-10 s (mais / donc, jamais « et puis »).
  - **Pivot « En fait, »** (ou « Sauf que ») vers 55-60 % de la durée, suivi d'**une analogie du quotidien** en une phrase.
  - Une **réplique sèche** juste après le moment fort quand les faits s'y prêtent (« Bonne nouvelle… / Mauvaise nouvelle… », « Heureusement… / Malheureusement… »).
  - **Chute** dans les 3-5 dernières secondes, qui reprend un détail posé au début ; **la vidéo s'arrête sur le dernier mot** : pas de question finale, pas d'outro (la question va seulement dans la légende).
- **Promesse écrite dès l'image 0** (test décidé le 05/11/2026, audit `../../docs/audit-2026-11-05.md`, à juger sur 10 épisodes) : la chaîne plafonne vers 700 vues quel que soit le sujet, et sa première image est un décor sans texte (le petit `Card` d'ouverture n'apparaît qu'à l'image 3 à 6). Le `Card` d'ouverture est donc **visible dès l'image 0** (`pop(f, 0)`, ou sans animation d'entrée), **plus grand** (le plus gros texte de la vidéo, lisible en vignette sur un téléphone), placé en haut du cadre hors des zones d'interface TikTok, et il dit **l'enjeu en 3 à 6 mots en majuscules** (« IL VOLAIT EN SENS INVERSE », pas « LE CAMBRIOLEUR »), sans répéter mot pour mot la phrase dite. Il reste à l'écran au moins jusqu'à la fin de la 2ᵉ phrase (la promesse). Vérifier l'image 0 dans la planche (`FRAMES=0,15,40`). Rien d'autre ne change pendant ce test (sujets, durée, accroche dite, montage).
- **Voix : voix commune « Max »** (Qwen3-TTS, `outils/voix/`, ~11 min de calcul pour un épisode) **avec repli automatique sur Henri edge-tts +4 %** : `pipeline/.venv/bin/python pipeline/tts_max.py episodes/<dossier>` écrit `voix-essais/voix.mp3` (et `voix-utilisee.txt` : `max` ou `edge-henri +4%` ; un avertissement sur stderr signale le repli). Ne pas relancer en boucle : une seule exécution suffit, le repli est déjà intégré ; `--edge` force Henri. Puis `pipeline/.venv-align/bin/python pipeline/align_local.py episodes/<dossier> episodes/<dossier>/voix-essais/voix.mp3`, puis **`pipeline/.venv/bin/python pipeline/resserrer.py episodes/<dossier> --serre`** (blancs de RicksClips). Ensuite `python3 ~/.claude/skills/narration-virale/scripts/minutage.py episodes/<dossier>` : débit attendu ~3,4 mots/s avec Max (3,6-3,8 avec Henri), durée 61-75 s ; au-delà de 75 s, couper une phrase et régénérer. Les balises d'émotion sont ignorées : l'émotion passe par le texte et le jeu. **Durée de la commande de voix** : 3 à 15 min (chargement du modèle, synthèse, alignement ; plus si une autre chaîne tient le verrou `~/.tiktok-voix.lock`). La lancer avec le délai maximal de l'outil Bash (`timeout` 600000) ou en arrière-plan (`run_in_background`) puis attendre la fin : le délai par défaut de 2 min la couperait en plein calcul. Ne pas la relancer tant qu'elle tourne : le cache `.voix-max/` garde les phrases déjà faites.
- **Personnages : `rig: 'toon2'`** dans chaque apparence (lunettes et accessoires du visage sur les yeux à ±26). Jeu de `references/style-personnages-ricksclips.md` : une expression par mot important, tête qui penche, un geste par plan, seconds rôles qui réagissent. Pas de pose `assis` sans vérifier l'image (bas du torse plus haut qu'en `toon`).
- **Décors** : 3D Three.js, jamais d'image IA. Réutiliser les décors des épisodes précédents quand ils collent, mais varier lieux et ouvertures d'un épisode à l'autre. Objets posés sur un plateau : au moins 1 cm au-dessus.
- **Rendu v2 dans chaque plan** : `post={{ look: 'v2', grade, focus, cInf }}` ; `grade` toujours donné (`'jour'`, `'dore'`, `'nuit'`, `'interieur'`) ; flou (`focus` + `cInf` 11-16) sur les gros plans seulement, environ un plan sur trois ; plans larges nets.
- **Caméra** : `lib/camera2.ts` uniquement (`keys` pour les glissés centrés sur un mot, `punch` sur les mots forts, `kick` sur les impacts) ; jamais de plan figé ; roulis de 3-6° sur environ un plan sur quatre ; un plan toutes les ~2 s.
- **Montage** : celui de `tickets3/Episode.tsx` (coupe franche par défaut ; `fade` seulement aux changements de lieu ou de moment ; `whip` vers les plans « studio » ou schémas ; flash blanc après la promesse).
- **Musique et bruitages composés** (plus le catalogue commun) : écrire `episodes/<dossier>/musique.json` (format en tête de `pipeline/musique/compose.py` ; exemple : `episodes/2026-11-03-tickets-gagnants/musique.json`) avec des sections d'ambiance calées sur les plans, un `stop` ou un `stab` sur les temps forts, des bruitages sur les secousses, whips, cartons et gestes ; tonalité et graine différentes de l'épisode précédent. Puis `pipeline/.venv/bin/python pipeline/musique/compose.py episodes/<dossier> --mix mix.mp3`. Dans `meta.json` : `"musique": {"fichier": "musique.mp3 (composée pour l'épisode)", "attribution": null}`.
- **Contrôles et rendu** : planche (`GL=angle SCALE=0.5 node scripts/stills.mjs <Compo> <dossier>`) regardée et corrigée (personnage hors cadre, torse qui remplit l'image, objet caché) ; vérifier aussi les premières images de l'accroche (`FRAMES=0,15,40`). Vidéo **muette** : `npx remotion render src/index.ts <Compo> <tmp>.mp4 --gl=angle --concurrency=3 --codec=h264 --crf=18 --muted --timeout=90000`, puis le son : `ffmpeg -i <tmp>.mp4 -i episodes/<dossier>/mix.mp3 -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart episodes/<dossier>/render.mp4`. Chercher les images en mosaïque (méthode du `CLAUDE.md`) et les remplacer. Le fichier final s'appelle **`render.mp4`**.

## Publication (fichiers seulement)

- `meta.json` selon le contrat commun : `titre`, `legende` + `hashtags` (ou `texte_tiktok`), `couverture`, `duree_s`, `etiquette_ia` : false (décors codés, aucune image IA).
- Hashtags : `#foumaisvrai` en premier, puis 4 à 6 sur le sujet (`#histoire`, `#japon`…), pas de `#fyp`.
