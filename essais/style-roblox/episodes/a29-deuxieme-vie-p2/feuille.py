"""Feuille de sons de a29 (« La deuxième vie » partie 2) : pas de musique (ajoutée dans TikTok), bruitages seuls sous la voix, aucun rire.
Usage : python3 episodes/a29-deuxieme-vie-p2/feuille.py puis ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a29-deuxieme-vie-p2"""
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
B = [
    b(0.0, "ombre", duree_s=2.2, gain_db=-16), b(M(0, "roi") - 0.05, "ding", hz=1568, gain_db=-12), b(M(0, "tué") - 0.05, "forge", gain_db=-8), b(M(0, "tué"), "impact", gain_db=-8),
    b(M(0, "réveillé") - 0.1, "whoosh", gain_db=-9), b(M(0, "trois"), "ding", hz=1175, gain_db=-16),
    b(L(1), "foule", variante="murmure", duree_s=2.4, gain_db=-21), b(L(2), "whoosh", gain_db=-16), b(L(2) + 0.1, "clochettes", gain_db=-24),
    b(M(3, "envie"), "ombre", duree_s=1.4, gain_db=-18), b(M(3, "devant"), "foule", variante="murmure", duree_s=1.6, gain_db=-20),
    b(M(5, "Et") + 0.25, "whoosh", gain_db=-12),
    b(L(6), "ombre", duree_s=2.4, gain_db=-20), b(L(6) + 0.2, "clochettes", gain_db=-24),
    b(M(7, "Moi"), "ding", hz=1760, gain_db=-10),
] + [b(M(7, "Moi") + 0.2 + 0.2 * i, "clochettes", gain_db=-22 + i) for i in range(7)] + [
    b(L(8), "ombre", duree_s=2.6, gain_db=-14), b(M(8, "royaume") - 0.1, "forge", gain_db=-10), b(M(8, "royaume"), "ombre", duree_s=1.6, gain_db=-10),
    b(L(11), "clochettes", gain_db=-24), b(M(11, "jamais"), "ombre", duree_s=1.2, gain_db=-18),
    b(L(12) + 1.2, "whoosh", gain_db=-14),
    b(L(13), "ombre", duree_s=3.4, gain_db=-13), b(M(13, "Bête") - 0.1, "impact", gain_db=-5), b(M(13, "Bête"), "ombre", duree_s=2.2, gain_db=-8),
    b(M(14, "Avec") - 0.15, "whoosh", gain_db=-10), b(M(14, "épée"), "verre", gain_db=-10),
    b(L(15), "ombre", duree_s=2.0, gain_db=-21), b(M(15, "Dans") + 0.1, "bois", gain_db=-16),
    b(L(16) + 0.15, "bois", gain_db=-13), b(L(16) + 0.7, "bois", gain_db=-13), b(M(16, "soupe"), "verre", gain_db=-14),
    b(M(17, "échangée") - 0.1, "whoosh", gain_db=-14), b(M(17, "louche") + 0.1, "verre", gain_db=-10), b(M(17, "ravi"), "ding", hz=2349, gain_db=-14),
    b(L(18) + 0.2, "ombre", duree_s=3.5, gain_db=-20),
] + [b(L(18) + 0.6 + 0.8 * i, "whoosh", gain_db=-12) for i in range(4)] + [
    b(L(19) + 0.5, "chute", gain_db=-9), b(M(19, "tombé") + 0.35, "impact", gain_db=-11), b(M(19, "trois") + 0.4, "chute", gain_db=-8),
    b(L(20), "ombre", duree_s=1.0, gain_db=-22),
] + [x for i, tc in enumerate([1.1, 1.65, 2.2]) for x in (b(L(20) + tc - 0.15, "whoosh", gain_db=-10), b(L(20) + tc + 0.05, "clochettes", gain_db=-15))] + [
    b(M(21, "redessinait"), "gratte", gain_db=-12),
    b(L(24), "ombre", duree_s=3.2, gain_db=-17), b(M(24, "charbon"), "gratte", gain_db=-9), b(M(24, "charbon") + 0.5, "gratte", gain_db=-10),
    b(L(25), "gratte", gain_db=-12), b(M(25, "trône"), "gratte", gain_db=-12), b(M(25, "Aurel") - 0.1, "whoosh", gain_db=-14), b(M(25, "Aurel") + 0.5, "gratte", gain_db=-12),
    b(L(26), "ombre", duree_s=4.0, gain_db=-16), b(M(26, "Elle"), "ding", hz=988, gain_db=-17),
    b(M(27, "Une") - 0.2, "ombre", duree_s=2.4, gain_db=-8), b(M(27, "Une"), "ding", hz=1046, gain_db=-16),
    b(L(28), "papier", variante="feuille", gain_db=-14), b(M(28, "Et"), "gratte", gain_db=-11), b(M(28, "Et") + 0.5, "gratte", gain_db=-11),
    b(L(29), "ombre", duree_s=3.8, gain_db=-13), b(M(29, "rouge") - 0.05, "gong", gain_db=-8), b(M(29, "rouge"), "ombre", duree_s=3.0, gain_db=-8), b(M(29, "nuit") - 0.12, "forge", gain_db=-12),
    b(L(30) - 0.05, "impact", gain_db=-8), b(L(30), "gong", gain_db=-10), b(L(30) + 0.1, "ombre", duree_s=1.6, gain_db=-9),
]
m = {"duree_s": FIN, "tonalite": "ré mineur", "tempo": 96, "graine": 29, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
