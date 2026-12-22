#!/bin/bash
# Rendu du plan 1a (CarteJourNuit, 3 s) et planche 0/30/60/89. Usage : bash outils/rendu_jn_carte.sh
cd "$(dirname "$0")/.."
bash ../../outils/nettoyer_chrome.sh
while [ $(pgrep -f "node.*remotion (render|still)" | wc -l) -ge 2 ]; do sleep 20; done
rm -rf out/t4/jourNuit/carte-brut
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-v18-decor.tsx CarteJourNuit out/t4/jourNuit/carte-brut --sequence --image-format=jpeg --jpeg-quality=92 --concurrency=1 && /usr/bin/python3 - <<'P'
import glob,re
from PIL import Image, ImageDraw, ImageFont
fs=sorted(glob.glob("out/t4/jourNuit/carte-brut/*.jpeg"),key=lambda p:int(re.findall(r"(\d+)\.jpeg$",p)[0]))
F=ImageFont.truetype("public/Outfit-Black.ttf",30)
S=Image.new("RGB",(4*540,1006),(22,22,26)); d=ImageDraw.Draw(S)
for i,n in enumerate([0,30,60,89]):
    S.paste(Image.open(fs[n]).resize((540,960)),(i*540,46)); d.text((i*540+10,8),f"image {n}",font=F,fill="white")
S.save("out/t4/jourNuit/carte-1a.jpg",quality=90)
Image.open(fs[0]).save("out/t4/jourNuit/carte-1a-plein.jpg",quality=93)
P
