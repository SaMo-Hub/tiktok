#!/bin/bash
# Rendu 60 i/s avec flou de « La main vide » (a54) par tranches de 10 s (images à 120 i/s), une à la fois.
#   outils/tranches_a54.sh NN [NN…]   (01 = 0-1199, 02 = 1200-2399, …) ; une tranche déjà rendue est sautée.
# Attend qu'il y ait moins de 2 rendus et 25 % de mémoire libre ; arrête SON rendu si un de ses processus dépasse 8 Go.
cd "$(dirname "$0")/.."
D=out/t4/main-vide/tranches; mkdir -p "$D"
FIN=16920
arbre() { ps -axo pid=,ppid= | awk -v r="$1" '{p[$1]=$2} END {for (i in p) {j=i; while (j>1) {if (j==r) {print i; break}; j=p[j]}}}'; }
for N in "$@"; do
  S=$D/$N.mp4; [ -f "$S" ] && continue
  a=$(( (10#$N - 1) * 1200 )); b=$(( a + 1199 )); [ $b -ge $FIN ] && b=$((FIN - 1))
  bash ../../outils/nettoyer_chrome.sh >/dev/null 2>&1
  while :; do
    R=$(ps -eo command | grep -cE "^node [^ ]*remotion (render|still) ")
    L=$(memory_pressure | tail -1 | grep -oE '[0-9]+' | tail -1)
    [ "$R" -lt 2 ] && [ "${L:-0}" -ge 25 ] && break
    echo "$(date +%T) attente : $R rendus, $L % libre"; sleep 60
  done
  echo "$(date +%T) tranche $N : $a-$b ($R autres rendus, $L % libre)"
  FRAMES=$a-$b CONC=1 ../../outils/silence.sh bash outils/rendu60_flou.sh src/index-a54.tsx MainVide "$D/$N.tmp.mp4" &
  P=$!; MAX=0
  while kill -0 $P 2>/dev/null; do
    sleep 20
    IDS=$(arbre $P | tr '\n' ' ')
    M=$(top -l 1 -o mem -n 15 -stats pid,mem | awk -v ids="$IDS" 'BEGIN{split(ids,x," "); for(i in x) m[x[i]]=1} ($1 in m){v=$2; u=v; gsub(/[0-9.]/,"",u); n=v+0; if (u ~ /G/) n*=1024; else if (u ~ /K/) n/=1024; if (n>mx) mx=n} END{printf "%d", mx}')
    [ "${M:-0}" -gt "$MAX" ] && MAX=$M
    if [ "${M:-0}" -gt 8192 ]; then
      echo "ARRÊT : processus à $M Mo (fuite probable)"; kill $(arbre $P) $P 2>/dev/null; rm -f "$D/$N.tmp.mp4"; exit 2
    fi
  done
  wait $P || { echo "ÉCHEC tranche $N"; exit 1; }
  mv "$D/$N.tmp.mp4" "$S"
  echo "$(date +%T) tranche $N faite, pic mémoire d'un processus : $MAX Mo"
done
echo "FINI $*"
