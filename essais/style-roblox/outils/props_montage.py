"""Props finales du montage : props.json (outils/props_episode.py) + habillage.json (cartons, interface) + musique.
python3 outils/props_montage.py episodes/<slug> [musique.mp3] [--sans-musique]  → props.json complété"""
import json, os, sys
d = sys.argv[1].rstrip("/")
p = json.load(open(f"{d}/props.json"))
h = json.load(open(f"{d}/habillage.json"))
p.update(h)
p["musique"] = None if "--sans-musique" in sys.argv else next((a for a in sys.argv[2:] if a.endswith(".mp3")), "musique.mp3")
p["volumeMusique"] = 1
p["bruitages"] = os.path.exists(f"{d}/bruitages.mp3")
json.dump(p, open(f"{d}/props.json", "w"), ensure_ascii=False)
print(p["slug"], p["duree"], "s,", p["images"], "images,", len(p.get("cartons", [])), "cartons, musique :", p["musique"])
