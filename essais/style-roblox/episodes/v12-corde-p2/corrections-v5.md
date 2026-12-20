# Corrections de la v5 → v6 (relecture dense indépendante du 20/12/2026)

Verdict sur la v5 : **pas montrable** (6 blocages). Progrès réels : 19a (contact), 15a (dépliage), saut de 6a, plus aucun pic d'angle. Extraits image par image : `/private/tmp/claude-502/-Users-smoricet-Documents-PERSO-Tiktok-chaines-ville-absurde/06e68af0-a4e1-4e93-bd04-ed8e3cbd657d/scratchpad/r5/`.

**Décision de la session principale : simplifier la mise en scène des plans à contact** au lieu de les retoucher encore. Aucun passage d'objet de main en main, aucun personnage qui arrive contre un autre, aucun fil ni corde devant un visage. Le texte dit le reste.

## Blocages (obligatoires)
1. **12b (46,6-48,0)** : les ~40 fils des ballons passent devant le visage de Léo et entrent dans son crâne ; Léo figé 1,1 s ; sous-titre « 100 ballons » sur ses yeux. → **Nouvelle mise en scène** : la grappe flotte **à côté** de Léo (à ≥ 1,5 de sa tête, côté opposé à la caméra), ses fils convergent vers un anneau noué au **bout de la corde**, que Léo tient à deux mains à hauteur de ventre et noue (mains qui bougent, nœud qui se serre) ; Léo de 3/4 face, visage dégagé. Ajouter les fils au contrôle de distance (≥ 0,3 de toute tête). Sous-titre hors du visage (`st`).
2. **17c (65,2-66,9)** : bras de Léo devant son visage tout le plan, pas d'enveloppe visible, bras qui tombe d'un coup, Mathilde n'ouvre rien. → **Plus de passage de main en main** : le seau est arrivé devant Mathilde en 17b ; en 17c **Mathilde sort elle-même l'enveloppe crème du seau** (posé sur ses genoux ou à côté du fauteuil), la tient sous le menton et l'ouvre (rabat qui s'ouvre loin d'elle, en ≥ 0,5 s) ; Léo debout à ≥ 1,8, de 3/4 face, mains dans le dos ou le long du corps, qui regarde. Caméra de 3/4 face sur les deux, entiers dans le cadre.
3. **11a (38,3-39,9)** : deux grosses taches noires dans le quart bas (figurants ou parapluies sous la caméra). → retirer ou déplacer les figurants sous la caméra ; contrôle de distance caméra-personnages ≥ 1,5 et caméra-décor.
4. **14a (50,3-52,85) et coupe 14a → 15a (52,87)** : la corde passe devant la moitié du visage de Céleste et oscille (œil masqué puis dégagé, effet de clignotement) ; main gauche qui ne tient pas la corde ; puis faux raccord (même axe, 1,4 fois plus serré, mains qui sautent, la lettre qui apparaît). → **14a et 15a deviennent un seul plan** : la corde à **côté** de Céleste (à ≥ 0,4 du visage, côté épaule, balancement amorti près des mains), les deux mains fermées dessus ; lente poussée de caméra ; au mot « bout » de la l. 15, elle détache la lettre ficelée du bout de la corde (geste ≥ 0,5 s) puis la déplie (dépliage de la v5). Coupe ensuite sur l'insert 15b.
5. **16a → 16b (57,6-59,7)** : Céleste s'arrête de dos collée au maire et le cache ; le maire figé les yeux fermés ; à la coupe Céleste passe de droite à gauche (saut d'axe) ; en 16b elle est un bloc jaune coupé au bord. → **16a** : Céleste court de profil (caméra latérale à hauteur d'œil) et **sort du cadre** vers le maire, lettre levée ; **16b** : le maire **seul** dans le cadre (Céleste hors champ), la lettre dans les mains sous le menton, `mepris` → `surpris` vers 60 % du plan (fondu). Aucun personnage coupé au bord.
6. **6a (21,6-22,75) et 18a (68,25-69,07)** : papier collé sous la bouche / dans le menton, avant-bras sur la joue ; 6a pas plus serré que 5b ; Mathilde figée tête baissée 20,0-21,2 ; en 18a feuille à hauteur de bouche, pas de stylo visible. → **6a** : vrai gros plan (caméra ~10, fov 32), tête relevée vers Léo dès le début, bande tenue **≥ 0,2 sous le menton et ≥ 0,2 devant le corps**, jamais sur le visage. **18a** : feuille posée sur la corbeille à hauteur du ventre, **stylo visible** dans la main droite, pointe sur la feuille, caméra plus basse de 3/4, visage visible.

## À corriger aussi (rapides)
7. **17b (64,0-64,3)** : le seau tombe du haut au sol en 0,3 s → descente ≥ 0,8 s, ralentie à l'arrivée.
8. **19a** : pot à une tête de l'oreille → pot **contre** l'oreille (côté opposé à la caméra), sans contact bras-tête (garder la marge de la v5).
9. **19b** : Mathilde bras en T, bras qui sort du cadre, pot loin de l'oreille → pot contre l'oreille, bras plié, entière dans le cadre.
10. **9b** : bras déjà levé et figé → vrai lancer (anticipation 0,3 s, bras qui part, suivi).
11. **16b** (si la poussière reste) : petits nuages en volume, pas des boules blanches.
12. **20a** : chapeau qui touche le bord haut → recadrer légèrement.

## Réussis (ne pas toucher)
1a, 1b, 2a, 3a-3e, 4a, 5a, 5b, 7a-7d, 8a, 8b, 10b, 11b, 11c, 11d, 13a, 13b, 15b, 16d (couverture), 17a, 17d, 18b, 20b, carton FIN.

## Contrôles obligatoires avant de répondre
1. `outils/controle_corde2.sh` étendu aux **fils de ballons, à la corde et aux objets tenus** (distance à toute tête ≥ 0,3) et à la **caméra** (≥ 1,5 de tout personnage) : zéro défaut.
2. `outils/sauts.py` : suspects restants uniquement coupes, clignements, bouche, sous-titres, carton.
3. **Faux raccords** : pour chaque coupe, comparer la dernière image du plan et la première du suivant ; deux plans voisins ne gardent pas le même axe à moins de 30° avec un simple zoom, et un personnage ne change pas de côté.
4. Planches à 4 images/s des plans modifiés, regardées par toi ; pour chaque point 1-12 « fait » ou « pas fait, pourquoi ».
