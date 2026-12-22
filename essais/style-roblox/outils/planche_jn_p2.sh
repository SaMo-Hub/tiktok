#!/bin/sh
# Planches des plans 22a-43b : bash outils/planche_jn_p2.sh [1 2 3]  (out/t4/jourNuit/p2_planche_N.jpg)
cd "$(dirname "$0")/.." || exit 1
for i in ${@:-1 2 3}; do
	case $i in
		1) P=22a,22b,23a,23b,24a,24b,25a,26a,26b,27a,28a,29a,29b,29c;;
		2) P=30a,31a,32a,33a,34a,34b,35a,35b,36a,36b,37a;;
		3) P=37b,38a,39a,39b,40a,41a,41b,41c,42a,42b,43a,43b;;
	esac
	L=$(python3 -c 'import json,sys; print(json.dumps([[n,u] for n in sys.argv[1].split(",") for u in (0.06,0.5,0.94)]))' $P)
	bash outils/relecture_jn.sh out/t4/jourNuit/rel2_$i "$L" out/t4/jourNuit/p2_planche_$i.jpg 6 270 || exit 1
done
