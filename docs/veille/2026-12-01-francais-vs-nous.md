# Pourquoi les chaînes françaises marchent et pas nous (01/12/2026)

Comparaison : 11 vidéos françaises des favoris TikTok de Sacha et nos 7 épisodes de « Dans ce monde ». Mêmes mesures
(`outils/analyse_videos.py` puis `outils/comparer.py fr-2026-12-01 nous-2026-12-01`), statistiques publiques
(`fr-2026-12-01/stats.json`, relevées le 01/12).

## Les chiffres

| Compte (abonnés, vidéos) | Règle | Vues | Likes | Partages ‰ | Enreg. ‰ | Durée |
|---|---|---|---|---|---|---|
| motion.flashbackk (28,7 k ; 11) | quand *Allô doudou* passe, tout le monde danse | 5,8 M | 15,5 % | **55,7** | 16,5 | 126 s |
| martin.detective (10,2 k ; 11) | blague tabou (feu d'artifice) | 1,3 M | 15,7 % | **33,1** | 10,6 | 129 s |
| nyranox1 (28,9 k ; 7) | tout le monde dit « Cé vré ? » | 1,2 M | 13,8 % | **34,5** | 7,9 | 67 s |
| tatouretage (1,6 k ; 8) | le *Freestyle PSG* | 463 k | 19,0 % | **36,3** | 14,0 | 102 s |
| bloxtales.story (5,6 k ; 17) | les habitants se rebellent | 300 k | 21,2 % | 11,5 | 12,4 | 90 s |
| tikcast_fr (135 k ; 77) | toucher le sol coûte 10 € | 2,6 M | 9,4 % | 1,7 | 6,6 | 101 s |
| mikorobloxx (63,5 k ; 99) | « Le jeu » (monstre) | 1,3 M | 17,8 % | 2,3 | 12,6 | 142 s |
| mikorobloxx | « Le seul humain » | 1,1 M | 11,1 % | 1,7 | 7,6 | 135 s |
| silowblox (50,4 k ; 11) | ton nom dit = 1 € | 659 k | 13,9 % | 1,5 | 6,9 | 89 s |
| storyenblocs (65,5 k ; 48) | tes larmes deviennent des perles | 427 k | 8,4 % | 1,6 | 5,6 | 55 s |
| narvovaska5 (61,8 k ; 52) | tout le monde saute toutes les 9 s | 400 k | 14,0 % | 1,8 | 6,8 | 165 s |
| **Nous** : Couleur p1 | ta voix prend une couleur | 51,6 k | 11,1 % | 1,4 | 6,1 | 105 s |
| **Nous** : Cauchemar p1 / Ombre p2 | cauchemars sans lumière / ombre | 6,5 à 8,7 k | 4,0 à 5,9 % | 0 à 0,6 | 2,9 à 3,6 | 88 à 95 s |

## Ce qui n'est PAS la différence

La technique est au même niveau (médianes françaises / nous) :

| Mesure | Eux | Nous |
|---|---|---|
| Durée | 103 s | 92 s |
| Débit de la voix | 3,6 mots/s | 3,7 mots/s |
| Durée moyenne d'un plan | 2,2 s | **1,8 s** (nous coupons plus vite) |
| Accroche dite en | 2,6 s | 2,2 s |
| Part de parole | 83 % | 73 % |

## Ce qui fait la différence

1. **Les likes : 14 % de médiane chez eux, 4 à 6 % chez nous** (sauf Couleur, 11 %, notre seule vidéo virale). Chez les
   comptes à « règle pure », les partages sont aussi faibles que les nôtres (1,5 à 2,3 ‰) : ce n'est pas le partage qui
   fait leurs vues, c'est le like et le visionnage complet. Nos histoires plaisent moins.
2. **La règle est concrète, chiffrée, du quotidien** : toucher le sol = 10 €, ton nom = 1 €, sauter toutes les 9 s, larmes
   = perles. On imagine tout de suite sa propre journée. Nos règles qui ont coulé sont abstraites (« les cauchemars
   n'entrent que dans les chambres sans lumière », « ton ombre vit ta vie un jour par an »). Celle qui a marché (« ta voix
   prend une couleur ») est la plus concrète et la plus visible.
3. **La fin est une chute qui fait rire ou pique, sur la règle elle-même** : « Sauf le maire. Lui, il sourit
   gratuitement. » ; « Cela fait juste 3 ans qu'il essaie de gagner. » ; « Mais quoi ? C'est le nouvel an ! » ; « Joshua ? ».
   Nos fins sont des questions au spectateur (« Toi, tu choisis laquelle ? ») ou des suspensions faibles (« Je n'ai
   toujours pas de fin. », « Et cette nuit, si je m'endormais… »). La meilleure, Couleur p1, finissait sur un vrai suspense
   (« J'ai ouvert la bouche. »).
4. **Une seule vidéo par histoire** chez eux. Nos parties 2 perdent 68 à 76 % des vues : la règle de Sacha (une partie
   par jour, séries mélangées) répond à ça, mais chaque partie doit aussi tenir seule et finir sur sa propre chute.
5. **Le volume** : les comptes « règle pure » ont 48 à 99 vidéos (tikcast_fr 77 vidéos, 135 k abonnés). Ils grandissent
   en publiant beaucoup ; nous avions 7 vidéos. Les 3 vidéos par jour vont dans ce sens.
6. **La référence française du moment fait 20 à 35 fois plus de partages** (33 à 56 ‰ : *Allô doudou*, *Freestyle PSG*,
   « Cé vré ? », blague tabou), même sur des comptes de 7 à 11 vidéos. C'est pour « Dans cette ville », pas pour « Dans ce
   monde ».
7. Son : pas de silence chez eux (la musique ne s'arrête jamais), moins de bruitages (11 contre 19), musique plus
   présente (9 dB sous la voix contre 12). Écart faible, à tester plus tard (une variable à la fois).

## Règles qui en découlent pour « Dans ce monde »

1. Une règle **concrète, chiffrée, qu'on peut se représenter dans sa propre journée**, visible à l'image dès la 1re seconde.
2. 0 à 25 s : 3 ou 4 conséquences drôles et chiffrées de la règle (le maire, les voisins, le collège).
3. Chaque partie finit sur **une chute en une phrase sur la règle**, qui fait rire ou pique. Plus de question au spectateur
   en dernière phrase (on la met dans la légende).
4. La partie 1 se termine sur un suspense net (une action qui commence : « J'ai ouvert la bouche. »), la partie 2 se
   comprend dès sa 1re phrase.
5. Ce qu'on juge sur les prochaines vidéos : **le taux de likes** (objectif ≥ 10 %), avant les partages.

## Séries ou histoires seules : abonnés gagnés par vidéo (TikTok Studio, @flagrantdelire, 01/12/2026)

| Vidéo | Format | Vues | Vue jusqu'au bout | Nouveaux abonnés | Pour 1 000 vues |
|---|---|---|---|---|---|
| One Piece | seule | 3 500 | 10,8 % | 3 | 0,9 |
| Naruto | seule | 686 | 7,7 % | 9 | 13 |
| Star Wars | seule | 20 000 | **32,3 %** | **54** | 2,7 |
| Mentaliste p1 | série | 285 | 15,1 % | 0 | 0 |
| Mentaliste p2 | série | 238 | 12,9 % | 0 | 0 |
| Mentaliste p3 | série | 251 | 12,2 % | 3 | 12 |

Histoires seules : 66 abonnés pour 24 200 vues. Série en 3 parties : 3 abonnés pour 774 vues. Aucun gain d'abonnés
visible grâce à la série. En revanche, 15,7 % des recherches qui mènent à Star Wars sont « roblox story partie 2 epée » :
le public réclame une suite **après** une vidéo qui marche. Les vidéos de @foumaisvrai1 (Couleur, Cauchemar, Ombre) ne
sont pas lisibles : Chrome est connecté au compte @flagrantdelire.
