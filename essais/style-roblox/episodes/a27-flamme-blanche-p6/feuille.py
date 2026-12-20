"""Feuille de sons de a27 (« La flamme blanche », fin de la saison 1, 20/12/2026) : pas de musique (Sacha ajoute un son TikTok), bruitages seuls sous la voix, aucun rire.
Usage : python3 episodes/a27-flamme-blanche-p6/feuille.py puis ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a27-flamme-blanche-p6
Les temps reprennent ceux de src/t4/FlammeP6Sim.ts (T_LANT, T_IMP, T_SALVE, T_PRISE0, T_POSE…) : à recaler ensemble."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
FIN = round(LG[-1]["fin"] + 0.3, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
H = lambda i, n=0: [0, 0, 0][0] + 0   # (inutilisé)
hash_ = lambda i, j=0: (lambda s: s - int(s))(abs(__import__("math").sin(i * 127.1 + j * 311.7) * 43758.5453))
T_LANT = M(3, "lanternes"); T_TORCHE = M(3, "torches"); T_FEN = M(3, "fenêtres"); T_RUE = M(3, "Rue"); T_EAT_FIN = L(3, 1) + 0.25
T_RUB0 = M(4, "ombres") - 0.3; T_MERE_OMB = M(5, "première"); T_FEU_ORD = L(6) + 0.1
T_SALVE = M(7, "tiré") - 0.12; T_IMP = L(8) - 0.02
T_DEMO_RING = M(11, "partout") - 0.25; T_CLIMB0 = L(12) + 0.1; T_CLIMB1 = M(12, "toit") + 0.05
T_FILLE = M(15, "fillette") - 0.1; T_ALLUM = M(16, "l'allumeur"); T_BOUL = M(16, "boulanger"); T_RUE_L = M(16, "toute"); T_MERE_L = M(17, "allumé") - 0.1
T_RISE0 = L(18) - 0.2; T_PALE0 = L(20) - 0.05
T_PRISE0 = L(22) - 0.05; T_BLANC = M(22, "blanches")
T_SAUT0 = M(23, "posée") - 0.55; T_POSE = M(23, "posée") + 0.15; T_ONDE = T_POSE + 0.1
T_RENDU = M(24, "rendu") - 0.1; T_SHRINK0 = L(25) + 0.05; T_SHRINK1 = M(25, "assez") + 0.1
T_BADGE = M(28, "donné"); T_OIS_M = M(29, "oiseau") - 0.1; T_OIS_2 = M(29, "deuxième") - 0.55; T_ENVOL = L(30) - 0.1
T_LIVRE = M(31, "ouvert") - 0.3; T_ARRET = M(33, "arrêtée") - 0.5; T_YEUX = M(33, "arrêtée") + 0.05
PENTA = [1319, 1568, 1760, 2093, 2349, 2637, 3136, 3520]
B = [
    # ligne 0-1 : l'ombre géante au-dessus de la ville, la dernière fenêtre aspirée
    b(0.0, "ombre", duree_s=3.4, gain_db=-8), b(0.3, "whoosh", gain_db=-9), b(0.45, "extinction", gain_db=-6), b(L(1) + 0.1, "ombre", duree_s=1.6, gain_db=-12),
    # ligne 2 : l'Orbe
    b(L(2) - 0.05, "ombre", duree_s=4.5, gain_db=-8), *[b(L(2) + 0.12 + i * 0.2, "ding", hz=hz, gain_db=-16) for i, hz in enumerate((523, 587, 659, 698, 784, 880))],
    # ligne 3 : elle avale les lanternes, les torches, les fenêtres, rue après rue
    b(T_LANT - 0.35, "ombre", duree_s=3.2, gain_db=-4), b(T_LANT - 0.1, "whoosh", gain_db=-6), b(T_LANT, "extinction", gain_db=-5),
    b(T_TORCHE - 0.1, "whoosh", gain_db=-6), b(T_TORCHE, "extinction", gain_db=-3), b(T_FEN - 0.1, "whoosh", gain_db=-5),
    *[b(T_FEN + 0.05 + i * 0.16, "extinction", gain_db=-9) for i in range(5)], b(T_RUE, "extinction", gain_db=-2), b(T_EAT_FIN - 0.2, "chute", gain_db=-10),
    # ligne 4 : la foule fuit, les ombres sont arrachées, on s'efface
    b(L(4) - 0.05, "foule", variante="oh", duree_s=1.4, gain_db=-5), b(L(4) + 0.2, "rue", duree_s=1.6, gain_db=-14), b(L(4) + 0.4, "raclement", duree_s=1.8, gain_db=-12),
    *[x for i in range(5) for x in (b(T_RUB0 + 0.35 * i, "whoosh", gain_db=-6), b(T_RUB0 + 0.35 * i + 0.1, "ombre", duree_s=1.0, gain_db=-9))],
    b(M(4, "Et") + 0.2, "ding", hz=392, gain_db=-12), b(M(4, "s'efface"), "ombre", duree_s=1.2, gain_db=-8),
    # ligne 5 : l'ombre de la mère
    b(T_MERE_OMB - 0.2, "whoosh", gain_db=-3), b(T_MERE_OMB, "ombre", duree_s=1.6, gain_db=-5), b(M(5, "mère"), "ding", hz=523, gain_db=-10),
    # ligne 6-7 : « Le feu ! », la salve
    b(T_FEU_ORD, "foule", variante="oh", duree_s=1.0, gain_db=-8), b(T_SALVE - 0.5, "forge", gain_db=-8), b(T_SALVE - 0.05, "whoosh", gain_db=-2), b(T_SALVE, "forge", gain_db=-1),
    *[b(T_SALVE + 0.02 * i, "forge", gain_db=-8) for i in range(1, 6)], b(T_SALVE + 0.3, "whoosh", gain_db=-5),
    # ligne 8 : l'impact, l'ombre double
    b(T_IMP - 0.05, "impact", gain_db=2), b(T_IMP, "forge", gain_db=0), b(T_IMP + 0.02, "ombre", duree_s=2.6, gain_db=0), b(T_IMP + 0.15, "raclement", duree_s=0.9, gain_db=-10), b(T_IMP + 0.3, "foule", variante="oh", duree_s=1.0, gain_db=-6),
    # ligne 9 : l'Orbe se nourrit
    b(L(9) - 0.05, "ombre", duree_s=2.0, gain_db=-4), b(L(9) + 0.1, "whoosh", gain_db=-8), b(L(9) + 0.6, "whoosh", gain_db=-10),
    # ligne 10 : Milo baisse les yeux
    b(L(10) + 0.2, "ombre", duree_s=1.8, gain_db=-14),
    # ligne 11 : la démonstration : une lanterne, puis un cercle de lueurs
    b(L(11) + 0.05, "ding", hz=1568, gain_db=-12), *[b(T_DEMO_RING + 0.07 * i, "ding", hz=PENTA[i % 8] // 2 if i % 3 == 0 else PENTA[i % 8], gain_db=-13) for i in range(11)],
    b(M(11, "Celle-là") - 0.1, "clochettes", duree_s=1.2, gain_db=-12),
    # ligne 12-13 : il monte sur le toit et crie
    b(T_CLIMB0, "whoosh", gain_db=-8), b(T_CLIMB1, "impact", gain_db=-7), b(L(13) - 0.05, "foule", variante="oh", duree_s=0.8, gain_db=-12), b(M(13, "allumez-vous") - 0.1, "gong", gain_db=-14),
    # ligne 14 : silence tendu
    b(L(14) + 0.1, "ombre", duree_s=2.8, gain_db=-16),
    # ligne 15-17 : les lueurs s'allument une à une, la mère allume sa bougie
    b(T_FILLE - 0.05, "ding", hz=2349, gain_db=-8), b(T_ALLUM - 0.02, "ding", hz=2093, gain_db=-8), b(T_BOUL - 0.02, "ding", hz=1760, gain_db=-8),
    *[b(T_RUE_L + 0.05 + i * 0.075, "ding", hz=PENTA[i % 8], gain_db=-12) for i in range(8)], b(T_MERE_L - 0.1, "pop", gain_db=-8), b(T_MERE_L, "ding", hz=1319, gain_db=-8), b(T_MERE_L + 0.2, "ding", hz=1976, gain_db=-12),
    # ligne 18 : mille lumières, dix mille : nappage lumineux qui monte
    b(T_RISE0, "clochettes", duree_s=3.0, gain_db=-6),
    *[b(L(18) - 0.2 + i * (0.075 - 0.00115 * i) , "ding", hz=PENTA[int(hash_(i, 2) * 8)] * (2 if i > 14 else 1), gain_db=-17 + min(8, i * 0.2)) for i in range(40)],
    # ligne 19 : plus d'ombres
    b(L(19) + 0.1, "gong", gain_db=-14), b(M(19, "rien"), "ding", hz=3136, gain_db=-10),
    # ligne 20-21 : la pâleur, la peur de l'Orbe
    b(T_PALE0 - 0.05, "tremble", duree_s=1.2, gain_db=-7), b(T_PALE0, "ombre", duree_s=1.6, gain_db=-6), b(L(21) - 0.05, "ombre", duree_s=1.5, gain_db=-3), b(L(21) + 0.3, "foudre", duree_s=0.8, gain_db=-14),
    # ligne 22 : les lumières convergent dans la paume, puis blanches
    *[b(T_PRISE0 + 0.12 * i, "whoosh", gain_db=-11 + (0.35 * i if i < 8 else 3)) for i in range(15)], *[b(T_PRISE0 + 0.2 + 0.11 * i, "ding", hz=PENTA[i % 8], gain_db=-15) for i in range(14)],
    b(T_BLANC - 0.25, "ombre", duree_s=0.8, gain_db=-8), b(T_BLANC, "gong", gain_db=-1), b(T_BLANC, "ding", hz=4186, gain_db=-7),
    # ligne 23 : une flamme blanche, le saut, la paume sur son cœur, l'onde
    b(L(23) + 0.1, "clochettes", duree_s=1.0, gain_db=-14), b(T_SAUT0 - 0.04, "whoosh", gain_db=-1), b(T_SAUT0, "ombre", duree_s=0.7, gain_db=-9),
    b(T_POSE - 0.03, "impact", gain_db=-2), b(T_POSE, "gong", gain_db=1), b(T_ONDE, "clochettes", duree_s=1.6, gain_db=-4), b(T_ONDE + 0.05, "ding", hz=2637, gain_db=-5),
    # ligne 24 : elle rend toutes les ombres
    b(L(24) + 0.3, "ombre", duree_s=1.6, gain_db=-12), *[b(T_RENDU + 0.15 * i, "whoosh", gain_db=-8) for i in range(6)], b(T_RENDU + 0.5, "ding", hz=1568, gain_db=-8), b(T_RENDU + 0.9, "ding", hz=1976, gain_db=-8),
    # ligne 25 : elle rétrécit en spirale
    b(T_SHRINK0 - 0.05, "ombre", duree_s=2.8, gain_db=-6), b(T_SHRINK1 - 0.1, "pop", gain_db=-6),
    # ligne 26-27 : « Pourquoi ? » / « Parce qu'une lumière sans ombre… »
    b(L(26) + 0.05, "ombre", duree_s=1.4, gain_db=-12), b(M(27, "Parce") + 0.3, "ding", hz=1568, gain_db=-12), b(M(27, "pas") - 0.1, "ding", hz=1175, gain_db=-12),
    # ligne 28 : l'insigne, la salle applaudit
    b(T_BADGE - 0.3, "foule", variante="murmure", duree_s=1.6, gain_db=-12), b(T_BADGE, "ding", hz=2637, gain_db=-6), b(T_BADGE + 0.05, "clochettes", duree_s=0.9, gain_db=-10),
    b(T_BADGE + 0.1, "claps", n=10, pas_s=0.2, gain_db=-5), b(T_BADGE + 0.3, "foule", variante="acclamation", duree_s=2.0, gain_db=-12),
    # ligne 29-30 : la chaumière, la bougie, les deux oiseaux
    b(L(29) - 0.05, "bois", gain_db=-16), b(T_OIS_M, "ding", hz=1568, gain_db=-12), b(T_OIS_2, "ding", hz=1976, gain_db=-12), b(T_OIS_2 + 0.1, "ombre", duree_s=1.0, gain_db=-12),
    *[b(T_ENVOL + 0.22 * i, "whoosh", gain_db=-15) for i in range(9)], b(T_ENVOL + 0.2, "clochettes", duree_s=1.6, gain_db=-14),
    # ligne 31 : la tour, le livre, la poussière
    b(L(31) - 0.05, "ombre", duree_s=2.4, gain_db=-12), b(T_LIVRE - 0.1, "papier", variante="feuille", gain_db=-4), b(T_LIVRE + 0.25, "vapeur", duree_s=1.0, gain_db=-18), b(T_LIVRE + 0.5, "papier", variante="feuille", gain_db=-8),
    # ligne 32-33 : la directrice, la rue vide, les pas de Côme puis le silence, le grave des yeux rouges
    b(L(32) + 0.1, "ombre", duree_s=1.8, gain_db=-14),
    *[b(L(33) + 0.2 + 0.62 * i, "impact", gain_db=-22) for i in range(0, 4)],
    b(T_ARRET, "ding", hz=392, gain_db=-14), b(T_YEUX - 0.1, "ombre", duree_s=1.6, gain_db=-2), b(T_YEUX, "impact", gain_db=-1), b(T_YEUX + 0.05, "gong", gain_db=-8),
]
for x in B:
    g = x.get("gain_db", 0.0)
    x["gain_db"] = round(g - 3 - (max(0.0, g + 6) * 0.8), 2)   # v2 : les bruitages restent nettement sous la voix
B.sort(key=lambda x: x["t_s"])
m = {"duree_s": FIN, "tonalite": "mi mineur", "tempo": 96, "graine": 27, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
