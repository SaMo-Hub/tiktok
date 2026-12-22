# Corrections avant animation (21/12/2026, session principale)

## 1. Script changé : l'enjeu avant 10 s (retour de Sacha du 21/12)

Sacha : « Le mur d'eau » p1 a percé parce qu'on a la règle **et l'enjeu** dans les 10 premières secondes ; les vidéos suivantes
avaient la règle seule, « on ne sait pas pourquoi on voudrait rester, on ne voit pas l'enjeu, la tension ».

`script.json` a maintenant **23 lignes**. Correspondance avec le tableau de `plan-fabrication.md` (écrit sur l'ancienne numérotation) :

| script.json | texte | plans |
|---|---|---|
| 1 | « Dans cette ville, un mur d'eau coupe la ville en deux. Sa porte ne s'ouvre que pour deux mains : une du sable, une de l'eau. » | ancien 1a (contre-plongée symétrique sur l'arche, image choc dès la 1re image), 1b au mot « deux » (plan large de profil sur le mur, sable à gauche, eau à droite), 1c au mot « mains » (gros plan des deux mains jointes sous l'arche). Tout doit tenir en ~5 s : plans de 1,2 à 2 s. |
| 2 | « Moi, c'est Léo. Je la passe tous les jours avec Nina. Et il nous reste quatre jours. » | **2a** « Léo » : plan rapproché de Léo sous l'arche qui sourit (on le reconnaît tout de suite) ; **2b** « Nina » : Nina, côté eau, qui lui serre la main, `joie` ; **2c** au mot « quatre jours » : **flash-forward**, coupe sèche sur l'insert « 24.12 » du rocher (état 4, coup de zoom, lumière froide), puis **2d** Nina derrière la paroi, les mains dans le dos, les yeux baissés (le plan 16c en avance, plus court). Silence 0,7 s sur 2d (grondement d'eau sourd). |
| 3 | « Quand la porte s'est ouverte, toute la ville a fait la queue. » | ancien 2a (retour au plan large chaud, la file) |
| 4 à 6 | boulanger, maire, homard | anciens 3, 4, 5 |
| 7 | « Nous, on passe tous les jours à seize heures. Main dans la main. » | ancien 6, sans le plan 6a « Moi, c'est Léo » (déjà dit en 2) : 7a insert de l'horloge 16:00, 7b Léo et Nina passent l'arche main dans la main (axe différent de 1c et 2a/2b) |
| 8 à 23 | | anciens 7 à 22, texte inchangé |

La voix doit être **refaite pour les lignes 1, 2, 3 et 7** (les autres sont en cache), puis tout le minutage relu (`lignes.json`, `mots.json`, `bouche.json`). Contrôle Whisper de toutes les lignes, comme prévu : « T'as vu la date ? » et « Il se passe quoi, le vingt-quatre ? » montent en question, « Léo… » final suspendu ; « il nous reste quatre jours » dit gravement, pas en enchaînant. L'enjeu (« quatre jours ») doit finir **avant 10 s** : donne-moi son instant.

Sous-titres : mots jaunes = deux mains, quatre jours, homard, 16 h, date, 24 décembre, cartons.

## 2. Fiche des décors : défauts à corriger avant toute animation

Refaire la planche (`out/t4/mureau/p4/fiche-decors.png`) après corrections, avec les **cadrages réels des plans**.

1. **Classe (8a)** : la fenêtre montre une plage et un horizon de mer : elle doit montrer **le mur d'eau vertical** de la ville (paroi bleue qui monte hors cadre, poissons dedans, maisons du sable devant), sinon on ne sait pas où on est. Léo est vu de dos / du dessus et on ne voit pas les **mains jointes** : cadrer de face, légèrement en plongée, depuis le tableau, Léo à gauche, Nina à droite, leurs mains jointes bien visibles au milieu sur la jonction des pupitres, les deux visages lisibles ; élèves figurants autour, plus petits dans le fond.
2. **File d'attente (3a)** : aujourd'hui une masse de têtes vue d'en haut en biais, un palmier devant, le panneau illisible. Il faut une **file lisible** : une ligne qui serpente dans les dunes jusqu'à l'arche (grue haute, de face, figurants espacés d'au moins 2,8 l'un de l'autre, sur une seule rangée), arche visible au bout, **panneau « ATTENTE : 3 H » grand et lisible** au premier plan, sans palmier devant.
3. **Boulanger trempé (4c/4d)** : il est debout, la tête teintée de bleu (il est encore dans l'eau ?), des gouttes plates collées sur le corps comme des autocollants, et **pas de baguette**. Il doit être **assis sur le sable côté sable**, à l'air libre (aucune teinte d'eau), cheveux et vêtements mouillés (plus sombres, plaqués), gouttes en volume qui tombent de lui (`Gouttes`, `GoutteChute` de la bibliothèque), flaque sous lui, **la baguette molle pendue à sa main**, bien visible. L'insert 4d : la baguette seule en gros plan.
4. **Maire coincé côté sable (5a)** : on lit mal ce qu'on voit. Cadrer plus large et plus bas : la paroi, ses jambes et son derrière qui dépassent, les pieds qui battent, le melon tombé sur le sable devant ; le haut du corps ne doit pas se voir à travers l'eau (ou flou et sombre).
5. **Maire côté eau (5b)** : bon. Garder (joues gonflées si possible).
6. **Mère et cartons (20a)** : les cheveux de Nina au premier plan couvrent un tiers de l'image ; les cartons sont trop grands et collés. Cadre par-dessus l'épaule de Nina mais l'épaule n'occupe qu'un bord ; la mère au centre, face caméra, qui scotche un carton ; 4 à 6 cartons de taille normale (un carton ≈ la hauteur de son torse) qui flottent et montent derrière elle, la maison de corail lisible.
7. **Larmes-bulles (21b)** : bon. Garder.
8. **Date du rocher** : (a) l'état 1 se lit « 24.12.2047 » : **les états 1 à 3 doivent être totalement illisibles**, même en agrandissant (flou bien plus fort, gravure peu profonde, sable humide dessus) ; (b) l'année gravée doit être **2026**, pas 2047 (la p5 la paie : 1526 + 500), et elle reste **cachée sous le sable** dans l'état 4 ; (c) dans l'état 4, le sable qui cache l'année ressemble à des boules marron : faire une **couche de sable humide étalée** dans la gravure (même couleur que le sable, légèrement plus foncée, bord irrégulier), pas des blobs ; (d) « 24.12 » doit être **gros, net, centré** dans l'insert, sous le cœur L + N. Vérifie que l'aspect du rocher et de la dalle reste celui de la fin de la p3 (`CoeurRocher`), seule la gravure change.
9. **Pompier et homard (6a)** : on ne voit que le homard, pas de pompier, et pas de main dans la pince. Cadrer le **pompier de l'eau en entier** (de 3/4, flottant au seuil côté eau) avec sa main tenue dans la pince du homard, l'arche autour d'eux.

Règles qui s'appliquent : lumière blanche chaude, aucun visage brûlé ni teinté par l'eau quand le personnage est à l'air ; aucun corps dans un autre ni dans le décor ; un sujet net qui occupe le cadre et se comprend en 0,5 s sans le son.
