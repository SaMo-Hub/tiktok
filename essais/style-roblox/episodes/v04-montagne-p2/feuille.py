"""Feuille de sons de « La montagne de cadeaux » partie 2 (v04, 18/12/2026) : pas de musique composée (la musique du catalogue est mixée après, ffmpeg), bruitages seuls sous la voix.
Usage : python3 episodes/v04-montagne-p2/feuille.py puis ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/v04-montagne-p2"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
T_NOIR = round(LG[22]["fin"] + 0.22, 3); FIN = round(T_NOIR + 0.45, 3); TOTAL = round(FIN + 105 / 30, 3)
T_OUVRE = L(13) + 0.05
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
SEC = [M(5, "secoué") + 0.08, M(5, "infinité") - 0.02, M(5, "trois") + 0.15, M(5, "Trois") - 0.02, M(5, "répondu") + 0.1]
B = [
    b(0.0, "impact", gain_db=-14),
    b(M(1, "Une") - 0.05, "ombre", duree_s=1.2, gain_db=-10), b(M(1, "Pile"), "impact", gain_db=-8),
    b(M(2, "clignoté"), "ding", hz=1568, gain_db=-10), b(M(2, "clignoté") + 0.3, "ding", hz=2093, gain_db=-12), b(M(2, "apparue"), "gratte", duree_s=1.1, gain_db=-14),
    b(M(3, "fait"), "ding", hz=2637, gain_db=-8), b(M(3, "Ce"), "ding", hz=1760, gain_db=-14),
    b(M(4, "Pas"), "tictac", duree_s=1.0, gain_db=-18),
]
for i, c in enumerate(SEC):
    B += [b(c, "impact", gain_db=-9), b(c + 0.03, "ding", hz=[1568, 1760, 1568, 2093, 1568][i], gain_db=-13)]
B += [
    b(T_REFORME := M(6, "lettres") - 0.2, "gratte", duree_s=1.4, gain_db=-12),
    b(M(6, "une") + 0.1, "ding", hz=2093, gain_db=-12),
    b(M(7, "seul") - 0.05, "ding", hz=1568, gain_db=-14), b(M(7, "besoin") + 0.1, "ding", hz=2637, gain_db=-12),
    b(M(9, "touché"), "ding", hz=2637, gain_db=-8), b(M(9, "blanc"), "ombre", duree_s=1.4, gain_db=-12),
    b(M(10, "étoile"), "ding", hz=2093, gain_db=-14),
    b(M(11, "enlevé"), "papier", variante="froisse", duree_s=0.4, gain_db=-12),
    b(M(11, "J'avais") - 0.1, "whoosh", gain_db=-12), b(M(11, "J'avais"), "neige", n=4, pas_s=0.42, gain_db=-12),
    b(M(11, "vœu") + 0.05, "whoosh", sens="gauche", gain_db=-14),
    b(M(12, "effacé") - 0.55, "gratte", duree_s=0.5, gain_db=-12), b(M(12, "effacé") - 0.1, "gratte", duree_s=0.5, gain_db=-12), b(M(12, "demander") - 0.15, "gratte", duree_s=0.5, gain_db=-12), b(M(12, "Toujours") - 0.2, "gratte", duree_s=0.5, gain_db=-12), b(M(12, "plus", 0, 1) - 0.1, "gratte", duree_s=0.4, gain_db=-12),
    b(T_OUVRE, "ding", hz=1568, gain_db=-4), b(T_OUVRE + 0.1, "ding", hz=2093, gain_db=-4), b(T_OUVRE + 0.2, "ding", hz=2637, gain_db=-6), b(T_OUVRE + 0.2, "whoosh", gain_db=-5),
    b(M(13, "Et"), "paquets", n=14, duree_s=1.8, gain_db=-6), b(M(13, "montagne"), "whoosh", gain_db=-6), b(M(13, "envolée") - 0.1, "foule", variante="oh", gain_db=-14),
    b(L(14) - 0.05, "paquets", n=12, duree_s=2.2, gain_db=-9), b(L(14), "whoosh", sens="gauche", gain_db=-9), b(M(14, "Un"), "ding", hz=1760, gain_db=-14),
    b(L(15), "paquets", n=8, duree_s=1.6, gain_db=-8), b(L(15) + 0.5, "whoosh", gain_db=-8), b(L(15) + 1.0, "whoosh", sens="gauche", gain_db=-10),
    b(M(16, "reçu"), "ding", hz=1568, gain_db=-10), b(L(16) + 0.6, "papier", variante="froisse", duree_s=0.6, gain_db=-12), b(M(16, "Une") , "ding", hz=2093, gain_db=-14),
    b(M(16, "dormi"), "ding", hz=1318, gain_db=-16), b(M(16, "dormi") + 0.2, "ombre", duree_s=1.6, gain_db=-18),
    b(L(17), "paquets", n=8, duree_s=1.6, gain_db=-8), b(M(17, "réapparue"), "ding", hz=1568, gain_db=-12), b(M(17, "dedans"), "pop", gain_db=-12),
    b(L(18), "moteur", duree_s=1.2, force=0.5, gain_db=-16), b(M(18, "Un") , "ding", hz=1760, gain_db=-14),
    b(M(18, "Fermé") - 0.3, "coulisse", variante="descend", gain_db=-10), b(M(18, "Fermé") + 0.35, "impact", gain_db=-6), b(M(18, "clé") + 0.05, "clic", gain_db=-6), b(M(18, "clé") + 0.12, "ding", hz=2637, gain_db=-12),
    b(L(19) + 0.1, "neige", n=3, pas_s=0.5, gain_db=-14), b(M(19, "banc") - 0.2, "papier", variante="feuille", gain_db=-12), b(M(19, "dedans"), "ombre", duree_s=1.8, gain_db=-16),
    b(L(20) + 0.1, "papier", variante="froisse", duree_s=0.5, gain_db=-12), b(M(20, "petit"), "pop", hauteur=1.3, gain_db=-12),
    b(M(21, "caillou"), "pop", hauteur=0.7, gain_db=-8),
    b(M(22, "frère"), "pop", hauteur=1.1, gain_db=-8), b(M(22, "frère") + 0.2, "ding", hz=1318, gain_db=-14),
    b(FIN + 0.1, "ding", hz=1318, gain_db=-8), b(FIN + 0.1, "ding", hz=1975, gain_db=-14),
]
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 1924, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL)
