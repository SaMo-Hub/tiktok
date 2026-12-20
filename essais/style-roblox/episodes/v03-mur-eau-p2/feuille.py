"""Bruitages de « Le mur d'eau » partie 2 (musique.json), écrits depuis les temps de la voix (lignes.json / mots.json).
Relancer après toute nouvelle voix, puis outils/musique/compose.py. Usage : python3 episodes/v03-mur-eau-p2/feuille.py
Pas de musique (règle de la chaîne) : une seule section « silence » ; voix + bruitages seulement : eau, bulles, vent, grondement,
foule, tremblement de la fissure, tonnerre sur le carton."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
NL = len(LG) - 1
T_FIGE = round(L(NL, 1) + 0.9, 3)
T_NOIR = round(T_FIGE + 0.5, 3)
FIN = round(T_NOIR + 0.4, 3)
TOTAL = round(FIN + 81 / 30, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
B = [
    # 0 : silence, une seconde de rien ; à peine un souffle grave sous « rien »
    b(M(0, "rien") + 0.1, "ombre", duree_s=1.6, gain_db=-17),
    # 1 : la main passe dans l'eau tiède
    b(M(1, "à") + 0.15, "eau", duree_s=1.5, gain_db=-8), b(M(1, "travers"), "pop", gain_db=-9), b(M(1, "travers") + 0.12, "pop", gain_db=-11), b(M(1, "l'eau"), "pop", gain_db=-12),
    # 2-3 : la main chaude, la voix de Nina fait des bulles
    b(M(2, "chaude"), "ding", hz=1318, gain_db=-11),
    *[b(LG[i]["debut"] + 0.03 + 0.09 * k, "pop", gain_db=-13 - k) for i in (3, 9, 18) for k in range(3)],
    # 4 : la traversée, il respire de l'eau
    b(M(4, "traversé") - 0.3, "vague", duree_s=1.4, gain_db=-8), b(M(4, "traversé"), "whoosh", gain_db=-11),
    *[b(M(4, "respiré") + 0.1 * k, "pop", gain_db=-10 - 0.5 * k) for k in range(7)], b(M(4, "noyer"), "pop", gain_db=-9),
    # 5-6 : sous l'eau, la ville de Nina
    b(L(5), "eau", duree_s=L(7) - L(5), gain_db=-17),
    b(L(6) - 0.05, "whoosh", gain_db=-12), b(M(6, "Les", 0, 1) - 0.1, "whoosh", sens="gauche", gain_db=-12), b(M(6, "Son") - 0.08, "whoosh", gain_db=-12),
    *[b(M(6, "s'allument") + 0.2 * i + 0.1, "ding", hz=hz, gain_db=-13) for i, hz in enumerate([1175, 1319, 1568, 1760, 2093, 2349])],
    *[b(M(6, "nager") + 0.17 * k, "pop", gain_db=-11 - 0.4 * k) for k in range(6)],
    # 7 : les pompiers arrosent le homard qui dort
    b(L(7) + 0.05, "eau", duree_s=2.4, gain_db=-10), b(M(7, "Il") + 0.1, "ombre", duree_s=0.7, gain_db=-16), b(M(7, "dormait") + 0.3, "ombre", duree_s=0.7, gain_db=-16),
    b(M(7, "dormait") + 0.2, "pop", gain_db=-11), b(M(7, "dormait") + 0.5, "pop", gain_db=-12), b(M(7, "dormait") + 0.8, "boing", gain_db=-16),
    # 8-9 : retour côté sable, le vent
    b(M(8, "Puis") - 0.05, "vague", duree_s=1.3, gain_db=-9), b(M(8, "côté") + 0.1, "whoosh", gain_db=-12),
    b(M(8, "vent") - 0.2, "whoosh", sens="gauche", gain_db=-13), b(L(9) + 0.15, "whoosh", gain_db=-13), b(M(9, "chatouille"), "whoosh", sens="gauche", gain_db=-13),
    # 10 : le désert, un grain de sable, c'était nul
    b(M(10, "désert") - 0.15, "whoosh", gain_db=-15), b(M(10, "grain"), "gratte", gain_db=-9), b(M(10, "sable"), "gratte", gain_db=-10), b(M(10, "nul"), "boing", gain_db=-13),
    # 12 : le grondement de l'aube, le sol tremble
    b(M(12, "bruit") - 0.05, "impact", gain_db=-6), b(M(12, "bruit") + 0.1, "tremble", duree_s=3.2, gain_db=-4), b(M(12, "Un") + 0.1, "ombre", duree_s=3.6, gain_db=-3),
    b(M(12, "entendu") + 0.2, "foule", variante="oh", duree_s=1.6, gain_db=-12),
    # 13-14 : le mur a avancé, la foule se retourne
    b(L(13) - 0.1, "vague", duree_s=1.6, gain_db=-12), b(L(13), "foule", variante="murmure", duree_s=3.4, gain_db=-14),
    b(M(13, "D'un") - 0.05, "impact", gain_db=-12), b(M(14, "Toute") + 0.4, "foule", variante="oh", duree_s=1.4, gain_db=-10),
    # 15-17 : papi, la mère de Nina (sa voix fait des bulles aussi)
    b(L(15), "ombre", duree_s=3.8, gain_db=-17), b(M(16, "mains") - 0.1, "impact", gain_db=-15),
    *[b(LG[17]["debut"] + 0.03 + 0.09 * k, "pop", gain_db=-13 - k) for k in range(3)],
    # 19-21 : tout en haut du mur, la fissure
    b(L(19) + 0.3, "ombre", duree_s=5.0, gain_db=-6), b(M(20, "fissure") - 0.1, "verre", duree_s=1.8, gain_db=-12), b(M(20, "fissure"), "ding", hz=2349, gain_db=-9),
    # 22 : elle grandit, des gouttes géantes
    b(L(21) - 0.05, "impact", gain_db=-7), b(L(21) + 0.1, "bois", gain_db=-9), b(L(21) + 0.45, "vague", duree_s=1.5, gain_db=-5), b(L(21) + 1.1, "vague", duree_s=1.4, gain_db=-7),
    b(T_FIGE - 0.5, "tremble", duree_s=1.2, gain_db=-4),
    # carton : tonnerre à 0,3 s
    b(FIN + 0.3, "ombre", duree_s=2.2, gain_db=-1), b(FIN + 0.3, "impact", gain_db=-5),
]
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 1526, "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL)
