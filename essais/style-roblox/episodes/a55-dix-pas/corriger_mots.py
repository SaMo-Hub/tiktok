"""À lancer après outils/voix_episode.py : remet dans mots.json et words.json le mot écrit du script.
« prononcer » {"T'en": "Tant", "as": "a"} (réplique de Timo, ligne 27) est inversé globalement par voix_episode.py :
tous les « a » des autres lignes devenaient « as » dans les sous-titres. Ici, chaque mot reprend sa graphie du script, par position."""
import json, os
ICI = os.path.dirname(os.path.abspath(__file__))
P = ",.;:!?…«»"
lignes = [l[1] for l in json.load(open(os.path.join(ICI, "script.json")))["lignes"]]
mj = json.load(open(os.path.join(ICI, "mots.json")))
n = 0
for i, t in enumerate(lignes):
    ecrits = [w.strip(P) for w in t.split() if w.strip(P)]
    mots = [w for w in mj["mots"] if w["ligne"] == i]
    if len(ecrits) != len(mots):
        print(f"ligne {i} : {len(ecrits)} mots écrits, {len(mots)} minutés, laissée telle quelle"); continue
    for w, e in zip(mots, ecrits):
        if w["mot"] != e: w["mot"] = e; n += 1
json.dump(mj, open(os.path.join(ICI, "mots.json"), "w"), ensure_ascii=False, indent=1)
wj = json.load(open(os.path.join(ICI, "words.json")))
flat = [w for w in mj["mots"]]
if len(wj) == len(flat):
    for a, b in zip(wj, flat): a["word"] = b["mot"]
    json.dump(wj, open(os.path.join(ICI, "words.json"), "w"), ensure_ascii=False, indent=1)
print(f"{n} mots corrigés")
