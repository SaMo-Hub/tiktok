"""Feuille de sons de « Les lutins » partie 1 (v03, 17/12/2026) : pas de musique (règle de la chaîne), bruitages seuls sous la voix.
Usage : python3 episodes/v03-lutins-p1/feuille.py puis ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/v03-lutins-p1
Les temps reprennent ceux de src/t4/Lutins.tsx (T_POUF0/1/5/17, TR0, T_FIGE, T_NOIR)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
T_NOIR = round(LG[26]["fin"] + 0.22, 3)
FIN = round(T_NOIR + 0.45, 3)
TOTAL = round(FIN + 81 / 30, 3)
T_FIGE = M(26, "tourner", 0.9)
T_POUF0, T_POUF1, T_POUF5, T_POUF17 = 1.1, M(1, "Pouf") - 0.04, L(5, 1) - 0.1, M(17, "Pouf") - 0.03
T_TOMBE = M(16, "tête") - 0.25 + 0.38
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
B = [
    # la place, le passant qui devient lutin
    b(T_POUF0, "pouf", gain_db=-3), b(T_POUF0 + 0.25, "clochettes", n=10, duree_s=0.9, gain_db=-12),
    # le boulanger : pouf, la banane aussi
    b(T_POUF1, "pouf", gain_db=-3), b(M(1, "banane", 0, 1) + 0.05, "pop", hauteur=1.3, gain_db=-8),
    # maman et sa pince
    b(L(2) + 0.7, "clic", gain_db=-11), b(L(2) + 1.5, "clic", gain_db=-11), b(M(2, "baisse") + 0.1, "clic", gain_db=-11), b(M(2, "Jamais"), "boing", gain_db=-14),
    # le maire et ses chaussures
    b(M(3, "chaussures") + 0.1, "boing", gain_db=-12), b(M(3, "lit") + 0.05, "pop", hauteur=0.6, gain_db=-12),
    # Léo, tranquille
    b(M(4, "Tranquille") + 0.05, "ding", hz=1318, gain_db=-14),
    # papi : genoux, pouf
    b(M(5, "Mais") + 0.15, "grincement", duree_s=0.5, gain_db=-13), b(T_POUF5, "pouf", gain_db=-3), b(T_POUF5 + 0.25, "clochettes", n=12, duree_s=1.0, gain_db=-12),
    # le traîneau du soir
    b(L(6) - 0.1, "clochettes", n=22, duree_s=2.8, gain_db=-12), b(M(6, "part") + 0.2, "whoosh", duree_s=0.9, gain_db=-12), b(M(6, "Et") - 0.2, "whoosh", duree_s=1.4, sens="droite", gain_db=-9),
    b(M(6, "Et") - 0.2, "clochettes", n=18, duree_s=1.6, gain_db=-14),
    # mamie : la photo
    b(M(7, "pas") - 0.05, "ding", hz=659, gain_db=-16),
    # la lettre
    b(M(9, "une") - 0.75, "papier", variante="feuille", gain_db=-11), b(M(9, "arrivée"), "ding", hz=2093, gain_db=-16),
    b(L(10) - 0.05, "papier", variante="froisse", duree_s=0.5, gain_db=-12), b(M(10, "mars") + 0.12, "tampon", gain_db=-8),
    # signé, le maire
    b(L(11) + 0.05, "tampon", gain_db=-8), b(36.15, "foule", variante="acclamation", gain_db=-14),
    # un Noël sans papi
    b(M(12, "papi") + 0.1, "ding", hz=1046, gain_db=-16),
    # rapetisser
    b(M(13, "rapetisser") + 0.1, "clic", gain_db=-11),
    # 14 : chaussettes, tête rentrée
    b(M(14, "chaussures") + 0.1, "boing", gain_db=-13), b(M(14, "rentrée") + 0.05, "coulisse", variante="descend", gain_db=-14),
    # le soir
    b(M(15, "soir") - 0.05, "clochettes", n=6, duree_s=1.4, gain_db=-16), b(M(15, "science") + 0.1, "ding", hz=1568, gain_db=-15),
    # le sac de croquettes
    b(T_TOMBE - 0.35, "whoosh", duree_s=0.35, gain_db=-12), b(T_TOMBE, "impact", gain_db=-10), b(T_TOMBE + 0.05, "boing", gain_db=-14),
    # Pouf : Léo lutin
    b(T_POUF17, "pouf", gain_db=-1), b(T_POUF17 + 0.25, "clochettes", n=16, duree_s=1.2, gain_db=-10),
    # l'atelier
    b(L(18) - 0.1, "atelier", duree_s=8.8, gain_db=-12), b(L(18) + 0.1, "whoosh", duree_s=0.8, gain_db=-14),
    b(M(19, "croissant") + 0.05, "pop", hauteur=1.2, gain_db=-9),
    # l'établi vide, le bonnet
    b(M(20, "bonnet") + 0.05, "papier", variante="froisse", duree_s=0.4, gain_db=-14), b(M(20, "tabouret"), "ding", hz=880, gain_db=-18),
    # l'escalier
    *[b(M(21, "monte") + 0.28 * k, "clic", gain_db=-14) for k in range(6)], b(M(21, "Noël"), "ding", hz=523, gain_db=-17),
    # la porte
    b(L(22) - 0.05, "porte_grince", duree_s=1.6, gain_db=-5),
    # papi dans le manteau rouge
    b(M(23, "Papi"), "clochettes", n=3, duree_s=0.6, gain_db=-20), b(M(23, "manteau") - 0.05, "papier", variante="froisse", duree_s=0.5, gain_db=-14), b(M(23, "vrai") + 0.05, "ding", hz=1568, gain_db=-15),
    # le fauteuil de dos
    b(L(24), "ombre", duree_s=2.0, gain_db=-14),
    # la voix
    b(M(25, "chéri") + 0.05, "ding", hz=1175, gain_db=-12),
    # le fauteuil tourne
    b(M(26, "fauteuil") + 0.05, "fauteuil_pivote", duree_s=1.25, gain_db=-4), b(M(26, "commencé"), "ombre", duree_s=1.0, gain_db=-10),
    b(T_NOIR, "impact", gain_db=-3),
    # carton
    b(FIN + 0.1, "ding", hz=1318, gain_db=-8), b(FIN + 0.1, "ding", hz=1975, gain_db=-14),
]
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 1224, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL, "T_FIGE", T_FIGE)
