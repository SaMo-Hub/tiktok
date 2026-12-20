# Analyse du rythme : chaînes de référence contre notre pilote (19/11/2026)

Demande de Sacha après le pilote « Et si tu voyais qui a un crush sur toi ? » : « le rythme est trop lent ».

## Méthode

- 17 vidéos : les plus vues de chaque chaîne envoyée (JBT ×3, ConChaser ×3, DOOMPERK ×2, Ton_Histoire99 ×2, MrCoolBoy4, SiMagine ×2, Fellow History, L'Histoire au Crayon, The Painful Historian, Historically (15 premières minutes)). Téléchargées en 360p dans un dossier temporaire, puis supprimées. yt-dlp n'y arrive qu'avec `--extractor-args youtube:player_client=mweb --download-sections "*0-1260"` : sinon, erreur 403.
- **Coupes** : `pipeline/rythme.py`, score de scène de ffmpeg à 10 images/s, seuil 0,30. La même mesure est appliquée à notre rendu, donc les chiffres sont comparables entre eux, pas en absolu. Un zoom lent n'est pas une coupe ; un changement de cadrage l'est.
- **Parole** : sous-titres automatiques anglais de YouTube ; pour les vidéos françaises, transcription Whisper small ; pour nous, `mots.json`.
- Planches à 1 image par seconde dans `rythme/` (première minute et minute 5) ; mesures brutes dans `rythme/mesures/`.

## Les chiffres

| Vidéo | Vues | Coupes / min | Plan médian | Temps en plans > 6 s | Coupes en 1ʳᵉ min | Mots / min | Silences > 1 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ConChaser · IQ | 2,52 M | 17,6 | 2,1 s | 42 % | 21 | 149 (en) | 98 |
| ConChaser · Future Wealth | 2,23 M | 21,2 | 2,0 s | 27 % | 16 | 164 (en) | 42 |
| JBT · Crush | 2,01 M | 10,3 | 3,1 s | 65 % | 20 | 170 (en) | 58 |
| JBT · School Shooting | 1,24 M | 10,6 | 3,2 s | 62 % | 9 | 165 (en) | 63 |
| JBT · Infinite Money | 1,12 M | 11,8 | 4,0 s | 53 % | 11 | 166 (en) | 30 |
| DOOMPERK · Prison | 1,05 M | 18,2 | 3,0 s | 18 % | 22 | 126 (en) | 209 |
| DOOMPERK · Island | 931 k | 23,5 | 2,0 s | 16 % | 28 | 107 (en) | 153 |
| ConChaser · Crush | 682 k | 23,1 | 2,0 s | 22 % | 20 | 151 (en) | 75 |
| Ton_Histoire99 · Bunker | 382 k | 7,7 | 4,5 s | 79 % | 12 | **234 (fr)** | 11 |
| Ton_Histoire99 · Porte | 325 k | 22,6 | 2,0 s | 20 % | 28 | **233 (fr)** | 1 |
| MrCoolBoy4 · Sauna | 281 k | 11,6 | 3,2 s | 60 % | 19 | **230 (fr)** | 19 |
| SiMagine · Ultra instinct | 47 k | 14,9 | 2,6 s | 44 % | 12 | 185 (fr) | 35 |
| SiMagine · Crush épouse | 17 k | 7,1 | 4,0 s | 85 % | 6 | 180 (fr) | 48 |
| Histoire au Crayon · 2ᵉ GM | 403 k | 13,6 | 2,9 s | 44 % | 24 | 205 (fr) | 31 |
| Fellow History · Kamikaze | 1,86 M | 15,9 | 3,4 s | 26 % | 33 | 147 (en) | 90 |
| Painful Historian · Vikings | 830 k | 14,5 | 3,2 s | 41 % | 12 | 183 (en) | 9 |
| Historically · Rome | 10,8 M | 10,9 | 4,7 s | 67 % | 7 | 171 (en) | 44 |
| **Nous · Crush (pilote)** | — | **8,5** | **5,8 s** | **73 %** | **8** | **188 (fr)** | **48** |

## Ce que ça dit

1. **Nos plans durent deux fois trop longtemps.** Notre plan médian fait 5,8 s, contre 2 à 3 s chez toutes les vidéos à plus de 900 k vues. 33 plans de 8 s ou plus couvrent 400 s sur 593, soit les deux tiers du film. Les plus longs : l'ouverture dans la cantine (20,7 s), le schéma Kansas (19,7 s), la rumeur (18,3 s), le chalet (17,9 s), l'effet projecteur (15 s). Seules deux vidéos sont aussi lentes que nous, Ton_Histoire99 Bunker et SiMagine Crush, et elles compensent par la parole, ou n'ont pas marché.
2. **La première minute est la plus lente, alors qu'elle devrait être la plus rapide.** Nous : 8 coupes. JBT Crush 20, ConChaser 16 à 21, DOOMPERK 22 à 28, Ton_Histoire99 Porte 28. Chez nous, la même image de cantine reste 17 s pendant que la voix pose tout le décor.
3. **Ils recadrent la même scène au lieu d'en changer.** ConChaser garde une seule salle de classe pendant 40 s, mais alterne sans arrêt plan large, plan moyen, gros plan sur le visage, insert sur la copie tenue en main, réaction du voisin. Un nouveau plan ne demande donc pas un nouveau décor. Ton_Histoire99 fait de même avec des inserts d'objet (la poignée en gros plan, le réveil 7:59). Chez nous, la caméra avance par lents zooms dans un plan fixe : l'œil ne voit rien changer.
4. **Un schéma ne reste jamais seul à l'écran plus de 4 ou 5 s.** JBT (minute 5) enchaîne stade de 55 000 places, jauge de volume « TOO LOUD », puis retour à l'histoire, en 3 ou 4 s par carton, sur un fond sombre plein. Nous laissons « Une amitié, ça se construit en heures » 16 s sur une page crème presque vide, et le graphe du MIT 12 s.
5. **Presque chaque plan porte un mot à l'écran chez DOOMPERK**, le plus rapide des formats proches : « 10 YEARS », « CLICK », « 3-2-1 », « IN 2 DAYS », « RICHEST IN BLACKROCK ». C'est une relance visuelle gratuite à chaque coupe.
6. **En français, nous parlons trop lentement et avec trop de silences.** Les trois chaînes françaises du même format qui marchent (Ton_Histoire99, MrCoolBoy4 : 280 à 380 k vues) parlent à **230-234 mots/min**, presque sans silence : 1 à 19 silences de plus d'une seconde en 11 à 18 min. Nous sommes à 188 mots/min avec 48 silences, 37 s cumulées. SiMagine, au même débit que nous, plafonne à 17-47 k vues. En anglais, le débit de JBT et ConChaser (150-170) n'est pas comparable : l'anglais a des mots plus longs. Whisper découpe un peu plus finement que l'aligneur MMS : compter environ 5 % d'écart.
7. **Ils font une mini-histoire complète avant d'expliquer la règle.** JBT Crush : en 40 s, le pari des copains, la danse avec Maya et la chute « Bro, how? ». Les règles ne viennent qu'après. Notre pilote explique la règle (21-37 s) avant la première action (« Je peux ? », 40 s). C'est secondaire par rapport aux points 1 à 6.

Le mouvement à l'intérieur des plans n'explique pas l'écart : la part d'images qui bougent est de 13 % chez nous, contre 7 à 26 % chez eux.

## Règles pour les épisodes suivants

| Mesure (`pipeline/rythme.py`) | Cible | Pilote |
| --- | --- | --- |
| Coupes par minute | ≥ 15 (JBT 10-12 compense par une caméra 3D toujours en mouvement ; nous sommes en 2D) | 8,5 |
| Plan médian | ≤ 3 s | 5,8 s |
| Coupes dans la 1ʳᵉ minute | ≥ 20 | 8 |
| Temps passé dans des plans de plus de 6 s | ≤ 25 % | 73 % |
| Débit de la voix | 220-235 mots/min, aucun silence > 0,6 s hors effet voulu | 188, 48 silences > 1 s |

- **Un plan par proposition, pas par paragraphe.** Chaque phrase de la voix, et souvent chaque moitié de phrase, change le cadrage : plan large, puis visage, puis objet, puis réaction.
- **Découper une scène en cadrages coupés net** (pas de zoom lent entre deux) : plan d'ensemble pour situer (2-3 s), puis plans moyens, gros plans, inserts d'objets (plateau, téléphone, compteur), réactions des autres personnages. Le même décor sert à 5-10 plans.
- **Réaction après chaque réplique et chaque changement du compteur** : gros plan d'un visage, 1 s.
- **Schémas et faits réels : 4 s au plus par carton**, en 2 ou 3 étapes coupées (titre, chiffre, conclusion). Fond plein et coloré, gros texte, puis retour immédiat à l'histoire.
- **Un mot ou un chiffre à l'écran sur la plupart des plans** (« LUNDI », « −1 », « 23:00 », « 2 000 m »).
- **Plan long autorisé une fois par chapitre au plus**, et seulement pour un moment d'émotion voulu (Max seul, le cœur qui s'éteint).
- **Ouverture** : une mini-histoire qui se conclut en moins de 40 s (action, chute, réaction), puis la règle du pouvoir.
- **Voix** : viser 225-230 mots/min. Le script d'un épisode de 10 min 30 fait donc ~2 400 mots, contre 1 838 pour le pilote. Couper les silences de plus de 0,4 s au montage de la voix, ou accélérer la prise (`atempo` de ffmpeg, qui garde la hauteur).
- **Contrôle avant publication** : `python3 pipeline/rythme.py <render.mp4> episodes/<dossier>/mots.json` affiche « TROP LENT » sur chaque cible manquée.

## Quel style pour tenir ce rythme (20/11/2026)

Planches regardées : JBT, ConChaser, DOOMPERK, Ton_Histoire99, MrCoolBoy4, Fellow History, Histoire au Crayon, Historically (`rythme/*.jpg`).

- **Les plus rapides sont en 2D plate**, pas en 3D : ConChaser (18-23 coupes/min), DOOMPERK (18-24), MrCoolBoy4 (19-22 dans les deux premières minutes). La 3D de JBT ne coupe que 10 à 12 fois par minute et compense par une caméra toujours en mouvement. Ton_Histoire99 « Porte » prouve qu'une 3D simple peut couper vite (22,6), mais chaque plan 3D demande de poser les personnages : le plan le moins cher reste un plan 2D.
- **Leur grammaire commune** :
  - personnages très simples, gros yeux lisibles en gros plan ;
  - un décor par lieu, filmé à 3 échelles (large, moyen, visage) ;
  - inserts main + objet (copie, lettre, réveil, téléphone) ;
  - petites étiquettes posées sur les choses dans presque chaque plan (« ENFERMÉ », « TON CRUSH », « −30 °C ») ;
  - **cartons d'infographie sur un fond signature unique**, 2 à 4 s chacun, glissés toutes les 20 à 30 s : fond bleu plan d'architecte chez MrCoolBoy4 (« 8 MILLIARDS », horloge, carte de Finlande), fond bordeaux chez DOOMPERK (« 10 YEARS »).
- **Histoire** (Fellow History, Histoire au Crayon) : personnages chibi simples dans des décors plus peints. Cartes animées avec flèches rouges, bandeau « dossier » avec date et lieu, citations et mots-clés en gros (« 48 HEURES », « LA PAIX POUR NOTRE TEMPS »). Historically (10,8 M) est plus dessiné et plus comique, avec des visages très expressifs en gros plan dans les dialogues.
