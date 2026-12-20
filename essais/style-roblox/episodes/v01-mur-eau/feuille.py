"""Feuille de musique de « Le mur d'eau » partie 1 (musique.json), écrite depuis les temps de la voix (lignes.json / mots.json).
Relancer après toute nouvelle voix, puis outils/musique/compose.py. Usage : python3 episodes/v01-mur-eau/feuille.py
Musique douce et merveilleuse, légère sur les gags (3-5), tendre dans la cachette, tension dès la ligne 21, presque rien à minuit,
pulsation sur le compte à rebours, coupée net sur « Trois », silence sur le noir, une note sur le carton."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
T_TROIS = M(35, "Trois")
T_NOIR = round(LG[35]["fin"] + 0.22, 3)
FIN = round(T_NOIR + 0.45, 3)
TOTAL = round(FIN + 81 / 30, 3)
sec = lambda a, b, amb, **o: {"debut_s": a, "fin_s": b, "ambiance": amb, **o}
S = [
    sec(0, L(3), "calme", niveau_db=1),
    sec(L(3), L(6), "comique", niveau_db=-3, cale=False),
    sec(L(6), L(10), "calme", cale=False),
    sec(L(10), L(19), "calme", niveau_db=-1, cale=False),
    sec(L(19), L(21), "revelation", niveau_db=-3, cale=False),
    sec(L(21), L(24), "tension", niveau_db=-3, cale=False),
    sec(L(24), L(25), "mystere", niveau_db=-3, melodie=False, cale=False),
    sec(L(25), L(28), "mystere", niveau_db=-8, melodie=False, cale=False),
    sec(L(28), L(33), "tension", niveau_db=-2, melodie=False, cale=False),
    sec(L(33), T_TROIS, "tension", niveau_db=3, melodie=False, cale=False),
    sec(T_TROIS, FIN, "silence"),
    sec(FIN, TOTAL, "silence"),
]
E_ = [
    {"t_s": M(2, "s'écroule") - 0.1, "type": "stab", "force": 0.7},
    {"t_s": L(21), "type": "stab", "force": 0.6},
    {"t_s": L(22) , "type": "stab", "force": 0.5},
    {"t_s": M(24, "Minuit") , "type": "stab", "force": 0.5},
    {"t_s": L(28), "type": "montee", "duree_s": 2.0, "accent": False, "cale": False},
    {"t_s": T_TROIS, "type": "stop"},
]
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
B = [
    # mur d'eau qui s'écroule (insert)
    b(M(2, "s'écroule") - 0.15, "eau", duree_s=1.6, gain_db=-3), b(M(2, "s'écroule") + 0.9, "impact", gain_db=-8),
    b(L(3) - 0.05, "whoosh", gain_db=-10),
    # côté eau : ambiance étouffée sous l'eau
    b(L(4), "eau", duree_s=L(6) - L(4), gain_db=-15), b(M(4, "noyade"), "pop", gain_db=-12), b(M(5, "homards"), "boing", gain_db=-14),
    b(L(7) , "eau", duree_s=L(9) - L(7), gain_db=-16),
    # sable : tracé du bâton, bulles de Nina
    b(M(8, "j'écrivais"), "gratte", gain_db=-8), b(M(8, "j'écrivais") + 0.35, "gratte", gain_db=-8), b(M(8, "sable") - 0.1, "gratte", gain_db=-9),
    b(M(8, "bulles"), "pop", gain_db=-8), b(M(8, "bulles") + 0.12, "pop", gain_db=-10), b(M(8, "Nina") - 0.2, "pop", gain_db=-8),
    b(L(9) - 0.05, "whoosh", gain_db=-8), b(M(9, "Tout") - 0.1, "whoosh", sens="droite", gain_db=-10),
    # la voix de Nina fait des bulles
    *[b(LG[i]["debut"] + 0.03 + 0.09 * k, "pop", gain_db=-13 - k) for i in (11, 14, 17, 24, 26, 27, 31, 33) for k in range(3)],
    *[b(L(12) - 0.05 + 0.13 * k, "pop", gain_db=-9 - k * 0.6) for k in range(7)],
    b(L(13), "tictac", duree_s=1.4, gain_db=-14),
    b(M(16, "Des"), "pop", gain_db=-8), b(M(16, "Des") + 0.1, "pop", gain_db=-9), b(M(16, "bulles"), "pop", gain_db=-9), b(M(16, "partout"), "pop", gain_db=-10),
    b(M(19, "cœur") , "ding", hz=1568, gain_db=-14), b(M(19, "vingt-six"), "ding", hz=1318, gain_db=-10),
    b(L(22) + 0.05, "papier", variante="feuille", gain_db=-10), b(M(22, "toujours"), "tampon", gain_db=-10),
    b(L(23) - 0.05, "whoosh", gain_db=-8), b(M(23, "bras"), "impact", gain_db=-14),
    # nuit
    b(L(25) + 0.1, "whoosh", sens="gauche", gain_db=-12), b(M(25, "barrières"), "raclement", duree_s=0.9, gain_db=-12),
    b(L(29), "whoosh", gain_db=-10), b(M(29, "Le"), "whoosh", gain_db=-12), b(M(29, "Sa"), "whoosh", gain_db=-12),
    # contact : grondement léger sous le « Trois »
    b(M(33, "Un") + 0.1, "ombre", duree_s=T_TROIS - M(33, "Un"), gain_db=-12),
    *[b(t, "impact", gain_db=-16 + 0.6 * i) for i, t in enumerate([L(33, 0.1), L(33, 0.55), L(33, 0.95), M(33, "Un") + 0.2, M(33, "Un") + 0.75, L(34) - 0.1, L(34) + 0.6, M(35, "Trois") - 0.35])],
    b(T_TROIS - 0.08, "ombre", duree_s=0.3, gain_db=-4),
    # carton
    b(FIN + 0.1, "ding", hz=1318, gain_db=-6), b(FIN + 0.1, "ding", hz=1975, gain_db=-12),
]
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 1526, "sous_voix_lu": 21.5, "remontee_db": 4, "sections": S, "evenements": E_, "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(S), "sections,", len(B), "bruitages, durée", TOTAL)
