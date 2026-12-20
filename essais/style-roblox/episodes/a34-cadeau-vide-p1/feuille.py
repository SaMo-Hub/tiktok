"""Feuille de sons de a34 (« Le cadeau vide » partie 1, 18/12/2026) : pas de musique (ajoutée dans TikTok, la chaîne publie en « rappel »),
bruitages seuls sous la voix. Usage : python3 episodes/a34-cadeau-vide-p1/feuille.py puis
../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a34-cadeau-vide-p1
Les temps reprennent ceux de src/t4/CadeauVideP1.tsx (T_V, T_B, T_O, T_PIA_OUVRE, T_FEU, T_FIL…)."""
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
T3B = M(3, "Tu") - 0.05
T_V = M(2, "vert"); T_B = M(3, "bleu"); T_O = M(4, "or"); T_PIA = M(6, "eu") - 0.1; T_FEU = M(7, "mis") + 0.05
T_RIEN = M(11, "Rien"); T_FIL = M(22, "Sa")
T_VEXT = M(24, "Vert") - 0.03; T_B1 = M(24, "Bleu") - 0.03; T_B2 = M(24, "Bleu", 0, 1) - 0.03; T_OR24 = M(24, "Or") - 0.03
T_CONTACT = M(17, "main") + 0.05; T_DOUBLE = M(17, "deux") - 0.1
B = [
    # accroche : la ville, la boîte vide
    b(0.0, "foule", variante="murmure", duree_s=2.6, gain_db=-15), b(M(0, "Le") - 0.05, "pieces", n=1, gain_db=-22), b(M(0, "un") - 0.1, "clochettes", gain_db=-16),
    # la règle et les rubans
    b(L(1) + 0.05, "foule", variante="murmure", duree_s=1.8, gain_db=-16), b(M(1, "Devant") - 0.05, "foule", variante="murmure", duree_s=2.0, voix=16, gain_db=-14),

    b(T_V - 0.25, "papier", variante="feuille", gain_db=-10), b(T_V - 0.03, "ding", hz=1568, gain_db=-9), b(T_V, "pouf", gain_db=-10),
    b(M(2, "Direction") + 0.1, "foule", variante="acclamation", duree_s=1.4, gain_db=-14),
    b(T_B - 0.2, "papier", variante="feuille", gain_db=-10), b(T_B - 0.03, "ding", hz=1760, gain_db=-9), b(T_B, "verre", gain_db=-8),
    b(T3B + 0.5, "papier", variante="feuille", gain_db=-9), b(T3B + 0.95, "ding", hz=1760, gain_db=-8), b(T3B + 0.95, "clochettes", gain_db=-10),
    b(T_O - 0.25, "papier", variante="feuille", gain_db=-10), b(T_O - 0.03, "ding", hz=2349, gain_db=-8), b(T_O, "clochettes", gain_db=-9),
    b(M(4, "Les") + 0.0, "foule", variante="acclamation", duree_s=1.8, gain_db=-12),
    b(L(5), "foule", variante="murmure", duree_s=2.4, gain_db=-16), b(M(5, "Et") + 0.2, "clochettes", gain_db=-16),
    # Pia et Gaspard
    b(L(6) + 0.1, "foule", variante="murmure", duree_s=1.2, gain_db=-17),
    b(T_PIA - 0.05, "papier", variante="feuille", gain_db=-11), b(T_PIA, "ding", hz=2349, gain_db=-8), b(T_PIA + 0.05, "clochettes", gain_db=-9),
    b(L(7) + 0.05, "whoosh", gain_db=-6), b(L(7) + 0.9, "whoosh", gain_db=-9), b(T_FEU - 0.05, "pouf", gain_db=-7), b(T_FEU, "forge", gain_db=-9),
    b(T_FEU + 0.15, "foule", variante="oh", duree_s=1.0, gain_db=-8), b(L(8) + 0.45, "fichier", fichier="episodes/a34-cadeau-vide-p1/rires-gaspard.wav", duree_s=1.9, gain_db=-8),
    b(M(9, "Ruban") + 0.15, "verre", gain_db=-9), b(M(9, "Ruban") + 0.2, "ding", hz=1760, gain_db=-12),
    # la boîte vide
    b(L(10), "foule", variante="murmure", duree_s=T_RIEN - L(10) - 0.5, gain_db=-17), b(M(10, "Personne") - 0.05, "foule", variante="murmure", duree_s=1.6, voix=16, gain_db=-12),
    b(M(10, "Ruban") + 0.0, "papier", variante="feuille", gain_db=-14),
    b(L(11) + 0.3, "bois", gain_db=-9), b(L(11) + 0.32, "papier", variante="feuille", gain_db=-12),
    # « Rien. » : silence net (rien entre T_RIEN - 0.05 et T_RIEN + 0.4)
    b(M(12, "Juste") + 0.0, "ombre", duree_s=1.4, gain_db=-20),
    b(L(14) - 0.05, "fichier", fichier="episodes/a34-cadeau-vide-p1/rires-foule.wav", duree_s=3.2, gain_db=-5),
    # l'enjeu
    b(L(15) + 0.1, "foule", variante="murmure", duree_s=1.5, gain_db=-18),
    b(M(15, "Tu") + 0.25, "raclement", duree_s=1.0, gain_db=-12), b(M(15, "Tu") + 1.3, "raclement", duree_s=1.0, gain_db=-12),
    b(L(16) + 0.3, "raclement", duree_s=1.0, gain_db=-16), b(M(16, "Toi") - 0.05, "clochettes", gain_db=-22),
    # l'indice
    b(T_CONTACT - 0.05, "ding", hz=1760, gain_db=-13), b(T_DOUBLE - 0.04, "ding", hz=2349, gain_db=-9), b(T_DOUBLE, "clochettes", gain_db=-11),
    b(M(18, "toi") - 0.12, "ding", hz=2637, gain_db=-10), b(M(18, "toi") + 0.6, "verre", gain_db=-16),
    # la suie
    b(M(19, "heures") + 0.0, "gong", gain_db=-8), b(M(19, "heures") + 0.65, "gong", gain_db=-10),
    b(M(19, "toutes"), "ombre", duree_s=3.2, gain_db=-11), b(M(19, "fumer") - 0.1, "forge", gain_db=-14), b(M(19, "En") - 0.05, "foule", variante="oh", duree_s=1.0, gain_db=-9),
    b(L(20) + 0.1, "raclement", duree_s=0.6, gain_db=-12), b(L(20) + 0.5, "chute", gain_db=-14), b(L(20) + 0.85, "chute", gain_db=-14),
    b(M(20, "Pas") + 0.15, "neige", n=4, pas_s=0.42, gain_db=-3), b(M(20, "Des", 0, 1) - 0.1, "foule", variante="oh", duree_s=1.0, gain_db=-10),
    b(L(21) + 0.05, "ombre", duree_s=2.4, gain_db=-12), b(M(21, "L'Homme") - 0.2, "impact", gain_db=-4), b(M(21, "L'Homme") - 0.15, "ombre", duree_s=2.4, gain_db=-5),
    b(T_FIL - 0.35, "whoosh", gain_db=-12), b(T_FIL - 0.05, "verre", gain_db=-8), b(T_FIL, "coulisse", variante="monte", gain_db=-9), b(T_FIL + 0.1, "ombre", duree_s=1.8, gain_db=-12),
    b(T_VEXT, "ding", hz=1568, gain_db=-9), b(T_VEXT, "whoosh", gain_db=-10), b(T_B1, "ding", hz=1760, gain_db=-9), b(T_B1, "whoosh", gain_db=-10),
    b(T_B2, "ding", hz=1760, gain_db=-9), b(T_B2, "whoosh", gain_db=-10), b(T_OR24, "ding", hz=2349, gain_db=-8), b(T_OR24, "whoosh", gain_db=-10),
    b(M(24, "Les") - 0.05, "coulisse", variante="monte", gain_db=-10), b(M(24, "Les") + 0.1, "ombre", duree_s=2.2, gain_db=-9),
    # la rencontre
    b(L(25) + 0.1, "ombre", duree_s=1.2, gain_db=-12),
    b(L(26) + 0.2, "impact", gain_db=-16), b(M(26, "Je", 0, 1), "impact", gain_db=-14),
    b(L(27) + 0.3, "impact", gain_db=-11), b(L(27) + 0.95, "impact", gain_db=-11), b(L(27) + 1.6, "impact", gain_db=-11),
    b(L(28) + 0.1, "papier", variante="feuille", gain_db=-16),
    b(L(29) - 0.05, "ombre", duree_s=2.0, gain_db=-16),
]
m = {"duree_s": FIN, "tonalite": "ré mineur", "tempo": 96, "graine": 34, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
