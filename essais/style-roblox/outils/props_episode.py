"""Propriétés Remotion d'un épisode : sous-titres mot à mot (avec l'affichage des nombres : « deux mille treize »
→ « 2013 »), durée, nombre d'images, mots-clés en jaune. python3 outils/props_episode.py episodes/<slug> mot1 mot2…"""
import json, os, re, sys
d = sys.argv[1].rstrip("/"); jaunes = sys.argv[2:]
sc = json.load(open(f"{d}/script.json")); M = json.load(open(f"{d}/mots.json"))
mots = [dict(m) for m in M["mots"]]
nettoie = lambda w: re.sub(r"[^\wÀ-ÿ'-]", "", w).lower()
for dit, montre in sorted(sc.get("affichage", {}).items(), key=lambda kv: -len(kv[0].split())):
    cible = [nettoie(w) for w in dit.split()]
    i = 0
    while i <= len(mots) - len(cible):
        if [nettoie(m["mot"]) for m in mots[i:i + len(cible)]] == cible:
            fin = re.sub(r"[\wÀ-ÿ'-]+$", "", mots[i + len(cible) - 1]["mot"])  # ponctuation finale gardée
            ponct = mots[i + len(cible) - 1]["mot"][len(mots[i + len(cible) - 1]["mot"].rstrip(".,!?;:…")):]
            mots[i:i + len(cible)] = [{"mot": montre + ponct, "debut": mots[i]["debut"], "fin": mots[i + len(cible) - 1]["fin"]}]
        i += 1
images = len([f for f in os.listdir(f"{d}/images") if f.endswith(".jpg")]) if os.path.isdir(f"{d}/images") else 0
props = {"slug": os.path.basename(d), "duree": round(M["duree"] + 0.3, 3), "images": images,
         "mots": [{"mot": m["mot"].strip("«»\" "), "debut": m["debut"], "fin": m["fin"]} for m in mots if m["mot"].strip("«»\" ")],
         "jaunes": jaunes}
json.dump(props, open(f"{d}/props.json", "w"), ensure_ascii=False)
print(props["duree"], "s,", images, "images,", len(props["mots"]), "mots ;", " ".join(m["mot"] for m in props["mots"][:40]))
