"""Feuille de sons de a23 : pas de musique (une seule section « silence »), bruitages seuls sous la voix.
Usage : python3 episodes/a23-flamme-blanche-p2/feuille.py puis ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a23-flamme-blanche-p2"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
A22 = "episodes/a22-flamme-blanche"
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
FIN = round(LG[-1]["fin"] + 0.3, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
SAUTS = [M(11, "sautais") - 0.05, M(11, "lanterne") + 0.1, M(11, "lanterne", 0, 1) + 0.12, M(11, "vite") - 0.15, M(11, "éclair") - 0.25]
T_CLAQUE = M(4, "ouvert") - 0.04; T_JET = M(1, "jeté") - 0.07; T_MUR = L(13) - 0.02; T_MAIN = M(13, "ombre") - 0.25
B = [
    b(0.3, "pop", gain_db=-8), b(0.5, "ding", hz=1568, gain_db=-8),
    b(M(0, "monde") - 0.05, "whoosh", gain_db=-8), b(M(0, "monde") + 0.2, "papier", variante="feuille", gain_db=-14),
    b(M(0, "jamais") - 0.05, "pluie", duree_s=0.8, gain_db=-8),
    b(M(0, "lumière") - 0.2, "whoosh", sens="gauche", gain_db=-8),
    b(L(1) - 0.1, "extinction", gain_db=-8), b(T_JET - 0.15, "pluie", duree_s=2.4, gain_db=-9), b(T_JET - 0.05, "whoosh", sens="droite", gain_db=0), b(T_JET + 0.5, "chute", gain_db=2),
    b(L(2) - 0.05, "raclement", duree_s=2.0, gain_db=-8), b(M(2, "cherchent"), "papier", variante="feuille", gain_db=-8),
    b(L(3), "whoosh", gain_db=-8), b(L(3) + 0.3, "whoosh", sens="droite", gain_db=-8),
    b(L(4) + 0.5, "toux", n=4, gain_db=-3),
    b(T_CLAQUE, "impact", gain_db=0), b(T_CLAQUE - 0.02, "grincement", gain_db=-10),
    b(L(5) + 0.1, "papier", variante="feuille", gain_db=-8), b(M(5, "tournoi"), "papier", variante="feuille", gain_db=-8),
    b(L(7) - 0.05, "ombre", duree_s=1.2, gain_db=-12),
    b(L(8) + 0.2, "papier", variante="froisse", gain_db=-10),
    b(M(9, "brûlé") - 0.05, "foudre", duree_s=0.4, gain_db=-3), b(M(9, "brûlé") - 0.04, "impact", gain_db=-6),
    # épée de lumière (17/12/2026) : naissance à T_LAME (« Une »), coup à T_COUPE (après « lame ») — mêmes temps que PrixOmbre.tsx
    b(M(10, "Une") - 0.1, "ding", hz=2093, gain_db=-4), b(M(10, "Une") - 0.1, "foudre", duree_s=0.25, gain_db=-10),
    b(M(10, "lame") + 0.14 - 0.1, "whoosh", gain_db=1), b(M(10, "lame") + 0.14, "impact", gain_db=-6),
    *[b(s, "whoosh", gain_db=-2, sens="gauche" if i % 2 else "droite") for i, s in enumerate(SAUTS)],
    *[b(s + 0.04, "foudre", duree_s=0.25, gain_db=-7) for s in SAUTS],
    b(L(12) + 0.2, "ombre", duree_s=2.2, gain_db=-9),
    b(T_MUR, "roche", duree_s=1.4, gain_db=-1), b(T_MUR + 0.9, "impact", gain_db=-3),
    b(T_MAIN, "ombre", duree_s=1.2, gain_db=-2), b(T_MAIN + 0.1, "roche", duree_s=0.5, gain_db=-6),
    b(L(14) - 0.2, "ombre", duree_s=2.8, gain_db=-3),
    b(L(15) - 0.1, "extinction", gain_db=-3),
    b(L(16), "foule", variante="murmure", duree_s=2.4, gain_db=-8),
    b(M(18, "étincelle"), "ding", hz=2637, gain_db=-8),
    b(L(19) + 0.05, "fichier", fichier=f"{A22}/rires-foule-v10-a.wav", duree_s=1.8, gain_db=-2),
    b(M(19, "rire") - 0.2, "fichier", fichier=f"{A22}/rires-village-v10.wav", duree_s=0.9, gain_db=-8),
    b(L(20) + 0.55, "papier", variante="feuille", gain_db=-14),
    b(L(20) + 1.7, "fichier", fichier=f"{A22}/rire-come-v10.wav", duree_s=1.0, gain_db=-2),
    b(L(21) + 0.2, "raclement", duree_s=1.8, gain_db=-12),
    b(M(23, "glissée") - 0.2, "ombre", duree_s=1.6, gain_db=-4),
    b(M(24, "rien") + 0.02, "ding", hz=2093, gain_db=-6), b(M(24, "rien"), "ombre", duree_s=0.8, gain_db=-4),
    b(L(25), "toux", n=5, gain_db=-1), b(L(25) + 0.1, "ombre", duree_s=1.6, gain_db=-12),
    b(L(26), "ombre", duree_s=1.0, gain_db=-8),
    b(L(27) + 0.1, "ombre", duree_s=2.6, gain_db=-4), b(M(27, "fenêtre"), "whoosh", gain_db=-4),
    b(M(27, "toits"), "whoosh", sens="gauche", gain_db=-4), b(M(27, "couchée") - 0.2, "ombre", duree_s=1.2, gain_db=-5),
    b(L(29) + 0.2, "ding", hz=1760, gain_db=-12), b(M(29, "oiseau"), "papier", variante="feuille", gain_db=-14),
    b(M(31, "d'ombre") - 0.1, "extinction", gain_db=-4), b(M(31, "d'ombre"), "ombre", duree_s=2.0, gain_db=-8),
    b(L(32) - 0.3, "ombre", duree_s=1.8, gain_db=-2), b(FIN - 0.4, "impact", gain_db=-3),
]
m = {"duree_s": FIN, "tonalite": "mi mineur", "tempo": 96, "graine": 23, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
