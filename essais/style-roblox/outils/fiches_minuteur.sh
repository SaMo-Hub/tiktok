#!/bin/sh
# Rendu des images brutes des fiches de « Le minuteur » : sh outils/fiches_minuteur.sh persos groupe minuteur decors
cd "$(dirname "$0")/.." || exit 1
for k in "$@"; do
	case $k in persos) c=FichePersosMN; s=1;; groupe) c=FicheGroupeMN; s=1;; minuteur) c=FicheMinuteurMN; s=0.5;; decors) c=FicheDecorsMN; s=0.5;; corrp) c=CorrPersosMN; s=0.5;; corra) c=CorrAgesMN; s=1;; esac
	rm -rf out/t4/minuteur/brut-$k; mkdir -p out/t4/minuteur/brut-$k
	../../node_modules/.bin/remotion render src/index-v17.tsx $c out/t4/minuteur/brut-$k --sequence --image-format=jpeg --concurrency=1 --scale=$s || exit 1
done
