# Séries d'Anime Cube : liste et répartition entre sessions

Liste tenue à jour par les sessions Claude. **Avant de commencer une série, une session écrit son nom (« session du JJ/MM ») dans
la colonne « Qui », puis enregistre le fichier** : deux sessions ne prennent jamais la même série. Quand une partie est prête à
publier, mettre à jour « Où en est ».

Fabrication : dans `essais/style-roblox/` (kit t4, voir son `CLAUDE.md`). Un épisode prêt part dans `chaines/anime-cube/episodes/`.
Méthode d'écriture : skill `narration-virale` et la veille `docs/veille/2026-12-16-ai-creative.md` (racine de l'espace).
Modèle de saison écrite : `essais/style-roblox/episodes/serie-deuxieme-vie.md` (bible, arc, scripts complets).

## Vacances de Noël : 3 vidéos par jour (décision de Sacha du 18/12/2026)

Trois séries en même temps, une par créneau : matin, après-midi, soir (heures réglées le 20/12 : 10 h, 14 h, 17 h jusqu'au 03/01/2027,
`outils/publication/config.json` → `anime-cube` ; prompts de lancement : `prompts-sessions.md`). Les trois vidéos d'une même journée ne se ressemblent pas : héros, ouverture et
couleur dominante différents. Buffer gratuit = 10 posts en attente par chaîne, soit ~3 jours d'avance à 3 par jour.

| Série | Type | Créneau | Épisodes (essai) | Qui | Où en est |
|---|---|---|---|---|---|
| La flamme blanche | rang zéro (lumière / ombre) | soir | a22 à a27 | session du 17-18/12 (flamme blanche) ; session du 20/12 (flamme p6) | p1 publiée, p2, p3 publiées ; p4 programmée dim 20/12 17 h (le post du 19/12 était parti trop tôt), p5 lun 21/12 17 h ; **p6 (a27) finie le 20/12** : fin de la saison 1, fin B (la deuxième ombre = celle de Côme ; carton « FIN DE LA SAISON 1 / SAISON 2 : LA DEUXIÈME OMBRE »), 88,6 s, sans musique, `episodes/2026-12-22-flamme-blanche-p6` (v3 : visage de l'ombre posé sur la tête, une seule bouche, sauts lissés), validée par Sacha le 20/12, **programmée mar 22/12 17 h** (mode rappel) ; saison 2 à décider sur les chiffres |
| La deuxième vie | seconde vie | matin | a28 à a33 | session du 19/12 (p2) ; session du 20/12 (DV p3) | p1 publiée le 18/12 7 h 30 (~5 000 vues le 19/12) ; p2 (a29, `episodes/2026-12-19-deuxieme-vie-p2`) programmée le 19/12 à 7 h 30, **avec musique originale intégrée** (dans l'esprit de « Numbers », `essais/style-roblox/episodes/a29-deuxieme-vie-p2/musique_dv2.py`) et publication automatique ; p3 (a30, « La nuit des cendres », Bête des cendres créée : `src/t4/BeteDV3.tsx`) finie le 20/12 (v3, 83 s, musique originale intégrée), `episodes/2026-12-21-deuxieme-vie-p3`, **programmée lun 21/12 10 h** (publication automatique) ; p4 (a31) à faire pour le 22/12 10 h |
| **Le cadeau vide** | rang zéro, Noël | après-midi 14 h, **20, 21 et 22/12** (avancées le 20/12) | a34, a35, a36 | session du 18/12 (Opus) ; **session du 21/12 (intros p2 et p3 refaites, v5 rendues et validées par Sacha le 21/12 ; p2 programmée lun 21/12 14 h, p3 mar 22/12 14 h, mode rappel)** | **3 parties finies** (retours de Sacha du 18 et du 19/12 appliqués, ouverture « Dans ce monde ») : p1 v6, p2 v4, p3 v4 dans `episodes/2026-12-2{2,3,4}-…/` ; programmées dans Buffer le 20, 21 et 22/12 à 14 h (mode rappel) |
| **Le Système** | rang zéro, écran de jeu | après-midi 14 h, dès le 23/12 | a37 à a42 | session du 20/12 (Système) | saison écrite et validée le 20/12 (`essais/style-roblox/episodes/serie-systeme.md`) ; **p1 (a37) finie (v5 : sans flou, voix ElevenLabs de Bao, 104 s)**, `episodes/2026-12-23-systeme-p1/`, programmée le mer 23/12 à 14 h (mode rappel) ; p2 (a38, « L'examen ») à fabriquer pour le jeu 24/12 14 h |
| **La lame rouge** | mystère de famille | soir 17 h, dès le mer 23/12 (suite de La flamme blanche) | a43 à a48 | session du 20/12 (lame rouge) | saison de 6 parties écrite le 20/12 (`essais/style-roblox/episodes/serie-lame-rouge.md`), saison de 6 parties écrite (`essais/style-roblox/episodes/serie-lame-rouge.md`), script p1 validé le 20/12 ; personnages, décors et sabre de référence faits (`docs/personnages-t4.md` § 10, `docs/episodes/a43-lame-rouge.md`) ; **p1 (a43, v4, 88 s, `episodes/2026-12-23-lame-rouge-p1`) programmée mer 23/12 17 h** (v4 = lumière des lames en accent, accroche au narrateur ; **validée par Sacha le 20/12**) (mode rappel, bruitages seuls) ; p2 (a44) à fabriquer pour le 24/12 17 h |
| **Doomsday** (hype du film sorti le 18/12) | « Dans ce monde », tous les héros contre Fatalis, cliffhanger | dès qu'il est prêt | a50 (p1) ; a49 (village, grand-père) abandonnée par Sacha le 20/12 | session du 20/12 (Doomsday) | script p1 validé par Sacha le 20/12 (`essais/style-roblox/episodes/a50-doomsday-p1/script.md`), p1 v2 rendue le 20/12 (72 s), dans `episodes/2026-12-20-doomsday-p1/` validée par Sacha et programmée le 20/12 à 20 h (publication automatique) ; p2 écrite (`essais/style-roblox/episodes/a51-doomsday-p2/script.md`), à valider |
| **Le Roi Démon** | « Dans ce monde », Roi Démon caché à l'école (script repris de framethesis.studio, noms japonais : Haru, Aiko, Tenzo), 1re vidéo au style Moussa City | mar. 22/12 17 h (TikTok, v5) | a52 (partie 1) | session du 21/12 (Roi Démon, style Moussa) | **v5 refaite le 22/12** (compositions variées, caméra qui fait les transitions, bouches synchronisées ; 97,4 s, 60 i/s + flou, -14 LUFS), `episodes/2026-12-22-roi-demon/`, validée par Sacha et programmée dans Buffer ; partie 2 à écrire si la vidéo marche |
| **La main vide** | « Dans ce monde », battre = prendre le pouvoir ; Eli sans pouvoir contre son frère Nao (47 pouvoirs) ; 1er script au gabarit Moussa de 141 s | à choisir par Sacha | a54 (épisode unique) | session du 21/12 (Main vide) | script validé par Sacha le 21/12 (`essais/style-roblox/episodes/a54-main-vide/script.md`) ; voix (141 s, RYTHME OK) et musique (Sethron coupé sur « Moi, c'est Eli », puis 7 Weeks) faites, personnages et décors validés le 22/12 ; **v1 validée par Sacha le 22/12** (`episodes/2026-12-22-main-vide/`, 141 s, 60 i/s) : programmée dans Buffer le mer. 23/12 à 10 h (publication automatique) |
| **Dix pas** | « Dans ce monde », au dixième pas dehors tu disparais ; Nino et son frère Timo ; moteur de goopie.yt | à choisir par Sacha | a55 (épisode unique) | session du 22/12 (Dix pas) ; **session du 22/12 (Dix pas, fabrication)** | script écrit le 22/12 (`essais/style-roblox/episodes/a55-dix-pas/script.md`), **validé par Sacha le 22/12** ; fabrication en cours (d'une traite, sans validation) |
| **Le dos** | « Dans ce monde », chacun naît avec un gardien géant dans le dos ; celui de Naël lui tourne le dos ; contre le Dresseur ; modèle « 7 serrures » (Moussa) | à choisir par Sacha | a57 (histoire complète, partie 2 possible) | session du 22/12 (Le dos, essai de style sans contour) | script écrit le 22/12 (`essais/style-roblox/episodes/a57-dos/script.md`), **validé par Sacha le 22/12** ; fabrication pas commencée, elle attend le choix du style |

Refusée par Sacha le 18/12 : « Le dragon volé » (dragon mascotte). Refusé le 22/12 : « Machin » (a56, plus on dit ton nom, plus tu grandis).
**Décision de Sacha du 21/12/2026 :** on publie les épisodes déjà fabriqués (jusqu'au 24/12), puis les nouvelles vidéos suivent le modèle de Miko : épisodes uniques ou séries, avec une partie 1 qui suit son moule d'intro (voir `CLAUDE.md`). Vidéos proposées : `idees/modele-miko.md`. **Idée n° 1 « Le Roi Démon » = `a52-roi-demon`** (script écrit le 21/12 par la session « Roi Démon », à valider ; numéro a52 réservé). **Pas de suite pour La lame rouge ni pour Le Système** (Sacha, 21/12 : « les vidéos ne font pas de vue ») : seules leurs parties 1 déjà fabriquées sont publiées. Les 10 idées de `idees/modele-miko.md` sont toutes validées.

(Ancienne règle :) Ensuite : juger chaque nouvelle série sur ses 3 premières parties. La plus faible est remplacée, la plus forte reçoit une saison 2.

## Pitchs des séries à écrire

### Le Système (6 parties)
- **Type** : rang zéro + interface de jeu (les deux plus gros scores de la veille : 7,6 M « SYSTEM ERROR », 3,7 M rang « Error »).
- **Accroche** : « Au-dessus de chaque tête, il y a un écran : ta classe, ton niveau. Au-dessus de la mienne : ERREUR. »
  Pas de cérémonie avec cristal ni d'échelle de rangs dite en ouverture : La deuxième vie le fait déjà, le même jour.
- **Héros** : Noa, 17 ans, le seul à voir les écrans des autres. Le Système lui donne des quêtes absurdes (« Mange 3 tartines.
  Récompense : +1 en force ») et chacune le rend plus fort : c'est le gag qui revient.
- **Allié** : Bao, meilleur ami soigneur, gourmand et loyal. **Brute** : Séraphin, rang S. **Menace** : les Correcteurs, agents
  du Système qui effacent les erreurs.
- **Arc** : on se moque de lui → les quêtes ridicules le font monter → duel contre Séraphin → les Correcteurs le traquent → il n'est
  pas un bug mais un administrateur oublié → fin de saison : qui a écrit le Système ?
- **Image** : bleu néon des écrans, rouge quand ça bugue. Écrans en code (texte et cadres), donc peu de 3D nouvelle.

### La lame rouge (6 parties)
- **Type** : mystère de famille (2,1 M dans la veille). Héroïne, pour changer des héros garçons des autres séries.
- **Accroche** : « J'avais huit ans quand une lame rouge a tué mes parents. Aujourd'hui, j'ai quinze ans… et ma lame devient rouge. »
- **Monde** : à 15 ans, ton sabre prend la couleur de ton âme. Bleu, or… et rouge = assassin : on t'enferme.
- **Héroïne** : Yuna, qui cache sa lame. **Allié** : son grand-père, forgeron aveugle qui reconnaît les lames au son.
  **Brute** : Darius, lame d'or, fils du directeur de l'école de sabre. **Indice semé** : chaque fois qu'un rouge est arrêté,
  le directeur est là.
- **Retournement** (le nôtre, pas celui de la vidéo d'origine où le coupable est le frère) : le rouge ne marque pas les assassins,
  mais ceux qui peuvent trancher les démons cachés sous un visage humain. Le soir du drame, la lame rouge était celle de sa mère :
  elle a tranché le démon qui avait pris le visage du père. Le démon s'est enfui… dans le directeur.
- **Image** : chaque plan prend la couleur des lames, néon rouge la nuit. Nouveaux : école de sabre, forge, 4 personnages.

**Film YouTube « La flamme blanche » (a53, 16:9, ~9 min 30)** : session du 21/12 (film flamme). Script validé par Sacha le 21/12 (`essais/style-roblox/episodes/a53-flamme-blanche-film/script.md`), fabrication **par phases séparées, arrêt possible après chacune** (22/12) : phase 1 (voix des 6 parties, `p1`…`p6`, contrôlées) **finie** ; phase 2 à faire = recadrage 16:9, une partie à la fois (partie 1 commencée : `FlammeBlancheFilm`, `src/index-a53.ts`, planches `out/t4/flamme-film/p1-v2-*`) ; puis brouillons, son, rendu final, montage. Rendus **uniquement** par `essais/style-roblox/outils/rendre_film.py` (morceaux de 20 s, reprise, `--etat`, `--stop`, `--refaire`); sortie `chaines/anime-cube/youtube/flamme-blanche-film/`. Pas de chaîne YouTube longue encore.
