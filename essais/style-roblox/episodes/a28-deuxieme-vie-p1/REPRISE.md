# Rendu v3 mis en pause (17/12/2026, demande de Sacha)

Rendu muet par morceaux de 410 images (script /tmp/full5.sh, perdu au redémarrage : recopié ici).
Faits : out/t4/dv1/x-1.mp4 à x-5.mp4 (images 0-2049). Restent : x-6 (2050-2459), x-7 (2460-2869), x-8 (2870-3275).

Reprendre (depuis essais/style-roblox) :
  bash -c 'for p in "6 2050 2459" "7 2460 2869" "8 2870 3275"; do set -- $p; ../../node_modules/.bin/remotion render src/index.ts DeuxiemeVieP1 out/t4/dv1/x-$1.mp4 --concurrency=1 --muted --frames=$2-$3; done'   (bash : zsh ne découpe pas $p)
Puis : concat x-1..x-8, controle_images.py, voix + bruitages, carton, loudnorm → out/t4/dv1/deuxieme-vie-p1-v3.mp4,
planche une image / 0,5 s relue avant de montrer à Sacha.
Attention : si le code de DeuxiemeVieP1.tsx a changé depuis x-1..x-5, les refaire aussi.
