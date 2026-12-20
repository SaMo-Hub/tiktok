"""Feuille de sons de « La montagne de cadeaux » partie 1 (v02, 17/12/2026) : pas de musique (règle de la chaîne), bruitages seuls sous la voix.
Usage : python3 episodes/v02-montagne-p1/feuille.py puis ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/v02-montagne-p1
Les temps reprennent ceux de src/t4/Montagne.tsx (T_T0 = chute du maire, T_FIGE = image figée, T_NOIR)."""
import json, math, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
T_NOIR = round(LG[24]["fin"] + 0.22, 3)
FIN = round(T_NOIR + 0.45, 3)
TOTAL = round(FIN + 81 / 30, 3)
T_FIGE = M(24, "même", 0.3)
T_POSE = round(M(20, "sauté") + 0.95, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
B = [
    # la montagne, un par jour
    b(M(0, "grossit") - 0.3, "paquets", n=6, duree_s=1.6, gain_db=-8),
    b(L(1), "neige", n=5, pas_s=0.42, gain_db=-4), b(M(1, "un") + 0.1, "papier", variante="froisse", duree_s=0.5, gain_db=-12),
    # les cadeaux : four en or, château, plancha
    b(M(2, "or"), "ding", hz=1568, gain_db=-12), b(M(2, "château") - 0.2, "pop", gain_db=-10), b(M(2, "plancha") - 0.3, "papier", variante="froisse", duree_s=0.6, gain_db=-11),
    # le cadeau spécial, au fond de la montagne
    b(L(3), "whoosh", gain_db=-10), b(M(3, "cadeau"), "ding", hz=2093, gain_db=-12), b(M(3, "vœu"), "ding", hz=2637, gain_db=-14),
    # Léo
    b(M(4, "Trois") - 0.1, "paquets", n=8, duree_s=0.9, gain_db=-9), b(M(4, "Un") + 0.1, "papier", variante="froisse", duree_s=0.7, gain_db=-10),
    b(M(4, "caillou"), "pop", hauteur=0.7, gain_db=-8), b(M(4, "Kevin"), "pop", hauteur=1.1, gain_db=-9),
    # la montagne avale la ville
    b(L(5), "paquets", n=6, duree_s=1.4, gain_db=-9), b(M(5, "maison") - 0.1, "tremble", duree_s=1.3, gain_db=-12),
    # le maire et ses douze pelleteuses
    b(M(6, "pelleteuses") - 0.3, "moteur", duree_s=3.4, force=0.9, gain_db=-8), b(M(6, "pelleteuses") + 0.25, "klaxon", duree_s=0.3, gain_db=-16),
    # papi
    b(M(7, "bonnet"), "papier", variante="froisse", duree_s=0.4, gain_db=-12), b(M(7, "lampe") + 0.1, "clic", gain_db=-8),
    b(M(7, "Suis-moi") - 0.15, "whoosh", gain_db=-10),
    # le passage derrière le sapin
    b(L(8), "neige", n=4, pas_s=0.42, gain_db=-5), b(M(8, "Comme") + 0.15, "paquets", n=4, duree_s=0.8, gain_db=-7),
    # dedans : le passage, chaud
    b(L(9), "raclement", duree_s=3.0, gain_db=-14), b(M(9, "Ça"), "ding", hz=1760, gain_db=-16),
    # de plus en plus vieux
    b(M(10, "Mille") - 0.12, "whoosh", gain_db=-12), b(M(10, "Mille", 0, 1) - 0.12, "whoosh", sens="gauche", gain_db=-12), b(M(10, "Mille", 0, 2) - 0.12, "whoosh", gain_db=-12),
    b(L(10) + 0.3, "raclement", duree_s=2.6, gain_db=-14),
    # les pelleteuses au-dessus : de plus en plus près
    b(L(11) - 0.1, "tremble", duree_s=3.2, gain_db=-5), b(L(11), "moteur", duree_s=3.2, force=0.7, gain_db=-13),
    b(M(11, "pelleteuses"), "paquets", n=5, duree_s=1.0, gain_db=-7), b(M(11, "De"), "paquets", n=6, duree_s=1.2, gain_db=-6),
    # la boîte
    b(M(12, "boîte") - 0.1, "ding", hz=1568, gain_db=-10), b(M(12, "brillait"), "ding", hz=2093, gain_db=-12),
    # la liste
    b(L(13), "papier", variante="feuille", gain_db=-12), b(L(14), "papier", variante="feuille", gain_db=-12), b(M(14, "Mille", 0, 1), "papier", variante="feuille", gain_db=-13),
    b(M(15, "signé"), "papier", variante="feuille", gain_db=-12), b(M(15, "maire"), "tampon", gain_db=-10),
    # la montagne, c'était nous
    b(L(16) - 0.1, "ombre", duree_s=2.6, gain_db=-10),
    # la ligne grattée, l'étoile
    b(M(17, "étoile"), "ding", hz=2637, gain_db=-12), b(M(17, "effacé") - 0.15, "gratte", duree_s=0.8, gain_db=-11),
    b(M(18, "Un"), "ding", hz=1318, gain_db=-16),
    # le plafond s'ouvre
    b(L(19) - 0.05, "tremble", duree_s=1.6, gain_db=-4), b(M(19, "plafond") - 0.05, "impact", gain_db=-6), b(M(19, "ouvert") - 0.1, "paquets", n=12, duree_s=1.6, gain_db=-4),
    b(M(19, "ouvert") - 0.1, "whoosh", gain_db=-9),
    # le maire saute, deux mains sur la boîte
    b(M(20, "sauté") - 0.35, "coulisse", variante="descend", gain_db=-11), b(T_POSE - 0.03, "chute", gain_db=-6), b(T_POSE + 0.05, "paquets", n=3, duree_s=0.5, gain_db=-8),
    b(M(20, "attrapé"), "prise", gain_db=-9), b(M(20, "Moi"), "prise", gain_db=-9),
    # la nouvelle ligne dorée
    b(M(21, "nouvelle") - 0.05, "gratte", duree_s=1.1, gain_db=-14), b(M(21, "nouvelle"), "ding", hz=1568, gain_db=-10), b(M(21, "apparue") + 0.25, "ding", hz=2093, gain_db=-10),
    b(L(22), "ding", hz=1760, gain_db=-14),
    # regards
    b(L(23) - 0.1, "ombre", duree_s=2.4, gain_db=-8), b(L(23), "tictac", duree_s=1.6, gain_db=-16),
    # les bouches s'ouvrent : coup, puis le noir
    b(M(24, "ouvert") + 0.04, "ombre", duree_s=0.9, gain_db=-4), b(T_FIGE, "impact", gain_db=-3),
    # carton
    b(FIN + 0.1, "ding", hz=1318, gain_db=-8), b(FIN + 0.1, "ding", hz=1975, gain_db=-14),
]
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 1924, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL, "T_FIGE", T_FIGE)
