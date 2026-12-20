"""Bruitages de « Le pont d'une seule fois » partie 1 (musique.json), écrits depuis les temps de la voix (lignes.json / mots.json).
Relancer après toute nouvelle voix, puis outils/musique/compose.py. Usage : python3 episodes/v08-pont-p1/feuille.py
Pas de musique (règle de la chaîne) : une seule section « silence » ; voix + bruitages : vent et neige côté hiver, vagues et plage côté été,
rivière, fleur lancée, boule d'eau, valise, grillons de nuit, lanternes, silence avant la dernière réplique."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
NL = len(LG) - 1
T_FIGE = L(NL, 1); T_NOIR = round(T_FIGE + 0.45, 3); FIN = round(T_NOIR + 0.2, 3); TOTAL = round(FIN + 1.0, 3)
T_L9 = M(8, "lance") + 0.05; T_C9 = T_L9 + 0.52; T_L10 = M(9, "boules"); T_I10 = M(9, "l'eau") - 0.02; T_FL14 = L(13) - 0.05
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
B = [
    # 0-1 : carte postale, vent de neige à gauche, mer à droite ; le panneau
    b(0.0, "whoosh", duree_s=3.4, gain_db=-20), b(1.5, "whoosh", duree_s=2.8, gain_db=-23, sens="gauche"), b(M(0, "De") - 0.1, "vague", duree_s=2.6, gain_db=-20),
    b(M(0, "De") + 0.2, "eau", duree_s=3.0, gain_db=-24), b(M(1, "retour") - 0.05, "ding", hz=784, gain_db=-15), b(M(1, "retour") + 0.05, "bois", gain_db=-16),
    # 2 : les fleurs en laine
    b(L(2) + 0.2, "whoosh", duree_s=2.4, gain_db=-24), b(M(2, "tricote") - 0.12, "pop", gain_db=-13), b(M(2, "tricote") - 0.1, "ding", hz=1568, gain_db=-15),
    # 3 : plage, étal, flocon
    b(L(3) - 0.1, "rue", duree_s=L(5) - L(3), gain_db=-4), b(M(3, "flocon") - 0.05, "ding", hz=2349, gain_db=-11), b(M(3, "flocon") + 0.2, "pieces", n=2, gain_db=-12),
    # 4 : le maire, sable qui crisse
    *[b(M(4, "combinaison") + 0.15 + 0.36 * k, "gratte", gain_db=-17 - k) for k in range(3)], b(M(4, "vingt"), "pop", gain_db=-20),
    # 5-6 : l'étroit, la rivière entre eux
    b(L(5) + 0.4, "eau", duree_s=6.0, gain_db=-23), b(L(6) + 0.1, "whoosh", duree_s=2.8, gain_db=-24), b(M(6, "rouge") - 0.1, "whoosh", duree_s=0.2, gain_db=-24),
    # 8 : la fleur lancée, attrapée ; les fleurs gardées dans la neige
    b(T_L9 - 0.35, "whoosh", duree_s=0.35, gain_db=-17), b(T_L9 - 0.02, "whoosh", duree_s=0.5, gain_db=-12, sens="gauche"), b(T_C9, "pop", gain_db=-11), b(T_C9 + 0.04, "ding", hz=1319, gain_db=-14),
    b(M(8, "conserve") - 0.1, "ding", hz=1760, gain_db=-17),
    # 9 : la boule de neige, qui fond en vol et arrive en eau
    b(T_L10 - 0.35, "whoosh", duree_s=0.35, gain_db=-18), b(T_L10, "whoosh", duree_s=0.5, gain_db=-14), b(T_L10 + 0.8, "eau", duree_s=0.9, gain_db=-21),
    b(T_I10 - 0.04, "vague", duree_s=0.9, gain_db=-9), b(T_I10, "pop", gain_db=-10), b(T_I10 + 0.12, "boing", gain_db=-14),
    # 10 : l'écharpe, le pont
    b(L(10) - 0.1, "whoosh", duree_s=3.6, gain_db=-23), b(M(10, "brûlée") - 0.05, "ding", hz=659, gain_db=-17), b(M(10, "Personne") + 0.1, "gratte", gain_db=-20),
    # 11-12 : la chaleur, maman
    b(M(11, "quarante") - 0.3, "rue", duree_s=2.5, gain_db=-14), b(M(11, "quarante"), "ding", hz=2093, gain_db=-17), b(M(12, "Jamais") - 0.1, "ding", hz=523, gain_db=-17),
    # 13 : la fleur tombe à l'eau et part au courant
    b(T_FL14 - 0.25, "whoosh", duree_s=0.35, gain_db=-18), b(T_FL14 + 0.55, "pop", gain_db=-10), b(T_FL14 + 0.6, "vague", duree_s=0.8, gain_db=-17), b(T_FL14 + 1.0, "eau", duree_s=2.2, gain_db=-24),
    # 14-15 : Lou pleure, la valise
    *[b(M(13, "Elle") + 0.2 + 0.55 * k, "whoosh", duree_s=0.18, gain_db=-24 - k) for k in range(3)],
    *[b(L(14) + 0.1 + 0.22 * k, "gratte", gain_db=-24) for k in range(5)], b(M(14, "montagne") - 0.05, "whoosh", duree_s=2.2, gain_db=-22),
    b(M(15, "Plus", 0, 1) - 0.05, "ombre", duree_s=2.2, gain_db=-22),
    # 16 : décision ; la nuit tombe, grillons, lanternes
    *[b(L(16) + 0.3 + 0.9 * g + 0.07 * k, "ding", hz=4400, gain_db=-31) for g in range(5) for k in range(3)],
    b(M(16, "garder") + 0.2, "clic", gain_db=-14), b(M(16, "garder") + 0.25, "ding", hz=1760, gain_db=-17),
    # 17 : le sac, le pull, la fleur
    b(L(17) + 0.1, "papier", variante="froisse", gain_db=-16), b(L(17) + 0.55, "coulisse", variante="monte", gain_db=-20), b(M(17, "Mon") - 0.1, "papier", variante="froisse", gain_db=-14),
    b(M(17, "Et") + 0.05, "ding", hz=1568, gain_db=-14),
    # 18 : minuit, le pont, le milieu
    b(L(18) - 0.05, "ombre", duree_s=T_FIGE - L(18) - 6.2, gain_db=-20), *[b(L(18) + 0.3 + 0.42 * k, "impact", gain_db=-31) for k in range(4)],
    b(M(18, "mélangent") - 0.4, "whoosh", duree_s=1.6, gain_db=-21), b(M(18, "il") + 0.05, "ding", hz=988, gain_db=-14),
    # 19 : maman, les deux écharpes
    b(M(19, "brûlée") - 0.1, "ding", hz=1319, gain_db=-15), b(M(19, "l'autre") + 0.05, "ding", hz=1319, gain_db=-16),
    # carton
    b(FIN + 0.25, "ombre", duree_s=1.8, gain_db=-5), b(FIN + 0.25, "impact", gain_db=-12),
]
m = {"duree_s": TOTAL, "tonalite": "la mineur", "tempo": 80, "graine": 2112, "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL)
