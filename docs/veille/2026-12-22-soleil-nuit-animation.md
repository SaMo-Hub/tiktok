# Animation de « Sun and Night » (niko.xanimation) — analyse du 22/12/2026

Demande de Sacha : analyser l'animation de la série qu'on adapte (`chaines/ville-absurde/scripts/20`, `20b`, `20c`).
Vidéos : partie 1 [DhDiOcGO64T](https://www.instagram.com/reel/DhDiOcGO64T/) (660 k likes), partie 2 [DhG_Y2_u9oy](https://www.instagram.com/reel/DhG_Y2_u9oy/) (434 k),
partie 3 [DhLSdi0OiTN](https://www.instagram.com/reel/DhLSdi0OiTN/) (422 k), dans `docs/veille/ai-creative/videos/`.
Mesures : `docs/veille/outils/camera.py` → `docs/veille/ai-creative/camera/<code>.json` (plans et mouvements de caméra).
Planches de la partie 1 : `docs/veille/ai-creative/planches/DhDiOcGO64T-plans.jpg` (une image par plan, 70 plans) et
`DhDiOcGO64T-sequences.jpg` (2,5 images/s sur 49-63 s, 108-116 s, 119-128 s, 127-137 s).

## Chiffres

| Partie | Durée | Plans | Médiane | Plans > 4 s | Caméra |
|---|---|---|---|---|---|
| 1 | 168 s | 70 | 1,9 s | 8 | 30 zooms avant, 22 fixes, 10 zooms arrière, 5 panoramiques, 3 bascules |
| 2 | 172 s | 81 | 1,8 s | 9 | 39 fixes, 28 zooms avant, 7 zooms arrière, 4 panoramiques |
| 3 | 179 s | 65 | 2,5 s | 12 | 41 fixes, 12 zooms avant, 11 zooms arrière |

La détection de coupes de `analyse_videos.py` (ffmpeg, scène > 0,32) n'en voyait que 23 sur la partie 1 : les plans d'un même
crépuscule se ressemblent trop. **Le rythme réel est d'un plan toutes les ~2 s**, pas toutes les 7 s comme noté au premier relevé.
La lenteur ressentie vient d'ailleurs : plans tenus de 4 à 9 s sur les moments forts, caméra qui glisse sans à-coup, aucun
tremblement (0,5 à 0,8 en moyenne), voix posée.

Plans tenus de la partie 1 (> 3,5 s) : la règle (« careful where they stand », panoramique de 6 s) ; « Nobody says why » ; le
pain sur la marche ; les roseaux et la barque (7 s, zoom avant de 258 %) ; « You're on my boat » ; « never once felt it warm » ;
« So it works » ; « She took my hand » ; « a sliver » ; **« and I was still there » (9,4 s, le plus long : le ciel passe du violet
au bleu nuit et les étoiles sortent)** ; « Tomorrow at sunrise » ; la vieille dame devant la vitrine.

## Ce qu'on voit

1. **C'est du vrai Roblox** (avatars R15, cheveux et vêtements du catalogue, visages en décalcomanie), avec l'éclairage « Future »
   du moteur : soleil bas, ciel en dégradé orange → rose → violet, halo et reflet du soleil sur l'eau, flou d'arrière-plan sur les
   plans rapprochés. Image en **bandes noires** (format presque carré dans un 9:16).
2. **Les corps ne bougent presque pas.** Des poses tenues : assis de dos sur la barque, debout face au lac. Un bras se lève
   sur « I laughed » (128 s), c'est à peu près tout. **Aucun mouvement de bouche** : quand Lumi parle, son visage reste le même
   sourire. **Les expressions changent d'un plan à l'autre** : visage neutre, puis yeux écarquillés sur « I was still there »,
   grand sourire sur « It worked! », regard triste sur « I looked at my hand ».
3. **Le mouvement vient de la caméra** (zoom avant lent sur presque la moitié des plans, zoom arrière pour révéler : « She took
   my hand », « So it works ») **et du décor vivant** : le faisceau du phare qui balaie le ciel (61-63 s, 123 s), le soleil qui
   descend pendant le plan, l'eau qui scintille, les roseaux, le linge au vent, les étoiles qui s'allument.
4. **La lumière raconte l'histoire** : doré pour la rencontre, violet pour « la moitié, un filet », bleu nuit profond pour
   l'échange. **Le passé est en noir et blanc** : le boulanger qui a tenu la main, la vieille dame (91-99 s, 153 s).
5. **Cadrages** :
   - beaucoup de **plans de dos**, deux silhouettes face au soleil couchant (la vignette du couple) ;
   - **très gros plans sur les mains et les bras** : la main qui prend la main, l'étoile en papier, la main vide ;
   - une **plongée verticale** sur la barque (les traits de comptage) et un **plan penché** au moment de « Neither of us let go » (114 s) ;
   - l'objet de l'histoire en insert : l'étoile en papier, « 212 » écrit au milieu d'étoiles de papier suspendues, la barque vide
     éclairée de dessous.
6. **L'effacement est discret** : quelques étincelles bleu blanc là où il était assis, puis plus rien (62 s) ; l'échange est une
   petite gerbe d'étincelles dorées sur sa main (136 s). Aucun gros effet.
7. **Sous-titres** : un mot à la fois, petit, blanc à liseré bleu, au milieu de l'image (dans le cadre, pas sous les bandes noires).
8. **Partie 3** : encore plus de plans fixes (41 sur 65) et plus longs (médiane 2,5 s), neige et nuit ; même grammaire.

## Ce que ça change pour notre adaptation (« Le jour et la nuit »)

- **Décision de Sacha (22/12/2026) : on prend leur caméra, leur décor vivant et leur lumière EN PLUS de nos personnages vivants** (« ça va juste augmenter la qualité ») : nos personnages gardent la couche vivante et leurs gestes, la caméra glisse comme la leur (zoom avant lent de 10 à 35 % sur le plan, zoom arrière pour révéler), le décor bouge seul (phare, soleil, eau, roseaux, linge, étoiles).
- **Un phare** sur le lac, avec un faisceau qui tourne : l'original s'en sert comme horloge visuelle et comme élément vivant.
- **Plans de dos face au soleil** et **très gros plans des mains** aux moments clés ; une plongée sur la barque ; un plan penché
  au moment où ils ne lâchent pas.
- **Noir et blanc pour le passé** (le boulanger jeune, la vieille dame) plutôt qu'une photo sépia.
- Expressions qui changent par coupe, pas d'animation de bouche obligatoire sur Lila (l'original n'en a pas ; chez nous la bouche
  sur la voix reste un plus, garder `parle`).
- Plans tenus 4 à 9 s sur : la règle, la barque, « elle m'a pris la main », « un filet », « j'étais toujours là » (ciel qui
  passe au bleu et étoiles), « demain au lever du soleil », la vieille dame devant la vitrine ; ailleurs, un plan toutes les ~2 s.
- Effacement en petites étincelles, pas en grande poussière de lumière.
- Bandes noires et sous-titres petits : à décider avec Sacha (nos chaînes utilisent le plein 9:16 et des sous-titres plus gros).
