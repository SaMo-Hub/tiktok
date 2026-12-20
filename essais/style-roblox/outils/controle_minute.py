#!/usr/bin/env python3
"""Contrôle chiffré de « La minute grise » p1 : rend RelectureMinuteGrise avec `controle` (chaque acteur écrit racine + paumes, chaque contact
écrit objet / cible), puis signale (1) les couples de personnages dont les racines sont sous le seuil (corps qui se traversent),
(2) les contacts objet / mains qui s'écartent de plus de `--tol` (pierre, bocal, cadre dans les mains).
Usage : python3 outils/controle_minute.py <sortie.json> [plans,…] [--u 0.1,0.3,0.5,0.7,0.9] [--lire fichier.log] [--seuil 2.4] [--tol 0.06]"""
import json, re, subprocess, sys, itertools, math, argparse, os
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("plans", nargs="?", default=""); ap.add_argument("--u", default="0.1,0.3,0.5,0.7,0.9"); ap.add_argument("--lire")
ap.add_argument("--seuil", type=float, default=2.4); ap.add_argument("--tol", type=float, default=0.06); a = ap.parse_args()
SRC = open("src/t4/MinuteGrise.tsx").read()
tous = re.findall(r'\{n: "(\d+[a-e]\d?)"', SRC)
plans = a.plans.split(",") if a.plans else tous
tmp = os.environ.get("TMPDIR", "/tmp"); log = os.path.join(tmp, "ctrl-minute.log")
if not a.lire:
    liste = [[p, float(u)] for p in plans for u in a.u.split(",")]
    open(log, "w").close()
    for k in range(0, len(liste), 150):
        sub = liste[k:k + 150]
        with open(log, "a") as f:
            subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-v07.tsx", "RelectureMinuteGrise", os.path.join(tmp, "ctrl-img"), "--sequence", "--image-format=jpeg", "--concurrency=1",
                            f"--frames=0-{len(sub) - 1}", "--props=" + json.dumps({"liste": sub, "controle": True, "sansTexte": True})], stdout=f, stderr=subprocess.STDOUT)
else: log = a.lire
rec, rec2, rec3 = {}, [], []
for l in open(log, errors="ignore"):
    m = re.search(r"CTRL (\{.*\})", l)
    if m: d = json.loads(m.group(1)); rec[(d["plan"], d["t"], d["nom"])] = d
    m = re.search(r"CTRL2 (\{.*\})", l)
    if m: rec2.append(json.loads(m.group(1)))
    m = re.search(r"CTRL3 (\{.*\})", l)
    if m: rec3.append(json.loads(m.group(1)))
frames = {}
for (pl, t, nom), d in rec.items(): frames.setdefault((pl, t), []).append(d)
res = {"couples": [], "contacts": [], "residus": [], "frames": len(frames)}
dist = lambda p, q: math.hypot(p[0] - q[0], p[2] - q[2])
for (pl, t), acts in sorted(frames.items()):
    for A, B in itertools.combinations(acts, 2):
        if A["nom"].startswith(("j", "n", "d")) and B["nom"].startswith(("j", "n", "d")) and len(A["nom"]) <= 2 and len(B["nom"]) <= 2: pass
        d = dist(A["pos"], B["pos"]); seuil = a.seuil * 0.5 * (A["taille"] + B["taille"])
        if d < seuil: res["couples"].append({"plan": pl, "t": t, "a": A["nom"], "b": B["nom"], "d": round(d, 2), "seuil": round(seuil, 2)})
for c in rec2:
    if c["d"] > a.tol: res["contacts"].append(c)
res["residus"] = [c for c in rec3 if c["d"] > a.tol]
json.dump(res, open(a.sortie, "w"), ensure_ascii=False, indent=0)
from collections import Counter
print("images", res["frames"], "| contacts relevés", len(rec2), "dont écart >", a.tol, ":", len(res["contacts"]), "| couples sous le seuil", len(res["couples"]), "sur", len({(x['plan'], x['a'], x['b']) for x in res["couples"]}), "paires")
print("couples par plan :", dict(Counter(x["plan"] for x in res["couples"])))
print("résidus IK (paume voulue / obtenue) :", len(rec3), "mesures, hors tolérance", len(res["residus"]), dict(Counter((x["plan"], x["nom"]) for x in res["residus"])), "| max", max([c["d"] for c in rec3] or [0]))
print("contacts hors tolérance :", dict(Counter((x["plan"], x["nom"]) for x in res["contacts"])), "| écart max", max([c["d"] for c in rec2] or [0]))
