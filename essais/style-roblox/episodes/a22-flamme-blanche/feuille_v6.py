"""Feuille de musique v6 de a22 (musique.json) écrite depuis les temps de la voix (lignes.json / mots.json) :
relancer après toute nouvelle voix, puis outils/musique/compose.py. Usage : python3 episodes/a22-flamme-blanche/feuille_v6.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
FIN = round(LG[-1]["fin"] + 0.3, 3)
T_NOIR = M(33, "tournoi", 0.6)
sec = lambda a, b, amb, **o: {"debut_s": a, "fin_s": b, "ambiance": amb, **o}
S = [
    sec(0, L(4, 1), "tension"),
    sec(L(4, 1), L(5), "silence"),
    sec(L(5), L(8), "calme", cale=False),
    sec(L(8), M(11, "Sa"), "mystere", cale=False),
    sec(M(11, "Sa"), L(14), "revelation", cale=False),
    sec(L(14), L(16), "mystere", niveau_db=-6, melodie=False, cale=False),
    sec(L(16), L(17), "silence"),
    sec(L(17), L(18), "tension", niveau_db=-4, cale=False),
    sec(L(18), M(20, "sous"), "tension", niveau_db=0, cale=False),
    sec(M(20, "sous"), L(21), "silence"),
    sec(L(21), L(23), "mystere", niveau_db=1, cale=False),
    sec(L(23), L(25), "mystere", niveau_db=2, cale=False),
    sec(L(25), L(26), "calme", niveau_db=-3, cale=False),
    sec(L(26), L(27), "revelation", niveau_db=2, cale=False),
    sec(L(27), L(29), "tension", niveau_db=0, cale=False),
    sec(L(29), L(30), "tension", niveau_db=2, cale=False),
    sec(L(30), T_NOIR, "tension", niveau_db=4, melodie=False, cale=False),
    sec(T_NOIR, FIN, "silence"),
]
E_ = [
    {"t_s": M(1, "s'allume"), "type": "stab"},
    {"t_s": M(11, "Sa") - 0.06, "type": "montee", "duree_s": 1.0, "accent": True, "cale": False},
    {"t_s": L(16), "type": "stop", "reprise_s": L(17)},
    {"t_s": M(20, "sous"), "type": "stop", "reprise_s": L(21)},
    {"t_s": M(21, "ombre"), "type": "stab", "force": 0.7},
    {"t_s": M(22, "yeux"), "type": "stab", "force": 0.8},
    {"t_s": M(24, "plus", 0, 0) - 0.2, "type": "montee", "duree_s": 1.4, "accent": True, "cale": False},
    {"t_s": M(27, "coup"), "type": "stab", "force": 0.9},
    {"t_s": M(29, "ombre"), "type": "stab", "force": 0.8},
    {"t_s": T_NOIR - 2.0, "type": "montee", "duree_s": 2.0, "accent": False, "cale": False},
    {"t_s": T_NOIR, "type": "stop"},
]
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
TPRISE = M(18, "attrapé") - 0.02; TJET = M(20, "jeté") - 0.06; TSOL = TJET + 0.5
B = [
    b(M(1, "s'allume"), "impact", gain_db=-2), b(M(1, "s'allume") + 0.03, "whoosh", sens="droite"),
    b(M(2, "Rouge"), "whoosh", sens="gauche", gain_db=2), b(M(2, "Bleu"), "whoosh", sens="droite"),
    b(M(2, "Vert"), "impact", gain_db=-3), b(M(3, "blanc"), "ding", hz=1760, gain_db=-8),
    b(M(3, "tout") , "pop", gain_db=-10),
    # v6 : la ville au travail (forge, eau, mur, foudre, lanterne), rue animée dessous
    b(M(2, "le") - 0.05, "rue", duree_s=L(4) - M(2, "le"), gain_db=-4),
    b(M(2, "feu") - 0.05, "forge", gain_db=1), b(M(2, "l'eau") - 0.05, "eau", duree_s=0.5, gain_db=0),
    b(M(2, "terre") - 0.12, "roche", duree_s=0.8, gain_db=1), b(M(2, "la", 0, 1) - 0.06, "foudre", duree_s=0.5, gain_db=0),
    b(M(3, "lumière") + 0.06, "ding", hz=1568, gain_db=-8), b(M(3, "lumière") + 0.3, "pop", gain_db=-12),
    b(M(4, "tu") - 0.05, "raclement", duree_s=1.0, gain_db=-12),
    b(M(4, "Pour") + 0.3, "whoosh", gain_db=-12), b(L(5) - 0.05, "impact", gain_db=-2),
    b(M(6, "danser"), "papier", variante="feuille", gain_db=-10), b(M(6, "ombres"), "ombre", duree_s=1.6, gain_db=-10),
    b(L(9) - 0.1, "whoosh", gain_db=2), b(L(9) + 0.15, "eau", duree_s=1.4, gain_db=-2), b(M(9, "vitraux"), "impact", gain_db=-4),
    b(M(10, "fendu") - 0.12, "impact"), b(M(10, "fendu") - 0.1, "roche", duree_s=0.9, gain_db=-2), b(M(10, "sol"), "impact", gain_db=-6),
    b(M(11, "Sa"), "impact"), b(M(11, "Sa"), "forge", gain_db=-4), b(M(11, "Sa") + 0.05, "whoosh", sens="gauche", gain_db=2),
    b(L(12) + 0.1, "foule", variante="acclamation", duree_s=1.6),
    b(M(13, "le") , "impact", gain_db=-8),
    b(L(16) + 0.05, "ombre", duree_s=2.2, gain_db=-4), b(M(16, "sombre"), "extinction", gain_db=-10),
    b(L(17) - 0.1, "foule", variante="oh", duree_s=0.9, gain_db=-4),
    b(L(18) - 0.25, "raclement", duree_s=0.5, gain_db=-4),
    b(TPRISE, "prise", gain_db=2), b(TPRISE + 0.02, "impact", gain_db=-10),
    b(M(19, "Même") + 0.1, "foule", variante="rires", duree_s=2.4),
    b(L(20), "raclement", duree_s=1.7, gain_db=0), b(L(20) + 0.2, "foule", variante="rires", duree_s=1.6, gain_db=-3),
    b(TJET - 0.05, "whoosh", sens="droite", gain_db=3), b(TJET - 0.1, "pluie", duree_s=LG[21]["debut"] - TJET + 0.7, gain_db=2),
    b(TSOL, "chute", gain_db=3),
    b(M(20, "pluie") + 0.35, "grincement", gain_db=-6), b(L(21) - 0.1, "impact", gain_db=-8),
    b(L(21) + 0.05, "foule", variante="rires", duree_s=1.0, gain_db=-6),
    b(M(21, "ombre") - 0.1, "ombre", duree_s=2.6, gain_db=0),
    b(M(22, "yeux"), "ding", hz=2093, gain_db=-6), b(L(23) - 0.2, "whoosh", gain_db=-4),
    b(M(24, "plus", 0, 0), "ombre", duree_s=2.0, gain_db=-2),
    b(M(24, "lumière"), "ding", hz=2637, gain_db=-6),
    b(M(26, "ouvert"), "ding", hz=2637, gain_db=-4),
    b(L(27), "ombre", duree_s=2.6, gain_db=0), b(M(27, "éteintes"), "extinction", gain_db=0),
    b(M(29, "ombre") - 0.2, "ombre", duree_s=2.4, gain_db=2), b(M(29, "faisait"), "whoosh", gain_db=-6),
    b(M(30, "rallumée"), "ding", hz=880, gain_db=-6),
    b(M(32, "il"), "whoosh", sens="gauche", gain_db=-6),
    b(T_NOIR - 0.08, "whoosh", gain_db=-10), b(T_NOIR, "impact", gain_db=-1),
]
m = {"duree_s": FIN, "tonalite": "mi mineur", "tempo": 96, "graine": 22, "sous_voix_lu": 21.5, "remontee_db": 4, "sections": S, "evenements": E_, "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(S), "sections,", len(B), "bruitages, durée", FIN)
