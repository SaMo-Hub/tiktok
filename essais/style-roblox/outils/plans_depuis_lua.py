"""plans.json d'un épisode « images fixes » à partir de son module Studio (lignes `plan(début, mouvement, zoom,
{cx, cy}, parle, function…)`), sans passer par Studio (la valeur lue par l'outil MCP est tronquée à ~1 000 caractères).
Début : 0, T(n) ou T(n) + x (T(n) = début de la ligne n de lignes.json). L'ordre et la numérotation des images fixes
suivent E.fixes() : une image par plan, plus une « bouche ouverte » juste après pour les plans qui parlent.
python3 outils/plans_depuis_lua.py studio/B01.lua episodes/<slug>"""
import json, re, sys
src, d = sys.argv[1], sys.argv[2].rstrip("/")
L = json.load(open(f"{d}/lignes.json"))
T = lambda n: L[n - 1]["debut"]
plans = []
for m in re.finditer(r'^plan\((.+?), "(\w+)", ([\d.]+), \{([\d.]+), ([\d.]+)\}, (nil|"\w+"), function', open(src).read(), re.M):
    t = eval(re.sub(r"T\((\d+)\)", lambda x: f"T({x.group(1)})", m.group(1)), {"T": T})
    plans.append({"debut": round(t, 3), "mouvement": m.group(2), "zoom": float(m.group(3)),
                  "centre": [float(m.group(4)), float(m.group(5))], "qui": None if m.group(6) == "nil" else m.group(6).strip('"')})
plans.sort(key=lambda p: p["debut"])
n = 0
for p in plans:
    p["image"] = f"fixes/{n}.jpg"; n += 1
    if p["qui"]:
        p["bouche"] = f"fixes/{n}.jpg"; n += 1
json.dump({"plans": plans}, open(f"{d}/plans.json", "w"), ensure_ascii=False, indent=1)
print(len(plans), "plans,", n, "images fixes")
