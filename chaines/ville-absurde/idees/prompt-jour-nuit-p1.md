# Prompt de lancement : « Le jour et la nuit », partie 1 (v18), 22/12/2026

Se lance dans une **session neuve**, depuis `essais/style-roblox/` (`cd essais/style-roblox && claude`).

```
Fabrique la partie 1 de « Le jour et la nuit » (ville-absurde), épisode v18 « La barque ». C'est l'adaptation fidèle de « Sun and Night » de niko.xanimation (660 k likes), demandée par Sacha.

À lire d'abord, dans cet ordre :
1. ../../docs/retours-sacha.md (en entier : toutes les règles s'appliquent, surtout §1 vérification, §2 animation, §5 voix et son).
2. episodes/v18-jour-nuit-p1/plan-fabrication.md : le plan complet, plan par plan. C'est lui qui fait foi.
3. ../../docs/veille/2026-12-22-soleil-nuit-animation.md : l'analyse de l'animation de l'original. Décision de Sacha : on prend leur caméra (zooms lents, zooms arrière qui révèlent, plans de dos face au soleil, très gros plans des mains, plans tenus sur les moments forts), leur décor qui vit seul (phare, soleil qui descend, eau, roseaux, linge, étoiles) et leur lumière (doré, violet, bleu nuit, passé en noir et blanc), EN PLUS de nos personnages vivants. Regarde aussi les planches ../../docs/veille/ai-creative/planches/DhDiOcGO64T-plans.jpg et DhDiOcGO64T-sequences.jpg.
4. ../../chaines/ville-absurde/scripts/20-jour-nuit-p1.md (le script) et episodes/v18-jour-nuit-p1/script.json (texte de la voix, 43 lignes, mot pour mot : ne change rien).
5. ../../chaines/ville-absurde/CLAUDE.md, puis le gabarit le plus proche : src/t4/MinuteGrise.tsx, src/t4/LieuMinuteGrise.tsx (JourNuitGlobal) et docs/episodes/v07-minute-grise.md.
6. episodes/v18-jour-nuit-p1/RETOURS.md s'il existe, avant chaque étape.

Déroulé :
- Étape 1, références : décor LieuJourNuit (ville à colombages au bord d'un lac, rivière qui sépare le jour et la nuit, phare, boulangerie, barque, roseaux), effet Effacement discret, personnages (le garçon du jour, Lila, le vieux boulanger et sa version jeune, la vieille dame au chapeau de paille jaune, l'homme de la nuit, figurants), objets, puis la voix. Tu me montres la grande fiche des personnages (gros plans face, 3/4, profil + groupe en pied), les vues du décor et tu me donnes le chemin de voice.mp3 à écouter. Tu attends mon accord avant d'animer.
- Étape 2, épisode : tous les plans du plan de fabrication, bruitages sans musique, relectures, rendu complet.
- Session principale = plan, décisions et relecture finale ; fabrication par le sous-agent `fabricant` (Sonnet), relectures intermédiaires par le `relecteur`. Tu regardes toi-même la planche finale (une image par plan) avant de me montrer quoi que ce soit.

Règles : première image = carte postale (soleil à moitié dans le lac, une rive dorée, une rive étoilée, les deux silhouettes) ; personne n'est jamais statique mais gestes doux ; aucun saut d'image dans un plan (outils/sauts.py, contrôle des distances sans rendu) ; visages jamais brûlés (outils/brulures.py) ; tout rendu par ../../outils/silence.sh, bash ../../outils/nettoyer_chrome.sh avant, au plus 2 rendus sur le Mac, long rendu en --concurrency=1 et par morceaux ; aucune géométrie, matière, texture ni canevas créée pendant le rendu ; n'édite pas src/index.ts (entrées réduites src/index-v18*.tsx) ; rire de la ligne 35 = clone de la voix de Sacha.

Livraison : render.mp4 + meta.json dans ../../chaines/ville-absurde/episodes/2026-12-23-jour-nuit-p1/ (meta sur le modèle de 2026-12-19-minute-grise-p1, sans publication, etiquette_ia false, texte_tiktok = légende du script, couverture.image_s), pret_a_publier false : je valide avant toute programmation. Notes de l'épisode dans docs/episodes/v18-jour-nuit.md, une ligne de renvoi dans le CLAUDE.md de l'essai. Termine en me disant ce qui a été fait et ce qui reste.
```
