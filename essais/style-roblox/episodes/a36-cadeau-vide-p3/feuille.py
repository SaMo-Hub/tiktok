"""Feuille de sons de a36 (« Le cadeau vide » partie 3 — Minuit, 18/12/2026) : pas de musique (ajoutée dans TikTok, la chaîne publie en « rappel »),
bruitages seuls sous la voix. Usage : python3 episodes/a36-cadeau-vide-p3/feuille.py puis
../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a36-cadeau-vide-p3
Les temps reprennent ceux de src/t4/CadeauVideP3.tsx (T_BOOM, TH, T_ENV, …). Fin : rien après « Moi, si » sauf le vent."""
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
FIN = round(LG[-1]["fin"] + 1.5, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
T_BOOM = round(M(6, "explosé") + 0.02, 3)
TH = [M(10, "lançait") - 0.05, M(10, "boîtes") - 0.12, M(10, "vides") + 0.1]
T_ENV = round(M(18, "Toutes") - 0.05, 3)
B = [
    # accroche : minuit moins dix, l'Homme derrière la porte
    # v5 : tic-tac dès l'image 0 ; couvercle + glace sur « pouvoir » ; aspiration grave sur « vole » ; verre sur « l'étoile » ; extinction sur « toujours » ; tic-tac fort sur « dix »
    b(0.0, "tictac", duree_s=2.4, gain_db=-13), b(M(0, "cadeau") + 0.1, "bois", gain_db=-16), b(M(0, "cadeau") + 0.25, "clochettes", duree_s=1.0, gain_db=-20),
    b(M(0, "pouvoir") - 0.1, "clochettes", duree_s=1.4, gain_db=-11), b(M(0, "pouvoir") - 0.05, "ding", hz=2637, gain_db=-12),
    b(M(0, "l'Homme") - 0.1, "ombre", duree_s=1.3, gain_db=-16), b(M(0, "les") - 0.1, "ombre", duree_s=1.4, gain_db=-9), b(M(0, "vole") - 0.15, "whoosh", gain_db=-9), b(M(0, "vole") + 0.1, "ding", hz=1568, gain_db=-12),
    b(M(0, "l'étoile") - 0.05, "verre", gain_db=-11), b(M(0, "l'étoile") + 0.1, "ding", hz=2093, gain_db=-12),
    b(M(0, "toujours") - 0.1, "extinction", gain_db=-12),
    b(M(0, "Il", 0, 2) - 0.1, "tictac", duree_s=1.6, gain_db=-9), b(M(0, "dix") - 0.05, "tictac", duree_s=0.9, gain_db=-8),
    b(L(1) - 0.3, "raclement", duree_s=1.2, gain_db=-14), b(L(1) - 0.2, "grincement", duree_s=1.0, gain_db=-20),
    b(L(1), "ombre", duree_s=3.8, gain_db=-17), b(M(1, "remplit"), "clochettes", gain_db=-22),
    # remplir : souffle chaud, carillon doux
    b(L(2) + 0.05, "clochettes", gain_db=-20), b(L(3), "clochettes", gain_db=-21), b(L(3), "foule", variante="murmure", duree_s=2.4, gain_db=-24),
    b(M(3, "À", 0, 2) - 0.05, "ding", hz=1568, gain_db=-16), b(M(3, "sous"), "ding", hz=2093, gain_db=-17),
    b(M(4, "allumé") - 0.35, "extinction", gain_db=-24), b(M(4, "allumé") - 0.2, "ding", hz=1568, gain_db=-8), b(M(4, "allumé") + 0.05, "clochettes", duree_s=1.2, gain_db=-12),
    b(L(5), "verre", gain_db=-14), b(M(5, "bocal"), "grincement", duree_s=0.6, gain_db=-20),
    b(M(5, "L'étoile") + 0.1, "ding", hz=2093, gain_db=-10), b(M(5, "et") - 0.05, "whoosh", gain_db=-10), b(M(5, "et") + 0.12, "ding", hz=2637, gain_db=-5), b(M(5, "et") + 0.14, "clochettes", duree_s=1.5, gain_db=-8),
    # le combat
    b(T_BOOM - 0.25, "ombre", duree_s=0.5, gain_db=-8), b(T_BOOM, "impact", gain_db=-1), b(T_BOOM + 0.02, "bois", gain_db=-3), b(T_BOOM + 0.1, "whoosh", gain_db=-9),
    b(T_BOOM + 0.3, "ombre", duree_s=2.2, gain_db=-12),
    b(L(7) - 0.1, "grincement", duree_s=0.8, gain_db=-14), b(L(7) + 0.05, "raclement", duree_s=0.9, gain_db=-11),
] + [x for th in TH for x in (b(th - 0.35, "papier", variante="froisse", gain_db=-16), b(th - 0.03, "whoosh", gain_db=-13), b(th + 0.34, "papier", variante="feuille", gain_db=-12), b(th + 0.38, "clic", gain_db=-10))] + [
    b(M(10, "ouvrais") - 0.05, "papier", variante="feuille", gain_db=-12),
    # les pouvoirs rentrent à la maison : « ding » dont la hauteur dépend de la couleur (vert < bleu < or)
    b(L(11), "forge", gain_db=-20),
    b(M(11, "Vert") - 0.05, "whoosh", gain_db=-11), b(M(11, "Vert") + 0.25, "ding", hz=1319, gain_db=-4),
    b(M(11, "Bleu") - 0.05, "whoosh", gain_db=-11), b(M(11, "Bleu") + 0.25, "ding", hz=1760, gain_db=-4),
    b(M(11, "Bleu", 0, 1) - 0.05, "whoosh", gain_db=-11), b(M(11, "Bleu", 0, 1) + 0.25, "ding", hz=1760, gain_db=-4),
    b(M(11, "Or") - 0.05, "whoosh", gain_db=-11), b(M(11, "Or") + 0.25, "ding", hz=2349, gain_db=-3),
] + [b(M(11, "Les") + 0.05 + i * 0.09, "ding", hz=[1319, 1568, 1760, 2093, 2349][i % 5], gain_db=-17 - (i % 3)) for i in range(9)] + [
    b(M(11, "maison") + 0.05, "clochettes", duree_s=1.2, gain_db=-12),
    # il rapetissait : flammes qui s'éteignent, suie qui tombe
    b(M(12, "Il") - 0.05, "extinction", gain_db=-12), b(M(12, "rapetissait") + 0.1, "ombre", duree_s=1.4, gain_db=-14), b(M(12, "rapetissait") + 0.9, "raclement", duree_s=0.8, gain_db=-14),
    b(M(12, "La") + 0.1, "papier", variante="froisse", gain_db=-17), b(M(12, "tombait") + 0.1, "papier", variante="froisse", gain_db=-18), b(M(12, "neige"), "raclement", duree_s=0.6, gain_db=-20),
    # Anselme : silence, tic-tac, voix brisée
    b(L(13) - 0.05, "tictac", duree_s=2.6, gain_db=-15), b(M(13, "Avec"), "clochettes", gain_db=-24),
    b(L(14) + 0.3, "ombre", duree_s=2.0, gain_db=-22),
    b(M(16, "Une") + 0.35, "gratte", gain_db=-8), b(M(16, "Avec") + 0.2, "gratte", gain_db=-9), b(M(16, "Avec") + 0.5, "papier", variante="feuille", gain_db=-14),
    b(L(17) - 0.05, "ding", hz=1568, gain_db=-12), b(L(17) + 0.02, "clochettes", gain_db=-14),
    # minuit : les neuf premiers coups raccourcis, puis trois coups nets, silence, l'envol
] + [b(L(17) + 0.55 + i * 0.1, "gong", gain_db=-24) for i in range(0)] + [
    b(L(18) - 0.04, "gong", gain_db=-1), b(L(18) + 0.5, "gong", gain_db=-7), b(L(18) + 0.95, "gong", gain_db=-9),
    b(T_ENV - 0.05, "whoosh", gain_db=-5), b(T_ENV + 0.1, "papier", variante="feuille", gain_db=-9), b(T_ENV + 0.25, "papier", variante="feuille", gain_db=-10), b(T_ENV + 0.4, "papier", variante="feuille", gain_db=-11),
    b(T_ENV + 0.1, "clochettes", duree_s=2.0, gain_db=-11), b(M(18, "parties"), "whoosh", gain_db=-8), b(M(18, "cheminées") - 0.1, "clochettes", duree_s=2.4, gain_db=-10),
    b(M(18, "cheminées") + 0.3, "ding", hz=2093, gain_db=-14), b(M(18, "cheminées") + 0.55, "ding", hz=1568, gain_db=-15), b(M(18, "cheminées") + 0.8, "ding", hz=2349, gain_db=-14),
    # le matin : silence de neige, oiseaux d'hiver, rires lointains
    b(L(19) + 0.15, "rue", duree_s=9.0, gain_db=-14), # rires lointains : voix de Sacha, fabriqués par rires.py (rires.wav), mixés par assembler_cv3.sh
    b(M(19, "retrouvé"), "ding", hz=1568, gain_db=-16), b(M(19, "pouvoirs"), "ding", hz=2349, gain_db=-14),
    b(M(19, "pouvoirs") + 0.4, "neige", n=6, pas_s=0.16, gain_db=-12),
    b(M(20, "Ruban") - 0.1, "ding", hz=2093, gain_db=-12), b(M(20, "Pour"), "papier", variante="feuille", gain_db=-15),
    b(L(21) - 0.02, "clochettes", gain_db=-14),
]
m = {"duree_s": FIN, "tonalite": "ré mineur", "tempo": 96, "graine": 36, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
