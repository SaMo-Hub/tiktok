# Voix de base de toutes les chaînes

Exception à la règle d'isolation, comme le catalogue `musique/` : ces voix servent à **toutes** les chaînes et tous les essais.
**Décision de Sacha (17/12/2026) : ce sont les voix de base.** Un nouveau personnage prend d'abord une voix de ce tableau
(celle dont le type colle au rôle) ; on n'en crée une nouvelle que si aucune ne convient, et seulement avec l'accord de Sacha.
Ne jamais remplacer ni modifier une référence sans son accord : tous les épisodes qui l'utilisent changeraient.

**Index par type (20/12/2026, demande de Sacha : trouver vite la voix d'un nouveau personnage).** Choisir d'abord le sexe et
l'âge, puis le timbre. Une même voix peut jouer plusieurs rôles de son type (l'`ombre` fait un monstre comme un directeur froid).

| Voix | Sexe | Âge (voix) | Timbre et jeu | Rôles types | Émotions (`voix="nom:emotion"`) | Origine | Déjà utilisée pour |
|---|---|---|---|---|---|---|---|
| `bao` | jeune homme jovial, ami | ElevenLabs Voice Design, créée par Sacha le 20/12/2026 (référence : 12 premières secondes, float32) ; l'essai Sacha −3 est dans `essais-non-retenus/bao-sacha-moins3/` | Bao (Le Système) |
| `nina` | fille | 10-12 ans (passe pour 15) | vive, claire, expressive | enfant, ado héroïne, petite sœur | chuchote, curieuse, excitee, inquiete, triste, peur | ElevenLabs « Adina » (prise 2), fournie par Sacha | Nina (Le mur d'eau) ; Lina (La deuxième vie) ; Yuna (La lame rouge) |
| `come` | homme | 18-25 ans | plus aigu que Sacha, sûr de lui | rival arrogant, brute, ado | — | dérivée : `sacha` +2 demi-tons (`reglages.json` : `base`, `demi_tons`) | Côme (La flamme blanche) ; Darius (La lame rouge) |
| `sacha` | homme | 20-30 ans | naturelle, posée, dynamique (voix par défaut) | narrateur, héros | — | clone de la voix de Sacha (15 s de sa vidéo « Et si tu pouvais choisir ta vitesse chaque matin ») | narrateur de toutes les chaînes ; Milo, Kael |
| `dorian` | homme | 18-20 ans (voix jeune) | nonchalante, confiante, insolente, sarcastique, un peu voilée | héros narquois, jeune riche, narrateur à la 1ʳᵉ personne | — | ElevenLabs Voice Design (« Voice 9.3 »), créée par Sacha le 20/12/2026 (référence : 12,4 premières secondes, float32) | Dorian (Costard blanc) |
| `romy` | femme | 18-20 ans (voix jeune) | nonchalante, confiante, insolente, chaude, un peu voilée | héroïne sûre d'elle, copine, ado insolente | — | ElevenLabs Voice Design (« Voice 7.1 »), créée par Sacha le 20/12/2026 (référence : 14,75 premières secondes, float32) | Romy (Costard blanc) |
| `ines` | femme | 18-20 ans (voix jeune) | blasée, traînante, moqueuse, un peu snob | rivale, peste, fille riche qui s'ennuie | — | ElevenLabs Voice Design (« Voice 4.1 », description en français), créée par Sacha le 20/12/2026 (référence : 12,3 premières secondes, float32) | Inès (Costard blanc) |
| `ombre` | homme | 25-35 ans | sombre, grave, monotone, inquiétante | monstre, entité, méchant calme, directeur froid | — | ElevenLabs, créée par Sacha | l'Orbe / l'ombre (La flamme blanche) ; le directeur et le démon (La lame rouge) |
| `mere` | femme | 35-45 ans | douce, presque chuchotée (+13 dB) | mère, femme tendre | tendre, grave, terrifiee, colere, pleure, joie | ElevenLabs, créée par Sacha | la mère de Milo ; la mère de Yuna (La lame rouge) |
| `directrice` | femme | 45-60 ans | sèche, autoritaire, cassante | directrice, juge, cheffe | — | ElevenLabs, créée par Sacha | la directrice de l'académie |
| `grandpere` | homme | 65-75 ans | grave, rocailleuse, chaude, lente | grand-père, vieux maître, artisan | — (scène d'émotions à faire si besoin) | ElevenLabs Voice Design, créée par Sacha le 20/12/2026 | le grand-père forgeron (La lame rouge) |

Trous de la distribution (à créer avec l'accord de Sacha quand un rôle le demande) :  homme 40-60 ans chaleureux,
vieille femme.

Format d'une voix : `<nom>/reference.wav` (24 kHz mono) + `reference.txt` (texte exact lu) + `reglages.json` ; les voix ElevenLabs
gardent leur original `original-elevenlabs.mp3`. Une voix dérivée n'a que `reglages.json` (`base`, `demi_tons`, `effet`).

Utilisation :
- Clonage par l'outil commun `outils/voix/` (Qwen3-TTS Base, local) : `generer(textes, cache, voix="mere")`. Les voix ElevenLabs se
  clonent **telles quelles** (ni décalage ni effet : « dès que tu modifies un peu trop, ça part en couille »).
- Épisodes de `essais/style-roblox/` : `"voix_commune"` dans `script.json`, ex. `{"narr": "sacha", "come": {"voix": "come"},
  "orbe": {"voix": "ombre", "niveau_db": 0}, "lina": {"voix": "nina", "niveau_db": 0}}` (`voix_episode.py` applique les voix
  dérivées). `mere` est 10 dB sous les autres : `niveau_db` la remonte.
- Chaque prise varie : contrôler chaque ligne (mlx-whisper, hauteur contre la référence) et refaire une prise ratée.

`essais-non-retenus/` : essais rejetés ou remplacés (dérivés de Sacha pour la mère et la directrice, 16/12 ; candidats Qwen
VoiceDesign pour La deuxième vie, 17/12, remplacés par les voix de base). Ne pas les utiliser. `max/` (ancienne voix commune)
a été mis à la corbeille le 16/12/2026.

**Références par émotion (18/12/2026, Sacha)** : le clone reprend le ton de sa référence ; une référence calme rend robotiques les
répliques chuchotées, rieuses ou paniquées. Une voix peut donc avoir `<nom>/emotions/<emotion>.wav` (24 kHz mono, 8 à 15 s) +
`<emotion>.txt` (texte exact), appelées par `voix="nom:emotion"` (`outils/voix/synthese.py`). **Attention (20/12/2026, Sacha)** : les références d'émotion de `nina` sonnent comme des voix différentes ; ne pas enchaîner deux émotions sur deux répliques voisines d'un même personnage. Nina : chuchote, curieuse, excitee,
inquiete, triste, peur ; mère : tendre, grave, terrifiee, colere, pleure, joie. Fabrication : Sacha génère dans ElevenLabs v3 une
petite scène par voix, de longues phrases, une balise par paragraphe (`[whispers]`, `[excited]`, `[nervous]`, `[sad]`, `[angry]`,
`[shouting]`, `[crying]`, `[happy]`…), même voix et mêmes réglages que l'original ; on découpe par la transcription mot à mot
(original gardé : `emotions/original-emotions-elevenlabs.mp3`). Les voix ElevenLabs clonées tournent en `"precision": "float32"`
(`reglages.json`) : en float16 elles sonnaient robotiques.
