# Recherche outils — chaînes TikTok automatisées (octobre 2026)

Synthèse des recherches du 2026-10-24. Les prix et conditions viennent souvent de blogs ou de pages éditeurs : revérifier avant d'acheter.

## 1. Verdict

| Besoin | Choix recommandé | Pourquoi |
|---|---|---|
| Moteur de rendu vidéo | **Remotion** (React + TypeScript) | Rendu déterministe en ligne de commande, skills officiels pour Claude Code, sous-titres intégrés, très bien connu de Claude. |
| Alternative au moteur | HyperFrames (HeyGen, HTML/CSS/GSAP, Apache-2.0) | Pas de React ni de licence à seuil. À garder en plan B. |
| Script, plan de scènes, code | **Claude Code** en mode headless (`claude -p`) | Écrit le script, le JSON de scènes et le code Remotion, et contrôle le rendu. |
| Voix | **ElevenLabs** (endpoint `with-timestamps`) | Donne l'audio et les timings par caractère, donc des sous-titres mot à mot sans Whisper. Option gratuite en local : Piper ou Kokoro. |
| Sous-titres | `@remotion/captions` (+ Whisper.cpp si la voix n'a pas de timings) | Template officiel « TikTok » de Remotion. |
| Images (style cartoon) | Modèle d'image avec référence de style : Nano Banana (Gemini Flash Image), GPT Image ou FLUX Kontext | Claude ne génère pas d'images. Faire un test comparatif sur notre propre planche de style. |
| Pixel art | **PixelLab** (API REST + serveur MCP) ou sprites dessinés en code | Génère personnages, animations (marche, idle…), tilesets. |
| Publication TikTok | **Upload-Post** (API, ~16–24 $/mois) au début ; API officielle TikTok plus tard | L'API officielle publie en **privé** tant que l'app n'a pas passé l'audit TikTok. Vérifié le 2026-10-26 : l'offre gratuite d'Upload-Post (10 envois/mois) **exclut TikTok** ; Basic 19 €/mois (13 €/mois en annuel) = envois illimités, 5 profils, serveur MCP. Pour 6 chaînes (vérifié le 2026-10-27) : Basic + module +5 profils (12 €/mois) = 31 €/mois, ou Professional 42 €/mois (28 €/mois en annuel, 25 profils). Alternative gratuite pour démarrer : **Buffer** (3 chaînes, 10 posts programmés par chaîne, API 3 000 requêtes/mois). Autres solutions gratuites (vérifié le 2026-10-27) : **Publer** (3 comptes, 10 posts programmés par compte, sans API) ; **TikTok Studio** sur ordinateur (programmation native de 15 min à 10 jours à l'avance, compte Créateur requis, envoi manuel). Un Postiz auto-hébergé passe par sa propre app TikTok, donc non auditée : publications forcées en privé. Garder un compte TikTok **personnel** : les comptes professionnels sont exclus de Creator Rewards. |
| Planification | `launchd` (macOS) ou cron, qui lance `claude -p` dans le dossier de la chaîne | Le rendu se fait en local, donc la planification aussi. |

### Ce qu'on n'utilise pas, et pourquoi

- **Claude Motion** (bêta annoncée le 2026-10-08) : il produit des animations en code exportées en MP4, mais il est réservé aux plans Team et Enterprise, l'export est **manuel** dans l'app et aucune API n'est documentée. Il ne sert donc pas à automatiser. Il reste utile pour prototyper un look à la main.
- **Three.js** : inutile pour le pixel art et le stickman. En revanche, il est utile pour la chaîne cartoon (décors 3D toon, voir § 3) via `@remotion/three`.
- **Génération vidéo IA image→vidéo** (Kling, Seedance, Veo, Hailuo) : entre ~0,05 et 0,75 $ par seconde, et la cohérence de personnage d'un plan à l'autre est médiocre. Réservé à des plans ponctuels de la chaîne cartoon.
- **OpenMontage** (pipeline agentique open source, Remotion + HyperFrames) : bonne source d'inspiration, notamment son moteur de rig SVG avec IK. Mais sa licence est AGPL-3.0 : on s'en inspire sans copier le code.

## 2. Remotion

- Installation des skills Claude Code dans un projet : `npx skills add remotion-dev/skills`. Slash commands utiles : `/remotion-best-practices`, `/remotion-create`, `/remotion-captions`, `/remotion-render`, `/remotion-studio`.
- Rendu : `npx remotion render <CompositionId> out.mp4 --props=props.json`.
- Format TikTok : 1080×1920, 30 fps.
- **Licence** : gratuite pour un particulier ou une entreprise de 3 employés maximum, même en usage commercial. Au-delà, licence entreprise (« Creators » à ~25 $/mois par siège, « Automators » à 0,01 $ par rendu avec un minimum de 100 $/mois). La licence évolue avec Remotion 5.0.
- Intégrations disponibles : `@remotion/lottie`, `@remotion/rive`, `@remotion/three`, `@remotion/gif`, `@remotion/noise`.

## 3. Approche par style

### Pixel art
- Rendu à **basse résolution interne** (ex. 270×480) agrandi ×4 en 1080×1920, avec `image-rendering: pixelated`. Ne jamais lisser ni flouter.
- Sprites et animations : PixelLab (API ou MCP), à défaut sprites dessinés en code (matrices de pixels) ou Aseprite.
- Police pixel (ex. Press Start 2P, Silkscreen), palette limitée et SFX chiptune.

### Stickman (référence : Ifverse)
Analyse du 2026-10-24 : silhouette noire pleine avec liseré de lumière coloré, décors vectoriels sombres floutés, bandeau compteur et infographies, coupes franches toutes les 1,8 s environ.
- **100 % code** : rig SVG (tête, buste, membres à deux segments) dans Remotion, bibliothèque de poses et d'expressions, interpolation par spring et IK 2D (FABRIK) pour placer mains et pieds.
- Infographies (courbes, compteurs, diagrammes) en composants React.
- Aucun coût d'asset et un rendu 100 % reproductible.

### Cartoon explainer (référence : RicksClips)
Analyse image par image du 2026-10-24 : les **décors sont en 3D au rendu cartoon** (vraie perspective, contours épais, bloom) et une **caméra les traverse en continu**. Il y a peu de coupes franches : les changements passent par des mouvements et des fondus. Les personnages « bean » sont en 2D plate, posés comme des panneaux.
- C'est ici que **Three.js** (via `@remotion/three`) devient utile.
- **Voie A (pilote)** : décor IA par plan + carte de profondeur (Depth Anything) + caméra 2.5D dans l'image.
- **Voie B** : scènes 3D toon montées à partir d'assets low-poly CC0 (Kenney, Quaternius) avec `MeshToonMaterial` + contour.
- Dans les deux cas, personnages en **marionnettes SVG** codées, avec expressions et lip-flap.
- Option ponctuelle : image→vidéo pour un plan complexe.

## 4. Pipeline type d'un épisode (identique dans chaque chaîne, isolé)

```
idée → script.md → scenes.json → voix (mp3 + timings) → assets → rendu Remotion → QA (images extraites, relues par Claude) → publication → journal
```

## 5. TikTok : règles et contraintes

- **API officielle** (Content Posting API) : scope `video.publish`. Sans audit, les publications sont forcées en privé. Limite de 6 requêtes par minute et par token, plus un plafond quotidien.
- **Étiquette IA** : obligatoire pour du contenu IA *réaliste*. Le contenu stylisé ou cartoon est en général hors champ, mais TikTok l'applique automatiquement s'il détecte des Content Credentials (C2PA) dans les images IA.
- **Creator Rewards** (France éligible) : il faut 18 ans, 10 000 abonnés, 100 000 vues sur 30 jours et des **vidéos de plus d'une minute**, originales. Pour viser la monétisation, faire des épisodes d'au moins 61 secondes.
- **Musique** : uniquement des pistes libres de droits (pas de musiques du commerce dans le rendu).

## 6. Coût indicatif par vidéo d'environ 60 s (à confirmer)

| Poste | Pixel art | Stickman | Cartoon |
|---|---|---|---|
| Voix ElevenLabs (~900 caractères) | ~0,15–0,30 $ | idem | idem |
| Images IA | 0 (sprites réutilisés) | 0 | ~0,5–1 $ (8–12 décors) |
| PixelLab | abonnement | — | — |
| Publication | abonnement Upload-Post | idem | idem |

## Sources

- Remotion, Agent Skills : https://www.remotion.dev/docs/ai/skills
- Remotion, licence et FAQ : https://www.remotion.dev/docs/license/faq — https://www.remotion.dev/docs/pricing
- Remotion, template TikTok : https://github.com/remotion-dev/template-tiktok
- Tella, Remotion skills avec Claude Code : https://www.tella.com/blog/how-to-use-remotion-agent-skills-with-claude-code.md
- HyperFrames : https://github.com/heygen-com/hyperframes
- Claude Motion : https://www.eesel.ai/blog/claude-motion — https://www.digitaltrends.com/computing/claude-can-now-build-live-dashboards-and-animated-explainers-from-your-data/ — https://support.claude.com/ja/articles/17454997-claude-motionを始める
- OpenMontage : https://github.com/calesthio/OpenMontage
- PixelLab : https://www.pixellab.ai/ — https://www.pixellab.ai/llms-full.txt
- ElevenLabs, timestamps : https://elevenlabs.io/docs/api-reference/streaming-with-timestamps
- TikTok Content Posting API : https://developers.tiktok.com/docs/en/content-posting-api-get-started — https://developers.tiktok.com/docs/en/content-posting-api-reference-direct-post
- Upload-Post, comparatif de prix : https://www.upload-post.com/pricing-comparison
- Modèles d'image avec référence : https://tech-insider.org/consistent-ai-character-generator-test-2026/
- Prix image→vidéo : https://invideo.io/blog/ai-video-model-pricing
- Règles IA TikTok : https://contentiq.media/rules/tiktok — https://storrito.com/resources/tiktoks-2026-ai-labeling-rules-and-what-they-signal-for-platform-governance/
- Creator Rewards : https://postfa.st/blog/tiktok-monetization-requirements — https://metricool.com/fr/tiktok-creativity-program/
