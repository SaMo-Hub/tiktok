"""Bruitages de « La corde de lettres » partie 2 (musique.json), écrits depuis les temps de la voix (lignes.json / mots.json).
Relancer après toute nouvelle voix, puis outils/musique/compose.py. Usage : python3 episodes/v12-corde-p2/feuille.py
Pas de musique (règle de la chaîne) : une seule section « silence » ; voix + bruitages. Vent et carillons calmes en haut, brouillard sourd en bas,
papier (froissé, plié, tressé), plume qui gratte, poulie qui grince, seau en fer, ballons (frottements, « pouic »), boulette dans la corbeille.
Presque rien sur 16d (le papier qui tremble) et 18b (le stylo). Aucun rire, aucun sanglot synthétique."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
NL = len(LG) - 1
T_FIGE = round(LG[NL]["fin"] + 0.55, 3); T_NOIR = round(T_FIGE + 0.25, 3); FIN = round(T_NOIR + 0.15, 3); TOTAL = round(FIN + 30 / 30, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
P12D = M(10, "Papi") - 0.1 + 1.5            # le crayon de papi casse (fin de 11d)
P9B = M(8, "sans") - 0.1 + 1.55             # l'avion retombe sur la tête de Léo
P20A = L(19) - 0.05 + 1.9 + 0.25            # la boulette part
B = [
    # 0 : carte postale, brume, ciseaux, la corde coupée
    b(L(0) - 0.2, "whoosh", gain_db=-24), b(M(0, "nuages") + 0.1, "ding", hz=1568, gain_db=-25), b(M(0, "l'autre") - 0.1, "ombre", duree_s=L(1) - L(0) - 1.0, gain_db=-21),
    b(M(0, "Et") + 0.2, "grincement", gain_db=-20), b(M(0, "couper") + 0.02, "clic", gain_db=-8), b(M(0, "couper") + 0.05, "impact", gain_db=-14), b(M(0, "couper") + 0.1, "papier", variante="froisse", gain_db=-12),
    # 1 : Léo, la lettre et la facture
    b(L(1) - 0.05, "papier", variante="feuille", gain_db=-14), b(L(1) + 0.3, "papier", variante="froisse", gain_db=-17), b(M(1, "d'amour") + 0.1, "ding", hz=1047, gain_db=-20),
    # 2 : 1966 (sépia) : plume qui gratte, lancer, pluie de papier
    b(L(2) - 0.1, "ombre", duree_s=L(3) - L(2), gain_db=-23), b(L(2) + 0.15, "gratte", gain_db=-14), b(M(2, "écrites") - 0.1, "gratte", gain_db=-15),
    b(M(2, "Il", 0, 1) + 0.25, "whoosh", gain_db=-13), b(M(2, "par-dessus") + 0.05, "papier", variante="feuille", gain_db=-14), b(M(2, "bord") + 0.3, "coulisse", variante="descend", duree_s=0.9, gain_db=-22),
    *[b(M(2, "Six") + 0.12 * k, "papier", variante="feuille", gain_db=-16 - k * 0.3) for k in range(9)],
    b(M(2, "lettres") + 0.1, "papier", variante="froisse", gain_db=-13), b(M(2, "jamais") - 0.05, "ding", hz=392, gain_db=-20),
    # 3 : retour à la couleur
    b(L(3) + 0.1, "ding", hz=1319, gain_db=-22), b(L(3) + 0.5, "ombre", duree_s=1.6, gain_db=-22),
    # 4-5 : Mathilde tricote, elle répond
    b(M(4, "tricote") - 0.05, "gratte", gain_db=-19), b(M(4, "tricote") + 0.5, "gratte", gain_db=-20), b(M(4, "Madame") - 0.1, "bois", gain_db=-20), b(L(5) + 0.1, "ombre", duree_s=L(6) - L(5), gain_db=-24),
    b(M(5, "tressées") - 0.1, "papier", variante="feuille", gain_db=-15),
    # 6 : elle ne pouvait pas monter ; soixante ans
    b(L(6) + 0.1, "ombre", duree_s=L(7) - L(6), gain_db=-22), b(M(6, "Alors") + 0.1, "papier", variante="feuille", gain_db=-14), b(M(6, "tressé") + 0.05, "gratte", gain_db=-15),
    b(M(6, "une") + 0.0, "papier", variante="froisse", gain_db=-15), b(M(6, "pour") + 0.1, "grincement", gain_db=-20), b(M(6, "chemin") - 0.1, "whoosh", gain_db=-18),
    b(M(6, "soixante") - 0.05, "ding", hz=523, gain_db=-17), b(M(6, "soixante") + 0.25, "ding", hz=659, gain_db=-18), b(M(6, "ans") + 0.1, "ding", hz=784, gain_db=-17),
    # 7 : la corde, sa réponse ; le maire qui ne regarde pas
    b(L(7) - 0.1, "ombre", duree_s=2.0, gain_db=-23), b(M(7, "réponse") + 0.1, "ding", hz=1047, gain_db=-17), b(M(7, "lui") - 0.1, "whoosh", gain_db=-16), b(M(7, "lui") + 0.35, "boing", gain_db=-20),
    # 8 : sans corde, rien ne monte ; l'avion
    b(L(8) + 0.0, "ombre", duree_s=L(9) - L(8), gain_db=-21), b(M(8, "rien") - 0.2, "whoosh", gain_db=-14), b(M(8, "monte") + 0.35, "coulisse", variante="descend", duree_s=0.6, gain_db=-20),
    b(P9B - 0.04, "pop", gain_db=-12), b(P9B, "impact", gain_db=-17),
    # 9 : on refait la corde ; le mètre ruban
    b(M(9, "refait") - 0.1, "papier", variante="froisse", gain_db=-14), b(M(9, "lettres") + 0.0, "papier", variante="feuille", gain_db=-14), b(M(9, "manquait") + 0.05, "whoosh", gain_db=-17),
    b(M(9, "manquait") + 0.5, "boing", gain_db=-16), b(M(9, "mètres") + 0.15, "ding", hz=330, gain_db=-20),
    # 10 : toute la ville écrit
    b(L(10), "ombre", duree_s=L(11) - L(10) - 1.0, gain_db=-23),
    *[b(L(10) + 0.2 + 0.45 * k, "gratte" if k % 2 == 0 else "papier", **({} if k % 2 == 0 else {"variante": "feuille"}), gain_db=-17 - (k % 3)) for k in range(13)],
    b(M(10, "baguette") + 0.1, "bois", gain_db=-18), b(M(10, "maths") + 0.1, "pop", gain_db=-16), b(P12D - 0.02, "bois", gain_db=-7), b(P12D, "clic", gain_db=-11),
    # 11 : la nuit, le matin, les ballons
    b(M(11, "On") - 0.1, "ombre", duree_s=1.2, gain_db=-20), b(M(11, "nuit") + 0.1, "papier", variante="froisse", gain_db=-16), b(M(11, "Au") + 0.0, "ding", hz=880, gain_db=-22),
    b(M(11, "accroché") - 0.1, "papier", variante="froisse", gain_db=-14), b(M(11, "ballons") - 0.15, "pop", gain_db=-14), b(M(11, "ballons") + 0.1, "boing", gain_db=-19),
    b(M(11, "ballons") + 0.2, "whoosh", gain_db=-14), b(M(11, "ballons") + 0.35, "coulisse", variante="monte", duree_s=0.9, gain_db=-20),
    # 12-13 : en haut
    b(L(12) - 0.05, "ding", hz=1568, gain_db=-23), b(L(12) + 0.2, "ombre", duree_s=1.2, gain_db=-23), b(M(12, "attrapée") - 0.05, "impact", gain_db=-14), b(M(12, "attrapée") + 0.1, "grincement", gain_db=-17),
    b(L(13) - 0.05, "ding", hz=2093, gain_db=-24), b(M(13, "toi") + 0.1, "ding", hz=1760, gain_db=-24),
    # 14 : la toute première lettre
    b(M(14, "bout") + 0.2, "papier", variante="froisse", gain_db=-14), b(M(14, "première") + 0.1, "papier", variante="feuille", gain_db=-13), b(M(14, "maire") + 0.1, "ding", hz=494, gain_db=-17),
    b(M(14, "dessous") - 0.05, "ding", hz=1047, gain_db=-15), b(M(14, "Mathilde") - 0.05, "ding", hz=1319, gain_db=-14),
    # 15 : le maire lit, s'assoit, pleure
    b(L(15) - 0.05, "whoosh", gain_db=-17), b(M(15, "portée") + 0.1, "papier", variante="feuille", gain_db=-15), b(M(15, "lue") - 0.05, "ombre", duree_s=1.6, gain_db=-24),
    b(M(15, "assis") - 0.08, "impact", gain_db=-11), b(M(15, "assis") - 0.02, "papier", variante="froisse", gain_db=-14), b(M(15, "pleuré") + 0.2, "papier", variante="froisse", gain_db=-24),
    # 16 : le seau redescend, la 601e lettre
    b(L(16) - 0.05, "grincement", gain_db=-14), b(M(16, "lendemain") + 0.3, "grincement", gain_db=-15), b(M(16, "redescendu") - 0.1, "clic", gain_db=-13), b(M(16, "redescendu") + 0.15, "impact", gain_db=-15),
    b(M(16, "lettre") - 0.05, "papier", variante="feuille", gain_db=-14), b(M(16, "six") - 0.1, "ding", hz=1319, gain_db=-15), b(M(16, "unième") + 0.15, "ding", hz=1760, gain_db=-16),
    # 17 : « Enfin. » (stylo, puis le silence)
    b(L(17) - 0.1, "gratte", gain_db=-16), b(M(17, "mot") + 0.1, "gratte", gain_db=-17), b(M(17, "Enfin") + 0.15, "gratte", gain_db=-14),
    # 18 : tous les soirs, le pot de yaourt
    b(L(18) - 0.1, "ombre", duree_s=L(19) - L(18), gain_db=-23), b(M(18, "soirs") + 0.2, "ding", hz=784, gain_db=-20), b(M(18, "yaourt") + 0.2, "ding", hz=1047, gain_db=-18),
    # 19 : le bureau : boulette, plume
    b(P20A - 0.1, "papier", variante="froisse", gain_db=-12), b(P20A + 0.4, "impact", gain_db=-16), b(P20A + 0.55, "papier", variante="froisse", gain_db=-14), b(P20A + 1.0, "pop", gain_db=-20),
    b(M(19, "écrit") - 0.1, "gratte", gain_db=-14), b(M(19, "écrit") + 0.25, "gratte", gain_db=-16), b(M(19, "écrit") + 0.1, "ding", hz=1568, gain_db=-16),
    b(L(19) + 0.2, "ombre", duree_s=T_FIGE - L(19) + 0.5, gain_db=-24),
    # carton
    b(FIN + 0.0, "impact", gain_db=-10), b(FIN + 0.05, "ding", hz=523, gain_db=-14),
]
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 1966, "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL, "; T_FIGE", T_FIGE, "FIN", FIN)
