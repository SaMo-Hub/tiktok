"""Bruitages de « Le pont d'une seule fois » partie 2 (musique.json), écrits depuis les temps de la voix (lignes.json / mots.json).
Relancer après toute nouvelle voix, puis outils/musique/compose.py. Usage : python3 episodes/v11-pont-p2/feuille.py
Pas de musique (règle de la chaîne) : une seule section « silence » ; voix + bruitages : vent de neige et mer, cerises lancées, souvenirs (transitions),
valise, déchirure de l'écharpe, nuit (grillons, fenêtre), « UN SEUL PONT ? », marteau, ficelle, pas sur le pont, ville, carton, retrouvailles.
Aucun rire (règle de Sacha : un rire audible = clone de sa voix, pas de rire synthétique)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
NL = len(LG) - 1
T_FIGE = L(NL, 1); T_NOIR = round(T_FIGE + 0.45, 3); FIN = round(T_NOIR + 0.2, 3); TOTAL = round(FIN + 1.0, 3)
T_LC = M(2, "lançait") + 0.05; T_CC = T_LC + 0.5; T_PAPA = M(3, "papa") - 0.1; T_S0 = L(2) - 0.04; T_S1 = L(4) - 0.04
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
B = [
    # 0-1 : carte postale, vent de neige à gauche, mer à droite ; plan rapproché sur le pont
    b(0.0, "whoosh", duree_s=3.4, gain_db=-20), b(1.4, "whoosh", duree_s=2.8, gain_db=-23, sens="gauche"), b(0.3, "vague", duree_s=2.6, gain_db=-21),
    b(M(0, "Et") - 0.1, "whoosh", duree_s=0.5, gain_db=-17), b(M(0, "fois") + 0.05, "ding", hz=784, gain_db=-17),
    b(L(1) - 0.05, "whoosh", duree_s=2.6, gain_db=-25), b(M(1, "neige") + 0.05, "ding", hz=659, gain_db=-19),
    # 2 : souvenir, l'étroit d'autrefois, les cerises
    b(T_S0 - 0.3, "whoosh", duree_s=0.7, gain_db=-17), b(L(2) + 0.3, "eau", duree_s=5.0, gain_db=-24),
    b(T_LC - 0.35, "whoosh", duree_s=0.35, gain_db=-18), b(T_LC - 0.02, "whoosh", duree_s=0.5, gain_db=-13, sens="gauche"), b(T_CC, "pop", gain_db=-11), b(T_CC + 0.04, "ding", hz=1319, gain_db=-14),
    # 3 : papa, aujourd'hui
    b(T_PAPA - 0.1, "whoosh", duree_s=0.8, gain_db=-18), b(M(3, "papa") + 0.05, "ding", hz=1568, gain_db=-14),
    # 4 : dix-huit ans, la valise, la déchirure, le bout qui brûle
    b(T_S1 - 0.3, "whoosh", duree_s=0.7, gain_db=-17), *[b(L(4) + 0.2 + 0.32 * k, "gratte", gain_db=-22 - (k % 2)) for k in range(5)], b(M(4, "retenait") - 0.05, "whoosh", duree_s=0.8, gain_db=-23),
    b(M(4, "déchirée") + 0.02, "papier", variante="froisse", gain_db=-9), b(M(4, "déchirée") + 0.03, "impact", gain_db=-19), b(M(4, "déchirée") + 0.1, "whoosh", duree_s=0.4, gain_db=-20, sens="gauche"),
    *[b(M(4, "brûlé") - 0.15 + 0.14 * k, "gratte", gain_db=-24) for k in range(5)], b(M(4, "brûlé") + 0.05, "ding", hz=494, gain_db=-17),
    # 5 : l'écharpe au pont, aujourd'hui, la chaleur
    b(L(5) + 0.4, "papier", variante="froisse", gain_db=-17), b(T_S0 + 0, "ombre", duree_s=0.01, gain_db=-60), b(L(5) + 1.2, "ding", hz=659, gain_db=-20),
    b(M(5, "quarante") - 0.3, "rue", duree_s=2.2, gain_db=-14), b(M(5, "quarante"), "ding", hz=2093, gain_db=-17),
    # 6-7 : maman, la nuit, rentrer
    b(L(6) - 0.05, "ombre", duree_s=3.6, gain_db=-23), b(M(6, "mère") + 0.1, "ding", hz=523, gain_db=-18),
    *[b(L(7) + 0.2 + 0.9 * g + 0.07 * k, "ding", hz=4400, gain_db=-31) for g in range(5) for k in range(3)],
    b(M(7, "Je", 0, 1) - 0.12, "grincement", gain_db=-20), b(M(7, "regardé") + 0.05, "whoosh", duree_s=3.0, gain_db=-24),
    # 8 : « UN SEUL PONT ? »
    b(M(8, "personne") - 0.05, "impact", gain_db=-12), b(M(8, "personne") - 0.02, "coulisse", variante="monte", gain_db=-18), b(M(8, "seul") + 0.1, "ding", hz=1568, gain_db=-14),
    # 9 : planches, marteau, ficelle, porte du garage, le milieu
    b(L(9) + 0.1, "whoosh", duree_s=1.6, gain_db=-24), *[b(M(9, "Des") + 0.5 * k, "impact", gain_db=-17 - (k % 2)) for k in range(5)], *[b(M(9, "Des") + 0.5 * k + 0.02, "clic", gain_db=-14) for k in range(5)],
    b(M(9, "ficelle") - 0.05, "papier", variante="froisse", gain_db=-16), b(M(9, "porte") - 0.05, "grincement", gain_db=-19), b(M(9, "Chacun") - 0.05, "whoosh", duree_s=1.0, gain_db=-22),
    b(M(9, "milieu") - 0.05, "pop", gain_db=-12), b(M(9, "milieu") + 0.05, "ding", hz=1319, gain_db=-14),
    # 10-11 : « moche », la traversée, la neige touchée, ça marchait
    b(M(10, "pont") + 0.05, "boing", gain_db=-18), *[b(L(11) + 0.02 + 0.2 * k, "impact", gain_db=-27) for k in range(3)], b(L(11), "whoosh", duree_s=0.5, gain_db=-17),
    b(M(11, "traversé") + 0.5, "pop", gain_db=-13), b(M(11, "traversé") + 0.55, "ding", hz=2093, gain_db=-15), b(M(11, "suis") - 0.05, "whoosh", duree_s=0.5, gain_db=-17, sens="gauche"),
    b(M(11, "Ça") - 0.02, "ding", hz=1568, gain_db=-12), b(M(11, "marchait") - 0.05, "ding", hz=1976, gain_db=-14),
    # 12 : la ville construit, baguettes, péage
    b(L(12) - 0.1, "rue", duree_s=L(13) - L(12) + 0.6, gain_db=-10), b(M(12, "baguettes") - 0.05, "pop", gain_db=-14), b(M(12, "baguettes") + 0.3, "gratte", gain_db=-21),
    b(M(12, "payant") - 0.05, "pieces", n=2, gain_db=-13), b(M(12, "payant") + 0.1, "ding", hz=2349, gain_db=-14),
    # 13 : le carton, l'heure qui passe
    b(M(13, "carton") - 0.1, "papier", variante="froisse", gain_db=-15), b(M(13, "Elle") - 0.05, "whoosh", duree_s=3.0, gain_db=-24),
    # 14 : elle traverse (carton qui plie, neige qui tombe), la vieille dame
    b(L(14) - 0.15, "whoosh", duree_s=4.2, gain_db=-22), *[b(M(14, "traversé") - 0.1 + 0.42 * k, "gratte", gain_db=-23) for k in range(7)], b(M(14, "traversé") + 0.5, "papier", variante="froisse", gain_db=-18),
    b(M(14, "vieille") - 0.05, "ding", hz=659, gain_db=-19), b(M(14, "écharpe") - 0.2, "whoosh", duree_s=1.2, gain_db=-17), b(M(14, "écharpe") + 0.9, "pop", gain_db=-14),
    # 15 : nouées, trop courte
    b(L(15) + 0.05, "papier", variante="froisse", gain_db=-14), b(M(15, "courte") - 0.2, "ding", hz=988, gain_db=-14), b(M(15, "fichaient") - 0.1, "ding", hz=1568, gain_db=-13),
    # 16 : Lou part, des ponts partout, mille deux cents
    b(L(16) + 0.1, "whoosh", duree_s=2.2, gain_db=-23), b(M(16, "Mais") + 0.1, "ding", hz=1319, gain_db=-17), b(M(16, "partout") - 0.2, "whoosh", duree_s=1.8, gain_db=-20),
    *[b(M(16, "partout") + 0.1 + 0.12 * k, "pop", gain_db=-19 - k) for k in range(4)], b(M(16, "mille") - 0.1, "whoosh", duree_s=2.0, gain_db=-18), b(M(16, "cents") + 0.05, "ding", hz=2349, gain_db=-13),
    # 17 : les fleurs dans la neige, il en manque une, par mon pont
    b(L(17) + 0.05, "whoosh", duree_s=2.4, gain_db=-24), b(L(17) + 0.5, "papier", variante="froisse", gain_db=-21), b(M(17, "manque") - 0.05, "ding", hz=659, gain_db=-17),
    b(M(17, "Par") + 0.1, "ding", hz=1568, gain_db=-14), b(M(17, "mon") + 0.1, "ding", hz=1976, gain_db=-16),
    # carton de fin
    b(FIN + 0.25, "ombre", duree_s=1.8, gain_db=-6), b(FIN + 0.25, "impact", gain_db=-13),
]
B = [x for x in B if x["type"] != "ombre" or x.get("duree_s", 1) > 0.05]
B.sort(key=lambda x: x["t_s"])
m = {"duree_s": TOTAL, "tonalite": "la mineur", "tempo": 80, "graine": 2121, "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL)
