#!/bin/zsh
# Rendu d'une composition longue en K morceaux muets rendus en parallèle (un onglet chacun : pas de mosaïque),
# plus le son rendu à part, puis assemblage sans réencodage.
#   pipeline/rendu_parallele.sh <Composition> <nb_images> <sortie.mp4> [K=4]
# À lancer depuis le dossier de la chaîne, hors sandbox. Ne pas dépasser K=4 sur le Mac (10 cœurs, 16 Go).
set -e
COMPO=$1; N=$2; SORTIE=$3; K=${4:-4}
SORTIE=${SORTIE:A}; TMP=${SORTIE:h}/.morceaux-$COMPO; rm -rf $TMP; mkdir -p $TMP
cd remotion
# un seul paquet pour tous les morceaux (sinon chaque rendu reconstruit le projet en même temps)
npx remotion bundle src/index.ts --out-dir $TMP/paquet --log=error > $TMP/paquet.log 2>&1
for i in $(seq 0 $((K-1))); do
  a=$(( i * N / K )); b=$(( (i+1) * N / K - 1 ))
  npx remotion render $TMP/paquet $COMPO $TMP/m$i.mp4 --frames=$a-$b --muted --concurrency=1 --crf=20 --log=error > $TMP/m$i.log 2>&1 &
  sleep 12  # lancements décalés : plusieurs Chrome qui démarrent ensemble dépassent le délai de connexion
done
npx remotion render $TMP/paquet $COMPO $TMP/son.wav --codec=wav --log=error > $TMP/son.log 2>&1 &
wait
cd ..
for i in $(seq 0 $((K-1))); do echo "file '$TMP/m$i.mp4'" ; done > $TMP/liste.txt
ffmpeg -v error -y -f concat -safe 0 -i $TMP/liste.txt -i $TMP/son.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $SORTIE
rm -rf $TMP
echo "RENDU_OK $SORTIE"
