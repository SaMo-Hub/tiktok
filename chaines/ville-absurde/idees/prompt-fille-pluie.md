# Prompt de lancement : « La fille qui arrête la pluie » (v16), 22/12/2026

Script validé par Sacha le 22/12/2026. Se lance dans une **session neuve**, depuis `essais/style-roblox/` (`cd essais/style-roblox && claude`).

```
Fabrique « La fille qui arrête la pluie » (ville-absurde), épisode unique v16-fille-pluie. C'est l'adaptation fidèle de « The Rain Never Stops » de legend_rbxx (Instagram, 92 k likes, 100 s), script validé par Sacha le 22/12/2026.

À lire d'abord, dans cet ordre :
1. ../../docs/retours-sacha.md (en entier : toutes les règles s'appliquent, surtout vérification, animation, voix et son).
2. ../../chaines/ville-absurde/scripts/18-fille-pluie.md : le script validé (36 lignes). Le texte se dit mot pour mot : ne change rien.
3. La vidéo d'origine, à regarder vraiment : ../../docs/veille/ai-creative/videos/DhG3nkaRlf_.mp4, sa planche ../../docs/veille/ai-creative/planches/DhG3nkaRlf_.jpg, ses coupes coupes/DhG3nkaRlf_.json (46 coupes, une toutes les 2,2 s) et sa fiche dans fiches.md. On reprend leurs temps forts visuels : mur d'affiches « DISPARUE », flaque qui reflète le ciel bleu sous un ciel noir, rayon de soleil sur le caleçon à cœurs, mains qui passent à travers la main d'eau, ville inondée, plongeon dans la flaque, au-dessus des nuages. Rien du film « Les Enfants du temps » : ni nom, ni image, ni plan copié.
4. ../../chaines/ville-absurde/CLAUDE.md, puis le gabarit le plus récent : src/t4/ de v19 (entrées src/index-v19*.tsx), episodes/v19-maison-haute-p1/plan-fabrication.md et docs/episodes/v19-maison-haute.md. Pour la pluie : src/t4/Pluie5.tsx (traits, éclaboussures, flaques). Avant de fabriquer une brique, chercher dans ../../bibliotheque/catalogue/.
5. episodes/v16-fille-pluie/RETOURS.md s'il existe, avant chaque étape.

Déroulé :
- Étape 0, plan : tu écris toi-même episodes/v16-fille-pluie/plan-fabrication.md plan par plan (phrase dite, décor, personnages, poses, expressions, cadrage et mouvement de caméra, lumière, texte à l'écran), et script.json (narr = voix sacha, qui dit aussi les répliques de Malo ; Sora = nina ; Nao = come).
- Étape 1, références : personnages neufs (Malo, l'ado en fugue à capuche ; Sora en ciré jaune, et sa version qui se change en eau, transparente par endroits ; Nao, son petit frère ; la mamie au linge, le papa et la fillette du bateau, figurants), décors (rue sous la pluie, laverie, toit avec fil à linge et petit portail rouge, petit salon, train de nuit, ville inondée, prairie au-dessus des nuages), effets (pluie, trou de ciel bleu, rayon de soleil, main d'eau, reflet dans la flaque), puis la voix. Tu regardes toi-même la grande fiche des personnages (gros plans face, 3/4, profil + groupe en pied) et les vues des décors, tu corriges ce qui cloche (lunettes, cheveux, vêtements qui traversent), puis tu enchaînes. **Tu ne t'arrêtes pas pour me demander mon accord : tu fais tout d'un coup, du plan au rendu final** (demande de Sacha, 22/12/2026). Tu ne m'arrêtes que pour un vrai blocage.
- Étape 2, épisode : tous les plans, bruitages sans musique (règle de la chaîne : je mets moi-même un son dans TikTok), relectures, rendu complet.
- Session principale = plan, décisions et relecture finale ; fabrication par le sous-agent `fabricant` (Sonnet), relectures intermédiaires par le `relecteur`. Tu regardes toi-même la planche finale (une image par plan) avant de me montrer quoi que ce soit.

Règles : première image = image choc (Sora en ciré jaune sous l'averse, mains jointes, yeux fermés, un trou de ciel bleu juste au-dessus d'elle), la première phrase commence par « Dans cette ville » ; personne n'est jamais statique ; aucun saut d'image dans un plan (outils/sauts.py) ; visages jamais brûlés (outils/brulures.py) ; tout rendu par ../../outils/silence.sh, bash ../../outils/nettoyer_chrome.sh avant, au plus 2 rendus sur le Mac, long rendu en --concurrency=1 et par morceaux ; aucune géométrie, matière, texture ni canevas créée pendant le rendu ; n'édite pas src/index.ts (entrées réduites src/index-v16*.tsx) ; tout rire = clone de la voix de Sacha ; coupe sèche sur « Je te veux plus que n'importe quel ciel bleu ».

Livraison : render.mp4 + meta.json dans ../../chaines/ville-absurde/episodes/<date>-fille-pluie/ (meta sur le modèle de 2026-12-23-maison-haute-p1, sans publication, etiquette_ia false, texte_tiktok = légende du script, couverture.image_s ou couverture.jpg), pret_a_publier false : je valide avant toute programmation. Notes de l'épisode dans docs/episodes/v16-fille-pluie.md, une ligne de renvoi dans le CLAUDE.md de l'essai et dans ../../chaines/ville-absurde/CLAUDE.md. Termine en me disant ce qui a été fait et ce qui reste.
```
