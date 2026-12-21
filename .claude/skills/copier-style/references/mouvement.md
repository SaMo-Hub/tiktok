# Mouvement : animation, caméra, montage, habillage, son

Une image fixe ne dit rien du timing ; c'est pourtant le rythme que Sacha juge en premier (« le plus important c'est le rythme »). On mesure la référence, on refait une séquence témoin plan pour plan, on compare en vidéo.

## Sommaire
1. Mesurer la référence
2. Animation des personnages
3. Caméra et valeurs de plan
4. Montage
5. Habillage (sous-titres, textes)
6. Son et rythme de la voix
7. Séquence témoin et contrôles

## 1. Mesurer la référence

| Quoi | Outil |
|---|---|
| plans : nombre, durée médiane, plans par minute | `refs.py` (`resume.json`) |
| mouvements de caméra par plan : zoom, panoramique, tremblement, luminosité | `docs/veille/outils/camera.py <dossier>` (lit `<dossier>/videos/*.mp4`) |
| voix mot à mot, coupes, pauses, silences, chocs sonores, niveau du fond | `docs/veille/outils/analyse_videos.py <dossier>` puis `comparer.py <dossier> …` du même dossier (médianes) |
| une image toutes les 0,5 s + coupes | `essais/style-roblox/outils/planche_rythme.py <mp4> <jpg>` |
| un mouvement image par image | `refs.py --dense <id> t0 t1` ou `essais/style-roblox/outils/planche_extrait.py <mp4> <jpg> <début> <durée> --fps 30` |
| gros plans de visage | `essais/style-histoire/outils/gros_plans.py` |

Analyses déjà faites, à relire avant de remesurer : `docs/veille/2026-12-15-black-orb-analyse.md`, `docs/veille/2026-12-21-toromation-animation.md`, `docs/veille/2026-12-21-moussa-camera-rythme.md`.

Exemples de chiffres relevés (pour l'ordre de grandeur) : Toromation, plan médian 0,73 s, 80 à 110 plans par minute, zoom avant de +16 à +25 % sur 75-85 % des plans, roulis 3 à 6°, secousse sur 15-30 % ; Black Orb, plan médian 1,0 s, 0,5 s sur les énumérations, 3 à 7 s dans l'émotion ; Moussa City, 6 à 11 pauses de voix par minute avec la musique qui remonte dans les trous.

## 2. Animation des personnages

**Relever** sur les extraits denses : images par pose (animé « sur les 1 » ou « sur les 2 », poses tenues), amortis (départ et arrivée), anticipation et suivi, respiration au repos, marche (pas par seconde, rebond), cadence de la bouche, clignements, changements d'expression (coupe sèche ou fondu), part du corps qui bouge.
**Construire** : poses clés puis interpolation ; tout ce qui change dans un plan se fond sur 3 à 6 images (jamais `t < x ? A : B`) ; IK des mains continue dans le temps (départ fixe par plan) ; le corps entier joue.
**Déjà raté** : persos rigides, seuls les bras bougent ; combats saccadés ; têtes qui tremblent et bras qui basculent d'une solution IK à l'autre ; images fixes avec zoom à la place d'une animation.

## 3. Caméra et valeurs de plan

**Relever** la part de chaque valeur de plan (très gros plan, gros plan, plan rapproché, plan large), les angles (contre-plongée, plongée), les mouvements (zoom avant continu, roulis, secousse sur les impacts, travelling), la focale apparente. En 9:16 Three.js : champ ~20° de large ; deux sujets à 6 unités d'écart demandent ~25 de recul ; gros plan vers 10 unités (fov 32, tête ≤ 55 % de la largeur), sauf si la référence fait autrement (Toromation : très gros plans sur 3 à 13 % des plans, accepté par Sacha pour cette chaîne).
**Déjà raté** : caméra dans les cheveux, sujet caché, plans où « on voit pas grand-chose », caméra immobile quand la référence bouge toujours.

## 4. Montage

**Relever** : transitions (coupe sèche, flash, glitch, filé, fondu), zooms ou secousses aux coupes, coupes sur la voix (début de mot ?), champ-contrechamp.
**Règles de la maison** : plans d'au moins ~0,6 s en action (1,2 s sur les plans à contact) ; coupe au début d'un mot ; axe de caméra changé d'au moins 30° à chaque coupe sur un même sujet ; jamais deux plans consécutifs avec la même caméra ; jamais trois gros plans de suite sur la même tête ; l'image dit la même chose que la voix, au même moment ; carton de fin ≤ 1 s, textes visibles dès la première image.

## 5. Habillage

**Relever** : police (Outfit Black dans la maison ; la plus proche libre de droits sinon), taille en px à 1080, épaisseur du contour (Toromation ~9 px), couleurs (Toromation : `#F5DA58`, `#FC5460`, `#62FCD0`, `#54D8F0`), position verticale (~70 % chez Toromation), mots par écran, karaoké, animation d'entrée, textes d'écran (repères « 3 ANS PLUS TÔT », écrans de téléphone, bulles).
**Règles** : aucun mot ne touche une tête, tous les mots à la même taille, jamais sous ~1 450 px.

## 6. Son et rythme de la voix

**Relever** avec `analyse_videos.py` : débit (mots/s), pauses par minute, part de parole, niveau de la musique sous la voix (Toromation : 8 à 10 dB), coupures de musique avant les répliques fortes, bruitages par minute.
**Règles de la maison** (qui priment sur la référence) : narrateur = voix de Sacha, personnages = voix de base de `assets/voix/`, rires = clone de la voix de Sacha, jamais de musique extraite d'autres créateurs. Contrôle : `essais/style-roblox/outils/controle_rythme.py episodes/<ep>`.

## 7. Séquence témoin et contrôles

Refaire **5 à 10 s de la référence plan pour plan** (même découpage, mêmes valeurs de plan, même timing), puis :

```bash
$PY -I $S/cote_a_cote.py ref/brut/<id>.mp4 out/temoin.mp4 -o planches/temoin.mp4 --ref-debut 12.0 --duree 8
$PY -I $S/cote_a_cote.py ref/brut/<id>.mp4 out/temoin.mp4 -o planches/temoin-lent.mp4 --ref-debut 12.0 --duree 8 --vitesse 0.5
```

Contrôles obligatoires avant de montrer du mouvement (Sacha : « sinon on ne pourra pas automatiser ») :
- `essais/style-roblox/outils/sauts.py <mp4>` à zéro suspect non expliqué, `triplets.py` pour voir chaque suspect (avant / suspect / après) ;
- `essais/style-roblox/outils/controle_images.py <mp4>` (images noires et mosaïques), ou `chaines/et-si-tu/pipeline/glitchs.py` ;
- distances corps / corps et corps / décor sur les plans à contact ;
- relecture par l'agent `relecteur` à 4 images par seconde au moins, puis image par image sur chaque doute ; « visible à vitesse normale » bloque.

**J4** : la séquence témoin côte à côte, à vitesse normale et ralentie.
