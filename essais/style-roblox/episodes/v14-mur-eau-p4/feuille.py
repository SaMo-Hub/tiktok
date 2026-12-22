"""Bruitages de « Le mur d'eau » partie 4 « La date » (musique.json), écrits depuis les temps de la voix (lignes.json / mots.json).
Relancer après toute nouvelle voix, puis outils/musique/compose.py, puis mixrires.sh (rires de la classe = clone de la voix de Sacha).
Pas de musique (règle de la chaîne). Lignes 0 à 11 : première moitié ; lignes 12 à 22 : ambiance seulement (à compléter avec le carton)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
DT = 0.95   # silence inséré à 9,0 s (decaler_voix.py) : les temps absolus d'avant le décalage s'y ajoutent
NL = len(LG) - 1
T_FIGE = round(L(NL, 1) + 0.1, 3); T_NOIR = round(T_FIGE + 0.5, 3); FIN = round(T_NOIR + 0.5, 3); TOTAL = round(FIN + 1.0, 3)
T_PASSE_S = M(19, "flottaient") - 0.1
T17 = L(16) - 0.33; T17B = M(16, "Nina") - 0.04
T_REC = M(3, "recraché"); T_FLY = T_REC - 0.2; T_LAND = T_REC + 0.55; T_DIVE = M(4, "deux")
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
bulles = lambda i, g=-13: [b(L(i) + 0.03 + 0.09 * k, "pop", gain_db=g - k) for k in range(3)]
B = [
    # 0 : le mur d'eau, l'arche, deux mains
    b(L(0) - 0.05, "ombre", duree_s=L(1) - L(0) + 0.4, gain_db=-12), b(L(0) + 0.1, "eau", duree_s=3.2, gain_db=-20), b(L(0) + 0.4, "foule", variante="murmure", duree_s=3.0, gain_db=-24),
    b(M(0, "deux", 0, 1) - 0.04, "whoosh", gain_db=-14), b(M(0, "mains") - 0.03, "ding", hz=1568, gain_db=-13), b(M(0, "mains") + 0.0, "pop", gain_db=-14),
    # 1 : Léo, Nina (bulles), « quatre jours » : flash-forward froid
    *bulles(1, -16), b(M(1, "Et") - 0.1, "whoosh", gain_db=-11), b(M(1, "quatre") - 0.05, "ding", hz=1047, gain_db=-11), b(M(1, "quatre") + 0.02, "impact", gain_db=-14),
    b(M(1, "quatre") + 0.1, "gratte", gain_db=-16), b(8.95, "whoosh", gain_db=-14), b(9.05, "ombre", duree_s=1.25, gain_db=-12), b(9.1, "eau", duree_s=1.2, gain_db=-21),
    # 2 : la porte s'est ouverte, toute la ville a fait la queue
    b(L(2) - 0.05, "ombre", duree_s=1.3, gain_db=-14), b(M(2, "porte"), "pop", gain_db=-13), b(M(2, "ouverte"), "vague", duree_s=1.2, gain_db=-14),
    b(M(2, "queue") - 0.1, "foule", variante="murmure", duree_s=1.6, gain_db=-17), b(M(2, "queue") - 0.05, "boing", gain_db=-16),
    # 3 : le boulanger recraché
    b(L(3), "foule", variante="murmure", duree_s=1.5, gain_db=-22), b(T_FLY - 0.15, "whoosh", gain_db=-9), b(T_REC - 0.28, "impact", gain_db=-9),
    b(T_REC - 0.12, "vague", duree_s=1.2, gain_db=-8), b(T_REC - 0.05, "eau", duree_s=1.6, gain_db=-8),
    b(T_LAND - 0.05, "impact", gain_db=-10), b(T_LAND, "eau", duree_s=1.2, gain_db=-12), b(T_LAND + 0.15, "boing", gain_db=-14),
    *[b(T_LAND + 0.3 + 0.17 * k, "pop", gain_db=-17 - k) for k in range(5)], b(M(3, "Trempé"), "pop", gain_db=-13),
    b(M(3, "La", 0, 1) + 0.15, "boing", gain_db=-16),
    # 4 : le maire coincé dans le mur
    b(T_DIVE - 0.25, "whoosh", gain_db=-10), b(T_DIVE + 0.28, "impact", gain_db=-9), b(T_DIVE + 0.3, "vague", duree_s=1.2, gain_db=-8), b(T_DIVE + 0.35, "eau", duree_s=1.6, gain_db=-12),
    *[b(T_DIVE + 0.5 + 0.12 * k, "pop", gain_db=-15 - k) for k in range(6)], *[b(M(4, "coincé") + 0.1 + 0.45 * k, "boing", gain_db=-17) for k in range(3)],
    b(M(4, "soir") + 0.1, "ding", hz=880, gain_db=-17),
    # 5 : pompier et homard : la pince
    b(L(5) - 0.05, "foule", variante="oh", duree_s=1.0, gain_db=-20), b(M(5, "homard") - 0.05, "ding", hz=988, gain_db=-14), b(23.63 + DT - 0.02, "bois", gain_db=-8), b(23.63 + DT, "impact", gain_db=-9),
    b(23.63 + DT + 0.05, "tremble", duree_s=0.6, gain_db=-14), b(M(5, "Personne") - 0.05, "foule", variante="oh", duree_s=1.4, gain_db=-14),
    # 6 : seize heures, main dans la main
    b(L(6) - 0.03, "pop", gain_db=-11), *[b(L(6) + 0.1 + 0.3 * k, "bois", gain_db=-21) for k in range(3)], b(M(6, "seize") - 0.05, "ding", hz=1568, gain_db=-11), b(M(6, "seize") - 0.02, "ding", hz=784, gain_db=-10),
    b(M(6, "Main") - 0.1, "eau", duree_s=1.2, gain_db=-16), b(M(6, "Main") + 0.35, "pop", gain_db=-15),
    # 7-8 : la classe
    b(L(7) - 0.04, "whoosh", gain_db=-14), b(L(7), "foule", variante="murmure", duree_s=4.0, gain_db=-24),
    b(M(7, "Sinon") - 0.05, "pop", gain_db=-14), b(M(7, "noie") - 0.05, "ding", hz=659, gain_db=-14), *bulles(7, -17),
    *[b(33.38 + DT + 0.2 * k, "gratte", gain_db=-15 - (k % 2)) for k in range(5)], b(34.5 + DT, "bois", gain_db=-14),
    b(M(8, "oui") - 0.02, "pop", gain_db=-13),
    # 9 : sous l'eau
    b(L(9) - 0.05, "eau", duree_s=4.5, gain_db=-17), b(L(9), "foule", variante="murmure", duree_s=4.0, gain_db=-24), b(L(9) + 0.1, "whoosh", gain_db=-13),
    *bulles(9, -16), b(M(9, "coule") - 0.05, "boing", gain_db=-13), b(M(9, "coule") + 0.1, "pop", gain_db=-12),
    b(M(9, "bébés") - 0.05, "whoosh", gain_db=-14), b(M(9, "bébés") + 0.1, "pop", gain_db=-13), b(M(9, "bébés") + 0.3, "ding", hz=1319, gain_db=-14),
    # 10-11 : le rocher, la date qui se grave
    b(L(10), "ombre", duree_s=4.0, gain_db=-20), b(L(10) + 0.2, "eau", duree_s=3.0, gain_db=-24), *[b(L(10) + 0.3 + 0.6 * k, "pop", gain_db=-24) for k in range(3)],
    b(M(10, "Notre") - 0.06, "ding", hz=1175, gain_db=-14), b(M(10, "date") - 0.05, "ding", hz=1568, gain_db=-12),
    b(L(11) - 0.1, "whoosh", gain_db=-13), b(L(11) + 0.1, "ombre", duree_s=3.2, gain_db=-14),
    *[b(L(11) + 0.4 + 0.22 * k, "gratte", gain_db=-11 - 0.7 * k) for k in range(5)], b(M(11, "matin") + 0.05, "ding", hz=1319, gain_db=-14), b(M(11, "peu") + 0.0, "ding", hz=1568, gain_db=-14),
    b(M(11, "gravait") - 0.1, "tremble", duree_s=1.6, gain_db=-12), *[b(M(11, "gravait") + 0.1 + 0.3 * k, "gratte", gain_db=-12) for k in range(4)],
    # 12 : papi fait le grand tour (pas dans le sable, grondement sourd sur « dunes »)
    b(L(12) + 0.1, "raclement", duree_s=2.6, gain_db=-27), b(M(12, "dunes") + 0.05, "ombre", duree_s=1.4, gain_db=-24),
    # 13 : Léo souffle sur la dalle
    b(M(13, "matin") - 0.15, "whoosh", gain_db=-22), b(M(13, "matin") + 0.25, "whoosh", gain_db=-24), *[b(M(13, "matin") + 0.1 + 0.18 * k, "gratte", gain_db=-25 - k) for k in range(4)],
    # 14 : « 24.12 » gravé net, coup de zoom
    b(M(14, "Vingt-quatre") - 0.03, "ding", hz=880, gain_db=-13), b(M(14, "décembre") - 0.02, "impact", gain_db=-12), b(M(14, "décembre") + 0.05, "tremble", duree_s=0.7, gain_db=-17),
    # 15 : « dans quatre jours » : grondement d'eau sourd et doux, yeux qui s'agrandissent
    b(M(15, "Dans") - 0.05, "ombre", duree_s=1.9, gain_db=-17), b(M(15, "quatre") - 0.03, "ding", hz=659, gain_db=-16),
    # 16 : Léo court (souffle et pas), Nina de son côté, silence sur « première fois »
    *[b(T17 + 0.06 + 0.31 * k, "whoosh", gain_db=-25) for k in range(4)], b(T17, "raclement", duree_s=1.3, gain_db=-23), b(T17B, "eau", duree_s=2.4, gain_db=-22),
    b(M(16, "Nina") - 0.02, "pop", gain_db=-18), b(M(16, "première") - 0.08, "ombre", duree_s=2.6, gain_db=-18),
    # 17 : Léo essoufflé
    b(L(17) + 0.12, "whoosh", gain_db=-27), b(L(17) + 0.62, "whoosh", gain_db=-28),
    # 18 : Nina parle sous l'eau : bulles sur chaque mot
    *bulles(18, -15), *[b(M(18, w) + 0.02, "pop", gain_db=-20) for w in ("vois", "matins", "début")],
    # 19 : la mère remplit des cartons (scotch qui se déroule), un carton passe
    b(M(19, "remplissait") + 0.05, "raclement", duree_s=1.0, gain_db=-23), *[b(M(19, "cartons") + 0.05 + 0.13 * k, "gratte", gain_db=-19 - k) for k in range(5)],
    b(T_PASSE_S - 0.05, "whoosh", gain_db=-15), b(T_PASSE_S + 0.1, "pop", gain_db=-17),
    # 20 : elle pleurait, les bulles ne remontent pas
    b(M(20, "pleurait") - 0.05, "ding", hz=523, gain_db=-21), b(M(20, "Sous") - 0.1, "ombre", duree_s=3.0, gain_db=-24),
    b(M(20, "bulles") + 0.15, "pop", gain_db=-19), b(M(20, "bulles") + 0.18, "ding", hz=1319, gain_db=-20),
    # 21 : la paume de Léo sur la paroi
    b(L(21) + 0.05, "eau", duree_s=1.4, gain_db=-20), b(M(21, "se") + 0.35, "ding", hz=784, gain_db=-16), b(M(21, "se") + 0.38, "pop", gain_db=-18),
    # 12 à 22 : ambiance d'eau qui s'arrête avant la dernière réplique (silence sur « Léo… le vingt-quatre, à minuit… »)
    b(L(12) + 0.4, "eau", duree_s=L(NL) - L(12) - 0.45, gain_db=-28),
    # carton
    b(FIN + 0.3, "ombre", duree_s=0.7, gain_db=-6), b(FIN + 0.3, "impact", gain_db=-9),
]
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 2412, "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL)
