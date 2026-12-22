# Prompts de lancement des sessions Anime Cube (20/12/2026)

Chaque prompt se lance dans une **session neuve**, depuis `essais/style-roblox/` (`cd essais/style-roblox && claude`),
une session par épisode. Horaires de vacances (jusqu'au 03/01/2027) : **10 h** matin, **14 h** après-midi, **17 h** soir.

| Créneau | Série | Prochaines sorties |
|---|---|---|
| 10 h | La deuxième vie | p3 lun 21, p4 mar 22, p5 mer 23, p6 jeu 24 |
| 14 h | Le cadeau vide, puis Le Système | cadeau p1-p3 les 20, 21, 22 (programmées) ; Système p1 mer 23 |
| 17 h | La flamme blanche, puis La lame rouge | flamme p4 dim 20, p5 lun 21 (programmées), p6 mar 22 ; lame rouge p1 mer 23 |

---

## 1. La deuxième vie, partie 3 (a30), sortie lundi 21/12 à 10 h

```
Fabrique la partie 3 de « La deuxième vie » (Anime Cube), épisode a30 « La nuit des cendres », pour une sortie le lundi 21/12/2026 à 10 h.

À lire d'abord : le CLAUDE.md de l'essai, ../../chaines/anime-cube/CLAUDE.md, ../../chaines/anime-cube/series.md (inscris « session du 20/12 (DV p3) » dans la colonne Qui de La deuxième vie), la bible et le script de l'épisode 3 dans episodes/serie-deuxieme-vie.md, et l'épisode précédent episodes/a29-deuxieme-vie-p2/ (plan-fabrication.md, decors-dv2.md, feuille.py) qui sert de gabarit. Le script est déjà écrit : relis-le avec le skill narration-virale (16/20 minimum), corrige-le si besoin sans changer l'histoire.

Règles : la première phrase est « Dans ce monde, … » (règle du monde redite) ; voix de Sacha, vitesse_commune 1,05 ; tout rire avec le clone de la voix de Sacha ; relire RETOURS.md de l'épisode avant chaque étape. Session principale = plan plan par plan, puis sous-agent `fabricant` (Sonnet) pour la fabrication et `relecteur` pour les relectures intermédiaires ; tu regardes toi-même la planche finale avant de me montrer quoi que ce soit.

Livraison : copie le rendu final dans ../../chaines/anime-cube/episodes/2026-12-21-deuxieme-vie-p3/ (render.mp4 + meta.json sur le modèle de 2026-12-19-deuxieme-vie-p2, etiquette_ia false, texte_tiktok avec la question de fin). Laisse pret_a_publier à false, puis programme-le à l'heure exacte avec la Régie (buffer_publier prendrait le premier créneau libre) :
  cd ../../outils/tableau-de-bord/server && python3 regie.py remettre --chaine anime-cube --dossier 2026-12-21-deuxieme-vie-p3 && python3 regie.py programmer --chaine anime-cube --dossier 2026-12-21-deuxieme-vie-p3 --heure 2026-12-21T10:00:00+01:00
Mets à jour series.md (Où en est) et termine en me disant ce qui a été fait.
```

**Parties suivantes** : même prompt, en changeant l'épisode, le titre, le dossier et la date.

| Partie | Épisode | Titre | Dossier | Heure |
|---|---|---|---|---|
| 4 | a31 | Pourquoi elle devait mourir | `2026-12-22-deuxieme-vie-p4` | `2026-12-22T10:00:00+01:00` |
| 5 | a32 | La couronne | `2026-12-23-deuxieme-vie-p5` | `2026-12-23T10:00:00+01:00` |
| 6 | a33 | La dernière vie | `2026-12-24-deuxieme-vie-p6` | `2026-12-24T10:00:00+01:00` |

---

## 2. La flamme blanche, partie 6 (a27), sortie mardi 22/12 à 17 h

```
Écris puis fabrique la partie 6 de « La flamme blanche » (Anime Cube), épisode a27, pour une sortie le mardi 22/12/2026 à 17 h.

À lire d'abord : le CLAUDE.md de l'essai, ../../chaines/anime-cube/CLAUDE.md, ../../chaines/anime-cube/series.md (inscris « session du 20/12 (flamme p6) » dans la colonne Qui), la bible episodes/a22-flamme-blanche/script.md et docs/episodes/a22-flamme-blanche.md, puis la partie 5 (episodes/a26-flamme-blanche-p5/ : script.json, plan-fabrication.md), qui finit sur : l'ombre de Milo se retourne, l'Orbe dit « Merci, Milo. Maintenant, c'est mon tour », et toutes les lumières de la ville s'éteignent.

Script : avec le skill narration-virale (16/20 minimum). La partie 6 répond à ce suspense dans les premières secondes, garde une montée jusqu'à une chute forte, et se termine soit sur la fin de la saison 1 avec une porte ouverte vers une saison 2, soit sur un nouveau suspense : propose-moi les deux fins en 3 lignes chacune et montre-moi le script avant de fabriquer. Première phrase « Dans ce monde, … » (règle du monde redite, l'image choc reste sur la première image).

Règles : voix de Sacha, vitesse_commune 1,05 ; voix de l'Orbe et des personnages comme dans la partie 5 ; tout rire avec le clone de la voix de Sacha ; relire RETOURS.md avant chaque étape. Gabarit le plus récent : la partie 5 (src/t4/ des parties 4 et 5). Session principale = plan plan par plan, puis sous-agent `fabricant` pour la fabrication et `relecteur` pour les relectures intermédiaires ; tu regardes toi-même la planche finale.

Livraison : ../../chaines/anime-cube/episodes/2026-12-22-flamme-blanche-p6/ (render.mp4 + meta.json sur le modèle de 2026-12-20-flamme-blanche-p5, etiquette_ia false), pret_a_publier false, puis :
  cd ../../outils/tableau-de-bord/server && python3 regie.py remettre --chaine anime-cube --dossier 2026-12-22-flamme-blanche-p6 && python3 regie.py programmer --chaine anime-cube --dossier 2026-12-22-flamme-blanche-p6 --heure 2026-12-22T17:00:00+01:00
Mets à jour series.md et termine en me disant ce qui a été fait.
```

---

## 3. Nouvelle série « Le Système » : saison écrite + partie 1, sortie mercredi 23/12 à 14 h

```
Crée la série « Le Système » pour Anime Cube (épisodes a37 à a42) : bible, saison de 6 épisodes écrite, puis fabrication de la partie 1 (a37) pour une sortie le mercredi 23/12/2026 à 14 h, créneau de l'après-midi qui prend la suite du « Cadeau vide ».

À lire d'abord : le CLAUDE.md de l'essai, ../../chaines/anime-cube/CLAUDE.md, ../../chaines/anime-cube/series.md (inscris « session du 20/12 (Système) » dans la colonne Qui ; le pitch est en bas du fichier), le modèle de saison écrite episodes/serie-deuxieme-vie.md, et la veille ../../docs/veille/2026-12-16-ai-creative.md (SYSTEM ERROR 7,6 M, rang « Error » 3,7 M).

Étape 1, écriture (skill narration-virale) : écris episodes/serie-systeme.md sur le modèle de serie-deuxieme-vie.md (bible, personnages Noa, Bao, Séraphin, les Correcteurs, arc, 6 scripts complets, mystères pour une saison 2, besoins de fabrication). C'est la première vidéo d'une série : la partie 1 doit viser 18/20 à la grille. La première phrase de chaque partie est « Dans ce monde, … » (par exemple « Dans ce monde, au-dessus de chaque tête, il y a un écran… ») ; pas de cérémonie de cristal ni d'échelle de rangs dite en ouverture (La deuxième vie le fait déjà le même jour). Le gag récurrent des quêtes absurdes doit revenir dans chaque partie. Montre-moi la bible et le script de la partie 1 avant de fabriquer.

Étape 2, fabrication de a37 : nouveaux personnages et décors à partir du kit t4 (chercher d'abord dans ../../bibliotheque/catalogue/ et dans les modules existants) ; écrans du Système en code, bleu néon, rouge quand ça bugue. Voix de Sacha comme narrateur, vitesse_commune 1,05, voix des personnages prises dans ../../assets/voix/README.md (pas de nouvelle voix sans mon accord) ; tout rire avec le clone de la voix de Sacha. Les nouveaux personnages et décors de référence se font dans la session principale (Opus), le reste par le sous-agent `fabricant`, relectures intermédiaires par `relecteur` ; tu regardes toi-même la planche finale.

Livraison : ../../chaines/anime-cube/episodes/2026-12-23-systeme-p1/ (render.mp4 + meta.json, etiquette_ia false), pret_a_publier false, puis :
  cd ../../outils/tableau-de-bord/server && python3 regie.py remettre --chaine anime-cube --dossier 2026-12-23-systeme-p1 && python3 regie.py programmer --chaine anime-cube --dossier 2026-12-23-systeme-p1 --heure 2026-12-23T14:00:00+01:00
Mets à jour series.md et le CLAUDE.md d'Anime Cube (section Séries), et termine en me disant ce qui a été fait.
```

---

## 4. Nouvelle série « La lame rouge » : saison écrite + partie 1, sortie mercredi 23/12 à 17 h

```
Crée la série « La lame rouge » pour Anime Cube (épisodes a43 à a48) : bible, saison de 6 épisodes écrite, puis fabrication de la partie 1 (a43) pour une sortie le mercredi 23/12/2026 à 17 h, créneau du soir qui prend la suite de « La flamme blanche ».

À lire d'abord : le CLAUDE.md de l'essai, ../../chaines/anime-cube/CLAUDE.md, ../../chaines/anime-cube/series.md (inscris « session du 20/12 (lame rouge) » dans la colonne Qui ; le pitch est en bas du fichier), le modèle de saison écrite episodes/serie-deuxieme-vie.md, et la veille ../../docs/veille/2026-12-16-ai-creative.md (mystère de famille, 2,1 M).

Étape 1, écriture (skill narration-virale) : écris episodes/serie-lame-rouge.md sur le modèle de serie-deuxieme-vie.md (bible, Yuna, son grand-père forgeron aveugle, Darius, le directeur, arc, 6 scripts complets, indices semés, mystères pour une saison 2, besoins de fabrication). Garde notre retournement (la lame rouge tranche les démons cachés sous un visage humain ; c'était la lame de la mère ; le démon est passé dans le directeur), jamais celui de la vidéo d'origine. C'est la première vidéo d'une série : la partie 1 doit viser 18/20. La première phrase de chaque partie est « Dans ce monde, … » (par exemple « Dans ce monde, à quinze ans, ton sabre prend la couleur de ton âme… »), puis l'accroche personnelle de Yuna. Montre-moi la bible et le script de la partie 1 avant de fabriquer.

Étape 2, fabrication de a43 : héroïne, grand-père, Darius, directeur, école de sabre et forge à partir du kit t4 (chercher d'abord dans ../../bibliotheque/catalogue/ et les modules existants) ; chaque plan prend la couleur des lames, néon rouge la nuit. Voix de Sacha comme narrateur, vitesse_commune 1,05 ; pour Yuna et les autres, voix prises dans ../../assets/voix/README.md (nina, mere, directrice…), pas de nouvelle voix sans mon accord ; tout rire avec le clone de la voix de Sacha. Nouveaux personnages et décors de référence dans la session principale (Opus), le reste par le sous-agent `fabricant`, relectures intermédiaires par `relecteur` ; tu regardes toi-même la planche finale.

Livraison : ../../chaines/anime-cube/episodes/2026-12-23-lame-rouge-p1/ (render.mp4 + meta.json, etiquette_ia false), pret_a_publier false, puis :
  cd ../../outils/tableau-de-bord/server && python3 regie.py remettre --chaine anime-cube --dossier 2026-12-23-lame-rouge-p1 && python3 regie.py programmer --chaine anime-cube --dossier 2026-12-23-lame-rouge-p1 --heure 2026-12-23T17:00:00+01:00
Mets à jour series.md et le CLAUDE.md d'Anime Cube (section Séries), et termine en me disant ce qui a été fait.
```

---

## Le Roi Démon (a52), épisode unique, premier test du style Moussa (21/12/2026)

```
Fabrique « Le Roi Démon » (Anime Cube, épisode unique a52, modèle Miko). C'est la PREMIÈRE vraie vidéo au style Moussa City décidé par Sacha le 21/12/2026 : elle sert de test, la qualité prime sur la vitesse.

À lire d'abord, dans cet ordre : le CLAUDE.md de l'essai ; ../../chaines/anime-cube/CLAUDE.md (puce « Style Moussa City » en entier) ; ../../docs/retours-sacha.md (§ 2 caméra, § 9 Anime Cube : les entrées du 21/12) ; ../../docs/veille/2026-12-21-moussa-camera-rythme.md (§ 1 à 6) ; le script episodes/a52-roi-demon/script.md ; ../../chaines/anime-cube/series.md (inscris « session du 21/12 (Roi Démon, style Moussa) »). Références visuelles : out/t4/kael-moussa/planche.jpg et planche-jour.jpg, 3e colonne « essai » (contour, yeux, lumière validés), out/t4/fluidite/ (60 i/s + flou), ../../docs/veille/moussa-2026-12-21/anim/bounce.jpg et jeu-*.jpg (leur animation).

1. Script (session principale, Opus) : reprends le script existant, garde l'histoire, et adapte-le au rythme Moussa. Pauses de voix dans le 3e champ des lignes (coupe une ligne en deux pour une pause au milieu) : 6 à 11 pauses de plus de 0,6 s par minute et 4 à 8 silences de 1,5 à 3 s, après la règle, avant et après le retournement (gants retirés, phrase gravée), pendant la fuite, avant la dernière phrase. Durée visée 2 min 10 à 2 min 30. Note pour chaque silence ce que montre l'image. Remplace les textes à l'écran des trois signes par l'image seule, sauf si la règle à code devient illisible (alors un texte court par signe). Pas de carton titre sur la première image. Écris les mots clés (motsCles) et les cris (cris) pour les sous-titres, et les repères de musique (episodes/a52-roi-demon/musique-reperes.json : depart, coupures sur les retournements, calme, climax). MONTRE-MOI le script révisé et attends mon accord avant la voix.

2. Voix : voix_episode.py, puis ../../outils/python/.venv-qwen-tts/bin/python outils/controle_rythme.py episodes/a52-roi-demon, qui doit dire RYTHME OK. Transcris chaque ligne pour vérifier la prononciation.

3. Personnages et décors (Opus) : le héros (12 ans), Lou (bébé) et le chef aux gants, nouveaux, sur le corps Perso4 habituel, avec le préréglage StyleAC (src/t4/StyleAC.ts : styleAC(tenue) pour le contour, les yeux agrandis environ ×1,15, les sourcils épais ; eclAC(...) pour la lumière de face et flouFond). Yeux = les yeux DÉTAILLÉS agrandis, ceux de la 3e colonne « Kael essai » de out/t4/kael-moussa/planche.jpg (choix de Sacha) : jamais l'option simple: true. Tenues de couleur franche, lisibles sur la nuit (le contour disparaît sur du noir). Village de pierre sous la lune rouge, gouffre, pierre gravée, forêt, mais visages toujours éclairés de face et propres, sans voile rouge. Une grande fiche de tous les personnages avant d'animer.

4. Plan de fabrication plan par plan (Opus), puis fabrication par le sous-agent fabricant (Sonnet), relectures intermédiaires par le relecteur :
   - Caméra Moussa : la caméra avance tout le temps ; coup de zoom sur les mots forts ; 3 à 5 très gros plans (les yeux du héros quand il comprend, les yeux rouges du chef, ceux de Lou à la fin) ; inserts sur les gants, la main de Lou, la goutte noire, la phrase gravée, la manche qui efface ; contre-plongée centrée sur la lune et le gouffre ; champ-contrechamp de plus en plus serré héros / chef au bord du gouffre ; plans de 0,3 à 0,8 s dans la fuite, de 3 à 9 s dans les silences.
   - Animation « bouncy » : personne n'est jamais immobile, même en gros plan (tête qui penche, buste qui se balance, visage qui change dans le plan). Tout mouvement dépasse puis se pose (ressortT d'Anim4, plus de dépassement qu'avant). Un geste du corps entier par phrase, sursaut puis tassement sur un cri, course qui sautille. Couche vivante vif ≥ 1,5. Compare un geste au relevé de Moussa (bounce.jpg) avant de tout fabriquer.
   - Rendu à 60 i/s avec flou de mouvement : composition à fps 120, temps calculés en secondes, bouche60 et cale60 (src/t4/Fluide60.ts), outils/rendu60_flou.sh. Les sous-titres (SousTitresAC, motsCles en jaune, cris plus gros) ne passent PAS par le flou : rends-les à part à 60 i/s sur fond transparent et superpose-les après.
   - Flou du fond : flouFond défini sur tous les plans (0 = net).
   - Musique : outils/musique/montage_morceau.py monter episodes/a52-roi-demon (MONTAGEM SETHRON, ../../chaines/anime-cube/musique/), puis mix voix + bruitages 0,6 + musique, loudnorm -14.

5. Contrôles avant de me montrer : controle_rythme, sauts.py, brulures.py, controle_images.py, et la planche finale (une image par plan) que tu regardes toi-même. Relis RETOURS.md de l'épisode avant chaque étape.

Livraison : ../../chaines/anime-cube/episodes/<date>-roi-demon/ (render.mp4 + meta.json, etiquette_ia false, "rappel": false, texte_tiktok et couverture du script), pret_a_publier false. Montre-moi la vidéo ; je choisis l'heure de sortie. Mets à jour series.md et note dans docs/episodes/a52-roi-demon.md ce qui a marché ou bloqué avec le style Moussa (pour les vidéos suivantes).
```

---

## La main vide (a54), épisode unique, premier épisode au gabarit Moussa de 141 s (21/12/2026)

```
Fabrique « La main vide » (Anime Cube, épisode unique a54). Script VALIDÉ par Sacha le 21/12/2026 : episodes/a54-main-vide/script.md (ne change ni l'histoire ni les répliques sans me demander). C'est le premier épisode écrit sur le gabarit de 141 s de Moussa City, calé sur la musique : la qualité prime sur la vitesse.

À lire d'abord, dans cet ordre : le CLAUDE.md de l'essai ; ../../chaines/anime-cube/CLAUDE.md (puce « Style Moussa City » en entier) ; ../../docs/retours-sacha.md (§ 2 caméra et animation, § 9 Anime Cube : les entrées du 21/12) ; ../../docs/veille/2026-12-21-moussa-camera-rythme.md (§ 6 animation et § 7 gabarit de 141 s) ; le script ; ../../chaines/anime-cube/series.md (ajoute une ligne « La main vide (a54) » et inscris « session du 21/12 (Main vide) »). Si une session « Roi Démon » (a52) tourne, ne touche pas à ses fichiers ; réutilise ses briques si elles servent (StyleAC, décors de jour) sans les modifier. Références visuelles : out/t4/kael-moussa/planche.jpg et planche-jour.jpg, 3e colonne « essai » (contour, yeux, lumière validés) ; out/t4/fluidite/ (60 i/s + flou) ; ../../docs/veille/moussa-2026-12-21/anim/bounce.jpg et jeu-*.jpg (leur animation) ; ../../docs/veille/moussa-2026-12-21/plans/7719894150568627495.jpg (« le premier qui dégaine gagne », 316 k : le duel le plus proche de notre combat).

1. Voix : script.json depuis le tableau du script (narr = sacha, vitesse 1,05 ; Nao = dorian, une seule référence pour toute la vidéo ; la gamine = nina ; l'homme de la foule = come ; rires de foule = clone de Sacha). Les pauses (3e champ) se règlent pour que chaque ligne marquée ⏱ démarre à ±0,3 s de son repère : 20,9 s (« Le problème… »), ~42, ~51, ~60, ~64, ~76, fin de la ligne 21 vers 90 s, « Maintenant. » à 103 s, « Nao est tombé. » à 111 s, dernière ligne vers 136,8 s, fin à 141 s. Puis ../../outils/python/.venv-qwen-tts/bin/python outils/controle_rythme.py episodes/a54-main-vide (doit dire RYTHME OK) ; transcris chaque ligne pour vérifier la prononciation (« Nao », « quarante-sept »). Envoie-moi voice.mp3 + le minutage des repères avant de continuer.

2. Musique : MONTAGEM SETHRON posée TELLE QUELLE depuis 0 (l'histoire est écrite sur elle) : outils/musique/montage_morceau.py monter episodes/a54-main-vide --tel-quel --apercu (musique 9 LU sous la voix pendant qu'on parle, au niveau de la voix dans les silences). Vérifie à l'écoute de apercu-musique.mp3 que le drop de 20,9 s tombe sur « Le problème », que les deux coupures du morceau (42,2 s et 65,7 s) tombent sur les lignes 9 et 13, et que le dernier drop (99,3 s) tombe pendant le combat muet.

3. Personnages et décors (Opus) : Eli (15 ans), Nao (grand frère, bras droit bandé avec 47 lueurs dessous), la gamine moqueuse, l'homme costaud, des figurants ados et la foule, sur le corps Perso4 habituel, avec styleAC(tenue) (contour, yeux DÉTAILLÉS agrandis, jamais simple: true) et eclAC(...) par plan. Tenues de couleur franche et différentes l'une de l'autre (le contour disparaît sur du noir). Le Cercle : arène ronde de pierre, dalles gravées, 47 torches, gradins pleins, un toit pour l'entraînement de nuit, la chambre de Nao à la bougie. Objets : le bandage (avec veines sombres qui montent vers le cœur), le carnet de 47 noms (barrés à la fin), les 47 lumières de couleurs. Visages toujours éclairés de face, sans voile coloré. Une grande fiche de tous les personnages avant d'animer.

4. Plan de fabrication plan par plan (Opus), d'après la colonne « Image » du script, puis fabrication par le sous-agent fabricant (Sonnet), relectures intermédiaires par le relecteur :
   - Combat muet de 90 à 111 s : une simulation continue en temps absolu (comme CombatTerre de Tournoi.tsx), chaque plan ne fait que filmer ; Nao enchaîne ses pouvoirs (feu, glace, foudre, vent…), Eli esquive, tombe, se relève ; à 99,3 s le mur de feu que Nao ouvre lui-même ; à 103 s Nao baisse sa garde (très gros plan des deux regards), puis la main vide frappe : flash blanc, ralenti, 47 lumières qui montent en spirale. Plans de 0,3 à 0,8 s dans l'action.
   - Caméra Moussa : la caméra avance tout le temps ; coup de zoom sur les mots forts ; 3 à 5 très gros plans (les yeux d'Eli au tirage, les deux regards à 103 s) ; inserts sur le bandage, le carnet, la main vide qui se ferme ; contre-plongée centrée et symétrique sur le Cercle à la 1re image et à la ligne 16 ; champ-contrechamp de plus en plus serré Eli / Nao ; plans de 3 à 9 s pendant les silences.
   - Animation « bouncy » : personne n'est jamais immobile, même en gros plan ; tout mouvement dépasse puis se pose ; un geste du corps entier par phrase ; sursaut puis tassement quand Eli est projeté ; vif ≥ 1,5. Compare un geste au relevé de Moussa (bounce.jpg) avant de tout fabriquer.
   - Rendu à 60 i/s avec flou de mouvement : composition à fps 120, temps en secondes, bouche60 et caler60 (src/t4/Fluide60.ts), outils/rendu60_flou.sh. Sous-titres SousTitresAC (mots clés et cris du script) rendus à part à 60 i/s sur fond transparent et posés APRÈS le flou.
   - flouFond défini sur tous les plans (0 = net).
   - Mix final : voix + bruitages 0,6 + musique, loudnorm -14, durée exacte 141 s, pas de carton de fin.

5. Contrôles avant de me montrer : controle_rythme, sauts.py, brulures.py, controle_images.py, et la planche finale (une image par plan) que tu regardes toi-même. Relis RETOURS.md de l'épisode avant chaque étape.

Livraison : ../../chaines/anime-cube/episodes/<date>-main-vide/ (render.mp4 + meta.json, etiquette_ia false, "rappel": false, texte_tiktok et couverture du script), pret_a_publier false. Montre-moi la vidéo ; je choisis l'heure de sortie. Mets à jour series.md et note dans docs/episodes/a54-main-vide.md ce qui a marché ou bloqué avec le gabarit de 141 s (pour les vidéos suivantes).
```

---

## Dix pas (a55), épisode unique, idée n° 3 du modèle Miko (22/12/2026)

```
Fabrique « Dix pas » (Anime Cube, épisode unique a55). Script VALIDÉ par Sacha le 22/12/2026 : episodes/a55-dix-pas/script.md (ne change ni l'histoire ni les répliques). La qualité prime sur la vitesse.

AUCUN ARRÊT : fais tout d'une traite, du script à la vidéo finie, sans me demander d'accord (ni fiche, ni voix, ni musique, ni compositions). Décision de Sacha pour cet épisode ; elle remplace les validations prévues dans les CLAUDE.md et les retours. Quand tu hésites, tranche toi-même et note ton choix dans docs/episodes/a55-dix-pas.md. Les contrôles, eux, restent tous obligatoires.

À lire d'abord, dans cet ordre : le CLAUDE.md de l'essai ; ../../chaines/anime-cube/CLAUDE.md (puce « Style Moussa City » en entier) ; le script ; ../../docs/retours-sacha.md (§ 1, § 2, § 9 Anime Cube) ; ../../docs/veille/2026-12-22-goopie-escalier.md (la référence ; regarde aussi sa planche ../../docs/veille/ai-creative/planches/DgOiLtgt3zV.jpg) ; ../../docs/veille/2026-12-22-compositions.md (recettes R1 à R12) ; les bilans en fin de docs/episodes/a52-roi-demon.md (v4, v5) et de docs/episodes/a54-main-vide.md. Dans ../../chaines/anime-cube/series.md, inscris « session du <date> (Dix pas, fabrication) » sur la ligne a55. Ne modifie pas les fichiers des autres épisodes ; toute nouvelle option dans un fichier partagé du kit laisse les autres rendus inchangés.

1. VOIX ET MUSIQUE
- script.json depuis le tableau : narr = sacha, vitesse_commune 1,05 ; Timo = dorian ; le garde = come ; une seule référence par personnage. Pauses = colonne « Pause après » du tableau. Durée visée 2 min 15 à 2 min 25.
- outils/voix_episode.py, puis ../../outils/python/.venv-qwen-tts/bin/python outils/controle_rythme.py episodes/a55-dix-pas (doit dire RYTHME OK). Transcris chaque ligne pour vérifier la prononciation. « Dix. » puis « Onze. » : deux mots secs, séparés par 3 s de vrai silence.
- Musique : pars de episodes/a54-main-vide/musique_a54.py. Sethron sur les lignes 0 à 5, coupé sur « Moi, c'est Nino » ; 7 Weeks & 3 Days ensuite ; AUCUNE musique de « Dix. » à « Onze. » (seulement le vent) ; Sethron de « Fermez la porte ! » à « Pousse ! » ; calme sur la pierre ; Sethron sur la dernière ligne.

2. PERSONNAGES (Opus)
- Nino 12 ans (et 6 ans dans le souvenir), Timo 19 ans (et 13 ans dans le souvenir, même coiffure et même signe distinctif pour qu'on le reconnaisse tout de suite), le garde, l'homme qui disparaît au début, le couple « vue sur mur », la vieille dame aux ballons, la mère, la foule de la ville et celle de la prairie. Deux foules reconnaissables à leurs vêtements : couleurs vives et propres dedans, tissus cousus et rapiécés dehors.
- Corps Perso4 habituel, tête carrée et proportions de a52 / a54, styleAC(tenue), yeux DÉTAILLÉS (jamais simple: true), tenues de couleur franche. Nino doit se détacher de l'herbe de nuit : pas de vert ni de bleu nuit.
- Une grande fiche de tous les personnages, au plus deux variantes.

CONTRÔLE 1 (sans t'arrêter) : regarde toi-même la fiche à côté de celles de a52 et a54 (qualité au moins égale, Nino et Timo reconnaissables aux deux âges), vérifie la voix et le montage de la musique par les mesures et la transcription, corrige, puis continue.

3. DÉCORS ET OBJETS (Opus, chercher d'abord dans ../../bibliotheque/catalogue/, qui a déjà « Herbe »)
- La ville ronde : colorée, bondée, pleine de détails drôles (fanions, linge, étals, volets), serrée dans son mur. Elle doit être aussi vivante que le puits de la référence : la première image, une plongée sur la ville au milieu d'une prairie vide, décide de la vidéo. Soigne-la en premier.
- Le mur et sa grande porte, les dix dalles blanches, la rue « vue sur mur », le feu où l'on brûle les ballons, le mur des disparus avec ses bougies, la pancarte « Ne pas ouvrir. Même un peu. »
- La prairie, de nuit et au matin ; le village des disparus ; la grande pierre, jumelle du mur des disparus.
- Le ballon rouge à étoile d'enfant : un ballon de jeu, jamais un ballon de foot. États : neuf, usé avec « COMPTE JUSQU'À ONZE », écrasé, crevé.
- L'IMAGE DE LA VIDÉO : une porte entrouverte, seule, debout au milieu de la prairie de nuit, la lumière chaude de la ville qui sort par la fente, le ballon rouge qui la cale. Fais-en une image fixe de référence.
- Couleurs : la ville est chaude, le dehors vu de la ville est froid et gris ; après « Onze. », la prairie devient belle et lumineuse. Visages toujours éclairés de face, sans voile coloré.

4. LOGIQUE À NE PAS CASSER
- De la ville, on voit la prairie et l'on voit les gens disparaître au dixième pas. De dehors, la ville, son mur et les dalles sont invisibles.
- Porte fermée : rien du tout dans la prairie. Porte ouverte : seulement la fente, avec la ville visible dedans.
- Les ballons et les oiseaux passent par-dessus le mur dans les deux sens et s'effacent en plein ciel.
- La disparition est nette, en une image : ni fumée, ni sang, ni douleur.

5. COMPOSITIONS
- Écris le plan plan par plan (Opus) d'après la colonne « Image » du script, puis fais une planche de compositions EN BROUILLON (540 × 960, 30 i/s, sans ombres ni flou) : images clés de chaque mouvement de caméra.
- Dans l'intro (lignes 0 à 5), une image par idée et un plan toutes les 2 s environ : « un mur », « une porte », « dix pas » ont chacun leur plan. Les gags se voient dans le décor, pas seulement dans la voix.
- Compositions variées (plongée, contre-plongée, amorce, plan large qui situe), jamais plus de 2 gros plans de tête de suite, transitions portées par la caméra, personnages en action dans chaque plan.
- Le retournement (ligne 25) est un seul mouvement : la caméra tourne autour de Nino et découvre qu'il n'y a plus de ville.
- Gestes fins en mise en scène simple : ballon posé pour lire le message, jamais d'insert de main, bras à côté du visage et jamais devant. Garde une bande libre pour les sous-titres.

CONTRÔLE 2 (sans t'arrêter) : regarde toi-même l'image fixe de la porte, la première image et la planche de compositions, à côté de la planche de la référence. Refais tout plan plat, vide, ou qui n'est qu'une tête zoomée, puis continue.

6. FABRICATION
- Sous-agent fabricant (Sonnet), en deux lots avec des fichiers séparés et un socle commun : lignes 0 à 19, puis 20 à 37. Relecteur après chaque lot.
- Animation « bouncy » : personne n'est immobile, tout mouvement dépasse puis se pose, un geste du corps entier par phrase, vif ≥ 1,5. Teste deux plans avant tout le reste : le garde qui arrive en courant (ligne 10) et Nino qui saute dans les bras de Timo (ligne 27).
- La course (ligne 32, 10 s sans voix) : une seule simulation continue que les plans filment, plans de 0,3 à 0,8 s, la fente de lumière qui rétrécit revient à chaque plan ou presque, le ballon s'écrase puis éclate, Timo bloque la porte de l'épaule (plan taille).
- Bouches synchronisées sur chaque réplique (qui branché, ouverture lisible, fermée dans les silences). flouFond défini sur tous les plans.
- Sous-titres SousTitresAC : mots clés et cris du script, rendus à part et posés après le flou de mouvement. Le tout dernier texte, au dos du ballon, reste illisible : c'est ce que les gens vont commenter.
- Three.js : aucune géométrie, matière, texture ni canevas créés pendant le rendu (tout en cache), sinon la mémoire explose.
- Mémoire, à recopier dans chaque brief : ../../outils/nettoyer_chrome.sh avant chaque rendu, tout rendu par ../../outils/silence.sh, 2 rendus vidéo 3D au plus en même temps, attendre s'il n'y a plus de mémoire, ne jamais arrêter le rendu d'une autre session ni vider le cache de bundle commun.

7. CONTRÔLES SUR LE BROUILLON, AVANT LE RENDU FINAL
- Planches à 4 images/s de toute la vidéo : deux relecteurs, chacun une moitié, avec pour seule mission les corps qui se traversent, les visages cachés et les sujets coupés. Planche des bouches à 10 images/s.
- controle_rythme.py, sauts.py, brulures.py, controle_images.py. Relis RETOURS.md de l'épisode, s'il existe, avant chaque étape.
- Puis seulement le rendu final : 120 i/s, outils/rendu60_flou.sh par morceaux en CONC=1, sortie 60 i/s. Mix voix + bruitages 0,6 + musique, loudnorm -14. Tu regardes toi-même la planche finale, une image par plan.

LIVRAISON : ../../chaines/anime-cube/episodes/<date>-dix-pas/ (render.mp4 + meta.json sur le modèle de 2026-12-22-main-vide, etiquette_ia false, "rappel": false, texte_tiktok et couverture du script), pret_a_publier false. Montre-moi la vidéo ; je choisis l'heure de sortie. Mets à jour series.md et l'avancement de idees/modele-miko.md, note mes retours dans ../../docs/retours-sacha.md, et écris dans docs/episodes/a55-dix-pas.md ce qui a marché ou bloqué.
```

---

## Le dos (a57), histoire complète, premier épisode au style doux (22/12/2026)

À lancer une fois l'image A de l'essai de style validée par Sacha (`essais/style-roblox/docs/style-doux.md` est écrit à ce moment-là). Lancer depuis `essais/style-roblox`.

```
Fabrique « Le dos » (Anime Cube, a57). Script VALIDÉ par Sacha le 22/12/2026 : episodes/a57-dos/script.md (ne change ni l'histoire ni les répliques). C'est le premier épisode au nouveau style sans contour, au niveau de « 7 serrures » de Moussa City : la qualité prime sur la vitesse.

AVANT TOUT : si docs/style-doux.md n'existe pas, arrête-toi et dis-le-moi, le style n'est pas encore validé.

À lire d'abord, dans cet ordre : le CLAUDE.md de l'essai ; docs/style-doux.md (fait foi pour l'image : il remplace le contour noir, les sous-titres mot à mot et l'éclairage de StyleAC pour cet épisode) ; le script ; ../../docs/veille/2026-12-22-moussa-7-serrures.md en entier, avec ses planches moussa-2026-12-22/details/ et transitions/ ; ../../docs/retours-sacha.md (§ 1, § 2, § 9 Anime Cube) ; ../../chaines/anime-cube/CLAUDE.md (puce « Style Moussa City » : rythme, musique, animation, 60 i/s) ; les bilans en fin de docs/episodes/a52-roi-demon.md et a54-main-vide.md. Dans ../../chaines/anime-cube/series.md, inscris « session du <date> (Le dos, fabrication) » sur la ligne a57. Ne modifie pas les fichiers des autres épisodes ; toute nouvelle option dans un fichier partagé du kit laisse les autres rendus inchangés.

Je valide deux fois : l'étape 3 (personnages et images clés) et la vidéo finie. Le reste, tu le contrôles toi-même.

1. VOIX ET MUSIQUE
- script.json depuis le tableau : narr et Naël = sacha, le Dresseur = ombre, vitesse_commune 1,05, une seule référence par personnage. Pauses = colonne « Pause » du tableau. Les rires de la classe = clone de Sacha (plusieurs prises et hauteurs), jamais synthétiques.
- Le décompte du Dresseur est lent et régulier, une seconde par chiffre : « Un. Deux. Trois. À moi. », puis « Deux. Trois. », puis « Trois. » : à chaque vol, il a moins besoin de compter.
- outils/voix_episode.py, puis ../../outils/python/.venv-qwen-tts/bin/python outils/controle_rythme.py episodes/a57-dos (doit dire RYTHME OK). Transcris chaque ligne pour vérifier la prononciation (Naël, golem, Dresseur).
- Musique : pars de episodes/a54-main-vide/musique_a54.py et suis la section « Musique » du script. Coupure nette sur « Retourne-toi », départ du dernier drop sur « RETOURNEZ-VOUS ! ».

2. PERSONNAGES (Opus), chercher d'abord dans ../../bibliotheque/catalogue/
- Naël 12 ans (et bébé, 6 et 10 ans dans le souvenir) : reprends celui de l'essai de style. Mains cubiques pour tout le monde ; cinq doigts seulement quand le geste en a besoin (poignée, détonateur…).
- Son géant, la pièce maîtresse. De dos : cape, capuche, silhouette simple et massive. De face, montré une seule fois à la ligne 22 : jeune, épuisé, les yeux grands ouverts, l'armure couverte de griffures. Ce visage doit émouvoir : fais-en une image fixe à part. Aucun plan ne le montre avant.
- Le chevalier de feu (flammes en volume et animées, jamais une texture plate), le golem, le canard géant à lunettes. Chacun a une version « volée » blanchie et une silhouette reconnaissable en ombre.
- Le Dresseur : maigre, élégant, canne et lunettes, sans gardien derrière lui.
- La fille, le garçon et l'homme en costume, présentés aux lignes 1 à 3, reviennent aux lignes 15 et 30 : mêmes tenues, reconnaissables tout de suite.
- La nuit : une vague noire avec cent yeux posés dedans, qui en suivent la forme ; les griffes ne se voient que lorsque l'épée l'éclaire.
- Six expressions franches pour Naël : gêné, vexé, peur, stupeur, colère, tendresse.

3. DÉCORS, IMAGES CLÉS ET COMPOSITIONS : JE VALIDE
- La ville en terrasses : riche jusqu'au fond, avec le dos du géant comme repère au-dessus des toits. Aussi le pont, l'école, la rue du Dresseur, la fresque effacée, le berceau, les marches au matin.
- Une couleur par acte, selon le tableau du script : elle change dans le plan, sans coupe, aux lignes 16 et 32.
- Écris le plan de fabrication plan par plan. Chaque raccord porte un des huit types de la veille et sa raison. Par minute : 3 à 5 raccords construits (types 1, 2, 3, 6, 8), 8 à 10 raccords de geste ou de même place (4, 5, 7), le reste en coupe sèche sur un mot. Chaque plan commence au milieu d'un geste. La caméra ne traverse jamais un mur.
- Montre-moi : la fiche des personnages ; cinq images clés au rendu final (ligne 0 la ville, 5 le dos, 12 le Dresseur, 22 le visage, 30 la ville qui se retourne) ; la planche de compositions en brouillon (540 × 960, sans ombres ni flou). Attends mon accord.

4. LOGIQUE À NE PAS CASSER
- Un gardien est attaché au dos de sa personne et tourne avec elle. Tous regardent devant, sauf celui de Naël, qui regarde derrière.
- Naël ne peut faire le tour que parce que le chevalier et le golem immobilisent son géant (lignes 20 à 22).
- À la ligne 26, le géant obéit et se tourne vers Naël : c'est la première fois qu'ils se voient. Derrière, plus personne ne surveille.
- Le Dresseur disparaît dans la vague : ni sang ni douleur, il ne reste que sa canne qui roule.
- La classe de la ligne 8 et la ville de la ligne 30 font le même mouvement, dans le même cadre : on doit reconnaître le geste.
- La dernière image (la caméra monte au ciel) se raccorde à la première (on tombe du ciel) : la vidéo boucle.

5. FABRICATION
- Sous-agent fabricant (Sonnet), en trois lots avec des fichiers séparés et un socle commun : lignes 0 à 11, 12 à 27, 28 à 35. Relecteur après chaque lot. Chaque brief contient la logique, les raccords et les règles de mémoire ci-dessous.
- Teste trois plans avant tout le reste : le golem sur la pointe des pieds (ligne 2), la classe qui se retourne (ligne 8), le tour du géant (ligne 21, un seul mouvement de caméra lent, sans coupe).
- Le combat (ligne 31, 11 s sans voix) : une seule simulation continue que les plans filment, environ 0,6 s par plan, une idée par plan dans l'ordre du script, une seule image d'impact dans toute la vidéo (ligne 19).
- Échelle : les géants font trois étages. Vérifie que rien ne traverse les maisons, le pont ni les gens.
- Animation : personne n'est immobile, tout mouvement dépasse puis se pose, un geste du corps entier par phrase. Seule exception : le dos du géant, dont l'immobilité raconte l'histoire (juste la respiration et la cape).
- Bouches synchronisées sur chaque réplique, fermées dans les silences.
- Sous-titres par bouts de phrase (2 à 6 mots qui ont un sens, 2 lignes au plus), blancs, même taille, jamais sur un visage ; rendus à part et posés après le flou de mouvement.
- Three.js : géométries, matières, textures et canevas en cache, jamais recréés pendant le rendu.
- Mémoire : ../../outils/nettoyer_chrome.sh avant chaque rendu, tout rendu par ../../outils/silence.sh, 2 rendus vidéo 3D au plus en même temps, ne jamais arrêter le rendu d'une autre session ni vider le cache commun.

6. CONTRÔLES SUR LE BROUILLON, AVANT LE RENDU FINAL
- controle_rythme.py, sauts.py (aucun saut inexpliqué), brulures.py, controle_images.py ; relis RETOURS.md de l'épisode, s'il existe, avant chaque étape.
- Relecteur sur toute la vidéo à 4 images par seconde : traversées, visages cachés, mains, bouches, échelle, sous-titres.
- Raccords : ../../outils/python/.venv-qwen-tts/bin/python -I ../../docs/veille/outils/transitions.py <vidéo> <dossier>, puis regarde les planches à côté de celles de Moussa. Corrige toute coupe sans lien et tout personnage figé au moment de la coupe.
- Regarde toi-même la planche finale, une image par plan, à côté de ../../docs/veille/moussa-2026-12-22/details/. Liste ce qui reste en dessous et corrige le plus gros écart avant de rendre.

7. RENDU ET LIVRAISON
- Rendu final seulement après ces contrôles : 60 i/s avec flou de mouvement (outils/rendu60_flou.sh), par morceaux, puis mixage à -14 LUFS.
- Livraison dans ../../chaines/anime-cube/episodes/<date>-le-dos/ : render.mp4 et meta.json (titre, texte_tiktok et couverture du script, etiquette_ia false, "rappel": false, pret_a_publier false). Montre-moi la vidéo : je choisis l'heure de sortie.
- Mets à jour series.md, note dans docs/episodes/a57-dos.md ce qui a marché ou bloqué avec le nouveau style et le temps de rendu réel, et reporte mes retours dans ../../docs/retours-sacha.md.
```
