#!/bin/bash
# Images du soir précédent pour les deux fondus de 22b (à refaire avant de rendre le morceau 2 si 22b change).
cd "$(dirname "$0")/.." || exit 1
read B1 B2 <<< $(python3 -c 'import json,math
p=[p for p in json.load(open("out/t4/jourNuit/plans.json")) if p["n"]=="22b"][0]; d=(p["fin"]-p["t"])/3
print(*["%d-%d"%(math.floor((p["t"]+k*d)*30), math.floor((p["t"]+k*d+0.3)*30)+1) for k in (1,2)])')
k=0
for R in $B1 $B2; do
	S=out/t4/jourNuit/soirs$k; rm -rf $S
	while [ "$(pgrep -f 'node.*remotion (render|still)' | wc -l)" -ge 2 ]; do sleep 20; done
	../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-v18.tsx JourNuit $S --sequence --image-format=jpeg --frames=$R --concurrency=1 --timeout=120000 --props="{\"soir\":$k}" || exit 1
	k=$((k+1))
done
ls out/t4/jourNuit/soirs0 out/t4/jourNuit/soirs1 | wc -l
