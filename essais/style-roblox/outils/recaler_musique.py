"""Recale une feuille de musique (musique.json) écrite pour une ancienne voix sur une nouvelle voix du même texte :
les temps sont transformés phrase par phrase (interpolation linéaire entre débuts et fins de répliques).
python3 outils/recaler_musique.py ancien_episode nouvel_episode"""
import json, sys
A, B = sys.argv[1], sys.argv[2]
la, lb = json.load(open(f"{A}/lignes.json")), json.load(open(f"{B}/lignes.json"))
assert len(la) == len(lb), "nombre de répliques différent"
pa = [0.0] + [x for l in la for x in (l["debut"], l["fin"])]
pb = [0.0] + [x for l in lb for x in (l["debut"], l["fin"])]
da, db = json.load(open(f"{A}/mots.json"))["duree"], json.load(open(f"{B}/mots.json"))["duree"]
pa.append(da + 0.4); pb.append(db + 0.4)
def f(t):
    for i in range(len(pa) - 1):
        if pa[i] <= t <= pa[i + 1]:
            k = (t - pa[i]) / max(1e-6, pa[i + 1] - pa[i]); return round(pb[i] + k * (pb[i + 1] - pb[i]), 3)
    return round(t - pa[-1] + pb[-1], 3)
m = json.load(open(f"{A}/musique.json"))
m["duree_s"] = round(db + 0.4, 2)
for s in m.get("sections", []): s["debut_s"], s["fin_s"] = f(s["debut_s"]), f(s["fin_s"])
for e in m.get("evenements", []):
    e["t_s"] = f(e["t_s"])
    if "reprise_s" in e: e["reprise_s"] = f(e["reprise_s"])
for b in m.get("bruitages", []): b["t_s"] = f(b["t_s"])
json.dump(m, open(f"{B}/musique.json", "w"), ensure_ascii=False, indent=1)
print("recalé :", len(m.get("sections", [])), "sections,", len(m.get("bruitages", [])), "bruitages, durée", m["duree_s"])
