# Charte visuelle — Encyclo-RPG

Direction choisie par Sacha le 2026-10-24 (piste B de `references/directions.html`, à ouvrir pour voir le rendu animé). L'idée : chaque vidéo est une petite scène de RPG 16 bits où un fait se **débloque** comme un objet de collection, raconté dans une boîte de dialogue.

## 1. Résolution et grille

- Toile logique **135 × 240 px**, agrandie **×8** en 1080 × 1920 (`image-rendering: pixelated`), 30 fps.
- Positions, déplacements et caméra **en pixels entiers** de la toile logique. Pas de rotation, d'échelle non entière, de flou ni d'anti-aliasing sur les sprites.
- Les sprites s'animent par pas, à **12 images/s**. Exemple de rebond d'idle : 1 px, 3 fois par seconde.

## 2. Palette — Sweetie 16 (exclusive)

| Rôle | Couleur |
|---|---|
| Contours, fond de la boîte de dialogue | `#1a1c2c` |
| Eau claire / ciel | `#41a6f6`, `#73eff7` (reflets, rayons) |
| Eau moyenne / profonde | `#3b5dc9`, `#29366f`, `#333c57` |
| Texte, cadre de la boîte | `#f4f4f4`, cadre intérieur `#566c86` |
| Mots clés, bannière | `#ffcd75` |
| Accent chaud (onglet, cœurs) | `#b13e53`, `#ef7d57`, ombre `#5d275d` |
| Végétal | `#38b764`, `#257179`, pointes `#a7f070` |
| Neutres froids | `#94b0c2`, `#566c86` |

- Aucune couleur hors de ces 16. Les dégradés se font par **bandes + tramage en damier** sur 3 à 4 lignes de transition.
- Contours des sprites en `#1a1c2c`, ombre portée sur le côté bas-droit, un reflet de 2 à 3 px en haut à gauche.

## 3. Boîte de dialogue (sous-titres)

- Cadre : x 5 → 120, y 148 → 196 (logique), fond `#1a1c2c`, bord `#f4f4f4`, filet intérieur `#566c86`.
- **Onglet** en haut à gauche : « Fait n° 42 » (numéro réel de l'épisode), fond `#b13e53`, x 8 → 52, y 140 → 150.
- Texte : **Pixelify Sans**, casse normale, blanc `#f4f4f4`. Corps d'environ 8,5 px logiques (environ 68 px en 1080), interligne d'environ 10,5 px, 3 lignes au plus.
- **Machine à écrire** à 30 caractères/s, **déclenchée environ 0,15 s avant la voix** pour que le texte ne traîne jamais derrière. Une phrase courte (1 à 6 mots) par boîte.
- **Mots clés en jaune** `#ffcd75` : le sujet, le chiffre et la révélation (au plus 2 par boîte).
- Indicateur ▼ jaune qui clignote quand la boîte est complète.
- Le texte est rendu en vrai texte haute résolution au-dessus de la toile, aligné sur la grille logique.
- Typographie française : espace insécable avant `! ? :`, guillemets « », points de suspension en un seul caractère (…).

## 4. Habillage

- **Bannière « Fait débloqué ! »** (x 18 → 117, y 40 → 54, cadre jaune, filet `#5d275d`) au moment de la révélation, avec un jingle court.
- Les cœurs, gouttes, objets et icônes qui illustrent le fait sont des **sprites qui « popent »** : 2 images décalées de 3 px vers le haut, puis en place.
- Option à valider plus tard : compteur de collection (« 42 / ∞ ») ou score emprunté au style arcade.

## 5. Zones TikTok (à ne jamais occuper)

- Haut : y < 19. Bas : y ≥ 204. Droite : x ≥ 121 entre y 96 et y 204.
- La boîte de dialogue, l'onglet et la bannière y sont déjà conformes : ne pas les déplacer sans revérifier.

## 6. Scènes et sujet

- Le sujet du fait est **le héros de la scène**, au centre, environ 40 × 40 px : un animal, un objet, un lieu, un personnage historique.
- Décors en couches simples : fond en bandes tramées, éléments de bord (algues, rochers, meubles) qui ondulent ou bougent, bulles et particules en boucle.
- Univers adapté au thème (sous-marin, forêt, ville, espace, labo…), toujours avec la même palette et la même boîte.
- Transitions entre scènes à la manière d'un RPG : fondu au noir par paliers de palette (3 à 4 pas) ou volet de pixels. Pas de fondu enchaîné lisse.

## 7. Narration et structure (≥ 61 s)

1. **Accroche** (0–3 s) : « Savais-tu que… » suivi du fait le plus surprenant.
2. **Le fait illustré** : le sujet agit, les icônes popent au rythme des chiffres.
3. **L'explication** : pourquoi ou comment, en 3 à 5 boîtes courtes.
4. **Le détail bonus** qui relance (« et en plus… »).
5. **« Fait débloqué ! »**, puis retour au plan d'ouverture pour une boucle propre.

- Voix française native, ton complice et curieux, tutoiement. Phrases courtes, une idée par boîte.
- Titres : question ou affirmation surprenante (« Le poulpe a 3 cœurs (et du sang bleu) »).

## 8. Son

- Thème d'exploration 16 bits en fond (libre de droits), très bas sous la voix.
- **Bip de texte** discret pendant la machine à écrire, plus bas que la voix et coupé pendant les mots clés si ça gêne.
- Jingle d'objet obtenu sur « Fait débloqué ! ». SFX de pop sur les icônes.
- Cible de loudness : environ -14 LUFS intégrés.
