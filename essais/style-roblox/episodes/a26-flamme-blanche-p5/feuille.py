"""Feuille de sons de a26 (« La finale », 18/12/2026) : pas de musique (Sacha ajoute un son TikTok), bruitages seuls sous la voix.
Usage : python3 episodes/a26-flamme-blanche-p5/feuille.py puis ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a26-flamme-blanche-p5
Les temps reprennent ceux de src/t4/FinaleSim.ts et Finale.tsx (T_FB, T_W1…, T_HIT, T_MUR…)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
FIN = round(LG[-1]["fin"] + 0.35, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
T_CL = M(0, "cachot") + 0.02; T_OP = M(5, "Zéphine") - 0.1   # v5 : la grille claque sur le mot « cachot » (Finale.tsx)
T_FB = M(10, "gong") - 0.38; T_FBH = T_FB + 0.45
T_W1 = M(11, "mur"); T_W2 = M(11, "deuxième"); T_W3 = M(11, "toute") - 0.05
T_FONTE0 = M(12, "fondu") - 0.2; T_ETEINT = M(12, "éteinte")
T_ARMS = M(13, "levé") - 0.1; T_DR0 = M(13, "levé") + 0.15
T_LEVEE0 = M(18, "laissée") - 0.35
T_AVALE = M(21, "avalé") + 0.1
T_ENTRE = M(21, "Mon"); T_DIVE = T_ENTRE - 1.22; T_CLAC = T_ENTRE + 44 * 0.022 * 0.6 + 0.04; T_CHUTE = T_CLAC + 0.06   # v4 (FinaleSim.ts)
T_J2 = M(23, "ai"); T_HIT = M(24, "même") + 0.05; T_MUR = T_HIT + 0.34
T_DASH0 = T_J2 + 0.819; T_L1 = T_J2 + 1.119; T_L2 = M(24, "d'ombre") + 0.08   # v4 (FinaleSim.ts), v5 : relatifs à T_J2 (54,03 et 54,33 s avant l'intro)
T_TOURNE0 = M(27, "retournée") - 0.3; T_SOURIT = M(27, "souri") - 0.4
TC_SPARK = [M(1, "s'allumait") + 0.02]   # v5 : une seule étincelle
B = [
    # ligne 0 (v5) : la règle du monde (grondement grave sourd), la torche qui s'embrase, le souffle de l'orbe, la grille qui claque sur « cachot »
    b(0.0, "ombre", duree_s=3.0, gain_db=-8), b(0.05, "ombre", duree_s=2.2, gain_db=-12),
    b(1.05, "forge", gain_db=-13), b(1.2, "whoosh", gain_db=-16), b(1.9, "ombre", duree_s=1.2, gain_db=-7),
    b(M(0, "La") - 0.05, "whoosh", gain_db=-15), b(M(0, "La"), "ombre", duree_s=1.3, gain_db=-7),
    *[b(M(0, "orbe") - 0.2 + i * 0.1, "ding", hz=hz, gain_db=-24) for i, hz in enumerate((1568, 1760, 1319, 1976, 1480, 1175))],
    b(T_CL - 0.42, "porte_grince", gain_db=-9), b(T_CL - 0.04, "bois", gain_db=0), b(T_CL, "impact", gain_db=-1), b(T_CL + 0.02, "raclement", duree_s=0.5, gain_db=-12), b(T_CL + 0.12, "chute", gain_db=-9), b(T_CL + 0.2, "ding", hz=392, gain_db=-14),
    # ligne 1 : trois étincelles qui meurent
    *[b(t, "pop", gain_db=-14) for t in TC_SPARK], *[b(t + 0.02, "ding", hz=hz, gain_db=-17) for t, hz in zip(TC_SPARK, (3136,))],
    b(L(1) + 1.3, "ombre", duree_s=1.8, gain_db=-14),
    # ligne 2 : l'arène au-dessus, la poussière tombe au rythme de la foule
    b(L(2) - 0.05, "foule", variante="acclamation", duree_s=2.2, gain_db=-15),
    b(L(2) + 0.1, "impact", gain_db=-12), b(L(2) + 0.65, "impact", gain_db=-11), b(L(2) + 1.15, "impact", gain_db=-11),
    # ligne 3 : l'Orbe, six yeux dans le noir
    b(L(3) + 0.05, "ombre", duree_s=2.9, gain_db=-4), *[b(L(3) + 0.1 + i * 0.22 + 0.05, "ding", hz=hz, gain_db=-14) for i, hz in enumerate((784, 659, 932, 698, 587, 523))],
    # ligne 4 : la lueur violette sous la porte
    b(L(4) + 0.1, "foudre", duree_s=2.0, gain_db=-17), b(M(4, "lueur") - 0.1, "ombre", duree_s=1.6, gain_db=-14), b(M(4, "violette"), "ding", hz=2349, gain_db=-14),
    # ligne 5 : la porte s'ouvre, la clé
    b(T_OP - 0.03, "porte_grince", gain_db=-3), b(T_OP + 0.38, "impact", gain_db=-8), b(T_OP + 0.35, "foudre", duree_s=0.5, gain_db=-9),
    b(M(5, "volé") - 0.02, "clic", gain_db=-3), b(M(5, "volé") + 0.04, "clic", gain_db=-5), b(M(5, "volé") + 0.08, "ding", hz=2093, gain_db=-8),
    # ligne 6 : cours
    b(L(6) + 0.801, "whoosh", gain_db=-5), b(L(6) + 0.801, "raclement", duree_s=0.95, gain_db=-8),
    # ligne 7 : la chaise, le murmure des gradins
    b(L(7) - 0.1, "foule", variante="murmure", duree_s=2.2, gain_db=-12), b(M(7, "sourire") - 0.1, "ding", hz=1568, gain_db=-13),
    # ligne 8 : la porte de l'arène, l'acclamation
    b(L(8) - 0.08, "bois", gain_db=-2), b(L(8) - 0.05, "impact", gain_db=-6), b(L(8) + 0.1, "whoosh", gain_db=-5), b(L(8) + 0.3, "raclement", duree_s=1.8, gain_db=-12),
    b(L(8) + 0.4, "foule", variante="acclamation", duree_s=2.6, gain_db=-6), b(M(8, "levait") - 0.1, "foule", variante="acclamation", duree_s=1.2, gain_db=-5),
    # ligne 10 : la boule de feu
    b(T_FB - 0.45, "forge", gain_db=-6), b(T_FB - 0.05, "whoosh", gain_db=-3), b(T_FB, "forge", gain_db=-4), b(T_FBH - 0.05, "impact", gain_db=-2), b(T_FBH, "forge", gain_db=-1),
    b(T_FBH + 0.05, "foule", variante="oh", duree_s=0.9, gain_db=-8),
    # ligne 11 : trois murs de feu
    b(T_W1 - 0.45, "forge", gain_db=-6), b(T_W1, "forge", gain_db=-1), b(T_W1, "impact", gain_db=-7),
    b(T_W2 - 0.45, "whoosh", gain_db=-8), b(T_W2, "forge", gain_db=-1), b(T_W2, "impact", gain_db=-7),
    b(T_W3 - 0.45, "whoosh", gain_db=-8), b(T_W3, "forge", gain_db=1), b(T_W3, "impact", gain_db=-4), b(T_W3 + 0.2, "foule", variante="oh", duree_s=1.2, gain_db=-7),
    # ligne 12 : la lame fond, la lumière s'éteint
    b(T_FONTE0, "bouillir", duree_s=1.4, gain_db=-8), *[b(T_FONTE0 + 0.35 + i * 0.1, "ding", hz=hz, gain_db=-13) for i, hz in enumerate((1568, 1319, 1175, 988, 880, 740))],
    b(M(12, "tremblé"), "tremble", duree_s=0.9, gain_db=-8), b(T_ETEINT - 0.05, "extinction", gain_db=-8), b(T_ETEINT + 0.1, "chute", gain_db=-9),
    # ligne 13 : le dragon
    b(T_ARMS - 0.1, "ombre", duree_s=2.6, gain_db=-3), b(T_DR0 - 0.15, "forge", gain_db=-1), b(T_DR0, "whoosh", gain_db=-3),
    b(T_DR0 + 0.5, "ombre", duree_s=1.9, gain_db=-1), b(M(13, "dragon") - 0.05, "foule", variante="oh", duree_s=1.4, gain_db=-6),
    b(M(13, "monté") - 0.1, "whoosh", gain_db=-4),
    # ligne 14 : tout devient blanc
    b(L(14) + 0.1, "forge", gain_db=-4), b(M(14, "brillait"), "ding", hz=2349, gain_db=-10), b(M(14, "fort"), "ding", hz=3136, gain_db=-10), b(M(14, "blanche") - 0.1, "ding", hz=4186, gain_db=-9),
    # ligne 15-16 : l'ombre s'étend
    b(L(15) - 0.05, "ombre", duree_s=3.2, gain_db=-4), b(M(16, "l'ombre") - 0.1, "ombre", duree_s=2.0, gain_db=-8),
    # ligne 17 : la mère hoche la tête
    b(M(17, "hoché") - 0.05, "ding", hz=1568, gain_db=-12),
    # ligne 18 : l'ombre se lève
    b(M(18, "je") - 0.1, "whoosh", gain_db=-8), b(T_LEVEE0, "ombre", duree_s=2.6, gain_db=-1), b(T_LEVEE0 + 1.0, "impact", gain_db=-3), b(T_LEVEE0 + 0.4, "raclement", duree_s=0.8, gain_db=-12),
    # ligne 19 : six yeux, la foule recule
    *[b(L(19) - 0.1 + i * 0.2, "ding", hz=hz, gain_db=-10) for i, hz in enumerate((523, 587, 659, 698, 784, 880))],
    b(L(19) + 0.2, "foule", variante="oh", duree_s=1.5, gain_db=-3), b(M(19, "au-dessus"), "foule", variante="acclamation", duree_s=1.3, gain_db=-7),
    # ligne 20 : la directrice
    b(L(20) + 0.1, "ombre", duree_s=1.6, gain_db=-12),
    # ligne 21 : le dragon plonge, l'ombre l'avale
    b(T_DIVE - 0.1, "whoosh", gain_db=-1), b(T_DIVE, "forge", gain_db=-3), b(T_DIVE + 0.3, "ombre", duree_s=1.2, gain_db=-3), b(T_ENTRE - 0.25, "whoosh", gain_db=-3),
    b(T_ENTRE, "forge", gain_db=-4), b(T_CLAC - 0.02, "impact", gain_db=0), b(T_CLAC, "ombre", duree_s=1.0, gain_db=-5),
    b(T_CHUTE, "extinction", gain_db=1), b(T_CHUTE + 0.1, "chute", gain_db=-6),
    # ligne 22-23 : Côme recule, « J'en ai deux »
    b(L(22) + 0.2, "ding", hz=392, gain_db=-14), b(T_J2 - 0.4, "ombre", duree_s=0.6, gain_db=-8), b(T_J2 - 0.02, "ding", hz=2093, gain_db=-5), b(T_J2, "whoosh", gain_db=-6),
    b(T_J2 + 0.15, "ombre", duree_s=0.9, gain_db=-5),
    # ligne 24 : double coup
        b(T_DASH0 - 0.02, "whoosh", gain_db=-2), b(T_L1 - 0.02, "impact", gain_db=-3), b(T_L1, "ding", hz=2349, gain_db=-8), b(T_L2 - 0.02, "impact", gain_db=-3), b(T_L2, "ombre", duree_s=0.5, gain_db=-6),
    b(T_HIT - 0.3, "whoosh", gain_db=-4), b(T_HIT - 0.04, "impact", gain_db=2), b(T_HIT, "ding", hz=2637, gain_db=-4), b(T_HIT, "ombre", duree_s=0.9, gain_db=-1),
    b(T_HIT, "foudre", duree_s=0.3, gain_db=-8), b(T_HIT + 0.05, "foule", variante="oh", duree_s=1.0, gain_db=-4),
    # ligne 25 : Côme traverse le mur
    b(T_MUR - 0.04, "bois", gain_db=2), b(T_MUR - 0.02, "impact", gain_db=3), b(T_MUR + 0.05, "verre", duree_s=1.0, gain_db=-12), b(T_MUR + 0.15, "chute", gain_db=-5), b(T_MUR + 0.3, "raclement", duree_s=0.6, gain_db=-9),
    # ligne 26 : la mère se lève, des mains, une ombre
    b(M(26, "levée") - 0.05, "ding", hz=1568, gain_db=-10), b(M(26, "nouveau"), "ding", hz=2093, gain_db=-9), b(M(26, "mains"), "ding", hz=2637, gain_db=-8), b(M(26, "ombre"), "ombre", duree_s=1.2, gain_db=-10),
    # ligne 27 : l'ombre se retourne, sourit
    b(T_TOURNE0, "ombre", duree_s=1.9, gain_db=-3), b(T_TOURNE0 + 0.2, "raclement", duree_s=0.7, gain_db=-12), b(T_SOURIT - 0.1, "ding", hz=1568, gain_db=-8), b(T_SOURIT + 0.2, "ding", hz=1175, gain_db=-8),
    # ligne 28 : l'Orbe
    b(L(28) - 0.05, "ombre", duree_s=2.4, gain_db=-4),
    # ligne 29 : la ville s'éteint
        b(L(29) + 0.1, "extinction", gain_db=-2), b(M(29, "éteintes") - 0.2, "ombre", duree_s=1.6, gain_db=-2), b(FIN - 0.45, "impact", gain_db=-3),
    *[b(L(29) + 0.4 + i * 0.27, "extinction", gain_db=-13) for i in range(4)],   # v4 : les rues s'éteignent une à une
]
B.sort(key=lambda x: x["t_s"])
m = {"duree_s": FIN, "tonalite": "mi mineur", "tempo": 96, "graine": 26, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
