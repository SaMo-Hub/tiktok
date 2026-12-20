# « Le cadeau vide » partie 2 — L'Homme de suie (a35) — plan de fabrication v1 (18/12/2026)

Partie 2 sur 3. **Script validé par Sacha** : `script.json` (24 lignes, 268 mots, ~70 s avec ×1,15 : **vérifie ≥ 61 s** après la voix ;
si c'est trop court, allonge les silences prévus ci-dessous, jamais le texte). Bible : `episodes/serie-cadeau-vide.md`. Références :
`docs/episodes/a34-cadeau-vide.md`. **Reprendre la partie 1 comme modèle** : `src/t4/CadeauVideP1.tsx` et son plan
`episodes/a34-cadeau-vide-p1/plan-fabrication.md` (mêmes règles de mise en scène, même son, mêmes livrables, mêmes contraintes disque
et machine ; les retouches de références y sont déjà faites). Nouveau fichier `src/t4/CadeauVideP2.tsx`, compositions `CadeauVideP2`,
`RelectureCV2`. Sortie `out/t4/cv2/cadeau-vide-p2-v1.mp4`. **Publication le 23/12 : prêt le 22/12 au soir.**

## Nouveau à fabriquer
- `ANSELME_JEUNE` (souvenir d'il y a cent ans) : ado de 15 ans, cheveux noirs, casquette de laine, manteau trop grand et élimé d'un
  autre temps ; seulement dans le flashback, en sépia.
- `DONNEUR` (celui qui pose les cadeaux, souvenir) : silhouette voûtée en longue cape à capuche brun-rouge, **jamais de face**, on ne
  voit que son dos et ses mains sur l'établi.
- Passe d'étalonnage **sépia + grain + vignette** pour le flashback « il y a cent ans » (lignes 1-4).
- `Bocal` avec l'étoile de Pia (déjà dans `ObjetsCadeauVide`), tenu par un `BonhommeSuie` puis par Sam (`extraMainD`).

## Plans (≈ 55)

### Accroche (ligne 0) — les deux rubans
- 0a — **image 0** : gros plan des deux rubans blancs dans le même cadre (le poignet de suie en haut, la boîte de Sam en bas), neige qui
  tombe, braise qui éclaire de côté. Texte à l'écran : « LE MÊME RUBAN ».
- 0b « avait le même ruban que moi » — plan à deux large : Sam face à l'Homme de suie au pied du sapin, Pia derrière Sam, la foule
  figée autour, les bonshommes de suie en cercle. Fin de la scène de la partie 1, même lumière.

### Le souvenir d'Anselme (lignes 1-4), sépia
- 1a « Il y a cent ans » — gros plan de l'Homme de suie qui parle (yeux de braise baissés).
- 1b « j'ai ouvert la même boîte. Sous le même sapin. » — sépia : la même place, plus petite et plus pauvre (moins de guirlandes, des
  lanternes), `ANSELME_JEUNE` au pied d'un sapin plus petit ouvre une boîte au ruban blanc : vide.
- 2a « Ils ont ri, eux aussi » — sépia : foule en chapeaux d'époque qui rit et le montre du doigt ; Anselme jeune serre la boîte.
- 3a « Alors j'ai cherché celui qui pose les cadeaux » — sépia : Anselme jeune la nuit, dans la rue (`cvRue`), lanterne à la main, il
  lève les yeux vers la tour de l'horloge.
- 3b « Je l'ai trouvé, sous l'horloge » — sépia : `cvAtelier`, porte entrouverte ; de dos, le `DONNEUR` à l'établi, entouré de boîtes.
- 4a « Il m'a dit que ma boîte n'était pas vide » — sépia : le Donneur, de dos, pose la main sur la boîte d'Anselme jeune (on voit les
  mains, pas le visage) ; Anselme jeune secoue la tête, en colère.
- 4b « Je ne l'ai pas cru. Alors j'ai pris. » — sépia : Anselme jeune arrache une boîte au ruban or d'une étagère et s'enfuit ; la
  boîte lui noircit dans les mains (la suie commence). **Retour en couleur** sur la dernière syllabe : les yeux de braise de l'Homme.

### Le manteau et l'offre (lignes 5-8)
- 5a « Il a ouvert son manteau » — `anselmeSuie {ouvert}` en contre-plongée, les deux pans s'écartent (geste ample, anticipation).
- 5b « des centaines de petites lumières » — gros plan de l'intérieur : lumières vertes, bleues, or ; reflets sur le visage de Sam.
- 5c « Et elles s'éteignaient, une à une » — même cadre, `eteintes` qui monte : des lumières s'éteignent comme des braises froides.
- 6a `L(6)` « Elles ne restent jamais. Il m'en faut toujours plus. » — gros plan de l'Homme, voix basse ; ses doigts se referment.
- 7a `L(7)` « Viens avec moi. » — il tend la main ouverte à Sam (paume vers le haut, bras côté opposé à la caméra).
- 7b « Ce soir, on prend toute la ville. » — plan large depuis derrière l'Homme : toute la place illuminée devant eux, la foule
  minuscule.
- 8a « Pendant une seconde… » — gros plan Sam, il hésite, regard sur la main tendue.
- 8b « j'ai repensé aux rires » — écho bref (0,6 s, image de la partie 1 désaturée) : Gaspard qui pointe et rit, la foule qui rit ;
  retour sur Sam qui serre les dents. Tenir le silence 0,5 s.

### Le bocal et minuit (lignes 9-11)
- 9a « Puis Pia a crié » — Pia `surpris`/peur, bouche ouverte (pas de réplique : un cri en bruitage), un bonhomme de suie l'agrippe.
- 9b « Un bonhomme de suie avait enfermé son étoile dans un bocal » — le bonhomme referme le couvercle du `Bocal` sur `EtoilePia` qui
  se cogne aux parois (dominante or dans le noir).
- 10a `L(10)` « À minuit, tout ce que j'ai pris sera à moi. Pour toujours. » — gros plan de l'Homme de suie, les yeux qui s'embrasent.
- 11a « L'horloge de l'église disait onze heures » — l'horloge à 23 h (`heure` 23) au-dessus des toits aux fumées noires, cloche.

### La poursuite (lignes 12-15), `cvPlace` puis `cvRue`
- 12a « J'ai arraché le bocal » — Sam bondit et arrache le bocal des mains du bonhomme (action du corps entier, impact, suie qui vole).
- 12b « Et j'ai couru » — Sam fonce hors de la place, le bocal contre lui (caméra qui le suit de 3/4 avant).
- 13a « Les bonshommes de suie couraient derrière moi » — `cvRue` : Sam court vers la caméra dans la rue étroite, trois bonshommes de
  suie derrière, qui glissent en laissant des traces noires.
- 13b « Eux, ils ne fondent pas » — un bonhomme passe sous une stalactite qui goutte / devant une fenêtre chaude : rien ne fond, il
  continue (petit gag sec).
- 14a `L(14)` « Attends-moi ! J'ai plus de pouvoir, moi non plus ! » — Gaspard déboule d'une ruelle et court à côté de Sam, essoufflé,
  bonnet roussi, il parle en courant (plan travelling latéral, visages vers la caméra).
- 15a « Bienvenue au club » — gros plan Sam qui court, petit sourire en coin sans le regarder. (Gag.)

### L'atelier (lignes 16-21)
- 16a « Il avait dit : sous l'horloge » — au bout de la rue, la tour de l'horloge (23 h), les deux garçons s'arrêtent net.
- 16b « Le seul endroit où il ne voulait jamais revenir » — `cvPlace`, pied de la tour : la petite porte sous le cadran (`porteLueur`
  faible), personne autour, la neige intacte devant.
- 17a « Sous le cadran, il y avait une porte. Je ne l'avais jamais vue. » — gros plan de la porte, Sam s'approche, la lueur augmente.
- 17b « Elle s'est ouverte toute seule » — la porte s'ouvre vers l'intérieur (`porteOuverte` 0 → 1), lumière or qui coule sur la neige
  et sur les visages de Sam et Gaspard (lumière loin des visages, pas de brûlure).
- 18a « Dedans : des milliers de boîtes » — `cvAtelier` plan très large (grue lente vers le haut) : étagères jusqu'aux rouages, boîtes
  par milliers, poussière dorée. Tenir 2 s. Dominante or chaud.
- 18b « Toutes vides. Avec des rubans de toutes les couleurs. » — Gaspard ouvre une boîte au hasard : vide ; il en ouvre une autre :
  vide ; il regarde Sam, perdu.
- 19a « Et sur l'établi, une lettre. Avec mon nom. » — travelling vers l'établi et la lanterne ; gros plan de la `Lettre` pliée,
  « Sam » écrit dessus.
- 20a « Sam. Celui qui posait les cadeaux… » — Sam déplie la lettre (gros plan des mains), puis gros plan de la lettre lisible (texte de
  `TEXTE_LETTRE`) ; texte à l'écran en jaune sur les mots clés : « IL N'Y A PLUS PERSONNE ».
- 21a « Ta boîte n'est pas vide. » — gros plan Sam qui lit, ses yeux remontent vers sa boîte posée sur l'établi.
- 21b « C'est toi qui les remplis. » — insert la boîte au ruban blanc ; texte à l'écran : « C'EST TOI QUI LES REMPLIS ». Tenir 1 s.

### La fin (lignes 22-23)
- 22a « Minuit moins dix » — le dos du cadran dans l'oculus de l'atelier, les aiguilles à 23 h 50 (`heure` 23,833), tic-tac fort.
- 22b « Sous la porte, la suie a commencé à passer » — `suiePorte` : la suie rampe sous la porte refermée vers l'établi ; Gaspard recule.
- 23a `L(23)` « Tu as trouvé sa lettre, toi aussi ? » — gros plan de la porte : deux yeux de braise s'allument derrière la fente, la
  voix vient de derrière ; contrechamp Sam qui serre la lettre et le bocal (`choque`).
- → NOIR sec sur « aussi », puis `CartonFin` : « À SUIVRE… / PARTIE 3 / MINUIT » sur une image fixe du plan 23a.

## Son
Comme la partie 1 (bruitages seuls). Sépia : vent, gramophone lointain ou boîte à musique, rires étouffés. Manteau : lumières qui
tintent puis s'éteignent (petits « tic » graves). Poursuite : pas dans la neige, souffles, glissements de suie. Atelier : porte qui
grince, poussière, **tic-tac de l'horloge** qui monte jusqu'à la fin. Fin : tic-tac + souffle de suie, silence sur « aussi ».
