#!/usr/bin/env python3
"""Contrôle chiffré de « Le mur d'eau » p4 : rend RelectureMurEauP4 avec `controle` (chaque acteur écrit racine + paumes), puis
signale (1) les couples de personnages dont les racines sont sous le seuil (corps qui se traversent), (2) l'écart des mains jointes
et des mains proches de la paroi au plan de la membrane. Usage : python3 outils/controle_mureau_p4.py <sortie.json> [plans,…] [--u 0.1,0.3,0.5,0.7,0.9] [--lire fichier.log]"""
import json, re, subprocess, sys, itertools, math, argparse, os
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("plans", nargs="?", default=""); ap.add_argument("--u", default="0.1,0.3,0.5,0.7,0.9"); ap.add_argument("--lire")
ap.add_argument("--seuil", type=float, default=2.4); a = ap.parse_args()
SRC = open("src/t4/MurEauP4.tsx").read()
tous = [p for p in re.findall(r'\{n: "(\d+[a-d])"', SRC) if not p.endswith("p")][:33]
plans = a.plans.split(",") if a.plans else tous
FLASH = set()
CLASSE = {"8a", "8b", "8c", "9a", "9b", "9c"}
log = "/tmp/claude-502/p4/ctrl.log"
if not a.lire:
    liste = [[p, float(u)] for p in plans for u in a.u.split(",")]
    open(log, "w").close()
    for k in range(0, len(liste), 130):
        sub = liste[k:k + 130]
        with open(log, "a") as f:
            subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-mureau4.tsx", "RelectureMurEauP4", "/tmp/claude-502/p4/ctrl-img", "--sequence", "--image-format=jpeg", "--concurrency=1", "--timeout=240000",
                            f"--frames=0-{len(sub) - 1}", "--props=" + json.dumps({"liste": sub, "controle": True, "sansTexte": True})], stdout=f, stderr=subprocess.STDOUT)
else: log = a.lire
rec = {}
for l in open(log, errors="ignore"):
    m = re.search(r"CTRL (\{.*\})", l)
    if m:
        d = json.loads(m.group(1)); rec[(d["plan"], d["t"], d["nom"])] = d
frames = {}
for (pl, t, nom), d in rec.items(): frames.setdefault((pl, t), []).append(d)
SX = -40.0
res = {"couples": [], "mains": [], "frames": len(frames)}
dist = lambda p, q: math.hypot(p[0] - q[0], p[2] - q[2])
for (pl, t), acts in sorted(frames.items()):
    for A, B in itertools.combinations(acts, 2):
        d = dist(A["pos"], B["pos"]); seuil = a.seuil * 0.5 * (A["taille"] + B["taille"])
        if d < seuil: res["couples"].append({"plan": pl, "t": t, "a": A["nom"], "b": B["nom"], "d": round(d, 2), "seuil": round(seuil, 2)})
    if pl in CLASSE:
        pal = {x["nom"]: x for x in acts}
        if "Leo" in pal and "Nina" in pal:
            dm = min(math.dist(pal["Leo"][c1], pal["Nina"][c2]) for c1 in "GD" for c2 in "GD")
            res.setdefault("classe", []).append({"plan": pl, "t": t, "paumes": round(dm, 3)})
    wall = 0.0 if pl in FLASH else SX
    palms = [(x["nom"], c, x[c]) for x in acts for c in ("G", "D")]
    done = set()
    for (n1, c1, p1), (n2, c2, p2) in itertools.combinations(palms, 2):
        if n1 == n2: continue
        if math.dist(p1, p2) < 0.5 and max(abs(p1[0] - wall), abs(p2[0] - wall)) < 1.5:
            res["mains"].append({"plan": pl, "t": t, "paire": f"{n1}.{c1}-{n2}.{c2}", "ecart_mur": round(max(abs(p1[0] - wall), abs(p2[0] - wall)), 3), "ecart_mains": round(math.dist(p1, p2), 3)}); done |= {(n1, c1), (n2, c2)}
    for n, c, p in palms:
        if (n, c) not in done and abs(p[0] - wall) < 0.9 and abs(p[1] - 3.5) < 1.6: res["mains"].append({"plan": pl, "t": t, "paire": f"{n}.{c} seule", "ecart_mur": round(abs(p[0] - wall), 3)})
json.dump(res, open(a.sortie, "w"), ensure_ascii=False, indent=0)
c = res["couples"]; m = [x for x in res["mains"] if "seule" not in x["paire"]]
print("images", res["frames"], "| couples sous le seuil", len(c), "sur", len({(x['plan'], x['a'], x['b']) for x in c}), "paires distinctes | mains jointes", len(m),
      "| écart mur max", max([x["ecart_mur"] for x in m] or [0]), "| mains seules proches", len(res["mains"]) - len(m))
from collections import Counter
print("couples par plan :", dict(Counter(x["plan"] for x in c)))
print("classe : paumes Léo/Nina max", max([x["paumes"] for x in res.get("classe", [])] or [0]), "min", min([x["paumes"] for x in res.get("classe", [])] or [0]))
print("mains hors ±0,05 :", dict(Counter(x["plan"] for x in m if x["ecart_mur"] > 0.05)))
