# « Le cadeau vide » partie 1 (a34) — plan de fabrication v1 (18/12/2026)

Série « Le cadeau vide » (chaîne Anime Cube), partie 1 sur 3. **Script validé par Sacha** : `script.json` (30 lignes, 317 mots,
~80-85 s avec ×1,15). Bible, scripts des 3 parties et images clés : `episodes/serie-cadeau-vide.md`. Références déjà fabriquées
(troupe, décors, objets, repères, pièges) : **`docs/episodes/a34-cadeau-vide.md` (à lire en entier)** et planches
`out/t4/cadeau-vide/*.jpg`. 9:16, 1080×1920, 30 i/s. Sortie `out/t4/cv1/cadeau-vide-p1-v1.mp4`.
**Date limite : prêt à publier le 21/12 au soir** (publication le 22/12). Vise juste du premier coup plutôt que plusieurs versions.

## Modèle à suivre
Même structure que « La deuxième vie » partie 1 : `src/t4/DeuxiemeVieP1.tsx` (plans `{n, t, lieu, vue, jeu}` datés par `L(ligne,k)` /
`M(ligne,mot,k,n)` sur `lignes.json`/`mots.json`, caméra `suivi`, `CartonFin`) et son plan `episodes/a28-deuxieme-vie-p1/plan-fabrication.md`
(même niveau de détail, mêmes règles). Sons : `episodes/a28-deuxieme-vie-p1/feuille.py` + `outils/musique/compose.py` (**bruitages seuls,
pas de musique** : la chaîne publie en « rappel » et Sacha ajoute la musique dans TikTok). Nouveau fichier `src/t4/CadeauVideP1.tsx`,
compositions `CadeauVideP1` et `RelectureCV1` (mêmes options que `RelectureDV1`). Objets propres à l'épisode dans `ObjetsCV1.tsx` si besoin.

## Distribution, décors, voix
- Troupe `src/t4/TroupeCadeauVide.ts` : `SAM`, `PIA` + `piaEtoile`, `GASPARD` + `gaspardFeu` / `gaspardGlace`, `MERE_SAM`,
  `anselmeSuie(t, {...})`, `bonhommeSuie(g)`, `adoCeremonie(i, ruban)`, `figurantHiver(g)`. Objets `ObjetsCadeauVide.tsx` :
  `BoiteRuban`, `PORTE_BOITE`, `posBoite`, `EtoilePia`, `GlacePouvoir`, `FilPouvoir`.
- Décor : `LIEUX.cvPlace` seul (repères `CV.place`, lumières `ECL_CV.place` / `placeProche`), `heure` 21 → 22, `suie` 0 → 1, `foule`.
- **Retouches de références à faire d'abord** (relevées sur la fiche) :
  1. **Moufles de Sam** : aujourd'hui deux gros blocs vert et jaune ; quand il tient la boîte, on croit voir trois cadeaux. Les réduire
     (taille d'une main R6, couleurs éteintes : vert sapin sombre et moutarde sombre) ou garder des mains nues quand il tient la boîte.
  2. **Macarons de Pia** : ils se lisent comme des cache-oreilles noirs. Les remonter au-dessus des oreilles et les sortir du bonnet,
     plus petits et plus ronds.
  3. **Cheveux d'`ANSELME_VIEUX`** : vraiment blancs (ils tirent sur le blond sous la lumière chaude) ; il ne sert qu'en partie 3, mais
     fais-le maintenant.
  Planche avant/après de ces trois points : `out/t4/cadeau-vide/retouches.jpg`.
- Voix (`voix_commune` déjà dans `script.json`) : narr = `sacha`, Gaspard = `come`, Homme de suie (`suie`) = `ombre` (clonée telle quelle,
  ni `demi_tons` ni `effet`). `outils/voix_episode.py` puis contrôle mlx-whisper ligne par ligne. Si une voix sonne faux, me le dire
  (ne pas changer de voix soi-même).

## Règles de mise en scène (rappel, non négociables)
Personne n'est jamais statique (`PersoVif4`, humeur par plan) ; tout geste = anticipation / action du corps entier / impact / suivi ;
caméra déjà en mouvement à la 1re image ; un plan par membre de phrase dans l'action (~1 s), ~0,5 s sur l'échelle des rubans, 2-4 s dans
l'émotion ; **une couleur dominante franche par plan** (vert, bleu, or quand un pouvoir est en jeu ; noir et braise pour la suie ; blanc
pour le ruban de Sam) ; gros plan à ~10 unités fov 32 ; aucun bras ni mèche devant un visage en gros plan ; répliques en gros plan,
visage vers la caméra, bouche sur la voix (`parle`), bouche fermée quand on ne l'entend pas ; aucun visage brûlé (halo de l'étoile et
lumières d'effets loin des têtes) ; neige qui tombe dans tous les plans de la place. Pièges du décor : sapin (personnages à r ≥ 9,5),
guirlandes (caméra pas à moins de 2 de z −26 / +31 entre y 8 et 11), couvercle de la boîte rabattu à 172°.

## Plans (≈ 70 ; durées indicatives, les temps viennent de la voix)

### Accroche (ligne 0) — la boîte vide devant toute la ville
- 0a `M(0,"Le")` — **image 0 = la promesse** : contre-plongée légère sur Sam au pied du sapin (r ≈ 11,5, face caméra), la boîte au
  ruban blanc ouverte dans les mains, vide ; la foule en arc derrière, floue ; caméra qui avance lentement. Texte à l'écran pendant la
  phrase : « UNE BOÎTE VIDE » (gros, blanc, en haut, hors visage). Dominante : blanc froid de la boîte sur la nuit bleue.
- 0b « toute la ville m'a regardé » — grue en plongée au-dessus de la foule (y ≥ 12) : des centaines de têtes tournées vers Sam,
  minuscule au pied du sapin illuminé.
- 0c « une boîte vide » — gros plan de l'intérieur de la boîte (vue de dessus, en plongée) : fond nu, rien ; un flocon tombe dedans.

### La règle et les rubans (lignes 1-5) — rafale
- 1a « Ici, à quinze ans » — l'horloge de l'église à 21 h (plan `place-horloge`), la cloche sonne (vibration, neige qui tombe du toit).
- 1b « tu ouvres un cadeau sous le grand sapin » — large de la cérémonie : 4 `adoCeremonie` en file devant le sapin, les cadeaux aux
  rubans de couleur sous les branches ; Sam dernier de la file.
- 1c « Dedans : ton pouvoir » — insert : une boîte s'ouvre (ruban or), lumière qui jaillit sur le visage de l'ado (lumière ≤ 110, loin du visage).
- 2a « Ruban vert : tu fais pousser la vie » — `adoCeremonie(0,"vert")` ouvre ; des pousses et des fleurs percent la neige autour de
  ses pieds en cercle ; plan entier teinté vert (flash vert).
- 2b « Direction les serres » — l'ado lève les yeux, ravi, une fleur pousse sur son bonnet (petit gag), la foule applaudit.
- 3a « Ruban bleu : la glace » — `adoCeremonie(1,"bleu")` : cristaux de glace autour de ses mains (`GlacePouvoir`), flash bleu.
- 3b « La garde te paie » — un garde (figurant en uniforme ou `figurantHiver` avec casque si disponible) lui pose une bourse dans la
  main ; tintement. Bleu.
- 4a « Ruban or : une étoile » — `adoCeremonie(2,"or")` : une petite étoile monte de la boîte, flash or, toute la place se dore.
- 4b « Les héros t'attendent » — l'ado or lève l'étoile au-dessus de sa tête (bras côté opposé à la caméra), la foule crie.
- 5a « Personne ne sait qui pose les cadeaux » — travelling lent au ras de la neige sous les branches : des dizaines de boîtes, aucune
  trace de pas autour (mystère) ; lumière des guirlandes sur les paquets.
- 5b « Et ils ne se trompent jamais » — plan large, le sapin et l'horloge, la neige ; légère musique de cloche (bruitage).

### Pia et Gaspard (lignes 6-9)
- 6a « Pia, ma meilleure amie » — Pia (PIA) devant le sapin, boîte au ruban or, elle cherche Sam des yeux dans la file et lui fait un
  clin d'œil / petit signe.
- 6b « a eu l'or » — elle ouvre : `EtoilePia` jaillit et tourne autour d'elle, flash or, Pia `surpris` → rire.
- 7a « Sa première étoile » — l'étoile file, incontrôlée, en zigzag au-dessus de la foule (traînée dorée), les gens se baissent.
- 7b « a mis le feu au bonnet de Gaspard » — l'étoile frôle Gaspard : `gaspardFeu` (le pompon s'enflamme).
- 8a `L(8)` « Mon bonnet ! » — gros plan Gaspard qui parle, yeux écarquillés, mains qui tapent son bonnet (mains basses, pas devant
  le visage : il tape sur le côté du bonnet), petite fumée. Pia derrière, mains sur la bouche.
- 9a « Gaspard. Le fils du maire. » — Gaspard se recoiffe, prend la pose, menton levé, manteau bleu marine et col de fourrure ; à côté
  de lui, en flou, un homme à écharpe (le maire, un `figurantHiver` avec écharpe suffit, pas le maire de ville-absurde).
- 9b « Ruban bleu, évidemment » — il souffle sur sa paume : un petit cristal de glace (`gaspardGlace`), il fait tourner le cristal
  comme une pièce, regard méprisant vers Sam.

### La boîte vide (lignes 10-14)
- 10a « Puis ça a été mon tour » — Sam s'avance seul devant le sapin (marche, tête basse puis relevée), la foule se tait.
- 10b « Ruban blanc » — insert : sous les branches, une boîte au ruban **blanc**, seule ; la main de Sam la prend.
- 10c « Personne n'avait jamais vu de ruban blanc » — contrechamp foule : chuchotements, des têtes qui se penchent (3 ou 4 visages
  surpris en rangée, plan large, y ≈ 9).
- 11a « J'ai ouvert. » — gros plan Sam qui ouvre (couvercle à 172°), visage plein d'espoir.
- 11b « Rien. » — plongée dans la boîte : vide. Coupure nette des bruitages 0,4 s (silence).
- 12a « Pas une lumière. Pas une étincelle. » — Sam secoue doucement la boîte, la retourne à demi ; rien ne tombe. Visage qui se décompose.
- 12b « Juste le fond de la boîte » — gros plan du fond nu (sans l'inscription visible : elle est trop petite, on la verra en 18).
- 13a `L(13)` « Même le sapin te trouve nul. » — Gaspard au premier rang, parle, sourire en coin, pointe la boîte (bras côté opposé à
  la caméra).
- 14a « Toute la place a ri » — plan large, foule qui rit (rires de foule de a22/a28 réutilisables), Sam minuscule au centre ; la
  caméra recule.
- 14b — gros plan Sam, yeux qui brillent, mâchoire serrée (`triste`). Tenir 1,2 s.

### L'enjeu (lignes 15-16)
- 15a « Sans pouvoir, pas d'école » — insert : une affiche ou un portail d'école des étoiles qui se referme (si trop cher : panneau
  « ÉCOLE DES ÉTOILES — RUBANS SEULEMENT » sur un poteau de la place).
- 15b « Tu pelles la neige de la ville jusqu'à la fin de ta vie » — au bord de la place, une file de pelleteurs en veste orange qui
  pellettent sous la neige, dos voûtés.
- 16a « Ma mère pelle la neige depuis vingt ans » — `MERE_SAM` parmi eux, elle s'arrête, s'appuie sur sa pelle, regarde vers Sam de
  loin ; sourire triste. (Dominante : orange des vestes dans le bleu de la nuit.)
- 16b « Toi, tu auras mieux » — souvenir en lumière chaude et douce (pas désaturé : un léger halo doré, vignette) : la mère à genoux
  qui noue l'écharpe rouge de Sam, front contre front. Sam plus jeune si simple (sinon le même Sam). 2 s.

### L'indice (lignes 17-18)
- 17a « Pia m'a pris la main » — Pia traverse la foule, prend la main de Sam (deux personnages de 3/4, mains jointes au centre).
- 17b « Son étoile a brillé deux fois plus fort » — `EtoilePia` qui double de taille et d'éclat (force × 2) au moment du contact, flash
  or doux ; **visible mais discret**, dans le coin du cadre.
- 17c « Personne n'a remarqué. Moi non plus. » — retour sur les visages : Sam regarde par terre, Pia regarde Sam ; l'étoile est déjà
  revenue normale.
- 18a « Au fond de la boîte, gravé tout petit » — très gros plan du fond de la boîte (`fondGrave`), lent travelling.
- 18b « À toi de remplir » — l'inscription se lit nettement (texte à l'écran aussi : « À TOI DE REMPLIR », en jaune), un reflet blanc
  passe dessus. Tenir 1,5 s.

### La suie (lignes 19-24)
- 19a « À dix heures » — l'horloge passe à 22 h (`heure` 22), la cloche sonne.
- 19b « toutes les cheminées de la ville se sont mises à fumer noir » — plan large en plongée sur les toits : les fumées passent du
  blanc au noir ensemble (`suie` 0 → 1 sur 1 s), braises.
- 19c « En même temps » — la foule lève la tête (contrechamp, visages inquiets, éclairés par en dessous).
- 20a « Des bonshommes sont sortis des toits » — des `BonhommeSuie` sautent des cheminées et glissent le long des toits enneigés
  (laissant des traînées noires).
- 20b « Pas des bonshommes de neige. Des bonshommes de suie. » — trois `BonhommeSuie` atterrissent sur la place devant la foule, yeux
  de braise qui s'allument (gros plan d'un visage de suie), la foule recule.
- 21a « Et derrière eux, lui. » — la fumée noire descend d'une cheminée et se rassemble au sol.
- 21b « L'Homme de suie » — `anselmeSuie` se dresse (contre-plongée, 1,6 × adulte), haut-de-forme qui fume, yeux de braise qui
  s'ouvrent ; le sapin derrière lui ; sa silhouette découpée par les guirlandes. Tenir 1,5 s. Grondement grave.
- 22a « Il a tendu la main vers Gaspard » — l'Homme de suie tend ses longs doigts (bras côté opposé à la caméra) vers Gaspard.
- 22b « Sa glace lui est sortie du corps comme une fumée bleue » — `FilPouvoir` bleu de la poitrine de Gaspard vers la main de suie,
  Gaspard se cambre ; dominante bleue.
- 23a `L(23)` « Rends-la-moi ! » — gros plan Gaspard à genoux, tend la main, parle, bonnet roussi (rappel du gag).
- 24a « Vert. Bleu. Bleu. Or. » — quatre plans de ~0,5 s : quatre `FilPouvoir` de quatre figurants/ados (vert, bleu, bleu, or), chaque
  plan teinté de sa couleur.
- 24b « Les pouvoirs s'envolaient un par un » — plan large : les filets colorés convergent vers le manteau de l'Homme de suie
  (`anselmeSuie {ouvert}` : les lumières entrent dans son manteau).

### La rencontre (lignes 25-29)
- 25a « Puis il s'est tourné vers Pia » — l'Homme de suie se tourne lentement ; Pia, son étoile qui tremble près d'elle, recule.
- 26a « Je n'avais rien » — gros plan Sam, la boîte vide contre lui, il a peur.
- 26b « Je me suis mis devant elle quand même » — Sam s'interpose, bras écartés devant Pia (bras écartés vers l'extérieur, la boîte
  dans une main), face au géant (plan de dos/3/4 qui montre l'échelle : Sam petit, l'Homme immense).
- 27a « Il s'est arrêté » — la main de suie s'arrête à un mètre de Sam (gros plan main, doigts qui se figent) ; la suie flotte.
- 27b « Il a regardé ma boîte. Mon ruban blanc. » — gros plan des yeux de braise qui descendent ; insert le ruban blanc de la boîte de Sam.
- 28a « Il avait le même » — gros plan du poignet de l'Homme de suie (`camPoignet` de FicheCadeauVide) : le ruban blanc usé, grisâtre.
- 28b « Gris, usé, noué au poignet » — plan à deux : les deux rubans dans le même cadre (poignet en haut, boîte en bas). Tenir 1,2 s.
- 29a `L(29)` « Toi aussi… ils t'ont donné une boîte vide ? » — gros plan de l'Homme de suie qui se penche vers Sam (visage de suie
  à hauteur du sien, yeux de braise qui baissent d'intensité, presque tristes) ; sa voix est basse. Neige qui tombe entre eux.
- → NOIR sec sur la fin du mot « vide » (surimpression noire), puis `CartonFin` : « À SUIVRE… / PARTIE 2 / L'HOMME DE SUIE » posé sur
  une image fixe sans sous-titres du plan 29a (le carton ne couvre jamais un visage).

## Son (bruitages seuls, `feuille.py` comme a28)
Ambiance : vent doux, neige, foule qui murmure, cloche à 21 h et à 22 h. Rubans : « ding » + nappe par couleur (vert : bruissement de
feuilles ; bleu : craquement de glace ; or : carillon). Étoile : sifflement de fusée, puis « fffoump » du bonnet qui prend feu. Boîte
vide : couvercle, puis **silence net**. Rires de foule. Suie : grondement grave, fumée, pas lourds des bonshommes qui écrasent la neige,
aspiration des pouvoirs (souffle qui monte), un battement de cœur sur 27a. Voix toujours dominante (bruitages ×0,45 par défaut).

## Livrables et contrôles (à me renvoyer)
1. Planche des retouches `out/t4/cadeau-vide/retouches.jpg`.
2. Après la voix : durée totale (≥ 61 s obligatoire), lignes refaites, et un mp3 d'écoute des répliques de Gaspard et de l'Homme de
   suie (`out/t4/cv1/voix-persos.mp3`).
3. Relecture : `RelectureCV1`, 3 instants par plan → planches `out/t4/cv1/relecture-*.jpg` (+ `brulures.py`, `controle_images.py` sur le
   rendu complet, `planche_rythme.py`). Corrige toi-même ce qui ne va pas avant de me rendre.
4. Rendu `out/t4/cv1/cadeau-vide-p1-v1.mp4` (avec carton), `loudnorm` −14 LUFS.
Renvoie : chemins, durée, nombre de plans, écarts au plan et doutes. Pas de code ni de journaux.
**Disque presque plein (8,4 Go libres le 18/12)** : supprime les rendus intermédiaires et vide `$TMPDIR/remotion-webpack-bundle-*`
après chaque rendu ; si le disque passe sous 5 Go, arrête-toi et préviens-moi. Une autre session rend en même temps (« Le mur d'eau »
partie 3) : `--concurrency=1`, jamais de `npm install`, aucun fichier d'une autre série modifié.
