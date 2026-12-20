"""Feuille de sons de a25 (« La foudre », 17/12/2026) : pas de musique (Sacha ajoute un son TikTok), bruitages seuls sous la voix.
Usage : python3 episodes/a25-flamme-blanche-p4/feuille.py puis ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a25-flamme-blanche-p4
Les temps reprennent ceux de src/t4/FoudreSim.ts et Foudre.tsx (COUPS, T_DIVE, SAUTS…)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
FIN = round(LG[-1]["fin"] + 0.3, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
T_GONG = M(3, "gong") + 0.05; T_GO0 = M(3, "pas"); T_ZOFF = T_GO0 - 0.04
COUPS = [M(4, "dos") + 0.04, M(4, "visage") + 0.05, M(4, "jambes") + 0.06, 14.42, 14.7, 14.98, 15.26, 15.54, 15.82, M(6, "dixième") + 0.1]
T_SW1 = 14.33; SWINGS = [14.78, 15.24, 15.7]
T_PLANT = M(9, "planté") - 0.15; T_DASH = M(10, "foudre") - 0.2
T_DIVE = M(12, "dans"); T_RUN0 = M(11, "Cent", 0.4) + 0.1; T_HOP0 = T_DIVE + 0.1; HOP_DT = 0.185; NHOP = 17
T_CAST_G = M(13, "gauche") - 0.02; T_CAST_D = M(13, "frappait", 0, 1) + 0.12
T_PR0 = M(13, "J'étais", 0, 0) - 0.12; T_PR1 = M(13, "Elle", 0, 1) - 0.1; T_AIR0 = M(13, "J'étais", 0, 1) - 0.1
T_COUP = M(15, "coup") + 0.04; T_BRISE = M(15, "brisé") - 0.04; T_PORTE = M(25, "enfoncé")
T_B1 = M(0, "foudre") + 0.16; T_B2 = M(0, "deux") - 0.04
ZB = [M(0, "Zéphine") + 0.12, M(0, "Zéphine") + 0.34, M(0, "si") + 0.1, M(0, "Cent") + 0.04, M(0, "Cent") + 0.33, M(0, "Cent") + 0.62]
B = [
    # ligne 0 : orage, la foudre ne frappe jamais deux fois, Zéphine si
    b(0.0, "pluie", duree_s=3.95, gain_db=-17),
    b(T_B1 - 0.1, "foudre", duree_s=0.55, gain_db=-3), b(T_B1, "impact", gain_db=-6),
    b(T_B2 - 0.1, "foudre", duree_s=0.5, gain_db=-5), b(T_B2 + 0.02, "impact", gain_db=-9),
    *[b(t - 0.05, "foudre", duree_s=0.3, gain_db=-7) for t in ZB], *[b(t, "impact", gain_db=-12) for t in ZB[3:]],
    # ligne 1 : la mère s'efface
    b(L(1) + 0.2, "ombre", duree_s=2.2, gain_db=-12), b(M(1, "épaules") - 0.05, "ding", hz=2637, gain_db=-12), b(M(1, "combats") - 0.1, "ding", hz=1568, gain_db=-14),
    # ligne 2 : Zéphine entre
    b(L(2) - 0.2, "foule", variante="acclamation", duree_s=2.4, gain_db=-9), b(M(2, "Elle") - 0.1, "ding", hz=2093, gain_db=-12),
    # ligne 3 : le gong, elle a disparu
    b(T_GONG - 0.02, "gong", gain_db=-1), b(T_GO0 - 0.1, "foudre", duree_s=0.6, gain_db=-3), b(T_GO0 - 0.1, "whoosh", gain_db=-4),
    b(T_ZOFF + 0.1, "foudre", duree_s=1.5, gain_db=-8), b(T_ZOFF + 0.45, "whoosh", sens="gauche", gain_db=-9), b(T_ZOFF + 0.9, "whoosh", gain_db=-9),
    # ligne 4-6 : les dix éclairs
    *[b(t - 0.08, "foudre", duree_s=0.22, gain_db=-4 if i < 3 or i == 9 else -7) for i, t in enumerate(COUPS)],
    *[b(t, "impact", gain_db=-3 if i < 3 or i == 9 else -8) for i, t in enumerate(COUPS)],
    *[b(t - 0.12, "whoosh", sens="gauche" if i % 2 else "droite", gain_db=-9) for i, t in enumerate(COUPS)],
    b(T_SW1 - 0.45, "foudre", duree_s=0.4, gain_db=-14), b(T_SW1 - 0.08, "ding", hz=2093, gain_db=-4),
    *[b(s - 0.12, "whoosh", gain_db=-3) for s in SWINGS], *[b(s, "ding", hz=1760 + 300 * k, gain_db=-12) for k, s in enumerate(SWINGS)],
    b(COUPS[9] + 0.2, "foule", variante="oh", duree_s=1.2, gain_db=-8), b(COUPS[9] + 0.3, "chute", gain_db=-6),
    # lignes 7-9 : l'ombre
    b(L(7) - 0.1, "ombre", duree_s=3.0, gain_db=-4), b(L(8) - 0.2, "ombre", duree_s=3.4, gain_db=-5), b(M(8, "personnes") - 0.1, "foule", variante="murmure", duree_s=1.4, gain_db=-12),
    b(T_PLANT, "impact", gain_db=-8), b(T_PLANT + 0.33, "ding", hz=1760, gain_db=-6), b(T_PLANT + 0.35, "whoosh", gain_db=-5), b(T_PLANT + 0.4, "coulisse", sens="descend", gain_db=-8), b(T_PLANT + 0.9, "ombre", duree_s=1.0, gain_db=-12),
    # ligne 10 : la lumière plus vite que la foudre
    b(T_DASH - 0.05, "foudre", duree_s=0.35, gain_db=-4), b(T_DASH, "whoosh", gain_db=-4), b(T_DASH + 0.46, "foudre", duree_s=0.3, gain_db=-6),
    b(M(10, "Mais") + 0.05, "foudre", duree_s=1.2, gain_db=-9), b(M(10, "Mais") + 0.05, "whoosh", gain_db=-3), b(M(10, "Mais") + 0.85, "ding", hz=3136, gain_db=-5),
    # ligne 11 : cent torches
    b(L(11) - 0.05, "forge", gain_db=-8), b(M(11, "cent") + 0.05, "forge", gain_db=-9), b(T_RUN0, "whoosh", gain_db=-3), b(T_RUN0 + 0.3, "raclement", duree_s=0.6, gain_db=-12),
    # ligne 12 : dans toutes les flammes
    b(T_DIVE - 0.06, "forge", gain_db=-2), b(T_DIVE - 0.05, "ding", hz=3136, gain_db=-4), b(T_DIVE, "pop", gain_db=-6),
    *[b(T_HOP0 + k * HOP_DT - 0.03, "whoosh", sens="gauche" if k % 2 else "droite", gain_db=-8) for k in range(NHOP)],
    *[b(T_HOP0 + (k + 1) * HOP_DT, "ding", hz=[2349, 2637, 3136, 2093][k % 4], gain_db=-12) for k in range(0, NHOP, 2)],
    *[b(T_HOP0 + (k + 1) * HOP_DT + 0.06, "foudre", duree_s=0.15, gain_db=-12) for k in range(NHOP)],
    # ligne 13 : à gauche, à droite, au-dessus
    b(T_CAST_G - 0.12, "foudre", duree_s=0.35, gain_db=-3), b(T_CAST_G + 0.03, "impact", gain_db=-3), b(T_PR0 - 0.1, "forge", gain_db=-6), b(T_PR0 - 0.05, "ding", hz=2349, gain_db=-8),
    b(T_CAST_D - 0.12, "foudre", duree_s=0.35, gain_db=-3), b(T_CAST_D + 0.03, "impact", gain_db=-3), b(T_PR1 - 0.1, "whoosh", gain_db=-5),
    b(T_AIR0 - 0.1, "forge", gain_db=-5), b(T_AIR0, "ding", hz=2637, gain_db=-6), b(T_AIR0 + 0.1, "whoosh", gain_db=-5),
    # ligne 14 : elle a peur, l'éclair crépite mal
    b(M(14, "Zéphine") - 0.1, "foudre", duree_s=0.25, gain_db=-12), b(M(14, "eu") - 0.2, "foudre", duree_s=0.2, gain_db=-14), b(M(14, "peur") + 0.05, "foudre", duree_s=0.2, gain_db=-13),
    b(M(14, "peur") + 0.2, "ombre", duree_s=0.9, gain_db=-12),
    # ligne 15 : un seul coup, l'éclair brisé comme du verre
    b(T_COUP - 0.5, "foudre", duree_s=0.5, gain_db=-4), b(T_COUP - 0.3, "whoosh", gain_db=-2), b(T_COUP - 0.02, "impact", gain_db=2), b(T_COUP, "foudre", duree_s=0.25, gain_db=-5), b(T_COUP, "ding", hz=2349, gain_db=-6),
    b(T_BRISE - 0.05, "verre", duree_s=1.7, gain_db=-3), b(T_BRISE + 0.1, "ding", hz=3520, gain_db=-8), b(T_BRISE + 0.3, "ding", hz=2793, gain_db=-10), b(T_BRISE + 0.55, "ding", hz=4186, gain_db=-12),
    b(T_COUP + 0.5, "chute", gain_db=-6),
    # lignes 16-19 : elle sourit, l'arène crie, Côme ne rit plus
    b(M(16, "souri") - 0.1, "ding", hz=1568, gain_db=-14),
    b(L(18) - 0.15, "foule", variante="acclamation", duree_s=2.5, gain_db=-6), b(M(18, "Le") - 0.05, "foule", variante="acclamation", duree_s=1.2, gain_db=-8),
    b(M(19, "plus") + 0.05, "extinction", gain_db=-8), b(M(19, "ne") - 0.1, "ombre", duree_s=0.9, gain_db=-12),
    # lignes 20-24 : le couloir
    b(L(20) + 0.05, "ombre", duree_s=2.3, gain_db=-13), b(L(20) + 0.2, "raclement", duree_s=0.9, gain_db=-14),
    b(M(21, "ombre") - 0.1, "ombre", duree_s=1.2, gain_db=-9), b(L(22) + 0.1, "forge", gain_db=-14), b(M(22, "Sinon") - 0.05, "ding", hz=1760, gain_db=-12),
    b(M(23, "visage") - 0.3, "ding", hz=1568, gain_db=-14), b(L(24) + 0.05, "impact", gain_db=-10),
    # lignes 25-27 : la porte enfoncée, les chaînes, le coucher du soleil
    b(T_PORTE - 0.04, "bois", gain_db=1), b(T_PORTE - 0.02, "impact", gain_db=3), b(T_PORTE + 0.15, "chute", gain_db=-6), b(T_PORTE + 0.3, "raclement", duree_s=0.5, gain_db=-10),
    b(M(26, "Il") + 0.05, "clic", gain_db=-4), b(M(26, "Il") + 0.12, "clic", gain_db=-6), b(M(26, "Il") + 0.18, "ding", hz=2093, gain_db=-8), b(M(26, "Il") + 0.1, "impact", gain_db=-4),
    b(M(27, "coucher") - 0.8, "ombre", duree_s=3.2, gain_db=-10), b(FIN - 0.45, "impact", gain_db=-4),
]
B.sort(key=lambda x: x["t_s"])
m = {"duree_s": FIN, "tonalite": "mi mineur", "tempo": 96, "graine": 25, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
