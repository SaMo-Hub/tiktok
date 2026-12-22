#!/bin/bash
# Planche de relecture de « Le minuteur » p1 : bash outils/planche_mn1.sh <sortie.jpg> [plans séparés par des virgules] [instants=0.12,0.5,0.92]
cd "$(dirname "$0")/.." && bash ../../outils/nettoyer_chrome.sh >/dev/null 2>&1
D=out/t4/minuteur/p1/rl-tmp; rm -rf $D; mkdir -p $D
PROPS=$(python3 - "$2" "${3:-0.12,0.5,0.92}" <<'P'
import json,sys,re
src=open("src/t4/MinuteurP1.tsx").read(); src=src[src.index("const PLANS: Plan[]"):src.index("const finDe")]
ns=sys.argv[1].split(",") if sys.argv[1] else re.findall(r'\{n: "([0-9]+[a-z])"',src)
print(json.dumps({"liste":[[n,float(k)] for n in ns for k in sys.argv[2].split(",")]}))
P
)
N=$(python3 -c "import json,sys;print(len(json.loads(sys.argv[1])['liste']))" "$PROPS")
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-v17.tsx RelectureMinuteurP1 $D --sequence --image-format=jpeg --scale=0.3 --frames=0-$((N-1)) --concurrency=1 --props="$PROPS" || exit 1
python3 - "$1" "$PROPS" "$D" <<'P'
import json,sys,glob
from PIL import Image
out,props,D=sys.argv[1],json.loads(sys.argv[2])["liste"],sys.argv[3]
fs=sorted(glob.glob(D+"/*.jp*g"),key=lambda f:int(f.rsplit("-",1)[1].split(".")[0]))
n=sum(1 for e in props if e[0]==props[0][0]); w,h=216,384; par=3 if n==3 else 2
np=len(fs)//n; rows=(np+par-1)//par
P=Image.new("RGB",(par*(n*w+14),rows*(h+8)),(40,40,46))
for i,f in enumerate(fs):
    pi,j=divmod(i,n); P.paste(Image.open(f).convert("RGB").resize((w,h)),((pi%par)*(n*w+14)+j*w,(pi//par)*(h+8)))
P.save(out,quality=86); print(out,P.size)
P
