"""Feuille de sons de a43 (« La lame rouge » partie 1) : bruitages seuls (la chaîne publie en « rappel », la musique s'ajoute dans TikTok).
python3 episodes/a43-lame-rouge-p1/sons_lames.py (avec le venv) puis python3 episodes/a43-lame-rouge-p1/feuille.py puis
../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a43-lame-rouge-p1 --sortie out/t4/lr1/son
Temps repris de src/t4/LameRougeP1.tsx."""
import json, os, re, unicodedata
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def norm(s): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and norm(q["mot"]) == norm(m)]
    if len(w) <= n: return round(L(i, 0.5) + k * 0.2, 3)
    w = w[n]; return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
FIN = round(LG[-1]["fin"] + 0.35, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
F = lambda t, nom, g=-8, **o: b(t, "fichier", fichier=f"episodes/a43-lame-rouge-p1/sons/{nom}.wav", gain_db=g, **o)
T_B1 = M(14, "Bleu") - 0.05; T_B2 = M(14, "Bleu", 0, 1) - 0.05; T_O14 = M(14, "Or") - 0.05
T_ROUGE = M(23, "Rouge") - 0.04
T_C1 = M(19, "bloqué") - 0.05; T_C2 = M(20, "éclat") - 0.55; T_ECL = M(20, "éclat") + 0.1; T_C3 = M(21, "coup") + 0.1; T_CASSE = M(21, "brisée") - 0.1
T_CHANT = M(10, "chanter") + 0.15; T_YU_OR = M(16, "Or") - 0.1
B = [
    # 0a : la lame rouge s'allume (nuit, vent lointain) ; 0b : trois sabres qui s'allument bleu, or, rouge (v5 : intro réécrite)
    b(0.0, "ombre", duree_s=3.0, gain_db=-22), F(0.0, "allume-rouge", -9), F(0.05, "gronde", -15),
    F(M(0, "prend") - 0.2, "allume-bleu", -10), F(M(0, "prend") + 0.16, "allume-or", -10), F(M(0, "prend") + 0.52, "allume-rouge", -9),
    # l'échelle : bleu, or, rouge
    F(M(1, "Bleu") + 0.05, "allume-bleu", -9), F(M(1, "Bleu") + 0.3, "allume-bleu", -12), F(M(1, "Bleu") + 0.55, "allume-bleu", -12),
    F(M(2, "Or") + 0.05, "allume-or", -9), F(M(2, "Or") + 0.25, "allume-or", -12),
    b(M(2, "tu") + 0.05, "raclement", duree_s=0.6, gain_db=-14),
    F(M(3, "Rouge") - 0.25, "allume-rouge", -11), b(M(3, "Rouge") + 0.2, "foule", variante="oh", duree_s=1.0, gain_db=-12),
    b(M(3, "On") + 0.1, "prise", gain_db=-9), b(M(3, "On") + 0.5, "raclement", duree_s=0.9, gain_db=-14),
    F(M(3, "personne") + 0.1, "grille", -6), F(M(3, "revoit") + 0.2, "gronde", -16),
    # souvenir (ligne 4) : la lame rouge tue ses parents (jamais montré), puis l'enfant
    b(L(4) + 0.1, "ombre", duree_s=2.2, gain_db=-20),
    F(M(4, "tuer") - 0.1, "gronde", -9), b(M(4, "tuer") - 0.1, "impact", gain_db=-10),
    # 5b : la lame de Yuna devient rouge
    F(M(5, "rouge") - 0.2, "allume-rouge", -6), F(M(5, "rouge") - 0.1, "gronde", -13), b(M(5, "rouge") + 0.45, "ombre", duree_s=1.2, gain_db=-20),
    b(L(6) + 0.3, "ombre", duree_s=2.0, gain_db=-18), b(M(6, "Lui-même") - 0.1, "gong", gain_db=-14),
    # forge
    b(L(7), "ombre", duree_s=2.4, gain_db=-22), b(M(7, "Devant") - 0.05, "foule", variante="murmure", duree_s=1.0, gain_db=-20),
    b(L(8) + 0.0, "raclement", duree_s=1.4, gain_db=-12), b(M(8, "Chez") - 0.2, "forge", gain_db=-14), b(M(8, "Le"), "impact", gain_db=-17),
    b(M(8, "forgeron") + 0.3, "forge", gain_db=-20),
    b(M(9, "reconnaît") + 0.2, "ding", hz=1568, gain_db=-14), b(M(9, "reconnaît") + 0.65, "ding", hz=1760, gain_db=-14), b(M(9, "reconnaît") + 1.1, "ding", hz=1397, gain_db=-14),
    F(T_CHANT - 0.02, "chant", -4), F(T_CHANT, "gronde", -16), b(M(10, "Et") + 0.2, "ombre", duree_s=1.2, gain_db=-16),
    b(M(11, "La") + 0.0, "ombre", duree_s=1.6, gain_db=-17),
    b(L(12) + 0.2, "forge", gain_db=-16), b(M(12, "recouvrir") + 0.0, "papier", variante="feuille", gain_db=-14), b(M(12, "recouvrir") + 0.5, "papier", variante="feuille", gain_db=-14),
    b(M(13, "Un") + 0.0, "ding", hz=2349, gain_db=-14), b(M(13, "sourcils") + 0.28, "ding", hz=2637, gain_db=-6), F(M(13, "sourcils") + 0.28, "paillettes", -14),
    # cérémonie
    b(L(14) - 0.1, "rue", duree_s=4.0, gain_db=-14), b(L(14) + 0.2, "foule", variante="murmure", duree_s=1.8, gain_db=-17),
    F(T_B1, "allume-bleu", -8), F(T_B2, "allume-bleu", -8), F(T_O14, "allume-or", -7), b(T_O14 + 0.2, "foule", variante="oh", duree_s=1.0, gain_db=-12),
    b(L(15) + 0.0, "raclement", duree_s=0.6, gain_db=-14), b(M(15, "Lame") + 0.1, "whoosh", gain_db=-8), F(M(15, "Lame") + 0.45, "allume-or", -10),
    b(L(16) + 0.2, "foule", variante="murmure", duree_s=1.4, gain_db=-17), b(T_YU_OR - 0.25, "ding", hz=2349, gain_db=-15),
    F(T_YU_OR - 0.05, "allume-or", -8), b(T_YU_OR + 0.2, "foule", variante="oh", duree_s=1.2, gain_db=-10),
    b(M(17, "Prouve") + 0.05, "whoosh", gain_db=-10),
    # duel
    b(M(18, "attaqué") + 0.1, "whoosh", gain_db=-7), b(M(18, "Devant") + 0.0, "foule", variante="murmure", duree_s=1.0, gain_db=-17),
    b(T_C1 - 0.3, "whoosh", gain_db=-9), F(T_C1, "choc", -3), b(T_C1 + 0.02, "impact", gain_db=-16),
    b(T_C2 - 0.3, "whoosh", gain_db=-8), F(T_C2, "choc-fort", -1), b(T_C2 + 0.02, "impact", gain_db=-12), F(T_ECL, "paillettes", -14),
    b(T_C3 - 0.3, "whoosh", gain_db=-6), F(T_C3, "choc-fort", -2), F(T_CASSE, "casse", -1), b(T_CASSE + 0.05, "impact", gain_db=-9), b(T_CASSE + 0.75, "chute", gain_db=-13),
    F(M(22, "peinture") + 0.05, "paillettes", -6), b(M(22, "peinture") + 0.05, "ding", hz=3136, gain_db=-14),
    # silence net avant « Rouge » : rien entre 69.7 et 70.0
    F(T_ROUGE - 0.02, "gronde", -3), b(T_ROUGE, "impact", gain_db=-6), F(T_ROUGE + 0.02, "allume-rouge", -7), b(T_ROUGE + 0.3, "foule", variante="oh", duree_s=1.2, gain_db=-8),
    b(M(23, "Devant") + 0.0, "raclement", duree_s=0.8, gain_db=-12),
    b(L(24) + 0.0, "chute", gain_db=-16),
    # le directeur
    b(M(25, "descendu") + 0.0, "raclement", duree_s=2.4, gain_db=-14), b(M(25, "Lui-même") + 0.0, "ding", hz=1568, gain_db=-20),
    b(M(25, "Lui-même") + 0.15, "impact", gain_db=-18), b(M(25, "Lui-même") + 0.7, "impact", gain_db=-18), b(M(25, "Comme") + 0.3, "ombre", duree_s=1.8, gain_db=-16),
    F(M(26, "trembler") - 0.1, "tremble", -12), F(M(26, "trembler") - 0.1, "gronde", -16),
    b(M(26, "Elle") + 0.0, "ombre", duree_s=1.2, gain_db=-18), b(M(26, "lui") - 0.3, "impact", gain_db=-14),
    b(L(27) + 0.2, "raclement", duree_s=1.0, gain_db=-14), b(M(27, "regardait", 0, 1) - 0.1, "impact", gain_db=-14),
    b(M(27, "sa") + 0.0, "tampon", gain_db=-22),
    b(L(28) - 0.45, "ombre", duree_s=0.4, gain_db=-30),
]
# silence net 0,3 s avant « Je connais cette lame » : on ne met rien entre L(28)-0.3 et L(28)
m = {"duree_s": FIN, "tonalite": "ré mineur", "tempo": 90, "graine": 43, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
