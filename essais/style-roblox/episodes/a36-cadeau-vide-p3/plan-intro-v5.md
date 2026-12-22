# « Le cadeau vide » p3 (a36) — v5 : nouvelle intro (21/12/2026)

Retour de Sacha du 21/12 (`docs/retours-sacha.md` §6, règle « intro ultra claire ») : l'intro de la v4 suppose qu'on a vu les parties
1 et 2. On remplace **seulement le texte de la ligne 0** et ses plans, plus les défauts relevés jusqu'à ~12 s ; les lignes 1 à 22 gardent
leur texte et leur numéro (elles se recalent sur `lignes.json` / `mots.json` régénérés). Base : v4 (`out/t4/cv3/cadeau-vide-p3-v4.mp4`,
`outils/assembler_cv3.sh`). Sortie : `out/t4/cv3/cadeau-vide-p3-v5.mp4`.

## Voix
Ligne 0 de `script.json` (pause après inchangée, `vitesse_commune` 1,05, narrateur `sacha`) :
« Dans ce monde, un cadeau de Noël te donne ton pouvoir. L'Homme de suie, lui, les vole. Il avait pris l'étoile de Pia, ma meilleure
amie. Et ce qu'il vole avant minuit, il le garde pour toujours. Il était minuit moins dix. »
Les autres lignes viennent du cache (même audio qu'en v4 : le vérifier). Transcrire la ligne 0 avec mlx-whisper.

## Plans de la ligne 0 (remplacent 0a, 0b, 0e, 0f, 0g de la v4)
- **0a, image 0 → « un »** : sur la place, la nuit, contre-plongée : le cadran de l'horloge à **23 h 50**, éclairé et lisible, et
  **devant lui l'Homme de suie** qui se découpe dessus, manteau ouvert plein de petites lumières volées (vert, bleu, or), yeux de braise.
  Son visage reste lisible (contre-jour adouci par un débouchage braise sur le visage) : jamais une silhouette noire qui bouche le cadre.
  Texte à l'écran dès l'image 0 : **« MINUIT MOINS DIX »**. La caméra bouge déjà.
- **0b « un cadeau de Noël te donne ton pouvoir »** : un ado ouvre une boîte au ruban **bleu** (cérémonie de la p1 : couvercle qui
  bascule loin du porteur), sur « pouvoir » des cristaux de glace (`GlacePouvoir`) autour de ses mains. Cadrage différent de celui de la
  p2 (celle-ci montre un ruban vert).
- **0c « L'Homme de suie, lui, les vole. »** : l'Homme de suie (visage lisible) aspire une **lueur or** hors de la poitrine d'un passant
  (`FilPouvoir` du passant vers sa main / son manteau), le passant s'affaisse. Lisible en 0,5 s sans le son. Angle différent de la p2.
- **0d « Il avait pris l'étoile de Pia »** : sur « l'étoile de Pia », gros plan de **l'étoile dans le bocal** (`Bocal` + `EtoilePia`,
  dominante or, l'étoile qui se cogne aux parois), dans l'atelier sur l'établi.
- **0e « ma meilleure amie »** : gros plan de **Pia** de face (place, nuit, `peur` ou `triste`), visage net.
- **0f « Et ce qu'il vole avant minuit, il le garde pour toujours. »** : l'Homme de suie, manteau ouvert, les lumières dedans ; sur
  « pour toujours », elles s'éteignent (`eteintes`). **C'est ici que la v4 donnait un plan presque noir à ~3 s** (gros plan où sa
  silhouette bouchait le cadre) : reculer et décaler la caméra (plan taille de 3/4, fond plus clair : guirlandes, cadran ou neige
  éclairée derrière lui), visage et lumières éclairés. Mesurer : moyenne de luminance du plan comparable aux autres plans de nuit.
- **0g « Il était minuit moins dix. »** : le dos du cadran à 23 h 50 dans l'oculus de l'atelier (ancien 0g), puis sur « dix » Sam
  dans l'atelier, la boîte vide dans les mains, le bocal sur l'établi, la suie qui passe sous la porte (ancien 0b, `T_B1`).

## Un plan de visage par réplique (qu'on sache qui parle)
- **Ligne 1 (l'Homme de suie, derrière la porte)** « Moi aussi, j'avais une lettre. » : **1a = gros plan du visage de l'Homme de suie**
  (yeux de braise, bouche qui parle), derrière la porte : fond noir, un mince trait de lumière or venu de la fente lui barre le visage.
  « Je n'ai jamais compris comment on remplit une boîte » : 1b = la fente avec ses yeux de braise vue du côté de Sam (ancien 1a), puis
  1c = l'insert de la boîte sur « remplit » (inchangé). **Plus de plan de Sam et Gaspard pendant que l'Homme parle** (l'ancien 1b
  faisait croire que Sam parlait) : la réaction de Gaspard, si on la garde, passe en fin de ligne, très courte, sans bouche qui bouge.
- **Ligne 2 (Sam)** « Moi non plus… » : 2a = Sam de face (déjà le cas).
- Vérifier aussi les lignes 7 (Homme), 8 (Gaspard), 9 (Sam), 14 (Anselme), 21 (la mère) : le premier plan de chaque réplique montre le
  visage de celui qui parle.

## Son
`feuille.py` : recaler les bruitages de la ligne 0 sur les nouveaux mots (tic-tac dès l'image 0, couvercle + glace sur « pouvoir »,
aspiration grave sur « vole », tintement de verre sur « l'étoile », lumières qui s'éteignent sur « toujours », tic-tac fort sur « dix »).
Les rires du matin (`rires.py`, voix de Sacha) se recalent sur les nouveaux temps. Même mixage qu'en v4.

## Contrôles avant de rendre la version finale
Comme v4 : `sauts.py` à zéro suspect non expliqué, `brulures.py`, `controle_images.py` sur le rendu complet, sous-titres jamais sur un
visage ni sous ~1 450 px, durée ≥ 61 s, pas de carton « À suivre » (c'est la fin).
