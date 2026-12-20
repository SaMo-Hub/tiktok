# Analyse image par image : « The Black Orb » (@elseworldorigin), 15/12/2026

Série Roblox en 4 parties (99 s, 117 s, 115 s, 129 s), publiée les 13 et 14/12/2026 sur Instagram.
Vues relevées le 15/12 : 2 M, 914 k, 898 k, 402 k (finale, 6 h en ligne). Compte : 7 vidéos, 19,9 k abonnés,
bio « "In this town…" Roblox stories where every rule has a twist », film complet annoncé sur YouTube.

Méthode : ~330 images lues dans le navigateur (une par seconde pour l'épisode 1, une toutes les 2,4 à 3,5 s pour
les trois autres), 24 gros plans à la résolution d'origine, deux séquences à 10 images par seconde. Pas de son :
les sous-titres sont mot par mot, la narration complète n'a pas été lue.

But de la fiche : servir de cahier des charges au style « t4 » (`essais/style-roblox/src/t4/`).

## 1. Ce qui fait la qualité, par ordre d'effet

1. **La lumière.** Jamais de lumière plate. Intérieurs : sources chaudes ponctuelles (bougies, torches, orbe)
   orange vif contre des fenêtres bleu nuit ; les murs passent du jaune près de la bougie au brun sombre à 3 m.
   Extérieurs : soleil bas doré, ciel bleu saturé, ombres portées longues et nettes. Nuit : bleu-violet, lune,
   liseré clair sur les personnages. Chaque plan a une dominante de couleur franche (orange, bleu, violet, or).
2. **Le halo (bloom) et la saturation.** Tout ce qui émet (orbe, flammes, vitraux, yeux, étoiles) bave en halo.
   Les couleurs sont poussées (+25 à 30 % de saturation), les noirs restent denses.
3. **La profondeur de champ.** Tous les gros plans ont un arrière-plan flou (vitraux en taches de couleur).
4. **Les textures partout.** Aucune surface n'est une couleur unie : pierre en moellons de teintes variées,
   bois à planches et veines, crépi granuleux, marbre veiné, tissu tissé, cuir, métal brossé.
5. **Les cheveux.** Gros volumes de mèches épaisses, striées, très brillantes (reflet en bande claire).
6. **La caméra ne s'arrête jamais** (travelling avant lent, orbite, grue, plongée totale, contre-plongée).
7. **Les effets en formes pleines stylisées**, pas en particules floues.

## 2. Personnages

**Corps.** R6 strict : torse 2×2×1, bras et jambes d'un seul bloc 1×2×1, arêtes vives (chanfrein à peine
visible), aucune articulation. Mains = bout du bras, couleur peau, coupure nette avec la manche. Pas de
chaussures en relief : les bottes sont peintes sur le bas de la jambe.

**Tête.** Tête Roblox classique : cylindre à bords très arrondis (plus haute que large, dessus et dessous bombés),
peau lisse sans texture, dégradé doux, liseré chaud du côté de la lumière. Pas de cou, pas d'oreilles, pas de nez
en relief.

**Visage (style manga fin, pas cartoon).** Dessiné à plat sur la tête, traits fins :
- yeux en amande : trait de paupière supérieure épais et noir qui dépasse sur le côté (cil), paupière inférieure
  fine, iris ovale haut coupé par la paupière, dégradé sombre en haut / clair en bas, pupille, un reflet blanc ;
- sourcils en trait fin et incliné, placés haut, souvent cachés à moitié par la frange ;
- nez : deux petits points ; bouche : un trait court (4 à 6 % de la largeur du visage) ;
- joues : deux ovales roses seulement sur les visages joyeux.
Expressions vues (changement net d'une image à l'autre, jamais de fondu) : neutre mi-clos (défaut du héros),
surpris (yeux grands ouverts, iris petit, bouche en « o » minuscule), yeux fermés joyeux (deux arcs ∧ + joues +
bouche ouverte), yeux fermés calmes (deux arcs ∪ avec cils), mépris (paupière basse, sourcil levé d'un côté),
colère (sourcils en V, iris doré lumineux), plissés de douleur (> <), yeux blancs vides (assommé).
Clignement : 2 à 3 images fermées, toutes les 2 à 4 s.

**Cheveux (l'élément le plus riche).** Maillage sculpté débordant largement de la tête (≈ 1,35 × sa largeur) :
- héros : 14 à 18 mèches épaisses partant d'un épi sur le dessus, retombant en frange désordonnée jusqu'aux
  sourcils, raie décalée, pointes carrées ; chaque mèche est striée dans sa longueur (5 à 8 sillons) ;
  auburn sombre dans les creux, orange vif sur les reflets, reflet spéculaire en bande ;
- rival : blond platine court, mèches en pointes relevées, petite frange en pics ;
- mère : brun long, deux mèches claires encadrant le visage, chignon bas ; fille : cheveux longs lisses raie au milieu ;
- figurants : afro texturé, tresses, carré noir, boucles rousses, casque à plumet (gardes), chapeau de mage.

**Vêtements (textures peintes très détaillées sur les blocs).**
- héros pauvre : tunique brun-olive à grain de toile, encolure en V lacée (lacet croisé clair sur chemise écrue),
  manches écrues rayées plus claires, 3 à 4 pièces rapiécées cousues (carré plus clair ou orange, points autour),
  ceinture de cuir à boucle, pantalon brun rapiécé ;
- uniforme de l'école (héros dès la fin de l'ép. 1) : bleu roi à motif de losanges ton sur ton, liseré or en V
  sur la poitrine, plastron doré, écusson, rangée de brandebourgs blancs, ceinture or à boucle, manches à
  losanges or et revers blanc, col haut bleu en relief ;
- rival noble : noir à motif discret, col haut rouge en relief, étole de fourrure brune, deux boules dorées aux
  épaules, écusson, brandebourgs rouges, ceinture rouge à boucle or, manches à losanges rouges, bas de manche à
  bandes rouge / blanc ;
- maisons : même coupe en or-jaune à runes, bleu, vert sapin, rouge ; mère : robe violette à lacet, tablier écru
  rapiécé ; directeur : robe de mage bleue à runes, chapeau pointu à bord large, barbe et cheveux blancs longs ;
- gardes : armure texturée métal riveté, casque à plumet bleu, bouclier à emblème de clé.
Accessoires en relief : cols hauts, épaulettes, étole, écharpe, cape, chapeaux, casques.

**Figurants de tribune.** Blocs très simples (tête cubique, deux yeux, corps d'une couleur) répétés par centaines.

## 3. Décors

- **Grande salle** (lieu principal) : murs en pierre de taille grise à moellons de teintes variées, piliers ocre,
  arcs brisés, grande rosace en vitrail multicolore, vitraux étroits en grille de carreaux colorés avec un losange
  au centre de chaque carreau (émissifs), bannières triangulaires à emblème, boiseries à lames verticales, sol en
  damier bleu / blanc marbré avec cercles et pastilles de couleur incrustés, allée bleue bordée d'or, trônes
  rouges et or, chandeliers sur pied, des dizaines de bougies qui flottent sous la voûte, tribune de figurants.
- **Socle de l'orbe** : pied en pierre granuleuse évasé, griffes dorées, sphère de verre émissive.
- **Maison pauvre** : crépi ocre, colombages et poutres sombres, plancher, tapis rond à anneaux, table, tabourets,
  étagère à bougies, fenêtre à croisillons donnant sur la nuit bleue et les toits. Une seule bougie éclaire tout.
- **Ville** : maisons à colombages, guirlandes de fanions, pavés bombés, château à tours pointues, ciel bleu à
  nuages low-poly ; nuit : lune ronde à cratères, étoiles à 4 branches.
- **Arène** (ép. 2 à 4) : dallage de pierre irrégulier, mur d'enceinte, arcades, tribunes pleines, bannières,
  tours ; le sol se casse en plaques, la poussière sort en boules low-poly.
- **Le vide** (monde de l'ombre) : noir total, sol réfléchissant, anneaux concentriques violets au sol,
  étoiles fines, filaments violets ; puis arbre d'éclairs dorés ramifiés en fond.

## 4. Monstres

- **L'ombre** : corps R6 géant noir mat (3 à 4 fois le héros), bras écartés en croix, deux longues cornes fines,
  visage = cinq taches blanches émissives (trois yeux ovales, deux joues) et une bouche en croissant ; aucun
  détail, tout passe par la silhouette et la lumière du visage. Dans l'ombre portée au sol, les yeux brillent.
- **Le dragon d'ombre** : low-poly à facettes, bleu-violet sombre avec liseré violet clair sur les arêtes, yeux
  blancs en amande, dents blanches longues et irrégulières en stalactites, langue rose, pics sur le crâne,
  griffes claires. Brille par les arêtes, pas par la surface.
- **Les yeux dans le noir** : amandes blanches à pupille fendue et contour violet, de tailles variées.

## 5. Effets

Tous en volumes simples à facettes, aplats de 2 à 3 teintes, émissifs, avec halo :
- **feu** : nappes superposées jaune (cœur) / orange / rouge à bords découpés en flammèches, colonne de feu,
  tornade en anneaux empilés, mur de flammes en dents de scie, ailes de feu ;
- **glace** : gerbe de 15 à 25 pointes blanches / bleu clair partant d'un centre, plaques au sol ;
- **foudre** : tubes brisés violets à cœur blanc, ramifications, sphère cœur rose ;
- **lumière** : étoile à 4 branches jaune à cœur blanc dans la main, lame de lumière, dôme en alvéoles
  hexagonales, soleil à rayons triangulaires, ailes en éventail de lames blanches ;
- **nature** : lianes en tubes verts à facettes, épines, fleurs roses à pétales plats ;
- **impact** : anneau blanc fin qui s'élargit, traits de vitesse, blocs de pierre qui volent, nuages de
  poussière en boules beiges, étincelles allongées qui retombent, confettis ;
- **éclairage d'effet** : l'effet éclaire vraiment la scène (le feu teinte les murs et le personnage en orange).

## 6. Caméra et montage

- Plans de 0,6 à 1,5 s dans l'action, 3 à 7 s dans l'émotion (maison, vide). Environ 60 à 70 plans pour 99 s.
- Chaque plan bouge : travelling avant lent (émotion), orbite basse (révélation), grue montante (monstre),
  panoramique filé entre deux lieux, plongée totale (ombres au sol), contre-plongée (rival, monstre).
- Cadrages : beaucoup de plans taille et gros plans visage ; sujet légèrement décentré ; horizon penché sur les
  chutes ; premier plan flou (épaule, bougie) pour la profondeur.
- Raccords dans le mouvement ; un écran noir complet d'une demi-seconde avant chaque bascule dans le vide.
- Sous-titres : un mot à la fois, minuscules, fonte ronde blanche à contour noir épais, vers 40 % de la hauteur
  (centre) ; carton de fin jaune « TO BE CONTINUED / PART 2 / titre ».

## 7. Animation

- Poses tenues et franches plutôt que mouvement continu : bras levés haut, corps penché de 10 à 25°, tête
  inclinée ; passage d'une pose à l'autre en 3 à 5 images avec dépassement.
- Vie permanente : respiration, léger balancement, clignements, regards.
- Réactions de foule décalées (bras levés en vague), figurants qui applaudissent en boucle.
- Chutes et projections : rotation de tout le corps, rebond, poussière à l'impact, secousse de caméra.
- Objets secondaires animés : flammes de bougie qui vacillent, bannières, bougies flottantes qui montent et
  descendent, anneaux du vide qui s'élargissent.

## 8. Écriture (rappel)

Accroche = pic visuel dès l'image 1 (« In this town… » + explosion de feu sur l'orbe), trois démonstrations de
pouvoir en 3 s, puis la règle du monde, la pauvreté du héros, l'humiliation, la bascule, le retour, la dernière
image sur le monstre + carton. Légende : question à choix avec émojis. Le commentaire le plus aimé conteste une
règle du monde.

## 9. Écart avec notre style t3 au 15/12/2026

| Élément | Référence | t3 |
| --- | --- | --- |
| Lumière | sources chaudes ponctuelles, ombres, dominante par plan | lumière de jour uniforme |
| Halo, saturation | forts | faibles |
| Textures | partout | aplats, quelques coutures |
| Cheveux | 14 à 18 mèches striées brillantes | 6 à 12 boîtes arrondies mates |
| Visage | manga fin | cartoon rond |
| Tête | cylindre bombé | cube arrondi |
| Tenues | brodées, rapiécées, accessoires en relief | sweat, jean |
| Effets | volumes stylisés émissifs | nuages de voix |
| Caméra | toujours en mouvement | souvent fixe |
