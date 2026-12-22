#!/bin/bash
# Ferme les Chrome lancés par Remotion (puppeteer) qui sont restés orphelins (21/12/2026, demande de Sacha : Chrome à 66 Go de RAM
# après des rendus coupés). Ne touche JAMAIS au Chrome de Sacha : on ne vise que les processus principaux lancés avec le drapeau
# de puppeteer `--allow-pre-commit-input` ET dont le parent n'existe plus (parent = 1, launchd) ou n'est pas un `node`.
# (22/12/2026 : l'ancien critère « aucun `remotion render|still` ne tourne » tuait le Chrome des scripts node qui rendent par
# l'API @remotion/renderer, dont la ligne de commande ne contient pas ces mots.)
# Usage : bash outils/nettoyer_chrome.sh          → liste et ferme les orphelins, puis affiche la mémoire Chrome restante
#         bash outils/nettoyer_chrome.sh --voir   → liste sans rien fermer
VOIR=0; [ "$1" = "--voir" ] && VOIR=1
REMOTION_ACTIF=$(pgrep -f "remotion (render|still)" | wc -l | tr -d ' ')
n=0; cibles=""
while read -r pid ppid; do
	[ -z "$pid" ] && continue
	parent=$(ps -o command= -p "$ppid" 2>/dev/null)
	if [ "$ppid" = "1" ] || [ -z "$parent" ] || ! echo "$parent" | grep -q "node"; then
		n=$((n + 1))
		echo "orphelin : Chrome de rendu pid $pid (parent $ppid)"
		cibles="$cibles $pid"
	fi
done < <(ps -eo pid=,ppid=,command= | grep "Google Chrome.app/Contents/MacOS/Google Chrome " | grep -- "--allow-pre-commit-input" | grep -v grep | awk '{print $1, $2}')
if [ $VOIR = 0 ] && [ -n "$cibles" ]; then
	kill $cibles 2>/dev/null; sleep 2; kill -9 $cibles 2>/dev/null
fi
# Mémoire totale (colonne MEM de top = empreinte, compressé et swap compris, comme le Moniteur d'activité). Le RSS de `ps` ne
# compte que la RAM résidente : le 21/12/2026, il affichait 1,3 Go pendant que trois Chrome de rendu tenaient 54 Go compressés.
mem=$(top -l 1 -stats command,mem 2>/dev/null | grep -i "^Google Chrome" | awk '{v=$NF; gsub(/[+-]$/,"",v); u=substr(v,length(v)); n=substr(v,1,length(v)-1)+0; if(u=="G") n*=1024; else if(u=="K") n/=1024; else if(u!="M") n=v/1048576; s+=n} END {print int(s)}')
echo "$n Chrome de rendu orphelin(s) $([ $VOIR = 1 ] && echo trouvé\(s\) || echo fermé\(s\)) ; mémoire Chrome totale : ${mem:-0} Mo ; rendus Remotion actifs : $REMOTION_ACTIF"
