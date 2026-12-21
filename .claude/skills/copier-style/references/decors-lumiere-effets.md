# Décors, lumière, effets

Ordre : décor (élément par élément) → plan témoin fixe → lumière → effets. Le décor passe avant la lumière (décision de Sacha, 15/12/2026) : une belle lumière sur un fond vide reste un fond vide.

## Décors

**Relever** sur les plans larges : combien de plans de profondeur (premier plan, sujet, milieu, fond, ciel), densité d'objets, flou de profondeur, matières (bois, pierre, crépi : texture fine ou aplat), palette (`palette.py`), éléments qui reviennent (lune, château, tribunes), échelle des portes, sièges et véhicules par rapport aux personnages.

**Construire** chaque élément seul (bâtiment, mobilier, sol, ciel), comparé à son image de référence, puis assembler. Vrais modèles et vraies textures, « qu'on voit bien » ; Blender par script quand Three.js ne suffit pas (modèles importés en glb). Le mobilier se règle sur le corps (assise à hauteur de genou), l'objet tenu sur la main. Avant de fabriquer : chercher dans `bibliotheque/catalogue/index.md`.

**Plan témoin** : refaire un plan précis de la référence au même cadrage (même valeur de plan, même hauteur et inclinaison de caméra, focale estimée), avec un personnage pour l'échelle, et comparer avec `comparer.py` (images de même taille). Deux ou trois plans témoins couvrent le décor typique du style.

**Déjà raté** : plaine verte vide derrière les personnages (chaque image, regardée seule, doit avoir un arrière-plan riche) ; personnages plus grands que le bus ; image IA collée dans une scène (« vraiment horrible ») ; surfaces parallèles trop proches qui scintillent (écart ≥ 0,03) ; élément de décor qui coupe une tête ou qu'un corps traverse.

## Lumière

**Relever** : direction et couleur de la lumière principale, du débouchage, des contre-jours ; contraste chiffré (`essais/style-roblox/outils/contraste.py ref <dossier>` puis `nous <dossier>`) : part de noirs, écart type, teinte des ombres, rapport clair/ombre sur un visage ; ombres portées (nettes, douces, colorées).
**Caler** sur ces chiffres, plan témoin par plan témoin. Juger les personnages d'abord en lumière neutre, puis en lumière de scène.
**Contrôles** : `essais/style-roblox/outils/brulures.py <mp4|dossier>` (visages ou décors brûlés), `comparer.py` (écart de luminosité, saturation et teinte affiché pour chaque paire).
**Déjà raté** : visages et décors brûlés, contraste trop fort ; visage noir devant un fond clair (un contre-jour garde un visage lisible) ; lumières qui « brillent pour rien » (une source éclaire et projette des ombres, avec décroissance) ; doré trop orange (soleil blanc chaud et ciel bleu) ; ambiance dite par la voix pas assez franche (« noir complet » = vraiment sombre, « ville éteinte » = aucune fenêtre allumée) ; cheveux blonds qui virent au blanc.

## Effets

Chaque effet (feu, eau, foudre, aura, fumée, impact) se fait sur un **banc d'essai** avant d'entrer dans un épisode : la référence extraite image par image (`refs.py --dense`), notre effet à côté (`cote_a_cote.py --vitesse 0.5`), même durée de naissance, tenue et disparition.
**Technique validée** (« magnifique, extrêmement bien ») : tout en code, formes stylisées, matériau à aplats + bruit qui défile + érosion à liseré, lumière projetée sur les personnages et le décor (`essais/style-roblox/src/t4/FX5.tsx`). Ne pas reproposer de textures CC0 pour les effets.
**Déjà raté** : boules de feu, fantôme et village en feu « de mauvaise qualité » ; gouttes d'eau peu stylisées ; effet qui ne se lit pas sans le son.
