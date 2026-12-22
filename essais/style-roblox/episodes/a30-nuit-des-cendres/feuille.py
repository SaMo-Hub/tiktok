"""Feuille de sons de a30 (« La deuxième vie » partie 3, La nuit des cendres) : bruitages seuls sous la voix (la musique originale est
mixée à part par musique_dv3.py), aucun rire. Usage : python3 episodes/a30-nuit-des-cendres/feuille.py puis
../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a30-nuit-des-cendres"""
import json, os, re, unicodedata
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def norm(s): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and norm(q["mot"]) == norm(m)]
    if len(w) <= n: return round(L(i, 0.5) + k * 0.2, 3)
    w = w[n]; return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
FIN = round(LG[-1]["fin"] + 0.35, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
T_SIL0 = LG[16]["fin"] + 0.05
B = [
    # ouverture (v4) : rugissement, flanc (« on »), Kael (« Moi »), séquence grise (souvenir : sons assourdis), Lina
    b(0.0, "ombre", duree_s=2.6, gain_db=-8), b(0.0, "impact", gain_db=-5), b(0.02, "forge", gain_db=-8), b(0.1, "whoosh", gain_db=-12),
    b(M(0, "on") - 0.05, "forge", gain_db=-11), b(M(0, "on") + 0.4, "ombre", duree_s=1.4, gain_db=-17),
    b(M(0, "Moi") - 0.05, "whoosh", gain_db=-16), b(M(0, "deuxième"), "ding", hz=1319, gain_db=-20),
    b(M(0, "Dans", n=1) - 0.05, "ombre", duree_s=1.6, gain_db=-22),
    b(M(0, "la", n=1) - 0.05, "whoosh", gain_db=-16), b(M(0, "la", n=1), "forge", gain_db=-13), b(M(0, "brûlé") - 0.05, "forge", gain_db=-11),
    b(M(0, "ma", n=1), "ding", hz=988, gain_db=-22),
    # 1a : la Bête en avance, 1b : « À cause de moi »
    b(L(1) - 0.04, "ombre", duree_s=2.0, gain_db=-13), b(M(1, "À") - 0.1, "whoosh", gain_db=-14), b(M(1, "À"), "impact", gain_db=-14),
    # minuit : les cloches (plan 2a : un coup sur « minuit », « cloches », « sonné »)
    b(M(2, "minuit"), "gong", gain_db=-9), b(M(2, "cloches"), "gong", gain_db=-5), b(M(2, "sonné"), "gong", gain_db=-6), b(M(2, "sonné") + 0.55, "gong", gain_db=-10),
    b(M(2, "Le") - 0.1, "ombre", duree_s=2.6, gain_db=-12), b(M(2, "Le"), "forge", gain_db=-14),
    # première vie : presque rien
    b(L(3), "extinction", gain_db=-20),
    b(L(4) - 0.04, "impact", gain_db=-10), b(L(4) - 0.04, "forge", gain_db=-10), b(L(4), "whoosh", gain_db=-10),
    # la Bête entre
    b(L(5), "ombre", duree_s=3.0, gain_db=-12), b(M(5, "pas"), "impact", gain_db=-4), b(M(5, "pas"), "tremble", duree_s=1.0, gain_db=-12),
    b(M(5, "mettait"), "forge", gain_db=-9),
    b(L(6), "whoosh", gain_db=-12), b(L(6) + 0.4, "bois", gain_db=-18), b(M(6, "Les", n=1) - 0.1, "whoosh", gain_db=-12), b(M(6, "Les", n=1) + 0.6, "ding", hz=1319, gain_db=-14),
    # le puits
    b(L(7), "whoosh", gain_db=-14), b(M(7, "Dans"), "bois", gain_db=-12), b(M(7, "Dans") + 0.45, "bois", gain_db=-14), b(M(7, "seau") - 0.1, "eau", duree_s=1.2, gain_db=-20),
    b(L(9) + 0.3, "ding", hz=2093, gain_db=-22), b(L(10) + 0.7, "whoosh", gain_db=-14),
    # le point faible, les sauts
    b(L(11), "ombre", duree_s=2.0, gain_db=-16), b(M(11, "cent"), "forge", gain_db=-7), b(M(11, "cent") + 0.4, "chute", gain_db=-10),
    b(L(12), "whoosh", gain_db=-14), b(M(12, "Une"), "ding", hz=1568, gain_db=-13),
    b(L(13), "whoosh", gain_db=-12), b(M(13, "Premier"), "whoosh", gain_db=-10), b(M(13, "trop") + 0.35, "chute", gain_db=-9),
    b(M(13, "queue") - 0.08, "whoosh", gain_db=-6), b(M(13, "mur") + 0.1, "impact", gain_db=-4), b(M(13, "mur") + 0.1, "bois", gain_db=-10),
    b(L(14), "whoosh", gain_db=-12), b(M(14, "je"), "prise", gain_db=-8), b(M(14, "Ma"), "forge", gain_db=-11), b(M(14, "Ma"), "whoosh", gain_db=-12),
    b(L(15), "whoosh", gain_db=-12), b(M(15, "pendant"), "ombre", duree_s=2.0, gain_db=-11),
    # le coup
    b(L(16), "whoosh", gain_db=-14), b(M(16, "L'épée") + 0.1, "ding", hz=2349, gain_db=-10),
    b(M(16, "garde") - 0.02, "impact", gain_db=-3), b(M(16, "garde"), "ding", hz=1760, gain_db=-8), b(M(16, "garde") + 0.1, "extinction", gain_db=-6),
    # chute de la Bête, silence presque total pour « Encore toi »
    b(T_SIL0 + 0.78, "impact", gain_db=-2), b(T_SIL0 + 0.8, "ombre", duree_s=3.4, gain_db=-8), b(M(17, "Tout"), "tremble", duree_s=1.8, gain_db=-9), b(M(17, "Tout") + 0.2, "roche", gain_db=-12),
    b(L(19) - 0.05, "ombre", duree_s=1.8, gain_db=-28), b(M(21, "éteint") - 0.1, "extinction", gain_db=-12),
    # Lina
    b(L(22), "whoosh", gain_db=-14),
] + [b(M(22, "J'ai", n=1) + 0.35 * i, "bois", gain_db=-14) for i in range(4)] + [
    b(M(22, "remonté"), "eau", duree_s=1.4, gain_db=-14), b(M(23, "Trempée") - 0.2, "eau", duree_s=1.0, gain_db=-12),
    b(M(23, "grenouille") + 0.15, "boing", hz=170, gain_db=-16), b(M(23, "Vivante"), "ding", hz=1319, gain_db=-16),
    b(L(24, 1) - 0.25, "boing", hz=210, gain_db=-14),
    b(L(25) + 0.4, "prise", gain_db=-12), b(L(26) + 0.3, "ding", hz=988, gain_db=-18),
    # Aurel
    b(L(27), "whoosh", gain_db=-10), b(M(27, "Il", n=1), "ombre", duree_s=1.8, gain_db=-20),
    b(L(28), "ombre", duree_s=2.4, gain_db=-14), b(L(28) + 0.6, "ding", hz=880, gain_db=-20), b(L(29), "ombre", duree_s=2.0, gain_db=-16),
    b(L(30) - 0.05, "impact", gain_db=-8), b(L(30), "gong", gain_db=-10), b(L(30) + 0.1, "ombre", duree_s=1.6, gain_db=-12),
]
# feu qui crépite en fond pendant le village (hors mine, puits, silence)
fond = [t / 10 for t in range(0, int(L(17) * 10), 15)]
for t in fond:
    if M(0, "ma", n=1) <= t < L(1) or L(3) - 0.1 <= t < L(4) - 0.1 or L(7) + 1.0 <= t < L(11) or T_SIL0 - 0.3 <= t:
        continue
    B.append(b(t, "forge", gain_db=-27))
B.sort(key=lambda e: e["t_s"])
m = {"duree_s": FIN, "tonalite": "ré mineur", "tempo": 92, "graine": 30, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
