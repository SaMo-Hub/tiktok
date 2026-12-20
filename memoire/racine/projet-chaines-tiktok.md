---
name: projet-chaines-tiktok
description: "Objectif du projet TikTok (3 chaînes automatisées isolées), emplacement et état d'avancement au 2026-10-26"
metadata:
  node_type: memory
  type: project
  originSessionId: 7099b9fb-9cd5-4f1d-aeef-5b031288e089
  modified: 2026-10-26T15:41:44.392Z
---

Sacha veut des chaînes TikTok automatisées, isolées les unes des autres : pixel art, stickman, cartoon explainer (style RicksClips), depuis le 2026-10-26 une 4ᵉ, `flagrant-delire` (niche crime, inspiration Potato Crimes : TikTok @potatocrimesofficial, les vues sont sur TikTok, pas YouTube). Le même jour, une 5ᵉ, `vrai-de-vrai` (nom provisoire) : même format d'histoires vraies que le cartoon explainer, mais d'autres sources de sujets (Wikipedia « Unusual articles » proposé), dans l'ancien style SVG entièrement codé (voir [[style-svg-reserve]]). Structure créée le 2026-10-24 dans `chaines/<nom>/`, chacune avec son CLAUDE.md. Stack retenue : Remotion + Claude Code headless + ElevenLabs + Upload-Post.

Le 2026-10-26, le projet a été déplacé de `/Volumes/ME/TikTok` (clé FAT32, npm install interminable) vers `~/Documents/Perso/Tiktok`. L'ancienne copie reste sur la clé tant que Sacha ne l'a pas supprimée.

**Why:** chaque chaîne doit fonctionner sans connaître ses voisines.
**How to apply:** ne jamais mélanger le code ou les assets des chaînes. Références de style choisies par Sacha : cartoon = RicksClips, stickman = Ifverse (@IfverseTales). La chaîne stickman s'appelle **Et si toi** (compte etsitoitiktok@gmail.com, choisi le 2026-10-27). Pixel art = direction Encyclo-RPG (Sweetie 16, boîte de dialogue, « Fait débloqué ! »), sujets fun facts. Langue : français pour les 3 chaînes. Cartoon explainer : niche généraliste, voir [[cartoon-explainer-etat]]. Valider visuellement avant de produire : [[valider-image-avant-video]].

Dossiers renommés le 27/10/2026 au nom de leur chaîne : `stickman` → `chaines/et-si-toi`, `cartoon-explainer` → `chaines/fou-mais-vrai` (les mémoires plus anciennes peuvent encore dire « stickman » ou « cartoon » pour ces chaînes).

Le 2026-11-02, deux chaînes de plus, tirées des favoris TikTok de Sacha (`~/Downloads/tiktok-favoris`, classés par likes/vues) : `karma-au-volant` (réf. @allyollyo0303, 54 M de vues) et `les-regles-de-lou` (dossier d’abord nommé les-regles-de-manon ; réf. @somniorhum ; héroïne renommée **Lou** pour ne pas copier « Manon », nom de chaîne favori « Les règles de Lou »). Toutes deux en 2D SVG codé dans Remotion, DA livrée et en attente de validation. Les favoris echo.science et marwa.et.lana ont été écartés car ils recoupent Et si toi et Ça se construit. Voir [[comptes-emails]].
Noms validés le 02/11/2026 : « Karma au volant » (@karmaauvolant, voix Remy +5 %) et « Les règles de Lou » (@lesreglesdelou, voix Denise +8 %).
03/11/2026 : la chaîne de Lou devient **« On en connaît tous un »** (`@onenconnaittousun`, dossier `on-en-connait-tous-un`) : une nouvelle personne à chaque vidéo, « Voici [Prénom] le mec / la meuf qui… », comme la chaîne d'inspiration @somniorhum (relevé de ses 40 vidéos dans `references/somniorhum/chaine.md`). Publiée sur le vieux compte TikTok `jspjsp035` (Buffer `second`), à renommer dans l'appli.

2026-11-03 : ca-se-construit arrêtée ; karma-au-volant branchée à sa place (production 2/jour + Buffer `principal`, TikTok `@flagrantdelire` créé en 2020, à renommer `@karmaauvolant`). Conseil donné : passer les anciennes vidéos du compte en « Moi uniquement » plutôt que les supprimer.
