"""Feuille de sons de a35 (« Le cadeau vide » partie 2, 18/12/2026) : pas de musique (ajoutée dans TikTok, la chaîne publie en « rappel »),
bruitages seuls sous la voix. Usage : python3 episodes/a35-cadeau-vide-p2/feuille.py puis
../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a35-cadeau-vide-p2
Les temps reprennent ceux de src/t4/CadeauVideP2.tsx (T_PRIS, T_GRAB, T_OUVRE_PORTE, T_NOIR…)."""
import json, os, re, unicodedata
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def norm(s): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and norm(q["mot"]) == norm(m)]
    if len(w) <= n:
        return round(L(i, 0.5) + k * 0.2, 3)
    w = w[n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
FIN = round(LG[-1]["fin"] + 0.35, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
T_PRIS = M(4, "pris"); T_GRAB = round(L(12) + 0.46, 3); T_PORTE = round(M(17, "Elle") + 0.02, 3)
T_NOIR = round(LG[-1]["fin"] - 0.12, 3)
B = [
    # accroche v5 (21/12/2026) : règle de la cérémonie, pouvoir, boîte vide (silence net sur « vide »), foule, l'Homme qui vole
    b(0.0, "ding", hz=1568, gain_db=-13), b(0.08, "clochettes", gain_db=-16),
    b(M(0, "Noël") + 0.05, "bois", gain_db=-14), b(M(0, "donne") - 0.1, "whoosh", gain_db=-12),
    b(M(0, "pouvoir") - 0.02, "ding", hz=2093, gain_db=-9), b(M(0, "pouvoir") + 0.02, "clochettes", gain_db=-11),
    b(M(0, "Ruban") - 0.04, "ding", hz=1319, gain_db=-17),
    b(M(0, "Personne") - 0.05, "foule", variante="murmure", duree_s=1.7, gain_db=-14),
    b(M(0, "sauf") - 0.05, "ombre", duree_s=1.4, gain_db=-14), b(M(0, "volait") - 0.12, "ombre", duree_s=1.6, gain_db=-9),
    b(M(0, "volait") + 0.05, "whoosh", gain_db=-9), b(M(0, "tous") + 0.02, "clochettes", gain_db=-17),
    # souvenir en sépia : vent, boîte à musique lointaine, rires étouffés
    b(L(1), "ombre", duree_s=3.6, gain_db=-20), b(M(1, "j'ai") + 0.3, "papier", variante="feuille", gain_db=-12),
    b(M(1, "boîte") + 0.1, "clochettes", gain_db=-21), b(M(1, "Sous") + 0.2, "clochettes", gain_db=-23),
    b(M(2, "Ils") - 0.05, "fichier", fichier="episodes/a35-cadeau-vide-p2/rires-souvenir.wav", duree_s=2.8, gain_db=-6),
    b(L(3) + 0.1, "neige", n=5, pas_s=0.6, gain_db=-8), b(M(3, "Je") + 0.15, "grincement", duree_s=1.0, gain_db=-14),
    b(M(3, "sous") + 0.1, "tictac", duree_s=2.4, gain_db=-20),
    b(M(4, "dit") + 0.1, "bois", gain_db=-14), b(M(4, "cru") + 0.1, "ombre", duree_s=1.2, gain_db=-18),
    b(M(4, "cru") + 0.35, "raclement", duree_s=0.6, gain_db=-12), b(M(4, "Alors") + 0.02, "whoosh", gain_db=-9),
    b(T_PRIS - 0.3, "ombre", duree_s=0.5, gain_db=-8), b(T_PRIS - 0.04, "impact", gain_db=-3), b(T_PRIS - 0.02, "forge", gain_db=-8),
    # le manteau : lumières qui tintent puis s'éteignent une à une (petits « tic » graves)
    b(M(5, "manteau") - 0.2, "whoosh", gain_db=-10), b(M(5, "Dedans") - 0.05, "clochettes", gain_db=-9), b(M(5, "centaines") + 0.2, "clochettes", gain_db=-13),
    b(M(5, "Et") + 0.0, "ombre", duree_s=1.6, gain_db=-14),
] + [b(M(5, "Et") + 0.12 + i * 0.14, "clic", gain_db=-12 - 0.5 * i) for i in range(9)] + [
    b(L(6), "ombre", duree_s=2.4, gain_db=-15), b(M(7, "Viens") + 0.05, "grincement", duree_s=0.8, gain_db=-20),
    b(M(7, "Ce") + 0.1, "foule", variante="murmure", duree_s=2.0, gain_db=-20),
    # l'hésitation : l'écho des rires, puis un silence net
    b(L(8) + 0.1, "ombre", duree_s=0.9, gain_db=-20), b(M(8, "repensé") - 0.05, "fichier", fichier="episodes/a35-cadeau-vide-p2/rires-echo.wav", duree_s=1.8, gain_db=-8),
    # le cri, le bocal
    b(L(9) - 0.03, "foule", variante="oh", duree_s=0.9, gain_db=-4), b(L(9) + 0.0, "ding", hz=2637, gain_db=-10),
    b(M(9, "Un") + 0.2, "ombre", duree_s=1.4, gain_db=-14), b(M(9, "enfermé") + 0.05, "verre", gain_db=-8), b(M(9, "bocal") - 0.25, "bois", gain_db=-16), b(M(9, "bocal"), "clochettes", gain_db=-14),
    b(L(10), "ombre", duree_s=3.8, gain_db=-9), b(L(10) + 0.1, "forge", gain_db=-14), b(M(10, "Pour") - 0.1, "impact", gain_db=-12),
    # onze heures
    b(M(11, "onze") + 0.1, "gong", gain_db=-6), b(M(11, "onze") + 0.75, "gong", gain_db=-9),
    # la poursuite
    b(T_GRAB - 0.15, "whoosh", gain_db=-9), b(T_GRAB, "impact", gain_db=-6), b(T_GRAB + 0.04, "verre", gain_db=-10),
    b(M(12, "Et") + 0.05, "neige", n=7, pas_s=0.2, gain_db=-4),
    b(L(13), "neige", n=10, pas_s=0.2, gain_db=-5), b(L(13) + 0.1, "raclement", duree_s=1.8, gain_db=-12), b(L(13) + 0.1, "ombre", duree_s=1.8, gain_db=-14),
    b(M(13, "Eux") + 0.15, "forge", gain_db=-12),
    b(L(14) - 0.1, "neige", n=10, pas_s=0.2, gain_db=-5), b(L(15), "neige", n=4, pas_s=0.2, gain_db=-6),
    # l'atelier
    b(L(16) + 0.1, "neige", n=7, pas_s=0.2, gain_db=-5), b(M(16, "sous") + 0.05, "raclement", duree_s=0.6, gain_db=-8),
    b(M(16, "Le") + 0.0, "ombre", duree_s=2.8, gain_db=-18),
    b(L(17) + 0.3, "tictac", duree_s=T_PORTE - L(17), gain_db=-19), b(M(17, "Je") + 0.0, "clochettes", gain_db=-24),
    b(T_PORTE - 0.1, "grincement", duree_s=1.4, gain_db=-6), b(T_PORTE + 0.05, "clochettes", gain_db=-12), b(T_PORTE + 0.3, "whoosh", gain_db=-14),
    b(L(18), "tictac", duree_s=3.2, gain_db=-17), b(L(18) + 0.05, "clochettes", gain_db=-20),
    b(M(18, "Toutes") + 0.1, "papier", variante="feuille", gain_db=-12), b(M(18, "Avec") + 0.1, "papier", variante="feuille", gain_db=-12),
    b(L(19) + 0.1, "tictac", duree_s=2.0, gain_db=-17),
    b(L(20) + 0.1, "papier", variante="froisse", gain_db=-9),
    b(M(21, "C'est") + 0.1, "ding", hz=2349, gain_db=-14), b(M(21, "remplis") - 0.05, "clochettes", gain_db=-12),
    # la fin : tic-tac fort, la suie qui passe, silence sur « aussi »
    b(L(22) - 0.05, "tictac", duree_s=4.4, gain_db=-8), b(L(22) + 0.1, "gong", gain_db=-14),
    b(M(22, "Sous") + 0.0, "ombre", duree_s=2.2, gain_db=-12), b(M(22, "Sous") + 0.2, "raclement", duree_s=1.8, gain_db=-16),
    b(L(23) - 0.25, "impact", gain_db=-8), b(L(23) - 0.1, "ombre", duree_s=1.6, gain_db=-8), b(L(23) + 0.05, "forge", gain_db=-12),
]
m = {"duree_s": FIN, "tonalite": "ré mineur", "tempo": 96, "graine": 35, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
