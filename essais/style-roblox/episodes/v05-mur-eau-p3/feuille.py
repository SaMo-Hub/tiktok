"""Bruitages de « Le mur d'eau » partie 3 « 1526 » (musique.json), écrits depuis les temps de la voix (lignes.json / mots.json).
Relancer après toute nouvelle voix, puis outils/musique/compose.py. Usage : python3 episodes/v05-mur-eau-p3/feuille.py
Pas de musique (règle de la chaîne) : une seule section « silence » ; voix + bruitages : eau, bulles, grondement, foule,
goutte et tôle écrasée, craquement de la fissure qui se referme, grand souffle d'eau quand le mur s'ouvre, puis calme."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
NL = len(LG) - 1
T_FIGE = round(L(NL, 1) + 0.9, 3); T_NOIR = round(T_FIGE + 0.5, 3); FIN = round(T_NOIR + 0.4, 3); TOTAL = round(FIN + 81 / 30, 3)
T_S0 = L(2) - 0.04; T_5B = M(4, "sur") - 0.05; T_5R = L(5) - 0.12
T_MUR = M(6, "dressée") - 0.15; T_IMP = M(11, "voiture") - 0.02; T_ARC = M(20, "ouvert") - 0.1
T_SAC = M(9, "ouvriers") + 0.05
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
bulles = lambda i, g=-13: [b(L(i) + 0.03 + 0.09 * k, "pop", gain_db=g - k) for k in range(3)]
B = [
    # 0 : la fissure grandit, toute la ville regarde en l'air
    b(L(0) - 0.05, "ombre", duree_s=L(1) - L(0) + 0.4, gain_db=-10), b(M(0, "grandissait") - 0.05, "verre", duree_s=1.4, gain_db=-14),
    b(L(0) + 0.3, "eau", duree_s=1.0, gain_db=-17), b(L(0) + 1.1, "eau", duree_s=1.0, gain_db=-18),
    # 1 : la mère (bulles), puis le souvenir : fondu blanc, sable et eau mêlés
    *bulles(1), b(T_S0 - 0.22, "whoosh", gain_db=-10), b(T_S0, "ding", hz=1568, gain_db=-16),
    b(L(2), "eau", duree_s=L(4) - L(2), gain_db=-23), b(L(2) + 0.2, "foule", variante="murmure", duree_s=L(3) - L(2) - 0.2, gain_db=-23),
    # 3 : Anaïs et Martin
    *bulles(3, -14), b(M(3, "Anaïs"), "ding", hz=1175, gain_db=-14), b(M(3, "Martin"), "ding", hz=1319, gain_db=-14),
    # 4 : le cœur gravé, puis retour au présent
    *[b(L(4) + 0.2 + 0.19 * k, "gratte", gain_db=-12 - 0.6 * k) for k in range(5)], b(T_5B, "whoosh", gain_db=-12), b(T_5B + 0.05, "ding", hz=1047, gain_db=-14),
    # 5 : forcés à se lâcher la main
    *bulles(5, -15), b(T_5R, "whoosh", gain_db=-12), b(M(5, "Devant"), "foule", variante="oh", duree_s=1.4, gain_db=-14), b(M(5, "forcés"), "impact", gain_db=-9),
    b(M(5, "lâcher") - 0.05, "foule", variante="oh", duree_s=1.2, gain_db=-12),
    # 6 : l'eau se dresse
    b(M(6, "séparés") - 0.05, "ding", hz=1319, gain_db=-12), b(T_MUR - 0.1, "impact", gain_db=-5), b(T_MUR, "vague", duree_s=1.9, gain_db=-3), b(T_MUR - 0.05, "ombre", duree_s=3.6, gain_db=-3),
    b(T_MUR + 0.1, "tremble", duree_s=2.6, gain_db=-4),
    # 7 : Nina, puis la mère
    *bulles(7), *bulles(8), b(M(8, "réveillé") - 0.1, "impact", gain_db=-9), b(M(8, "réveillé") - 0.05, "verre", duree_s=1.6, gain_db=-9), b(M(8, "réveillé"), "ding", hz=2349, gain_db=-10),
    # 9 : « Bouchez la fissure ! » les sacs de sable
    b(M(9, "crié") + 0.05, "foule", variante="oh", duree_s=1.0, gain_db=-17),
    *[b(T_SAC + dt + 0.75, "impact", gain_db=-14) for dt in (0, 0.28, 0.55, 1.0, 1.3)], *[b(T_SAC + dt + 0.85, "pop", gain_db=-11 - k) for k, dt in enumerate((0, 0.28, 0.55, 1.0, 1.3))],
    b(M(9, "remontés") - 0.1, "whoosh", gain_db=-14), b(M(9, "flottant") - 0.1, "boing", gain_db=-14),
    # 10-11 : la goutte, la voiture écrasée (tôle, gerbe)
    b(L(10) + 0.2, "ombre", duree_s=T_IMP - L(10) - 0.2, gain_db=-12), b(T_IMP - 1.1, "whoosh", gain_db=-12),
    b(T_IMP - 0.12, "vague", duree_s=1.8, gain_db=-4), b(T_IMP, "impact", gain_db=-3), b(T_IMP + 0.04, "bois", gain_db=-6), b(T_IMP + 0.12, "eau", duree_s=2.0, gain_db=-6),
    b(T_IMP + 0.5, "boing", gain_db=-12), b(T_IMP + 0.7, "foule", variante="rires", duree_s=1.0, gain_db=-20),
    # 12-13 : le demi-coquillage de papi
    b(M(12, "sorti"), "ding", hz=2093, gain_db=-14), b(M(12, "demi-coquillage"), "ding", hz=2349, gain_db=-12), b(L(13), "ombre", duree_s=3.0, gain_db=-20),
    # 14 : l'autre moitié, elles s'emboîtent
    b(M(14, "main") - 0.1, "ding", hz=1760, gain_db=-13), b(M(14, "A") + 0.05, "ding", hz=2349, gain_db=-9), b(M(14, "A") + 0.2, "vague", duree_s=1.4, gain_db=-12),
    *[b(M(14, "A") + 0.25 + 0.12 * k, "pop", gain_db=-13 - k) for k in range(3)],
    # 15-16 : devant tout le monde, la main à travers le mur
    b(M(16, "à") - 0.05, "eau", duree_s=1.5, gain_db=-9), b(M(16, "travers"), "pop", gain_db=-9), b(M(16, "travers") + 0.14, "pop", gain_db=-11),
    b(M(16, "prise") - 0.1, "ding", hz=1318, gain_db=-10), b(M(16, "Et"), "eau", duree_s=3.2, gain_db=-20),
    # 17-18 : les mains se joignent, un par un
    b(L(17) + 0.5, "pop", gain_db=-12), b(M(17, "mère"), "ding", hz=1568, gain_db=-14),
    b(M(18, "boulanger"), "pop", gain_db=-10), b(M(18, "Les"), "pop", gain_db=-10), b(M(18, "homard") - 0.05, "impact", gain_db=-12), b(M(18, "homard") + 0.08, "boing", gain_db=-10),
    # 19 : un doigt
    b(M(19, "posé") + 0.05, "ding", hz=2349, gain_db=-9), b(M(19, "posé") + 0.1, "pop", gain_db=-12),
    # 20 : la fissure se referme, le mur ne s'écroule pas, il s'ouvre
    b(L(20), "verre", duree_s=1.6, gain_db=-11), b(M(20, "refermée"), "ding", hz=2349, gain_db=-12),
    b(M(20, "écroulé") - 0.1, "tremble", duree_s=2.4, gain_db=-4), b(M(20, "écroulé") - 0.05, "ombre", duree_s=2.4, gain_db=-5), b(M(20, "écroulé"), "foule", variante="oh", duree_s=1.4, gain_db=-11),
    b(T_ARC - 0.1, "vague", duree_s=2.2, gain_db=-3), b(T_ARC, "whoosh", gain_db=-9), b(T_ARC + 0.1, "ombre", duree_s=2.6, gain_db=-6),
    *[b(M(20, "Comme") + 0.12 * k, "ding", hz=hz, gain_db=-12) for k, hz in enumerate([1047, 1319, 1568])],
    # 21 : la porte, des gens qui passent deux par deux
    b(L(21), "eau", duree_s=L(22) - L(21), gain_db=-22), b(L(21) + 0.3, "foule", variante="murmure", duree_s=2.8, gain_db=-22),
    *[b(L(21) + 0.5 + 1.1 * k, "pop", gain_db=-14) for k in range(3)],
    *bulles(22, -12),
    # 23-24 : le rocher, le nouveau cœur, la date
    b(M(23, "nouveau") - 0.05, "ding", hz=1568, gain_db=-13), b(M(23, "nouveau") + 0.05, "gratte", gain_db=-14),
    b(L(24) - 0.1, "ombre", duree_s=T_FIGE - L(24) + 0.3, gain_db=-14), b(T_FIGE - 0.6, "tremble", duree_s=1.2, gain_db=-8),
    # carton : grondement doux à 0,3 s
    b(FIN + 0.3, "ombre", duree_s=2.2, gain_db=-4), b(FIN + 0.3, "impact", gain_db=-9),
]
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 1526, "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL)
