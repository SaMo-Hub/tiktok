"""Feuille de sons de « La boule à neige » partie 1 (v06, 18/12/2026) : pas de musique, bruitages seuls sous la voix (voir bruitages-liste.md).
Usage : python3 episodes/v06-boule-neige-p1/feuille.py puis ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/v06-boule-neige-p1
Temps : mêmes repères que src/t4/BouleP1.tsx (T_FIGE, T_NOIR, FIN, secousses)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
T_NOIR = round(LG[24]["fin"] + 1.7, 3); FIN = round(T_NOIR + 0.45, 3); TOTAL = round(FIN + 81 / 30, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
def secousse(t0, long=2.4):
    return [b(t0, "tremble", duree_s=long, gain_db=-8), b(t0 + 0.05, "impact", gain_db=-9), b(t0 + 0.2, "ding", hz=2349, gain_db=-17),
            b(t0 + 0.6, "ding", hz=3136, gain_db=-19), b(t0 + 1.0, "clochettes", n=8, duree_s=1.0, gain_db=-17), b(t0 + 1.5, "ding", hz=2093, gain_db=-20)]
def carillon(t0, n=3): return [b(t0 + 0.55 * k, "ding", hz=392 if k % 2 == 0 else 330, gain_db=-8) for k in range(n)]
B = [
    b(0.0, "neige", n=5, pas_s=0.4, gain_db=-24),
    b(M(0, "boule") - 0.05, "whoosh", duree_s=0.9, gain_db=-12), b(M(0, "neige") + 0.02, "ding", hz=1568, gain_db=-17),
    b(M(1, "neige"), "neige", n=3, pas_s=0.45, gain_db=-18), b(M(1, "livre") - 0.2, "papier", variante="feuille", gain_db=-12),
    *carillon(M(2, "dix-huit") - 0.1), b(M(2, "quelqu'un") - 0.2, "prise", gain_db=-10),
    *secousse(M(2, "secoue") - 0.1),
    b(M(3, "visse"), "raclement", duree_s=0.5, gain_db=-13), *[b(M(3, "croissants") + 0.14 * k, "clic", gain_db=-10) for k in range(5)],
    b(M(3, "statue") - 0.1, "clic", gain_db=-9), *[b(M(3, "statue") + 0.1 + 0.2 * k, "ding", hz=1760 + 120 * (k % 3), gain_db=-18) for k in range(4)],
    b(M(3, "soupe") + 0.1, "pop", hauteur=0.7, gain_db=-8), b(M(3, "plafond") + 0.1, "pop", hauteur=0.5, gain_db=-9),
    b(M(4, "Noël"), "clochettes", n=10, duree_s=1.0, gain_db=-17),
    b(M(5, "cheminée"), "vapeur", duree_s=1.3, gain_db=-22), b(M(5, "boule") - 0.05, "ding", hz=2093, gain_db=-17),
    b(M(6, "écharpe") - 0.2, "grincement", duree_s=0.6, gain_db=-14), b(M(6, "écharpe") + 0.15, "papier", variante="froisse", gain_db=-14),
    b(M(6, "même"), "pop", hauteur=1.3, gain_db=-9), b(M(6, "même") + 0.2, "boing", gain_db=-14),
    *[b(M(7, "m'attache") - 0.5 + 0.11 * k, "clic", gain_db=-11) for k in range(5)], b(M(7, "long") - 0.1, "coulisse", variante="descend", gain_db=-16),
    *secousse(M(8, "secoue") - 0.1, 2.0), b(M(8, "vole"), "whoosh", duree_s=1.1, gain_db=-8), b(M(8, "Contre") + 0.15, "impact", gain_db=-12),
    b(L(9), "ding", hz=1760, gain_db=-20), b(M(9, "cheminée") - 0.1, "foule", variante="murmure", gain_db=-24), b(M(9, "vraie"), "ding", hz=1047, gain_db=-16),
    b(M(10, "existe") + 0.1, "ding", hz=1568, gain_db=-16),
    b(M(11, "lettre") - 0.2, "papier", variante="feuille", gain_db=-11),
    b(M(12, "patte"), "tampon", gain_db=-8), *[b(M(12, "signé") + 0.2 * k, "gratte", gain_db=-14) for k in range(3)],
    *[b(M(12, "pages", 0.4) + 0.2 * k, "tampon", gain_db=-9) for k in range(3)],
    b(M(13, "verre") - 0.1, "ding", hz=1568, gain_db=-14), b(M(13, "pieds"), "impact", gain_db=-16),
    b(M(14, "fissure") - 0.15, "vapeur", duree_s=1.0, gain_db=-26), b(M(14, "fissure"), "ding", hz=2637, gain_db=-17), b(M(14, "vient") + 0.05, "ding", hz=392, gain_db=-14),
    *carillon(M(15, "dix-huit") + 0.35, 1), b(M(15, "moins"), "tictac", gain_db=-14), b(M(15, "dents") - 0.55, "papier", variante="froisse", duree_s=0.5, gain_db=-12),
    *secousse(M(16, "secoué") - 0.1, 2.2), b(M(16, "volé") - 0.1, "whoosh", duree_s=1.1, gain_db=-8),
    b(M(17, "poussé"), "papier", variante="froisse", duree_s=0.5, gain_db=-11), b(M(17, "passée") - 0.05, "pop", hauteur=1.4, gain_db=-9), b(M(17, "passée") + 0.9, "pop", hauteur=0.6, gain_db=-13),
    b(L(18), "foule", variante="acclamation", gain_db=-16),
    b(M(19, "Rien"), "ding", hz=392, gain_db=-17),
    *carillon(M(20, "dix-huit") - 0.1, 1), b(M(20, "personne"), "tictac", gain_db=-10), b(M(20, "Pour") - 0.1, "tictac", gain_db=-10),
    b(M(21, "lumière") - 0.1, "clic", gain_db=-9), b(M(21, "lumière"), "ding", hz=1175, gain_db=-17), b(M(21, "allumée"), "clochettes", n=6, duree_s=1.4, gain_db=-18),
    b(M(22, "papier") - 0.05, "papier", variante="feuille", gain_db=-9), b(M(22, "papier") + 0.1, "impact", gain_db=-16),
    b(M(23, "mots"), "ding", hz=330, gain_db=-17),
    b(T_NOIR, "impact", gain_db=-5),
    b(FIN + 0.1, "ding", hz=1318, gain_db=-8), b(FIN + 0.1, "ding", hz=1975, gain_db=-14),
]
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 1220, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": sorted(B, key=lambda x: x["t_s"])}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL)
