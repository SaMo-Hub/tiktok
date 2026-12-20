"""Feuille de musique v10 de a22 (musique.json) écrite depuis les temps de la voix (lignes.json / mots.json) :
relancer après toute nouvelle voix, puis outils/musique/compose.py. Usage : python3 episodes/a22-flamme-blanche/feuille_v10.py
v9 : ouverture en rafale (orbes qui explosent, un pouvoir par ligne dans la ville), la mère tousse (toux, pièces),
pique de Côme sur la mère, l'Orbe propose de la sauver.
v10 (retours de Sacha sur le son) : rires = foules faites avec la voix de Sacha (fichiers rires-*-v10.wav, type « fichier »)
aux mêmes instants + ricanement de Côme à la fin de sa pique ; pluie baissée de 9 dB (sous la voix), chute gardée."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
FIN = round(LG[-1]["fin"] + 0.3, 3)
T_NOIR = M(35, "tournoi", 0.6)
T_O = [0, M(0, "monde") - 0.03, M(0, "quinze") - 0.05, M(0, "une") - 0.04, M(0, "choisit") - 0.05]
sec = lambda a, b, amb, **o: {"debut_s": a, "fin_s": b, "ambiance": amb, **o}
S = [
    sec(0, L(5), "tension", niveau_db=2),
    sec(L(5), M(5, "Comme"), "comique", niveau_db=-2, cale=False),          # l'allumeur blasé : la chute comique
    sec(M(5, "Comme"), L(6), "calme", niveau_db=-3, cale=False),
    sec(L(6), L(6, 1), "tension", niveau_db=0, cale=False),
    sec(L(6, 1), L(7), "silence"),
    sec(L(7), L(9), "calme", cale=False),
    sec(L(9), L(11), "revers", niveau_db=-3, melodie=False, cale=False),  # la toux, les guérisseurs, « pour nous deux »
    sec(L(11), M(14, "Sa"), "mystere", cale=False),
    sec(M(14, "Sa"), L(16), "revelation", cale=False),
    sec(L(16), L(17), "mystere", niveau_db=-6, melodie=False, cale=False),
    sec(L(17), L(18), "revers", niveau_db=-5, melodie=False, cale=False),
    sec(L(18), L(19), "silence"),
    sec(L(19), L(20), "tension", niveau_db=-4, cale=False),
    sec(L(20), M(22, "sous"), "tension", niveau_db=0, cale=False),
    sec(M(22, "sous"), L(23), "silence"),
    sec(L(23), L(25), "mystere", niveau_db=1, cale=False),
    sec(L(25), L(27), "mystere", niveau_db=2, cale=False),
    sec(L(27), L(28), "calme", niveau_db=-3, cale=False),
    sec(L(28), L(29), "revelation", niveau_db=2, cale=False),
    sec(L(29), L(31), "tension", niveau_db=0, cale=False),
    sec(L(31), L(32), "tension", niveau_db=2, cale=False),
    sec(L(32), T_NOIR, "tension", niveau_db=4, melodie=False, cale=False),
    sec(T_NOIR, FIN, "silence"),
]
E_ = [
    *[{"t_s": t, "type": "stab", "force": 0.8} for t in T_O[1:]],
    {"t_s": M(14, "Sa") - 0.06, "type": "montee", "duree_s": 1.0, "accent": True, "cale": False},
    {"t_s": L(18), "type": "stop", "reprise_s": L(19)},
    {"t_s": M(22, "sous"), "type": "stop", "reprise_s": L(23)},
    {"t_s": M(23, "ombre"), "type": "stab", "force": 0.7},
    {"t_s": M(24, "yeux"), "type": "stab", "force": 0.8},
    {"t_s": M(26, "si") - 0.2, "type": "montee", "duree_s": 1.2, "accent": True, "cale": False},
    {"t_s": M(29, "coup"), "type": "stab", "force": 0.9},
    {"t_s": M(31, "ombre"), "type": "stab", "force": 0.8},
    {"t_s": T_NOIR - 2.0, "type": "montee", "duree_s": 2.0, "accent": False, "cale": False},
    {"t_s": T_NOIR, "type": "stop"},
]
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
TPRISE = M(20, "attrapé") - 0.02; TJET = M(22, "jeté") - 0.06; TSOL = TJET + 0.5
TJET_V = M(6, "jette") - 0.02; TSOL_V = TJET_V + 0.5
T_TOUX = M(9, "elle") - 0.12; T_TOUX2 = M(9, "soignent") - 0.25
B = [
    # ligne 0 : quatre orbes qui explosent + la salle
    b(T_O[0], "impact", gain_db=-1), b(T_O[0] + 0.02, "forge", gain_db=-2),
    b(T_O[1] - 0.03, "whoosh", sens="droite", gain_db=0), b(T_O[1], "eau", duree_s=0.45, gain_db=-2),
    b(T_O[2], "foudre", duree_s=0.4, gain_db=0), b(T_O[3], "roche", duree_s=0.5, gain_db=0), b(T_O[3], "impact", gain_db=-4),
    b(T_O[4], "ding", hz=1760, gain_db=-6), b(T_O[4] + 0.05, "whoosh", sens="gauche", gain_db=-2), b(T_O[4] + 0.15, "foule", variante="oh", duree_s=0.8, gain_db=-6),
    # lignes 1-4 : couleur (whoosh) puis le pouvoir dans la ville
    b(L(1) - 0.1, "whoosh", sens="gauche", gain_db=0), b(M(1, "le") - 0.05, "rue", duree_s=L(5) - M(1, "le"), gain_db=-6),
    b(M(1, "feu") - 0.02, "forge", gain_db=2), b(M(1, "feu"), "impact", gain_db=-3), b(M(1, "tu"), "foule", variante="acclamation", duree_s=0.9, gain_db=-4),
    b(L(2) - 0.08, "whoosh", sens="droite", gain_db=0), b(M(2, "l'eau") - 0.02, "eau", duree_s=1.4, gain_db=1),
    b(M(2, "fontaines"), "foule", variante="acclamation", duree_s=0.8, gain_db=-8),
    b(L(3) - 0.09, "whoosh", sens="gauche", gain_db=0), b(M(3, "terre") - 0.1, "roche", duree_s=1.2, gain_db=2), b(M(3, "terre") - 0.06, "impact", gain_db=-2),
    b(L(4) - 0.08, "whoosh", sens="droite", gain_db=0), b(M(4, "la") - 0.06, "foudre", duree_s=0.5, gain_db=0), b(M(4, "chance"), "foudre", duree_s=0.3, gain_db=-6),
    # ligne 5 : la lumière (blanc, ding minuscule), lanternes
    b(L(5) - 0.04, "whoosh", gain_db=-4), b(M(5, "blanc") + 0.3, "pop", gain_db=-12),
    b(M(5, "lanternes") + 0.06, "ding", hz=1568, gain_db=-8), b(M(5, "Comme"), "ding", hz=2093, gain_db=-14), b(M(5, "Comme") + 0.12, "ding", hz=2637, gain_db=-16),
    # ligne 6 : orbe vide, jeté hors des murs
    b(M(6, "vide"), "extinction", gain_db=-10), b(TJET_V - 0.05, "whoosh", sens="droite", gain_db=2), b(TSOL_V, "impact", gain_db=0),
    b(TSOL_V + 0.02, "roche", duree_s=0.4, gain_db=-8), b(TSOL_V + 0.3, "fichier", fichier="episodes/a22-flamme-blanche/rires-village-v10.wav", duree_s=0.8, gain_db=-12),
    # chaumière : ombres, toux, pièces
    b(L(7) - 0.05, "impact", gain_db=-6),
    b(M(8, "danser"), "papier", variante="feuille", gain_db=-10), b(M(8, "ombres"), "ombre", duree_s=1.4, gain_db=-12),
    b(T_TOUX, "toux", n=5, gain_db=-2), b(M(9, "Et") + 0.05, "pieces", n=3, gain_db=-4), b(T_TOUX2, "toux", n=4, gain_db=-5),
    # cérémonie
    b(L(12) - 0.1, "whoosh", gain_db=2), b(L(12) + 0.15, "eau", duree_s=1.4, gain_db=-2), b(M(12, "vitraux"), "impact", gain_db=-4),
    b(M(13, "fendu") - 0.12, "impact"), b(M(13, "fendu") - 0.1, "roche", duree_s=0.9, gain_db=-2), b(M(13, "sol"), "impact", gain_db=-6),
    b(M(14, "Sa"), "impact"), b(M(14, "Sa"), "forge", gain_db=-4), b(M(14, "Sa") + 0.05, "whoosh", sens="gauche", gain_db=2),
    b(L(15) + 0.1, "foule", variante="acclamation", duree_s=1.6),
    b(M(16, "le"), "impact", gain_db=-8),
    b(M(17, "ma") - 0.06, "ding", hz=1318, gain_db=-10),
    b(L(18) + 0.05, "ombre", duree_s=2.2, gain_db=-4), b(M(18, "sombre"), "extinction", gain_db=-10),
    b(L(19) - 0.1, "foule", variante="oh", duree_s=0.9, gain_db=-4),
    b(L(20) - 0.25, "raclement", duree_s=0.5, gain_db=-4),
    b(TPRISE, "prise", gain_db=2), b(TPRISE + 0.02, "impact", gain_db=-10),
    b(L(21) - 0.05, "raclement", duree_s=L(22) - L(21) + 0.1, gain_db=-4), b(M(21, "mère") + 0.05, "fichier", fichier="episodes/a22-flamme-blanche/rires-foule-v10-a.wav", duree_s=1.4, gain_db=-2), b(L(21, 1) + 0.02, "fichier", fichier="episodes/a22-flamme-blanche/rire-come-v10.wav", gain_db=-4),
    b(L(22), "raclement", duree_s=1.7, gain_db=0), b(L(22) + 0.2, "fichier", fichier="episodes/a22-flamme-blanche/rires-foule-v10-b.wav", duree_s=1.6, gain_db=-3),
    b(TJET - 0.05, "whoosh", sens="droite", gain_db=3), b(TJET - 0.1, "pluie", duree_s=LG[23]["debut"] - TJET + 0.7, gain_db=-7),
    b(TSOL, "chute", gain_db=3),
    b(M(22, "pluie") + 0.35, "grincement", gain_db=-6), b(L(23) - 0.1, "impact", gain_db=-8),
    b(L(23) + 0.05, "fichier", fichier="episodes/a22-flamme-blanche/rires-foule-v10-c.wav", duree_s=1.0, gain_db=-6),
    b(M(23, "ombre") - 0.1, "ombre", duree_s=2.6, gain_db=0),
    b(M(24, "yeux"), "ding", hz=2093, gain_db=-6), b(L(25) - 0.2, "whoosh", gain_db=-4),
    # l'Orbe : grondement sous sa voix, l'ombre qui se lève
    b(L(25) + 0.05, "ombre", duree_s=1.6, gain_db=-6), b(L(26), "ombre", duree_s=1.4, gain_db=-6),
    b(M(26, "si") - 0.25, "ombre", duree_s=1.6, gain_db=0), b(M(26, "si"), "extinction", gain_db=-6),
    b(M(28, "ouvert"), "ding", hz=2637, gain_db=-4),
    b(L(29), "ombre", duree_s=2.6, gain_db=0), b(M(29, "éteintes"), "extinction", gain_db=0),
    b(M(31, "ombre") - 0.2, "ombre", duree_s=2.4, gain_db=2), b(M(31, "faisait"), "whoosh", gain_db=-6),
    b(M(32, "rallumée"), "ding", hz=880, gain_db=-6),
    b(M(34, "il"), "whoosh", sens="gauche", gain_db=-6),
    b(T_NOIR - 0.08, "whoosh", gain_db=-10), b(T_NOIR, "impact", gain_db=-1),
]
m = {"duree_s": FIN, "tonalite": "mi mineur", "tempo": 96, "graine": 22, "sous_voix_lu": 21.5, "remontee_db": 4, "sections": S, "evenements": E_, "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(S), "sections,", len(B), "bruitages, durée", FIN)
