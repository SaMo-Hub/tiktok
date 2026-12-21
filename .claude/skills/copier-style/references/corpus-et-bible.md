# Corpus de référence et bible du style

## Sommaire
1. Choisir les vidéos
2. Extraire et choisir les images
3. `choix.json`
4. Ce qu'on mesure pour la bible
5. Les 5 traits du style

## 1. Choisir les vidéos

- **5 à 10 vidéos récentes** du même compte (le style d'un créateur dérive avec le temps ; Sacha veut les récents). Les plus vues d'abord : c'est leur niveau qu'on vise.
- Les télécharger toutes dans `ref/brut/` avec `refs.py` (yt-dlp ; repli gallery-dl avec les cookies de Chrome pour Instagram). Rester sous ~50 téléchargements Instagram par passage.
- Si Sacha a désigné une vidéo précise comme niveau à atteindre (« The Black Orb », « The Gulf Wars »), elle est la référence principale ; les autres servent à vérifier qu'un trait est constant et non un accident de cette vidéo.
- Une analyse déjà faite existe peut-être dans `docs/veille/` (Black Orb, Toromation, Moussa City) : la lire avant de remesurer.

## 2. Extraire et choisir les images

`refs.py` donne une image par plan et une planche contact par vidéo. Parcourir les planches (ou les confier à un sous-agent qui renvoie une liste « plan, instant, ce qu'on y voit ») et retenir :

| Pour | Images à retenir |
|---|---|
| chaque personnage | face, trois-quarts, profil, dos ; un gros plan net par expression ; mains ; pose d'action ; plans où il parle |
| les couleurs | le même élément sous 3 à 5 éclairages différents (une seule image ment sur la teinte) |
| les décors | plans larges, plans d'ensemble, 2 ou 3 plans « typiques » qui serviront de plans témoins |
| la lumière | jour, nuit, intérieur, contre-jour s'ils existent |
| les effets | chaque effet image par image (`refs.py --dense`) |
| le mouvement | 2 ou 3 extraits de 2-5 s (marche, geste, parole, action) en `--dense` |

Critères d'une bonne image de référence : nette (pas d'image de transition ni de flou de mouvement), sujet de face ou de profil franc (une tête vue de biais déforme toutes les mesures du visage : menton plus haut ou plus bas), sans sous-titre ni effet devant. `refs.py --instants` ressort l'image en PNG pleine résolution ; avancer de quelques centièmes si l'image est floue.

Outils d'appoint : `essais/style-histoire/outils/gros_plans.py` repère les gros plans de visages dans une vidéo ; `essais/style-toro/outils/blobs.py` repère les taches sombres (yeux, sourcils, bouche) dans une zone.

## 3. `choix.json`

Les images retenues se notent dans `ref/choix.json`, pour que toute session (et tout sous-agent) reparte des mêmes :

```json
{
  "toro": {
    "neutre": {"video": "FICPnQYxNBQ", "t": 12.40, "zone": [310, 420, 520, 520], "yeux": [[402, 598], [610, 596]]},
    "colere": {"video": "LCpf7Spzm00", "t": 3.07, "zone": [280, 400, 560, 560]}
  },
  "decor": {"cour": {"video": "Sfd3q3QMFoM", "t": 44.0}}
}
```

`yeux` (ou deux autres repères) sert à `aligner.py`. Un repère caché (sourcil sous la frange) se note comme supposé dans `STYLE.md`.

## 4. Ce qu'on mesure pour la bible

Remplir `STYLE.md` (modèle `assets/STYLE-modele.md`) **avec des chiffres**, chacun avec sa source (vidéo, instant).

- **Couleurs** : `palette.py` sur le même élément dans plusieurs images (`palette.py a.png b.png c.png --zone x,y,l,h`), ou `--points` pour un point précis. Noter hex et TSL.
- **Proportions** : sur images alignées, en % (hauteur de tête / hauteur totale, largeur des épaules en têtes, centre des yeux en % de la hauteur de tête, écart des yeux en % de la largeur…). La grille de `comparer.py --zoom` ou `essais/style-toro/outils/loupe.py` aide à lire les coordonnées ; `essais/style-toro/outils/mesure.py` relève les bords colonne par colonne.
- **Traits** : épaisseur en px rapportée à une image de 1080 de large ; contour ou non ; couleur du trait (noir pur ou teinte foncée de la couleur ?).
- **Rendu** : aplats, cel à 2 tons, dégradés doux, 3D éclairée, pixel ; ombres peintes ou portées ; grain, flou de profondeur, étalonnage.
- **Lumière** : `essais/style-roblox/outils/contraste.py` (écart type, part de noirs, teinte des ombres), `stats_lumiere.py`.
- **Rythme et caméra** : `refs.py` (plan médian, plans par minute), `docs/veille/outils/camera.py <dossier>` (zoom, panoramique, tremblement par plan), `docs/veille/outils/analyse_videos.py <dossier>` (voix mot à mot, coupes, pauses, niveau de fond sonore), `essais/style-roblox/outils/planche_rythme.py`. Ces deux scripts lisent `<dossier>/videos/*.mp4` : faire un lien `videos` vers `ref/brut`.
- **Habillage** : police (la reconnaître ou choisir la plus proche, libre de droits), taille en px à 1080, contour, couleurs, position verticale en %, mots par écran, animation d'entrée.

## 5. Les 5 traits du style

En tête de `STYLE.md`, écrire les 5 traits qui font qu'on reconnaît ce style au premier coup d'œil (ex. Toromation : yeux anime très grands et sombres sur tête cubique ; ombrage peint sur les habits ; plans de 0,7 s avec zoom avant ; sous-titres jaunes à contour épais ; expressions en coupe sèche). Ce sont eux qu'on vérifie en premier à chaque jalon. Un rendu propre mais sans l'un de ces traits est « pas de la même qualité » aux yeux de Sacha.
