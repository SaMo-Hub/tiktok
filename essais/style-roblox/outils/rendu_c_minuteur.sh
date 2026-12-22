#!/bin/bash
# Planche des plans choisis : bash outils/rendu_c_minuteur.sh <sortie.jpg> '<liste json>' [largeur]
cd "$(dirname "$0")/.."
out="$1"; liste="$2"; D=$(mktemp -d)
bash ../../outils/nettoyer_chrome.sh >/dev/null
for i in $(seq 60); do
	libre=$(memory_pressure | tail -1 | grep -oE "[0-9]+" | tail -1); n=$(ps -eo command | grep -cE "remotion (render|still)")
	[ "$libre" -ge 25 ] && [ "$n" -lt 2 ] && break; sleep 30
done
N=$(/usr/bin/python3 -c "import json,sys;print(len(json.loads(sys.argv[1])))" "$liste")
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-v20.tsx RelectureMinuteurP2 "$D/f" --sequence --image-format=jpeg --scale=0.4 --concurrency=1 --frames=0-$((N-1)) --props="{\"liste\":$liste}" || exit 1
/usr/bin/python3 - "$D/f" "$out" <<'PY'
import sys,glob,os,re
from PIL import Image
fs=sorted(glob.glob(sys.argv[1]+"/*.jpeg"),key=lambda f:int(re.findall(r"\d+",os.path.basename(f))[-1]))
w,h=Image.open(fs[0]).size; c=6 if len(fs)>6 else len(fs); r=(len(fs)+c-1)//c
g=Image.new("RGB",(w*c,h*r),"black")
for i,f in enumerate(fs): g.paste(Image.open(f),((i%c)*w,(i//c)*h))
g.save(sys.argv[2],quality=88)
PY
rm -rf "$D"; echo "$out"
