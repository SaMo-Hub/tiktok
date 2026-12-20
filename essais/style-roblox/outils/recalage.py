"""Recalage d'un épisode sur une nouvelle voix du même texte (ou presque) : correspondance temps ancien → temps nouveau.
python3 outils/recalage.py episodes/<dossier> [--musique]
Lit lignes-v3.json + mots-v3.json (ancienne voix, sur laquelle les plans et la musique ont été écrits) et lignes.json +
mots.json (nouvelle voix). Repères : début et fin de chaque ligne commune, plus le début de chaque mot qui suit une
ponctuation. Écrit recalage.json {"ancien": [...], "nouveau": [...]} (interpolation linéaire entre repères, pente 1 hors
bornes ; lu par le .tsx de l'épisode). --musique : recale aussi la feuille v3-edge/musique.json → musique.json.
Une ligne dont le texte a changé ne garde que ses bornes ; les lignes en plus ou en moins ne donnent aucun repère."""
import json, sys
from pathlib import Path
d = Path(sys.argv[1])
la, lb = json.load(open(d / "lignes-v3.json")), json.load(open(d / "lignes.json"))
ma, mb = json.load(open(d / "mots-v3.json")), json.load(open(d / "mots.json"))
pa, pb = [0.0], [0.0]
for i in range(min(len(la), len(lb))):
    A, B = la[i], lb[i]
    if A["texte"] != B["texte"] or A["qui"] != B["qui"]:
        break   # tout ce qui suit une ligne réécrite se recale à la main
    pa.append(A["debut"]); pb.append(B["debut"])
    wa = [m for m in ma["mots"] if m["ligne"] == i]; wb = [m for m in mb["mots"] if m["ligne"] == i]
    # repère au début de chaque mot qui suit une ponctuation (début de phrase ou de membre de phrase) : les événements
    # tombent dessus ; pas de repère à chaque mot (pentes de 0,4 à 5 entre deux mots : mouvements saccadés)
    toks = [w for w in A["texte"].split() if any(c.isalnum() for c in w)]
    if len(wa) == len(wb) == len(toks):
        for j in range(1, len(toks)):
            if toks[j - 1][-1] in ",.;:!?…":
                pa.append(wa[j]["debut"]); pb.append(wb[j]["debut"])
    else:
        print("ligne", i, ": mots non appariés", len(wa), len(wb), len(toks))
    pa.append(A["fin"]); pb.append(B["fin"])
# garder une suite strictement croissante des deux côtés
qa, qb = [pa[0]], [pb[0]]
for x, y in zip(pa[1:], pb[1:]):
    if x > qa[-1] + 1e-4 and y > qb[-1] + 1e-4:
        qa.append(round(x, 3)); qb.append(round(y, 3))
json.dump({"ancien": qa, "nouveau": qb, "lignes_calees": i + 1 if A["texte"] == B["texte"] else i}, open(d / "recalage.json", "w"))
def f(t):
    if t <= qa[0]: return t
    for k in range(len(qa) - 1):
        if qa[k] <= t <= qa[k + 1]:
            return round(qb[k] + (t - qa[k]) / (qa[k + 1] - qa[k]) * (qb[k + 1] - qb[k]), 3)
    return round(t - qa[-1] + qb[-1], 3)
print(f"{len(qa)} repères, jusqu'à {qa[-1]} → {qb[-1]}")
if "--musique" in sys.argv:
    m = json.load(open(d / "v3-edge/musique.json"))
    m["duree_s"] = round(f(m["duree_s"]), 2)
    for s in m.get("sections", []): s["debut_s"], s["fin_s"] = f(s["debut_s"]), f(s["fin_s"])
    for e in m.get("evenements", []):
        e["t_s"] = f(e["t_s"])
        if "reprise_s" in e: e["reprise_s"] = f(e["reprise_s"])
    for b in m.get("bruitages", []): b["t_s"] = f(b["t_s"])
    json.dump(m, open(d / "musique.json", "w"), ensure_ascii=False, indent=1)
    print("musique recalée, durée", m["duree_s"])
