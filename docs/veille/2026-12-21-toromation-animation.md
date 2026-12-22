# @Toromation : analyse de l'animation (21/12/2026)

Étude pour la chaîne **Costard blanc** (`chaines/costard-blanc/`), avant la fabrication de cb01. Rien n'est fabriqué ici : c'est une mesure de la référence pour la reproduire avec le kit t4.

## Matière et méthode

6 Shorts de la chaîne YouTube @Toromation (720 × 1280, 30 i/s, vidéo + son), rangés dans `essais/style-toro/ref/animation/video/` :

| Code | Titre | Durée | Plans | Plan médian | Fin de la voix | Montage muet final |
| --- | --- | --- | --- | --- | --- | --- |
| Sfd | Her Billionaire Dad Paid Me $10,000,000 to Dump Her | 60,6 s | 96 | 0,60 s | 51,2 s | 9,4 s |
| FIC | I Played Poker Against a Mind Reader | 75,0 s | 109 | 0,63 s | 67,6 s | 7,4 s |
| iAd | She Bet $500 I'd Ask Her to Prom | 72,1 s | 88 | 0,77 s | 66,7 s | 5,3 s |
| zKw | I Trained 7 Years for ONE Date With My Crush | 93,1 s | 65 | 1,13 s | 80,5 s | 12,5 s |
| j-W | She Bullied Me for a Year… Then Gave Me ONE Free Hit | 74,0 s | 87 | 0,80 s | 67,1 s | 6,9 s |
| LCp | Two Bank Robbers Picked the Wrong Uber Driver | 72,1 s | 87 | 0,90 s | 63,7 s | 8,3 s |

Outils (dans `essais/style-toro/ref/animation/outils/`, données dans `donnees/`) :
- **Coupes** : différence moyenne entre deux images successives (72 × 128), coupe = pic isolé (> 12 et > 2,5 × la médiane des 8 voisines), fusion à moins de 4 images. Vérifié à l'œil sur les planches (le seuil `scene > 0,3` de ffmpeg ratait les coupes entre plans de même couleur). `coupes.py` → `donnees/coupes.json`.
- **Caméra** : similitude (échelle, rotation, translation) entre la 1ʳᵉ et la dernière image de chaque plan, points ORB + RANSAC (OpenCV dans un environnement `uv` jetable), bande des sous-titres masquée. `camera.py`, `camera2.py` → `donnees/camera-par-plan.json`. L'échelle mesurée mêle zoom de caméra et personnage qui avance : à lire comme un ordre de grandeur.
- **Valeurs de plan** : classées à la main sur une image par plan, pour Sfd (96 plans) et iAd (88 plans).
- **Son** : transcription mot à mot `mlx_whisper` (large-v3-turbo, `audio/*.json`), niveaux RMS par 50 ms, loudness `ebur128`. Whisper invente des répliques répétées sur la musique finale : les fins de voix ont été relevées à la main.
- **Planches** (`essais/style-toro/ref/animation/planches/`) : rythme (une image toutes les 0,5 s), une image par plan, extraits à 10 i/s et 30 i/s.

Planches les plus parlantes :
- [plans-Sfd3q3QMFoM.jpg](../../essais/style-toro/ref/animation/planches/plans-Sfd3q3QMFoM.jpg) : les 96 plans du Short « milliardaire » (début, durée).
- [extrait-Sfd-accroche-0-4s.jpg](../../essais/style-toro/ref/animation/planches/extrait-Sfd-accroche-0-4s.jpg) : l'accroche à 10 i/s (7 plans en 4 s).
- [visage-Sfd-Mia-31.1-32s-30ips.jpg](../../essais/style-toro/ref/animation/planches/visage-Sfd-Mia-31.1-32s-30ips.jpg) : un visage image par image (aberration chromatique à l'entrée, bouche, yeux fermés, changement d'expression).

---

## 1. Montage et rythme

**Chiffres (532 plans, 6 vidéos)** : plan médian **0,73 s**, moyenne 0,84 s ; p10 0,43 s, p25 0,57 s, p75 1,0 s, p90 1,27 s. Répartition : < 0,4 s 9 % · 0,4-0,6 s 20 % · 0,6-0,8 s 30 % · 0,8-1 s 14 % · 1-1,5 s 20 % · 1,5-2,5 s 5 % · > 2,5 s 1 %. Soit **1,2 à 1,6 plan par seconde** sur 5 des 6 vidéos (85 à 110 plans pour 60-75 s). Aucun plan de plus de 2,2 s, sauf dans zKw (écran de messages vocal tenu 8 s, plan-séquence d'ouverture 8 s).

**Rythme selon les moments** (coupes par seconde, plan médian) :

| Moment | Sfd | FIC | iAd | j-W | LCp |
| --- | --- | --- | --- | --- | --- |
| Accroche 0-4 s | 1,75 · 0,50 s | 1,25 · 0,72 s | 0,75 · 1,0 s | 0,75 · 1,22 s | 1,25 · 0,70 s |
| Corps de l'histoire | 1,48 · 0,68 s | 1,40 · 0,70 s | 1,22 · 0,82 s | 1,21 · 0,77 s | 1,13 · 1,0 s |
| 12 dernières s de voix | 1,67 · 0,60 s | 1,58 · 0,63 s | 1,08 · 0,73 s | 0,92 · 0,93 s | 1,08 · 0,93 s |
| Montage final muet | 1,70 · 0,60 s | 1,62 · 0,60 s | 1,70 · 0,33 s | 1,45 · 0,60 s | 1,69 · 0,50 s |

- Le rythme est **presque constant** : il ne ralentit pas pour l'émotion. Dans la scène de rupture de Sfd (30-40 s, « Mia, I want to break up », « What? », « I'm sorry »), les plans durent 0,4 à 1,1 s, en champ-contrechamp serré. L'émotion passe par les visages et par des **coupures de musique de 0,2 à 0,6 s** (§ 6), pas par des plans tenus.
- **Une coupe à chaque réplique** : 57 à 78 % des débuts de phrase ont une coupe à ± 0,15 s (décalage médian coupe/mot : 0 à ± 0,03 s). En moyenne 1,5 à 3,2 mots par plan (Sfd 1,5, FIC 1,7, LCp 2,5, j-W 2,7, iAd 3,2) : dans les dialogues, une réplique de 4-6 mots est souvent coupée en deux plans (le locuteur, puis celui qui écoute, ex. Sfd 32,0-33,9 : « MIA… » Toro, « I WANNA » Toro en très gros plan, « BREAK UP » sur le visage de Mia).
- **Transitions** : coupe sèche dans plus de 90 % des cas. Sur les coupes fortes, un effet de 1 à 3 images (§ 5) : flash blanc, aberration chromatique, glitch. Les enchaînements d'action passent par des **filés** (whip pan, caméra qui file d'un sujet à l'autre en 0,1-0,3 s) : l'ouverture de zKw est un plan-séquence de 8 s qui file entre trois personnages au lieu de couper ([extrait-zKw-ouverture-0-3s.jpg](../../essais/style-toro/ref/animation/planches/extrait-zKw-ouverture-0-3s.jpg)).
- **Image d'ouverture** : le héros ou le personnage clé **dans la situation de la prémisse**, déjà en mouvement (Mia qui mange des frites face au père, Toro derrière ses jetons de poker, la fille populaire avec les billets, le dunk au gymnase, le braqueur qui monte dans la voiture). Sous-titre visible dès l'image 0 (Sfd, FIC) ou l'image 3 (zKw).
- **Fin** : après la dernière réplique, **5 à 12,5 s de montage-récompense sans voix** (médiane 8 s) sur la musique remontée : vacances et gâteau en lingots (Sfd), sortie en lunettes noires et burrito gratuit (FIC), bal avec l'autre fille (iAd), match gagné (zKw), avis de recherche et prime (LCp), combat final en images d'impact (j-W). Pas de carton, pas de « partie 2 », pas de question écrite. Dernière image = un plan à deux ou le héros satisfait ([fins-LCp-jW.jpg](../../essais/style-toro/ref/animation/planches/fins-LCp-jW.jpg)).
- Planches de rythme : `rythme-<code>.jpg` (une image / 0,5 s) et `plans-Sfd3q3QMFoM.jpg`, `plans-iAd9LEwxIEQ.jpg` (une image par plan).

## 2. Caméra

**Valeurs de plan** (classement à la main) :

| | Sfd (96 plans) | iAd (88 plans) |
| --- | --- | --- |
| Très gros plan (visage plus large que l'image, front coupé) | 12 (13 %) | 3 (3 %) |
| Gros plan (tête et épaules) | 38 (40 %) | 43 (49 %) |
| Plan moyen, plan à deux, plan en pied | 8 (8 %) | 21 (24 %) |
| Plan large, plan d'ensemble | 12 (13 %) | 9 (10 %) |
| Insert d'objet (main, frites, cartes, roses, carte refusée) | 10 (10 %) | 11 (13 %) |
| Écran de téléphone plein cadre | 16 (17 %) | 1 (1 %) |

Donc **~50 % de visages** (dont 3 à 13 % de très gros plans), ~10 % de larges (repérage du lieu, en début de scène), ~10-13 % d'inserts, et jusqu'à 17 % d'écrans de téléphone dans une histoire d'argent.

**Mouvements** (mesure 1ʳᵉ / dernière image de chaque plan) :
- **Caméra jamais fixe** : 2 à 7 % de plans stables seulement (zKw excepté, 50 %, à cause de ses écrans de téléphone et de son match).
- **Zoom avant sur 75 à 85 % des plans** : échelle médiane **+16 à +25 %** sur la durée du plan (p25 +8 à +15 %, p75 +23 à +40 %), soit environ **+25 à +30 % par seconde**. Vitesse presque constante, à peine amortie : 25 à 42 % du zoom est fait au premier tiers du plan, 64 à 77 % aux deux tiers (linéaire = 33 / 67 %).
- **Zoom arrière sur 15 à 20 % des plans** (-5 à -11 %), surtout sur les plans larges et les écrans de téléphone.
- **Roulis** : rotation médiane de 3 à 6° sur la durée du plan, au-dessus de 3° dans 50 à 80 % des plans (Sfd 47/74, FIC 81/100). Les écrans de téléphone basculent de ± 10 à 20° (Sfd 1,8-2,9 s).
- **Translation** : dérive latérale de 5 à 20 % de la largeur sur la plupart des plans (le zoom est rarement centré).
- **Secousse** (composante haute fréquence de la translation) : 13 à 28 plans par vidéo (15 à 30 %), amplitude 1 à 3 % de la largeur ; plus forte sur les cris, les coups et les entrées (« Drive! Drive! », LCp 4,3 s).
- **Angles** : contre-plongée sur les personnages dominants ou méprisants (la fille populaire « EWW! », iAd 60,8 s ; Toro « I WANNA », Sfd 32,7 s), plongée sur le héros qui baisse la tête (Sfd 32,0 s), plans débullés (roulis), amorces par-dessus l'épaule dans les plans à deux.
- **Profondeur de champ** : léger flou d'arrière-plan sur les gros plans (le décor reste lisible : ville de nuit, café), net sur les larges. Lumière chaude et saturée, contre-jour qui détoure les cheveux blancs.

## 3. Animation des personnages

Extraits : [extrait-Sfd-accroche-0-4s.jpg](../../essais/style-toro/ref/animation/planches/extrait-Sfd-accroche-0-4s.jpg), [extrait-Sfd-dialogue-30-34s.jpg](../../essais/style-toro/ref/animation/planches/extrait-Sfd-dialogue-30-34s.jpg), [extrait-iAd-corps-59.5-63.5s.jpg](../../essais/style-toro/ref/animation/planches/extrait-iAd-corps-59.5-63.5s.jpg), [extrait-LCp-gestes-3.3-6.3s.jpg](../../essais/style-toro/ref/animation/planches/extrait-LCp-gestes-3.3-6.3s.jpg), [extrait-zKw-ouverture-0-3s.jpg](../../essais/style-toro/ref/animation/planches/extrait-zKw-ouverture-0-3s.jpg).

- **En dialogue, le corps bouge peu** : buste presque immobile, bras dans une pose tenue (bras sur le dossier, mains sur la table, bras croisés). Ce qui vit : la **tête** (dérive lente continue, inclinaison de ± 5°, petits tournements) et le **visage**. Le mouvement perçu vient surtout de la caméra (zoom + roulis) et des coupes.
- **Hochements marqués** sur les répliques courtes : Toro « Okay. » (Sfd 3,6-3,8 s) baisse la tête d'environ 20° en 3 images, la caméra plonge en même temps (zoom de ~+30 % en 0,1 s).
- **Gestes amples seulement dans l'action**, rapides : le braqueur qui monte en voiture (corps entier en 0,5 s, LCp 3,6-4,1 s), coups sur l'appui-tête (2 à 3 images par coup), Toro qui s'agenouille (descente de 0,5 s, iAd 59,5-60,0 s), la fille qui recule le buste et lève les bras en refusant (iAd 61,9-62,9 s), dribble et dunk (zKw). Pas d'anticipation lente : le geste est vif puis tenu.
- **Mains et objets en insert** : une main pousse le téléphone sur la table (Sfd 1,0-1,3 s), billets, roses, cartes : l'action passe par un gros plan d'objet de 0,3-0,6 s plutôt que par un plan large.
- **Ceux qui écoutent réagissent à l'image** : la fin d'une réplique importante est souvent montrée sur le visage de l'autre (Mia sur « BREAK UP », Sfd 33,5 s ; Toro secoué sur « MY HEADREST », LCp 5,2 s). L'écoutant garde la bouche fermée ou presque, et change d'expression pendant le plan (sourcils qui montent, yeux qui s'ouvrent).

## 4. Visages

Planches : [visage-Sfd-Mia-31.1-32s-30ips.jpg](../../essais/style-toro/ref/animation/planches/visage-Sfd-Mia-31.1-32s-30ips.jpg) (27 images), [visage-Sfd-32-33.5s-30ips.jpg](../../essais/style-toro/ref/animation/planches/visage-Sfd-32-33.5s-30ips.jpg).

- **Changements d'expression en coupe sèche**, d'une image à la suivante, jamais de fondu ni d'interpolation : Mia passe des yeux fermés heureux (^ ^, 31,53-31,60 s) aux yeux inquiets sourcils levés (31,63 s), puis à la bouche en moue (31,70 s).
- **Fréquence** : 1 à 2 changements d'expression par plan de visage, soit un toutes les **0,2 à 0,5 s** dans les moments forts (accroche de Sfd : Mia change 3 fois en 0,6 s, le père 3 fois en 0,4 s). Chaque nouveau plan arrive en général avec une nouvelle expression.
- **Bouche** : seul celui qui parle bouge la bouche. 3 à 4 formes (trait fermé, petit ovale, grande ouverture sombre en croissant, moue), changement toutes les **2 à 3 images** (≈ 10 à 15 par seconde), calé grossièrement sur la voix (pas de vrais visèmes). Les avatars à visage « réaliste » (lèvres roses, la fille populaire de iAd) ont des lèvres qui s'ouvrent sur les dents.
- **Clignements** : yeux fermés pendant **3 images** (0,1 s), visibles environ une fois par plan de plus d'une seconde ; certains sont des « yeux fermés heureux » (^ ^) qui servent d'expression.
- **Regards** : en gros plan, regard de côté vers l'interlocuteur (Toro en coin, mi-clos, narquois) ; regard caméra rare. Les yeux mi-clos de Toro sont son état neutre.
- **Effets ajoutés** : reflets en cœur dans les yeux de Mia (permanents), yeux en > < pour la grimace (Sfd 0,3 s). **Aucune goutte de sueur, rougeur ni trait de choc** vu sur les ~900 vignettes regardées : les émotions passent par la forme des yeux, des sourcils et de la bouche.

## 5. Effets et habillage

Planches : [effets-flash-glitch-impact.jpg](../../essais/style-toro/ref/animation/planches/effets-flash-glitch-impact.jpg), [sous-titres.jpg](../../essais/style-toro/ref/animation/planches/sous-titres.jpg), [sous-titres-apparition-Sfd-49.9s-30ips.jpg](../../essais/style-toro/ref/animation/planches/sous-titres-apparition-Sfd-49.9s-30ips.jpg).

**Effets d'image**
- **Flash blanc à l'entrée d'un plan** (2-3 images surexposées, sous-titre absent pendant ce temps) : 6 dans Sfd (3,0 s « TO DUMP HER » ; 17,4 s après la révélation du groupe ; 26,7 ; 37,2 ; 43,7 ; 53,4), 9 dans FIC, 0 à 3 ailleurs. Posé sur les coupes qui suivent une révélation.
- **Aberration chromatique** (franges rouge / cyan) sur la 1ʳᵉ image d'un plan (Sfd 31,10 s).
- **Glitch à bandes horizontales** de 2 images sur le mot choc (« NOT! », iAd 63,0 s).
- **Images d'impact** : alternance noir et blanc / cyan / blanc toutes les 2 à 4 images pendant un climax d'action, cercles magiques, éclairs (j-W 67,4-73 s : 7 passages désaturés). Confettis sur la récompense (LCp 68 s).
- **Pas de filtre de couleur permanent** : image chaude et saturée (saturation médiane 0,32 à 0,63), pas de vignette ni de grain visibles. Pas de ralenti repéré.
- **Graphismes posés** : écrans de téléphone en 2D (Cash App « TRANSFER $10,000,000 / SEND », « PAID TO TORO », groupe de messages, « Recent calls Mom », « BLOCKED », LinkedIn, calculatrice, carte « DECLINED »), étiquettes de temps en haut à gauche (« SEP », « DEC », « MAR » pour un accéléré ; HUD « OUTSIDE / INSIDE DAY 1 » dans zKw), étiquette « $5M » rouge, affiche « WANTED ».

**Sous-titres**
- **Police** : linéale géométrique très grasse, en MAJUSCULES (proche de Montserrat Black ; Outfit Black, déjà dans le kit, convient). Remplissage blanc, **contour noir épais** (~6 px à 720 de large, soit ~9 px en 1080), **ombre portée** vers le bas.
- **Taille** : capitales de ~47 px sur 1280 de haut (3,7 % de la hauteur, ≈ 70 px de capitale en 1920, police ~100 px). Les mots choc seuls à l'écran sont **deux fois plus grands** (« MY », « BITCH? », Sfd 50-51 s).
- **Position** : ~**68-72 % de la hauteur** (y ≈ 870-920 sur 1280, soit ≈ 1320-1380 en 1920), sous le visage, sur le buste. En haut (~12 %) quand le bas est occupé (ouverture de zKw).
- **Nombre de mots** : 1 à 3 par bloc (le plus souvent 2), un nouveau bloc toutes les ~0,3-0,6 s ; un bloc peut rester à cheval sur une coupe.
- **Mot en couleur**, deux usages selon les vidéos : mot-clé fixe (Sfd, FIC : « TO **DUMP** HER ») ou **karaoké**, le mot en train d'être dit passe en couleur (iAd, zKw : « I **GOT** DOWN » puis « I GOT **DOWN** »). Palette relevée : jaune `#F5DA58` (par défaut), rouge corail `#FC5460` (jurons, refus : « FUCKING », « EWW! », « NOT! », « BITCH? »), vert menthe `#62FCD0` (argent et chute : « $10,000,000 », « LAYOFFS. », « MY »), cyan `#54D8F0` (temps, pensées : « WEEK », « EIGHTS »), rose (« DATE »).
- **Apparition** : un mot choc apparaît à ~125 % et revient à 100 % en 4 images (Sfd « MY », 50,13-50,26 s) ; les blocs ordinaires apparaissent sans animation visible, ~0,07 s après le début du mot, ou 3 images après une coupe avec flash.
- **Bulle de pensée** (monologue intérieur du héros, FIC « POCKET EIGHTS. », « DON'T FUCKING SMILE. », « JACK OF SPADES. ») : nuage blanc à contour sombre, petites étoiles jaunes, texte noir avec mot-clé en cyan, en haut de l'image (~10 % de la hauteur).

## 6. Son

- **Débit** : 3,1 à 3,5 mots/s pendant la parole (iAd 4,0), 2,7 à 3,8 mots/s en brut ; 140 à 255 mots pour 51 à 80 s de voix. Pauses de plus de 0,35 s : 7 à 13 par vidéo (5 à 16 % du temps), de plus d'une seconde : 0 à 4. Aucun temps mort.
- **Voix** : le héros raconte au passé à la 1ʳᵉ personne et joue ses répliques ; chaque personnage a sa propre voix (le père, Mia, la fille populaire, les braqueurs). Les répliques des autres arrivent vite, souvent en 1 ou 2 mots (« Okay. », « What? », « Ew. »).
- **Musique continue** sous toute l'histoire : niveau médian dans les pauses -23 à -25 dB contre -14 à -17 dB pour la voix (**~8 à 10 dB sous la voix**). Loudness intégrée ≈ **-13 à -14 LUFS**.
- **Coupures de musique** de 0,15 à 0,6 s (sous -38 dB) avant les répliques qui tuent : 7 dans Sfd, dont 5 dans la scène de rupture (30,9 ; 32,7 ; 35,1 ; 36,2 ; 38,7 s), 16 dans FIC autour de la révélation (26-31 s, 48-57 s), 0 à 3 ailleurs.
- **Montage final** : musique remontée, **6 à 10 dB plus forte** que dans l'histoire (médiane -8 à -11 dB), sans voix.
- **Bruitages** (spectrogramme [son-spectre-Sfd-0-12s.png](../../essais/style-toro/ref/animation/planches/son-spectre-Sfd-0-12s.png)) : notes d'interface courtes (~1-1,3 kHz) sur les écrans de téléphone (virement, notification), coups de basse sur les jurons et les chocs (Sfd 4,8-5,6 s sur « FUCKING »), chuintement des filés.

## 7. Mise en scène des histoires

- **Accroche** : la voix démarre à **t = 0** et dit **toute la prémisse en une phrase de 3,1 à 4,8 s** : qui, combien, quoi, avec un chiffre ou un enjeu absurde (« My girlfriend's billionaire dad offered me 10 million dollars to dump her. » 3,5 s ; « My first night driving Uber, I picked up two fucking bank robbers. » 3,1 s). Pendant ce temps, 4 à 7 plans montrent chaque élément au moment où il est dit (Mia → le père → le téléphone → le restaurant → le virement → Toro). Puis, avant 4 s, **une réplique-réaction qui retourne la situation** : « Okay. » (Toro accepte aussitôt, Sfd 3,7 s), « You have money somewhere else, right? » / « I've got points at Chipotle. » (FIC).
- **Structure** : accroche au présent → retour en arrière annoncé (« Two minutes earlier », « See, Tyrone was my best friend ») → escalade en répliques courtes → révélation → réplique-chute → montage-récompense.
- **Retournement révélé par une preuve à l'écran**, après coup, en 2 ou 3 plans de 0,5 s : la capture de messages « BEFORE DINNER — Fake breakup. 50/50? — Deal. » puis le virement « +$5,000,000 » (Sfd 51,5-53 s) ; Jade qui envoie les captures (iAd) ; le message envoyé à toute l'école (zKw). Le téléphone est l'outil de révélation principal.
- **Fin qui pousse à commenter** : 6 vidéos sur 6 finissent sur une **réplique insolente adressée au méchant** (« Where's my half, bitch? », « That's how, bitch. », « I'm winning by seven, bitch. », « I wasn't talking to you, bitch. », « I wasn't fucking talking to you. », « All of it. ») puis sur la récompense, sans question écrite ni appel aux commentaires. Le commentaire naît du retournement (« il avait tout prévu ») et de la réplique à citer. Les titres sont la prémisse à la 1ʳᵉ personne avec un emoji (💰💔, 💀).

---

## Règles à appliquer à notre épisode cb01

Mesurées sur la référence, à vérifier sur nos planches avant de montrer la vidéo.

1. **Durée** : 60 à 75 s ; voix de ~55-65 s (200 à 230 mots à 3,3-3,5 mots/s), puis **6 à 9 s de montage-récompense sans voix** (le couple et l'argent), musique remontée de 6 à 10 dB.
2. **Plan médian 0,7 s** (p25 0,55 s, p75 1,0 s, p90 1,3 s) ; aucun plan de plus de 2 s sauf un écran de téléphone à lire ; 1,3 à 1,5 plan/s, soit **80 à 100 plans**.
3. **L'émotion ne se tient pas en plan long** : rupture et retournement en champ-contrechamp de 0,4 à 1,1 s, avec **2 à 5 coupures de musique de 0,2 à 0,6 s** juste avant les répliques fortes. (Le `plan-fabrication.md` actuel de cb01 dit « ~1 s par plan, 2-3 s sur l'émotion » : à corriger.)
4. **Une coupe à chaque début de réplique** (au moins 70 % des débuts de phrase à ± 0,15 s) ; sur les répliques fortes, **le dernier mot tombe sur le visage de celui qui écoute**.
5. **Caméra jamais fixe** : zoom avant sur ~80 % des plans, **+15 à +25 % d'échelle sur la durée du plan**, à vitesse presque constante ; zoom arrière de 5 à 10 % sur les larges et les écrans ; **roulis de 3 à 6°** pendant le plan sur la moitié des plans ; dérive latérale de 5 à 15 % de la largeur.
6. **Valeurs de plan** : ~50 % de visages (dont **5 à 10 % de très gros plans** où la tête dépasse le cadre), 10-20 % de plans à deux, ~10 % de larges en début de scène, ~10 % d'inserts d'objets (mallette, liasses, téléphone, main), 10-15 % d'écrans de téléphone.
7. **Expressions changées en coupe sèche** (une image à l'autre, aucun fondu), **1 à 2 changements par plan de visage**, et une nouvelle expression à chaque nouveau plan.
8. **Bouche** : seul le locuteur parle, 3-4 formes, changement toutes les 2-3 images ; l'écoutant garde la bouche fermée et change d'expression ; clignement de 3 images, environ un par plan de plus d'une seconde.
9. **Corps** : en dialogue, buste presque fixe et pose de bras tenue, mais **tête qui dérive** (± 5°) et hochement de ~20° en 3 images sur les répliques courtes ; gestes amples et rapides (0,3-0,5 s, sans anticipation lente) seulement dans l'action (poser la mallette, se lever, partir).
10. **Sous-titres** : 1 à 3 mots, MAJUSCULES, blanc à contour noir épais et ombre portée, **à ~70 % de la hauteur** (y ≈ 1340 sur 1920), en haut seulement si le bas est occupé ; **mot actif en couleur** (karaoké) : jaune par défaut, rouge `#FC5460` pour les jurons et refus, vert menthe `#62FCD0` pour l'argent et la chute ; mots choc seuls à l'écran, deux fois plus grands, apparition à 125 % → 100 % en 4 images.
11. **Pensées du héros en bulle-nuage** blanche en haut de l'image, mot-clé en cyan (à utiliser pour les indices discrets de la complicité, si l'histoire en a).
12. **Écrans de téléphone plein cadre** (virement, messages, appel) : plans de 0,5 à 1 s, penchés de ± 10°, avec une note d'interface au son ; **la révélation finale passe par une preuve à l'écran** (messages d'avant, virement partagé) en 2-3 plans de 0,5 s.
13. **Transitions** : coupe sèche par défaut ; sur 5 à 10 % des coupes, après une révélation, **flash blanc de 2-3 images** ou **aberration chromatique d'une image** ; **glitch de 2 images** sur un mot choc ; filé de 0,1-0,3 s pour enchaîner deux actions.
14. **Secousse** de 1 à 3 % de la largeur sur 15 à 25 % des plans (cris, coups, chocs), jamais sur les plans calmes.
15. **Son** : musique continue **8 à 10 dB sous la voix**, loudness finale ≈ -14 LUFS ; basse sourde sur les jurons et les chocs ; notes d'interface sur les écrans.
16. **Accroche** : voix à t = 0, prémisse entière en **une phrase de 3 à 4 s**, illustrée par **4 à 6 plans** (un par élément dit), sous-titre dès la première image ; avant 4 s, une réplique-réaction de 1 ou 2 mots qui surprend.
17. **Fin** : réplique-chute insolente de notre héros, puis montage-récompense muet ; pas de carton, pas de question écrite.

### Ce que le kit t4 ne sait pas encore faire

- **Sous-titres karaoké** (le mot dit passe en couleur dans un bloc de 2-3 mots) et **plusieurs couleurs** de mot (rouge, vert menthe, cyan) : `SousTitres` des épisodes t4 affiche un bloc de 1-2 mots, tout jaune ou tout blanc, avec un ressort 0,7 → 1. Il manque aussi le **mot choc agrandi ×2** et l'**ombre portée** à la bonne taille (le contour actuel de 16 px est plus épais que la référence, ~9 px).
- **Écrans de téléphone** en 2D (application de virement, messages, groupe, appel, « bloqué ») : aucun composant ; à créer avec nos propres interfaces (pas de logo d'une vraie marque).
- **Bulle de pensée** en nuage.
- **Caméra** : les plans t4 vont d'un point `de` à un point `a` avec un `penche` fixe ; il manque un **zoom standard de +15 à +25 % par plan** (générateur de plan « pousse ») et un **roulis animé** (penche de départ → d'arrivée). La règle du kit « tête ≤ 55 % de la largeur, jamais de très gros plan » contredit la référence (3 à 13 % de très gros plans) : à trancher avec Sacha.
- **Transitions d'une à trois images** : flash blanc d'entrée de plan dans les épisodes t4, aberration chromatique, glitch à bandes, filé (whip pan) ; **images d'impact** noir et blanc / cyan.
- **Coupures de musique** brèves et répétées (2 à 5 trous de 0,2-0,6 s calés sur des répliques) : nos musiques composées baissent de -12 dB sur les chutes et ne coupent net qu'exceptionnellement ; à prévoir dans la partition, ainsi que le **montage final muet avec musique remontée** (non vérifié dans `compose.py`).
- **Hochement de tête rapide** et dérive de tête continue indépendante du corps (la couche `vif` fait respirer le corps ; à vérifier qu'elle peut porter un hochement de 20° en 3 images sans saut de pose).
- Ce qui existe déjà et colle à la référence : expressions qui changent d'un coup (`expr` en liste `[[t, expr]]`), bouche sur l'énergie de la voix (4 formes), clignement, regard, flou d'arrière-plan (`flou`), secousse par plan, police Outfit Black.
