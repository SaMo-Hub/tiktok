"""Feuille de sons de « Les lutins » partie 2 (v05, 18/12/2026) : pas de musique composée (la musique du catalogue est mixée après, ffmpeg), bruitages seuls sous la voix.
Usage : python3 episodes/v05-lutins-p2/feuille.py puis ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/v05-lutins-p2
Les temps reprennent ceux de src/t4/LutinsP2.tsx (T_POUF15/22, T_JUMP, TR0, T_NOIR)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
T_NOIR = round(LG[23]["fin"] + 0.22 + 1.9, 3); FIN = round(T_NOIR + 0.45, 3); TOTAL = round(FIN + 96 / 30, 3)
T_POUF15, T_POUF22 = M(15, "Pouf") - 0.03, M(22, "Pouf") - 0.03
T_JUMP = L(3) + 0.1; TR0 = L(18) + 0.1
T_MONTAGE0, T_MONTAGE1 = M(5, "Chaque"), M(5, "Juste") - 0.05
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
B = [
    # le fauteuil finit de pivoter
    b(0.05, "fauteuil_pivote", duree_s=1.25, gain_db=-4),
    # mamie, la barbe qui se décolle
    b(M(1, "Collée") - 0.1, "papier", variante="froisse", duree_s=0.45, gain_db=-12), b(M(1, "Collée") + 0.15, "pop", hauteur=0.8, gain_db=-12),
    b(M(2, "Mamie") + 0.1, "ding", hz=1568, gain_db=-14), b(M(2, "Noël") + 0.05, "clochettes", n=8, duree_s=0.9, gain_db=-14),
    # le saut et l'étreinte
    b(T_JUMP - 0.05, "whoosh", duree_s=0.6, gain_db=-12), b(T_JUMP + 0.62, "impact", gain_db=-13), b(M(3, "serré") + 0.4, "boing", gain_db=-14), b(M(3, "centimètre") + 0.05, "coulisse", variante="descend", gain_db=-14),
    # le flash sépia : l'ancien, le manteau
    b(M(4, "L'ancien") - 0.12, "whoosh", duree_s=0.5, sens="droite", gain_db=-11), b(M(4, "manteau") + 0.2, "papier", variante="froisse", duree_s=0.5, gain_db=-14),
    b(M(4, "Et") - 0.05, "whoosh", duree_s=0.45, gain_db=-12),
    # papi savait : les dix mesures
    *[b(T_MONTAGE0 + i * (T_MONTAGE1 - T_MONTAGE0) / 10, "clic", gain_db=-12) for i in range(10)],
    b(M(5, "Juste") + 0.1, "ding", hz=1046, gain_db=-16),
    # dix ans de mal au dos
    b(L(6) + 0.15, "grincement", duree_s=0.5, gain_db=-14),
    # il voulait garder le manteau
    b(M(7, "manteau") + 0.05, "papier", variante="froisse", duree_s=0.5, gain_db=-14),
    # la dispute
    b(L(8) + 1.2, "boing", gain_db=-16),
    # la commande
    b(L(10), "atelier", duree_s=4.2, gain_db=-14), b(M(10, "million") - 0.05, "pop", hauteur=1.2, gain_db=-8), b(M(10, "million") + 0.2, "tampon", gain_db=-12),
    # une idée
    b(M(11, "idée") + 0.05, "ding", hz=1760, gain_db=-12),
    # le maire sur ses talonnettes
    *[b(L(12) + 0.4 + 0.55 * k, "clic", gain_db=-9) for k in range(5)],
    # Biscotte vole une chaussure
    b(L(13) + 0.4, "boing", gain_db=-10), b(L(13) + 0.8, "whoosh", duree_s=0.7, gain_db=-12),
    # 1,49
    b(L(14) + 0.4, "ding", hz=1318, gain_db=-14),
    # pouf, le maire lutin
    b(T_POUF15, "pouf", gain_db=-3), b(T_POUF15 + 0.25, "clochettes", n=10, duree_s=0.9, gain_db=-12),
    # il crie, tape du pied
    *[b(L(16) + 0.25 + 0.33 * k, "clic", gain_db=-11) for k in range(5)], b(M(16, "tendu") + 0.3, "papier", variante="froisse", duree_s=0.4, gain_db=-12),
    # il l'a mis
    b(M(17, "merci") + 0.05, "ding", hz=1046, gain_db=-14),
    # le traîneau
    b(TR0 - 0.2, "clochettes", n=20, duree_s=2.8, gain_db=-12), b(TR0 + 0.6, "whoosh", duree_s=1.6, gain_db=-9),
    # la cheminée, le croissant, huit euros
    b(M(19, "coincé") + 0.05, "boing", gain_db=-10), b(M(19, "Le") + 0.3, "grincement", duree_s=0.5, gain_db=-14), b(M(19, "Huit") - 0.05, "pop", hauteur=1.2, gain_db=-8), b(M(19, "euros") + 0.1, "ding", hz=2093, gain_db=-12),
    # le réveillon
    b(L(20) + 0.1, "clochettes", n=5, duree_s=1.0, gain_db=-17), b(M(20, "dix") + 0.05, "ding", hz=1568, gain_db=-14),
    # maman se penche
    b(L(21) + 0.3, "boing", gain_db=-17),
    # pouf, maman lutin
    b(T_POUF22, "pouf", gain_db=-1), b(T_POUF22 + 0.25, "clochettes", n=14, duree_s=1.1, gain_db=-10),
    b(M(23, "mars") + 0.15, "ding", hz=1318, gain_db=-12), b(M(23, "mars") + 0.55, "coulisse", variante="descend", gain_db=-16), b(M(23, "mars") + 1.5, "boing", gain_db=-16),
    b(T_NOIR, "impact", gain_db=-3),
    # carton de fin
    b(FIN + 0.1, "ding", hz=1318, gain_db=-8), b(FIN + 0.1, "ding", hz=1975, gain_db=-14),
]
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 1225, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL)
