"""Feuille de sons de a24 (« Le tournoi », 17/12/2026) : pas de musique (une section « silence »), bruitages seuls sous la voix.
Usage : python3 episodes/a24-flamme-blanche-p3/feuille.py puis ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a24-flamme-blanche-p3
Les temps reprennent ceux de src/t4/Tournoi.tsx (T_EPEE, T_C1, T_FRAP1…)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
A22 = "episodes/a22-flamme-blanche"
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
FIN = round(LG[-1]["fin"] + 0.3, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
T_GONG = M(6, "Premier") + 0.05
T_FRAP1 = M(9, "sol"); T_EPEE = L(10) - 0.12
T_C1 = M(10, "rocher") + 0.02; T_C2 = M(10, "autre") + 0.02; T_LANCE = M(10, "lançait") - 0.2
T_ECRASE = M(11, "écrasé") - 0.02; T_MUR = M(11, "contre") + 0.1
T_SOLEIL = M(13, "soleil"); T_SERRE = M(13, "serré")
T_ROUGE0 = L(14) + 0.1; T_VERRE = M(14, "verre")
T_FRAP2 = M(15, "sol")
T_GLISSE = M(16, "glissé"); T_DASH = M(16, "Un") - 0.16; T_COUP2 = M(16, "coup") + 0.07; T_BAR = M(16, "traversé") - 0.2
T_CUIL = M(28, "tenir") + 0.12
# v4 : combat de la terre continu (mêmes temps que Tournoi.tsx : CombatTerre) et combat de Côme contre Naïa (CombatEau)
T_LANC = T_FRAP1 + 0.3; T_ATT = T_LANC + 0.9; R1 = T_C1 - 0.5; R2 = T_C2 - 0.5
RAF0 = M(10, "Il") - 0.18; T_ROUL = M(10, "lançait") - 0.04; T_SAUT = T_ROUL + 0.55; T_GLIS = T_SAUT + 0.45; T_BIG = T_ECRASE - 0.45
T_SAUTC = L(21) + 0.1; T_ATTC = M(21, "Côme") - 0.02; T_FEUC = M(22, "Tout") - 0.05; T_VAGUE = M(22, "sait"); T_HIT = M(22, "éteint")
T_COL = M(23, "enfermé"); T_BLEU = M(24, "feu"); T_BOUT0 = M(25, "colonne"); T_EXPL = M(25, "explosé"); T_GEN = M(26, "tombée") - 0.06
T_ECLAIR = M(32, "seconde") - 0.05
B = [
    # ouverture en rafale
    b(0.05, "foule", variante="murmure", duree_s=2.6, gain_db=-14), b(1.18, "foule", variante="rires", duree_s=1.4, gain_db=-9),
    b(0.6, "ding", hz=1568, gain_db=-12), b(1.25, "whoosh", gain_db=-10), b(M(0, "lumière") - 0.15, "whoosh", sens="gauche", gain_db=-9),
    # la mère qui s'efface, l'Orbe
    b(L(1) + 0.2, "ombre", duree_s=2.4, gain_db=-12), b(M(1, "transparent") - 0.1, "ding", hz=2637, gain_db=-12),
    b(L(2) - 0.1, "ombre", duree_s=3.0, gain_db=-4), b(L(3) - 0.1, "ombre", duree_s=3.0, gain_db=-3),
    # la directrice, le cachot, la mère seule
    b(M(4, "cachot") - 0.12, "grincement", gain_db=-8), b(M(4, "cachot") + 0.05, "clic", gain_db=-8), b(M(4, "cachot") + 0.2, "clic", gain_db=-10),
    b(M(5, "Seulement") - 0.05, "ding", hz=1760, gain_db=-10),
    # l'arène
    b(M(6, "Vingt") - 0.1, "foule", variante="acclamation", duree_s=1.9, gain_db=-8),
    b(T_GONG - 0.02, "gong", gain_db=-1),
    b(L(7) + 0.1, "impact", gain_db=-14), b(L(7) + 0.35, "clic", gain_db=-9), b(L(7) + 0.5, "clic", gain_db=-9),
    b(M(8, "tient"), "foule", variante="rires", duree_s=1.2, gain_db=-12),
    # Bastien frappe, l'arène se soulève
    b(T_FRAP1 - 0.04, "impact", gain_db=2), b(T_FRAP1 + 0.05, "roche", duree_s=1.4, gain_db=-2), b(T_FRAP1 + 0.15, "whoosh", gain_db=-4),
    b(T_FRAP1 + 0.1, "foule", variante="oh", duree_s=1.2, gain_db=-14), b(T_LANC, "whoosh", gain_db=-5), b(T_ATT, "impact", gain_db=-6), b(T_ATT + 0.02, "raclement", duree_s=0.35, gain_db=-8),
    b(R1 - 0.6, "roche", duree_s=0.4, gain_db=-12), b(R1, "roc_vole", duree_s=0.5, gain_db=-8), b(R2 - 0.6, "roche", duree_s=0.4, gain_db=-12), b(R2, "roc_vole", duree_s=0.5, gain_db=-8),
    # l'épée, deux rochers coupés
    b(T_EPEE - 0.1, "ding", hz=2093, gain_db=-4), b(T_EPEE - 0.1, "foudre", duree_s=0.25, gain_db=-10),
    b(T_C1 - 0.12, "whoosh", gain_db=1), b(T_C1, "impact", gain_db=-4), b(T_C1 + 0.02, "roche", duree_s=0.6, gain_db=-8),
    b(T_C2 - 0.12, "whoosh", sens="gauche", gain_db=1), b(T_C2, "impact", gain_db=-4), b(T_C2 + 0.02, "roche", duree_s=0.6, gain_db=-8),
    *[b(RAF0 + i * 0.13, "roc_vole", duree_s=0.45, gain_db=-10) for i in range(7)], *[b(RAF0 + i * 0.13 + 0.46, "impact", gain_db=-11) for i in range(7)],
    b(T_ROUL, "whoosh", gain_db=-6), b(T_SAUT, "whoosh", sens="gauche", gain_db=-6), b(T_GLIS, "raclement", duree_s=0.5, gain_db=-5), b(T_GLIS + 0.06, "whoosh", gain_db=-3),
    b(T_BIG - 0.45, "roche", duree_s=0.5, gain_db=-8), b(T_BIG, "roc_vole", duree_s=0.5, gain_db=-4), b(RAF0, "foule", variante="acclamation", duree_s=1.6, gain_db=-14),
    # écrasé contre le mur
    b(T_ECRASE - 0.05, "impact", gain_db=2), b(T_ECRASE, "roche", duree_s=1.0, gain_db=-2), b(T_MUR + 0.35, "chute", gain_db=-4),
    # le soleil dans un point, le sable devient verre
    b(T_SOLEIL - 0.2, "foudre", duree_s=1.5, gain_db=-9), b(T_SERRE, "ding", hz=3136, gain_db=-6), b(T_SERRE, "pop", gain_db=-8),
    b(T_ROUGE0 + 0.4, "verre", duree_s=3.0, gain_db=-4),
    # le poing sur le verre : rien
    b(T_FRAP2 - 0.03, "impact", gain_db=-10), b(T_FRAP2, "ding", hz=3520, gain_db=-9),
    # il glisse, un seul coup, la barrière
    b(T_GLISSE - 0.05, "raclement", duree_s=0.6, gain_db=-5), b(T_GLISSE, "coulisse", sens="descend", gain_db=-9),
    b(T_DASH - 0.02, "whoosh", gain_db=0), b(T_DASH, "foudre", duree_s=0.25, gain_db=-8),
    b(T_COUP2 - 0.02, "impact", gain_db=2), b(T_COUP2, "foudre", duree_s=0.25, gain_db=-6), b(T_COUP2, "ding", hz=2349, gain_db=-8),
    b(T_BAR, "bois", gain_db=0), b(T_BAR + 0.55, "chute", gain_db=-6),
    # (17 : silence, rien du tout jusqu'à « Et il a applaudi »)
    b(M(18, "applaudi") - 0.05, "claps", n=4, pas_s=0.55, gain_db=-5),
    b(M(19, "retard") - 0.25, "ombre", duree_s=1.8, gain_db=-9),
    b(M(20, "Il") - 0.1, "ombre", duree_s=1.4, gain_db=-8),
    # v4 : Côme contre Naïa
    b(T_SAUTC, "whoosh", gain_db=-6), b(T_ATTC, "impact", gain_db=-3), b(T_ATTC + 0.05, "foule", variante="acclamation", duree_s=2.0, gain_db=-10),
    b(T_FEUC, "forge", gain_db=-12), b(T_VAGUE - 0.1, "vague", duree_s=1.2, gain_db=-2), b(T_HIT, "extinction", gain_db=-6),
    b(T_COL - 0.1, "vague", duree_s=1.8, gain_db=0), b(T_COL + 0.3, "foule", variante="oh", duree_s=1.4, gain_db=-12),
    b(T_BLEU - 0.05, "forge", gain_db=-6), b(M(24, "Bleu") - 0.05, "ding", hz=2637, gain_db=-10),
    b(T_BOUT0, "bouillir", duree_s=T_EXPL - T_BOUT0 + 0.1, gain_db=-1), b(T_EXPL - 0.02, "vapeur", duree_s=2.6, gain_db=2), b(T_EXPL, "impact", gain_db=-2),
    b(T_EXPL + 0.4, "foule", variante="oh", duree_s=1.6, gain_db=-9), b(T_GEN + 0.25, "chute", gain_db=-10),
    b(M(27, "paysan") + 0.1, "ombre", duree_s=1.0, gain_db=-14),
    # la mère
    b(T_CUIL + 0.28, "ding", hz=2349, gain_db=-8), b(T_CUIL + 0.6, "ding", hz=1760, gain_db=-11),
    b(M(28, "Ses"), "ombre", duree_s=2.0, gain_db=-10), b(L(29) + 0.7, "ding", hz=1568, gain_db=-16),
    # minuit, le tableau, Zéphine
    b(L(30) + 0.2, "papier", variante="feuille", gain_db=-12),
    b(M(31, "Zéphine") - 0.1, "foudre", duree_s=1.4, gain_db=-7), b(M(31, "foudre") - 0.05, "foudre", duree_s=1.0, gain_db=-8),
    b(T_ECLAIR - 0.02, "foudre", duree_s=0.55, gain_db=-2), b(T_ECLAIR + 0.03, "impact", gain_db=0), b(T_ECLAIR + 0.2, "chute", gain_db=-4),
    # sous le lit
    b(M(33, "noir") - 0.2, "ombre", duree_s=2.2, gain_db=-5), b(M(33, "ombre") + 0.05, "rire_ombre", n=7, gain_db=-1),
    b(FIN - 0.4, "impact", gain_db=-3),
]
m = {"duree_s": FIN, "tonalite": "mi mineur", "tempo": 96, "graine": 24, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
