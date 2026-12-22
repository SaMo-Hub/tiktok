# « Le cadeau vide » p2 (a35) — v5 : nouvelle intro (21/12/2026)

Retour de Sacha du 21/12 (`docs/retours-sacha.md` §6, règle « intro ultra claire ») : l'intro de la v4 suppose qu'on a vu la partie 1.
On remplace **seulement le texte de la ligne 0** et ses plans ; les lignes 1 à 23 gardent leur texte, leur numéro et leur mise en scène
(elles se recalent toutes seules sur `lignes.json` / `mots.json` régénérés). Base : v4 (`out/t4/cv2/cadeau-vide-p2-v4.mp4`,
`outils/assembler_cv2v4.sh`). Sortie : `out/t4/cv2/cadeau-vide-p2-v5.mp4`.

## Voix
Ligne 0 de `script.json` (pause après inchangée, `vitesse_commune` 1,05, narrateur `sacha`) :
« Dans ce monde, à quinze ans, un cadeau de Noël te donne ton pouvoir. Le mien était vide. Ruban blanc. Personne n'en avait jamais eu…
sauf l'homme qui volait tous les pouvoirs. »
Les autres lignes viennent du cache (même audio qu'en v4 : le vérifier). Transcrire la ligne 0 avec mlx-whisper.

## Plans de la ligne 0 (remplacent 0a, 0c, 0d, 0b de la v4)
- **0a, image 0 → « un »** : Sam **de face** (plan taille, légère contre-plongée, visage net et éclairé), sa boîte fermée au **ruban
  d'un blanc pur** tenue devant lui ; à côté de lui 2 ou 3 ados (`adoCeremonie` de la p1) avec des boîtes aux rubans **vert, bleu, or**
  bien saturés ; sapin et guirlandes derrière, neige. Le ruban blanc doit sauter aux yeux (fond plus sombre derrière la boîte, petite
  lumière froide sur le ruban). Texte à l'écran dès l'image 0, qui tient seul : **« RUBAN BLANC : JAMAIS VU »** (haut-milieu, hors des
  visages et de la zone basse de TikTok). La caméra bouge déjà.
- **0b « un cadeau de Noël te donne ton pouvoir »** : un ado ouvre une boîte au ruban **vert** (reprendre la cérémonie de la p1, plans
  1c / 2a : couvercle qui bascule loin du porteur), la lumière jaillit et sur « pouvoir » le pouvoir se voit (pousses et fleurs dans la
  neige). Visage de l'ado lisible, lumière ≤ 110 sur le visage.
- **0c « Le mien était vide. »** : plongée dans la boîte ouverte de Sam : fond nu (comme p1 11b), ruban blanc visible sur le bord.
- **0d « Ruban blanc. »** : insert court : la boîte au ruban blanc parmi des boîtes aux rubans de couleur (sous le sapin ou dans les
  mains de la file), le blanc au centre du cadre.
- **0e « Personne n'en avait jamais eu… »** : contrechamp foule : 3 ou 4 visages surpris tournés vers Sam, chuchotements ; Sam petit au
  centre ou de dos au premier plan flou. Axe de caméra changé d'au moins 30° par rapport à 0a.
- **0f « sauf l'homme »** : le poignet de l'Homme de suie avec son ruban blanc (reprendre le cadrage `camPoignet` des anciens 0a / 0d),
  yeux de braise en haut du cadre si possible.
- **0g « qui volait tous les pouvoirs »** : sur la place la nuit, plan moyen de 3/4 face : l'Homme de suie (visage et yeux de braise
  lisibles, éclairés) tend la main vers un **passant** (figurant adulte) ; une **lueur colorée** (bleue, saturée, sur fond sombre) est
  aspirée hors de la poitrine du passant en filet (`FilPouvoir`, du passant vers la main / le manteau de l'Homme) ; le passant
  s'affaisse et pâlit. Le filet doit se lire en 0,5 s sans le son. Bras tendu du côté opposé à la caméra.
→ la ligne 1 commence sur 1a (gros plan de l'Homme qui parle), inchangé.

## Souvenir « Ils ont ri, eux aussi » (ligne 2, sépia)
- 2a : « ils ont ri » doit **se voir** : bouches grandes ouvertes (expression de rire franc), doigts pointés vers Anselme jeune, épaules
  qui sautent (`rireVif` / `pointerRire`). Rapprocher la caméra des rieurs ou ajouter un plan serré sur 2-3 visages qui rient et
  pointent (coupe au début d'un mot, ≥ 1,2 s par plan si possible), puis Anselme jeune qui serre la boîte.
- Rires : **voix de Sacha** (clone, `outils/voix/`, plusieurs prises et hauteurs superposées). Vérifier que `rires-souvenir.wav` et
  `rires-echo.wav` viennent bien de `outils/rires_cv2.py` avec ce clone ; sinon les refaire. Les recaler sur les nouveaux temps.

## Son
`feuille.py` : recaler les bruitages de la ligne 0 sur les nouveaux mots (ancien `M(0, "ruban")` etc. n'existe plus tel quel) :
cloche douce sur 0a, couvercle + jaillissement de lumière sur « pouvoir », silence net 0,3 s sur « vide », murmure de foule sur
« Personne », souffle grave et aspiration sur « volait ». Le reste se recale tout seul. Même mixage qu'en v4.

## Contrôles avant de rendre la version finale
Comme v4 : `sauts.py` à zéro suspect non expliqué, `brulures.py`, `controle_images.py` sur le rendu complet, sous-titres jamais sur un
visage ni sous ~1 450 px, durée ≥ 61 s, carton de fin « À SUIVRE… / PARTIE 3 » inchangé (fond recalculé si le dernier plan bouge).
