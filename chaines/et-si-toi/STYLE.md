# Charte visuelle — Stickman

Référence : Ifverse (YouTube @IfverseTales). Analysés le 2026-10-24 : le Short « You Score 100 on Every IQ Test. On Purpose. » (gb99WfuE9yo, 55 s) et la vidéo phare « What If Your Reaction Time Was 10x Faster? » (MroF1XmHOZw, 7 min 13, 4,4 M vues). Images dans `references/frames/`.

> On reprend la **grammaire visuelle et narrative**, jamais les personnages, textes ou plans d'Ifverse.

## 1. Rendu global

- Animation **vectorielle 2D plate**, ambiance cinéma sombre et feutrée : décors désaturés (bleu nuit, violets, couchers de soleil chauds), **profondeur de champ** (arrière-plan flou, parfois un premier plan flou), vignettage, halos de lumière doux.
- Coupe franche environ toutes les **1,8 s** (30 coupes en 55 s). Gros plans visage nombreux.
- Alternance entre scènes jouées et **infographies** : courbe en cloche remplie de petits stickmen, règle graduée, icônes batterie, écrans de téléphone, diagrammes de cerveau tracés au trait clair sur fond bleu nuit.

## 2. Personnage stickman

| Élément | Règle |
|---|---|
| Silhouette | **Noir plein** `#0B0B10` : grande tête ronde (environ 1/3 de la hauteur en plan large, bien plus en gros plan), cou et membres en traits noirs épais à bouts ronds. |
| Lumière de contour | Liseré coloré **décalé** derrière la silhouette (forme pleine, pas un dégradé). Pêche `#F0B478` d'un côté, parfois blanc bleuté de l'autre. C'est la signature du style. |
| Yeux | Formes blanc cassé `#EDE6D6` simples : demi-lunes mi-closes (sournois), ronds avec pupille noire (surpris), > < (douleur), arcs (joie). |
| Sourcils | Traits blancs épais : tout le jeu d'acteur passe par eux. |
| Bouche | Trait blanc, ovale blanc ouvert ou grimace. Pas de nez. |
| Vêtements | Formes de couleur unie par-dessus la silhouette, qui identifient le personnage : sweat à capuche bleu `#306CD8` avec cordons, sweat rouge, blouse blanche, maillot d'arbitre rayé. Accessoire turquoise `#24C0B4` (barrette). Lunettes rondes. |
| Mains | Moufles noires en gros plan, sinon simples bouts de bras. |

Expressions minimales : neutre, sournois (paupières mi-closes + sourire en coin), choc, inquiet (sourcils en accent circonflexe), joie, douleur (> <), concentré.

**Réactions exagérées** (02/11/2026, inspirées des vidéos qui percent : on like le personnage pour ses réactions) : panique (yeux géants à pupille minuscule, bouche en D, goutte de sueur, éclats), ébahi, gêné (sueur + joues roses), fier (joues), fou rire (yeux ^ ^, larmes qui tombent), sanglots (torrents de larmes), rage (dents serrées, veine rouge qui palpite). Effets animés : goutte `#8FDCF5`, joues `#E8728A`, veine `#E8434B`, éclats blanc cassé. À mettre sur les temps forts, jamais en continu. Planche : Still `EssaiExpressions`.

## 3. Habillage et motion graphics

- **Bandeau d'interface en haut** (fond noir `#0D0D12`) qui reste à l'écran toute la vidéo avec les chiffres clés du concept (« IQ TEST 100 / REAL IQ ??? ») et un **compteur animé** (100 → 122 → 145 → … → 500). Chiffres jaunes avec glow.
- Étiquettes **« + PLUS »** (vert) et **« – MINUS »** (rouge) pour structurer avantages et inconvénients.
- Tampons et panneaux posés de travers (« EXACTLY AVERAGE », « ON PURPOSE. ») avec effet d'impact.
- Carte titre jaune « WHAT IF YOU HAD 500 IQ? » sur fond sombre.

## 4. Sous-titres

- **2 à 4 mots** par carton, **TOUT EN CAPITALES**, sans-serif très grasse (candidats libres : Montserrat ExtraBold ou Black, Poppins ExtraBold).
- Jaune `#F5C530` avec contour sombre fin et ombre. **Variante bleu clair ou cyan pour les répliques** d'un personnage (à confirmer sur d'autres vidéos).
- Centrés, à **environ 73 % de la hauteur**.

## 5. Narration et structure

- Concept **« What if… » à la 2ᵉ personne** (« You score 100 on every IQ test. On purpose. »). Phrases courtes, chutes sèches, voix off posée et mystérieuse.
- Structure observée :
  1. Accroche paradoxale (0–3 s) + bandeau de compteur qui intrigue.
  2. Révélation du pouvoir (« Real IQ… is 500 ») avec la courbe en cloche et le compteur qui grimpe.
  3. **PLUS** : exemples concrets et drôles (batterie qui dure un mois, olympiade résolue au petit-déj).
  4. **MINUS** : le prix à payer (plus rien n'excite, dopamine), illustré par des diagrammes.
  5. Tension ou cliffhanger (appel « UNKNOWN », « your mom »).
  6. Carte titre puis **retour au plan d'ouverture** : fin en boucle.
- Titres : « What If You… ? », « POV: You're… », « The Smartest Person Alive… ». Format long (7 à 9 min) sur YouTube, Shorts de 50 à 60 s. Sur TikTok, viser 61 s ou plus.

## 6. Son

- Loudness mesurée : **-14 LUFS intégrés**. Voix très présente, nappes d'ambiance et « whoosh » ou « impacts » sur les tampons et révélations.

## 7. Production (traduction technique)

- Tout est faisable **en code SVG dans Remotion** : silhouette + liseré décalé (même tracé dupliqué, translaté, coloré), yeux et sourcils en calques animés par spring, vêtements en formes.
- Décors : illustrations vectorielles en code ou images IA « flat vector », floutées (CSS `filter: blur`) pour la profondeur de champ.
- Bandeau, compteurs, courbes et diagrammes : composants React réutilisables, animés par `interpolate` et `spring`.
