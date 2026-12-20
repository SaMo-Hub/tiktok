"""Feuille de sons de a37 (« Le Système » partie 1, 20/12/2026) : pas de musique (ajoutée dans TikTok, la chaîne publie en « rappel »), bruitages seuls sous la voix.
Usage : ../../outils/python/.venv/bin/python outils/sfx_a37.py (sons propres), outils/rires_a37.py (rires = clone de la voix de Sacha), puis
python3 episodes/a37-systeme-p1/feuille.py et ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a37-systeme-p1.
Les temps reprennent ceux de src/t4/SystemeP1.tsx (T_FEN1, T_99, T_MOI, T_CHOC, T_ANO…)."""
import json, os, re, unicodedata
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def norm(s): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and norm(q["mot"]) == norm(m)]
    if len(w) <= n: return round(L(i, 0.5) + k * 0.2, 3)
    w = w[n]; return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
FIN = round(LG[-1]["fin"] + 0.12, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
fich = lambda t, nom, **o: b(t, "fichier", fichier=f"episodes/a37-systeme-p1/sfx/{nom}.wav", **o)
T_FEN1 = M(12, "ouverte") - 0.12
T_99 = M(7, "quatre-vingt-dix-neuf") - 0.05; T_MOI = M(7, "moi") - 0.12
T_BITE = M(23, "mordu") - 0.1; T_SOULEVE = M(26, "soulevais") - 0.2; T_AVEC = M(26, "Avec")
T_MOUCHE = M(27, "baguettes") - 0.1; T_PLAT = M(29, "renversé") + 0.1
T_URG = L(32); T_JUMP = L(32) + 1.45; T_CHOC = L(34) + 0.13
T_CHIF = L(38) + 0.02; T_CALC = M(38, "calcul") - 0.05; T_IMP = M(38, "impossible"); T_ANO = M(38, "Anomalie") - 0.02; T_INDICE = T_ANO - 0.55
T_YEUX = M(39, "ouvert"); T_LACHE = M(40, "lâché") - 0.05; T_ERR2 = M(42, "j'ai") + 0.05; T_OR2 = LG[42]["fin"] - 0.3
T10B = M(10, "Soigneur") - 0.05; T10C = M(10, "Il", 0, 1) - 0.3; T36 = M(36, "tartine") - 0.35
FENS = [T_FEN1, L(16) - 0.05, L(19) - 0.05, L(22) - 0.05, L(24) - 0.05, L(32) - 0.05]
ding = lambda t, hz=1760, g=-9: b(t, "ding", hz=hz, gain_db=g)
B = [
    # accroche : la cour, un écran au-dessus de chaque tête
    b(0.0, "foule", variante="murmure", duree_s=2.6, gain_db=-15), ding(M(0, "écran") - 0.05, 2349, -11),
    ding(M(1, "Ton"), 1760, -14), ding(M(1, "Ta"), 1976, -14), ding(M(1, "Ton", 0, 1), 2349, -14), fich(M(1, "Ton", 0, 1) - 0.1, "pigeon", gain_db=-13),
    b(L(2) + 0.1, "whoosh", gain_db=-14),
    fich(L(3) - 0.02, "bzzt", gain_db=-6), b(L(3) + 0.02, "impact", gain_db=-14),
    b(L(4), "foule", variante="murmure", duree_s=2.4, gain_db=-17), b(M(4, "Le"), "pop", gain_db=-16),
    # le rejet
    b(L(5), "foule", variante="murmure", duree_s=2.4, gain_db=-14), b(L(5) + 0.9, "bois", gain_db=-16), b(L(5) + 1.6, "bois", gain_db=-16),
    b(L(6) + 0.05, "whoosh", gain_db=-14), b(L(6, 0.8), "fichier", fichier="episodes/a37-systeme-p1/rires-foule.wav", duree_s=2.2, gain_db=-5),
    b(L(7) + 0.05, "whoosh", gain_db=-8), ding(T_99, 2349, -8), b(T_99, "impact", gain_db=-12), b(M(7, "Le") + 0.1, "foule", variante="oh", duree_s=1.0, gain_db=-12),
    b(T_MOI, "impact", gain_db=-7), b(T_MOI + 0.04, "bois", gain_db=-6), b(T_MOI + 0.1, "foule", variante="oh", duree_s=0.9, gain_db=-13),
    b(L(8), "bip", gain_db=-14), b(L(8) + 0.4, "foule", variante="oh", duree_s=1.0, gain_db=-12), b(M(8, "Sous"), "pop", gain_db=-14), b(M(8, "renvoie") - 0.4, "tictac", gain_db=-16),
    b(L(9) + 0.2, "ombre", duree_s=1.6, gain_db=-20),
    # Bao et la première quête
    b(L(10), "foule", variante="murmure", duree_s=2.4, gain_db=-16), b(T10B + 0.15, "coulisse", variante="monte", gain_db=-11), b(T10B + 0.3, "clochettes", gain_db=-12),
    b(T10C + 0.4, "pop", hz=420, gain_db=-14), b(T10C + 0.85, "pop", hz=380, gain_db=-14), b(T10C + 1.3, "pop", hz=340, gain_db=-14),
    b(L(12) + 0.4, "foule", variante="murmure", duree_s=1.4, gain_db=-17),
    ding(T_FEN1 + 0.12, 1760, -8), b(T_FEN1 + 0.12, "coulisse", variante="monte", gain_db=-12),
    b(M(13, "Récompense") - 0.05, "ding", hz=2349, gain_db=-11),
    b(L(15) + 0.2, "pop", hz=420, gain_db=-14), b(M(15, "deux") + 0.1, "pop", hz=400, gain_db=-14), b(M(15, "Bao") - 0.1, "raclement", duree_s=0.6, gain_db=-16), b(M(15, "Bao") + 0.15, "pop", hz=450, gain_db=-12),
    fich(FENS[1], "buzzer", gain_db=-6), b(L(17) + 0.4, "pop", hz=380, gain_db=-16),
    b(L(18) + 0.3, "raclement", duree_s=0.8, gain_db=-14),
    ding(FENS[2] + 0.1, 1760, -9), b(M(19, "Force") - 0.05, "coulisse", variante="monte", gain_db=-9), b(M(19, "Force"), "clochettes", gain_db=-8),
    b(L(20) + 0.2, "whoosh", gain_db=-14), ding(L(20) + 0.55, 1568, -13), ding(L(20) + 0.8, 2093, -13),
    # la rafale d'entraînement
    b(L(21), "whoosh", gain_db=-11), b(L(21) + 0.1, "raclement", duree_s=0.8, gain_db=-13),
    ding(FENS[3] + 0.1, 1760, -9),
    *[b(L(22) + 0.1 + i * 0.27, "pop", hz=500 + i * 15, gain_db=-17) for i in range(10)], fich(L(22) + 0.5, "pigeon", gain_db=-15), fich(L(22) + 1.6, "pigeon", gain_db=-16),
    fich(T_BITE - 0.15, "pigeon", gain_db=-11), fich(T_BITE + 0.02, "tac", gain_db=-9), b(T_BITE + 0.05, "impact", gain_db=-15), ding(T_BITE + 0.45, 2349, -10),
    ding(FENS[4] + 0.1, 1568, -9), b(L(24) + 0.3, "tictac", gain_db=-15), b(L(24) + 2.1, "bip", gain_db=-13),
    b(L(25) + 0.1, "coulisse", variante="monte", gain_db=-11), b(L(25) + 0.15, "clochettes", gain_db=-12),
    b(T_SOULEVE - 0.15, "grincement", gain_db=-9), b(T_SOULEVE + 0.5, "grincement", gain_db=-11), b(T_SOULEVE + 0.85, "impact", gain_db=-13),
    b(T_AVEC + 0.05, "foule", variante="oh", duree_s=1.1, gain_db=-11), b(T_AVEC + 0.4, "bois", gain_db=-12), b(T_AVEC + 0.62, "bois", gain_db=-12), b(T_AVEC + 0.84, "bois", gain_db=-13),
    fich(T_MOUCHE - 0.95, "mouche", gain_db=-9), fich(T_MOUCHE + 0.01, "tac", gain_db=-8), b(T_MOUCHE + 0.05, "foule", variante="oh", duree_s=0.9, gain_db=-14),
    fich(L(28) + 0.35, "bzzt", gain_db=-15), b(L(28) + 0.2, "foule", variante="murmure", duree_s=1.8, gain_db=-17),
    # la cantine
    b(T_PLAT - 0.15, "whoosh", gain_db=-9), b(T_PLAT, "impact", gain_db=-9), b(T_PLAT + 0.45, "chute", gain_db=-12), b(T_PLAT + 0.8, "verre", gain_db=-12), b(T_PLAT + 1.1, "chute", gain_db=-13),
    b(T_PLAT + 0.2, "foule", variante="oh", duree_s=1.0, gain_db=-11),
    b(L(31) + 0.2, "whoosh", gain_db=-8), b(M(31, "Devant"), "foule", variante="murmure", duree_s=1.0, gain_db=-14),
    ding(FENS[5] + 0.1, 1568, -9), b(T_URG + 0.2, "bip", gain_db=-12), b(T_URG + 0.55, "bip", gain_db=-12), b(T_URG + 0.9, "bip", gain_db=-12), b(T_URG + 1.0, "whoosh", gain_db=-11),
    b(T_JUMP - 0.05, "whoosh", gain_db=-8), b(T_JUMP + 0.5, "pop", hz=200, gain_db=-12),
    fich(T_CHOC - 0.02, "clang", gain_db=-3), fich(T_CHOC, "onde_grave", gain_db=-5), b(T_CHOC, "impact", gain_db=-4), b(T_CHOC + 0.08, "chute", gain_db=-10), b(T_CHOC + 0.12, "foule", variante="oh", duree_s=1.2, gain_db=-8),
    b(L(35) + 0.1, "tremble", gain_db=-17), b(T36 + 0.4, "pop", hz=400, gain_db=-14),
    b(L(37), "foule", variante="oh", duree_s=1.4, gain_db=-13),
    *[b(T_CHIF + i * 0.065, "clic", gain_db=-14) for i in range(9)], fich(T_IMP - 0.04, "bzzt", gain_db=-6), b(T_ANO, "bip", gain_db=-10), fich(T_INDICE, "bzzt", gain_db=-10),
    # la menace
    b(T_YEUX - 0.1, "bip", gain_db=-8),
    fich(T_LACHE + 0.4, "clang", gain_db=-5), fich(T_LACHE + 0.62, "clang_rebond", gain_db=-10), fich(T_LACHE + 0.82, "clang_rebond", gain_db=-17), fich(T_LACHE + 0.4, "onde_grave", gain_db=-12),
    b(L(41) + 0.3, "raclement", duree_s=0.6, gain_db=-16),
    fich(T_ERR2 - 0.02, "bzzt", gain_db=-4), ding(T_OR2, 1760, -11),
]
m = {"duree_s": FIN, "tonalite": "ré mineur", "tempo": 96, "graine": 37, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
