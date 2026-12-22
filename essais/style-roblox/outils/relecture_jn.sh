#!/bin/sh
# Relecture de « Le jour et la nuit » : bash outils/relecture_jn.sh <dossier> '<liste JSON [["2a",0.5],…]>' <planche.jpg> [par_ligne] [largeur]
cd "$(dirname "$0")/.." || exit 1
bash ../../outils/nettoyer_chrome.sh >/dev/null
while [ "$(pgrep -f 'node.*remotion (render|still)' | wc -l)" -ge 2 ]; do sleep 20; done
rm -rf "$1"
n=$(printf '%s' "$2" | python3 -c 'import json,sys; print(len(json.load(sys.stdin))-1)')
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-v18.tsx RelectureJourNuit "$1" --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --props="{\"liste\":$2}" --frames="0-$n" || exit 1
/usr/bin/python3 -c '
import sys,glob,re
from PIL import Image
d,o,pl,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); h=w*16//9
f=sorted(glob.glob(d+"/*.jp*g"),key=lambda p:int(re.findall(r"(\d+)\.jpe?g$",p)[0]))
P=Image.new("RGB",(pl*(w+6),((len(f)+pl-1)//pl)*(h+6)),(40,40,46))
for i,x in enumerate(f): P.paste(Image.open(x).convert("RGB").resize((w,h),Image.LANCZOS),((i%pl)*(w+6),(i//pl)*(h+6)))
P.save(o,quality=86)' "$1" "$3" "${4:-8}" "${5:-270}"
