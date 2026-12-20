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
