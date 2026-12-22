#!/bin/bash
# Relecture ciblée de cb01 : outils/cb01_relire.sh <sortie> <plan:instant,plan:instant,…>   (instant 0…1, défaut 0.5)
# Écrit out/t4/cb01/<sortie>/element-N.jpeg + noms.json, puis planche <sortie>-planche-N.jpg (18 par planche).
set -e
cd "$(dirname "$0")/.."
sortie="out/t4/cb01/$1"; liste="$2"
props=$(python3 - "$liste" <<'PY'
import sys, json
l = [[x.split(":")[0], float(x.split(":")[1]) if ":" in x else 0.5] for x in sys.argv[1].split(",")]
print(json.dumps({"liste": l}))
PY
)
echo "$props" > "$sortie.props.json"
rm -rf "$sortie"; n=$(python3 -c "import json;print(len(json.load(open('$sortie.props.json'))['liste']))")
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-cb01.tsx RelectureMillionCB "$sortie" --sequence --image-format=jpeg --concurrency=1 --frames=0-$((n-1)) --props="$sortie.props.json"
python3 -c "import json;json.dump([x[0]+('@%d'%round(x[1]*100) if x[1]!=0.5 else '') for x in json.load(open('$sortie.props.json'))['liste']],open('$sortie/noms.json','w'))"
/usr/bin/python3 outils/planche_cb01_plans.py "$sortie" "$sortie-planche" 18 6 270
