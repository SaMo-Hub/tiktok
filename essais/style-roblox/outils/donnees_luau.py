"""Module Luau des données d'un épisode (minutage des lignes + énergie de la bouche des personnages, segments
seulement pendant leurs répliques) : python3 outils/donnees_luau.py episodes/<dossier>  → <dossier>/Donnees.lua"""
import json, sys
from pathlib import Path
d = Path(sys.argv[1])
L = json.load(open(d / "lignes.json")); B = json.load(open(d / "bouche.json"))
segs = {}
for l in L:
    if l["qui"] == "narr":
        continue
    a, b = int(l["debut"] * 30) - 1, int(l["fin"] * 30) + 2
    segs.setdefault(l["qui"], []).append((a, B[l["qui"]][a:b]))
out = ["return {", f"\tduree = {B['duree']},", "\tlignes = {"]
out += [f'\t\t{{"{l["qui"]}", {l["debut"]}, {l["fin"]}}}, -- {l["ligne"] + 1}. {l["texte"][:60]}' for l in L]
out += ["\t},", "\tbouche = {"]
for q, ss in segs.items():
    out.append(f"\t\t{q} = {{" + ", ".join(f'{{{a}, "{s}"}}' for a, s in ss) + "},")
out += ["\t},", "}"]
(d / "Donnees.lua").write_text("\n".join(out) + "\n")
print((d / "Donnees.lua").read_text())
