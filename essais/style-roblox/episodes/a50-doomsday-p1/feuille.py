"""Feuille de bruitages de a50 (« Doomsday » partie 1). La musique est composée à part (musique_ddp1.py) : cette feuille ne sert qu'aux bruitages.
python3 episodes/a50-doomsday-p1/feuille.py puis
../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a50-doomsday-p1 --sortie out/t4/doomsday-p1/son   (ne pas écraser musique.mp3)
Les temps reprennent ceux de src/t4/DoomsdayP1Sim.ts et DoomsdayP1.tsx (à recaler ensemble)."""
import json, os, re, unicodedata
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def norm(s): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and norm(q["mot"]) == norm(m)]
    if len(w) <= n: return round(L(i, 0.5) + k * 0.2, 3)
    w = w[n]; return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
def ME(i, m, n=0): return M(i, m, 1, n)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
FIN = round(ME(19, "gamin") - 0.04 + 0.2, 3)
T_CHOC = M(1, "choc") - 0.02; T_MIEN = M(3, "mien") + 0.05; T_SIG = M(4, "appelé", 0.3)
T_OPEN = M(5, "ouvert"); T_P0 = M(5, "arrivés") - 0.55
T_6A = M(6, "par") - 0.05; T_6B = M(6, "Black") + 0.05; T_W0 = M(6, "Wolverine") - 0.1; T_BIN = T_W0 + 0.4; T_POP = max(T_BIN + 0.55, ME(6, "porte") - 1.05)
T_7A1 = M(7, "univers"); T_ELAS = M(7, "élastique") - 0.45; T_INV = M(7, "invisible") - 0.5; T_IGN = M(7, "feu") - 0.25; T_CLAP = max(ME(7, "parle") - 0.15, M(7, "rocher") + 0.3)
T_SW0 = L(8) - 0.25; T_REL = M(8, "En") + 0.05; T_CRASH = T_REL + 0.36
T_STRIKE = max(M(10, "frappé", 0.3), M(10, "Thor") + 0.55); T_THOR_J = T_STRIKE - 0.5; T_RET = M(10, "ressortie", 0.1); T_RET_HIT = T_RET + 0.1
T_FEU = M(11, "enflammé") - 0.05; T_VERT0 = M(11, "devenues"); T_RETOUR0 = M(11, "Et") + 0.05; T_TOR = M(11, "obéissaient") - 0.05
T_LANCE = M(12, "bouclier") - 0.05; T_DOIGT = T_LANCE + 0.55; T_CLANG = M(12, "doigt") + 0.5
T_STAMP = M(13, "En") + 0.15
HITS = {"panthere": T_STAMP + 0.45, "wolv": T_STAMP + 0.85, "ben": T_STAMP + 1.25, "strange": T_STAMP + 1.65, "cap": T_STAMP + 0.2, "reed": T_STAMP + 0.5, "sue": T_STAMP + 0.7}
T_GRAZE = T_STAMP + 0.25
T_HAND0 = L(16) - 0.1; T_HAND1 = M(16, "masque"); T_LEVE1 = L(17) - 0.2; T_LEVE0 = L(17) - 1.8; T_OFF = L(17) - 0.1
T_LACHE = M(17, "lâché"); T_SOUV = M(17, "vu"); T_VY = M(19, "gamin") - 0.1; T_NOIR = ME(19, "gamin") - 0.04
B = [
    # ---- espace : grondement sourd, choc des Terres (boum grave + craquements de cubes)
    b(0.0, "ombre", duree_s=5.0, gain_db=-14), b(M(0, "Empilés"), "whoosh", gain_db=-16),
    b(T_CHOC - 0.9, "whoosh", gain_db=-9), b(T_CHOC - 0.04, "impact", gain_db=-1), b(T_CHOC + 0.0, "tremble", duree_s=1.4, gain_db=-8), b(T_CHOC + 0.12, "roche", gain_db=-8), b(T_CHOC + 0.5, "roche", gain_db=-11),
    b(M(1, "efface"), "tampon", gain_db=-3),
    # ---- le trône : tonnerre lointain, bourdonnement vert
    b(L(2) + 0.05, "ombre", duree_s=3.0, gain_db=-13), b(M(2, "Docteur") - 0.05, "foudre", gain_db=-14), b(M(2, "Docteur") - 0.03, "tampon", gain_db=-6),
    b(L(3) + 0.3, "ombre", duree_s=2.6, gain_db=-14), b(M(3, "rester") + 0.4, "foudre", gain_db=-13),
    b(T_MIEN, "impact", gain_db=-3), b(T_MIEN + 0.05, "ombre", duree_s=1.2, gain_db=-8),
    # ---- le signal : sifflement qui monte, onde
    b(T_SIG - 0.5, "whoosh", gain_db=-14), b(T_SIG - 0.05, "coulisse", variante="monte", gain_db=-9), b(T_SIG + 0.6, "impact", gain_db=-5), b(T_SIG + 0.6, "ding", hz=1568, gain_db=-12),
    b(M(4, "univers") - 0.08, "whoosh", gain_db=-8), b(M(4, "univers") + 0.1, "ding", hz=2093, gain_db=-14),
    # ---- portails
    b(T_OPEN, "pop", gain_db=-9), b(T_OPEN + 0.05, "whoosh", gain_db=-12),
] + [b(T_P0 + i * 0.15, "pop", gain_db=-12) for i in range(5)] + [b(T_P0 + 0.1, "foudre", gain_db=-17), b(T_P0 + 0.4, "foudre", gain_db=-18),
    # ---- Thor par la foudre, Panther, Wolverine dans la poubelle
    b(T_6A - 0.02, "foudre", gain_db=-2), b(T_6A, "impact", gain_db=-3), b(T_6A + 0.05, "tremble", duree_s=0.8, gain_db=-9),
    b(T_6B - 0.25, "pop", gain_db=-10), b(T_6B, "whoosh", gain_db=-8), b(T_6B + 0.7, "impact", gain_db=-9),
    b(T_W0 - 0.2, "pop", gain_db=-10), b(T_W0, "coulisse", variante="descend", gain_db=-9),
    b(T_BIN, "impact", gain_db=-3), b(T_BIN, "gong", gain_db=-14), b(T_BIN + 0.08, "bois", gain_db=-8), b(T_BIN + 0.3, "bois", gain_db=-12), b(T_BIN + 0.55, "bois", gain_db=-13),
    b(T_POP, "boing", gain_db=-8), b(T_POP + 0.05, "impact", gain_db=-8), b(T_POP + 0.45, "clic", gain_db=-4), b(T_POP + 0.5, "clic", gain_db=-5), b(T_POP + 0.55, "clic", gain_db=-5), b(T_POP + 0.5, "ding", hz=2093, gain_db=-12),
    # ---- les Quatre Fantastiques
    b(L(7) - 0.1, "whoosh", gain_db=-8), b(L(7) + 0.1, "pop", gain_db=-12), b(M(7, "Quatre"), "tampon", gain_db=-8),
    b(T_ELAS + 0.05, "boing", gain_db=-8), b(T_ELAS + 0.5, "pop", gain_db=-12), b(T_ELAS + 0.75, "boing", gain_db=-12),
    b(T_INV, "pop", gain_db=-11), b(T_INV + 0.65, "pop", gain_db=-11), b(T_INV + 0.7, "ding", hz=880, gain_db=-12), b(T_INV + 1.0, "impact", gain_db=-8),
    b(T_IGN - 0.02, "forge", gain_db=-5), b(T_IGN + 0.05, "whoosh", gain_db=-10),
    b(T_CLAP, "impact", gain_db=-3), b(T_CLAP, "roche", gain_db=-9),
    # ---- Spider-Man en retard
    b(T_SW0, "whoosh", gain_db=-8), b(T_SW0 + 0.45, "whoosh", gain_db=-9), b(T_REL, "pop", gain_db=-9), b(T_CRASH - 0.02, "impact", gain_db=-3), b(T_CRASH, "boing", gain_db=-10), b(T_CRASH + 0.25, "raclement", duree_s=0.4, gain_db=-10), b(T_CRASH + 0.7, "chute", gain_db=-8),
    # ---- cent contre un
    b(L(9), "ombre", duree_s=2.8, gain_db=-17), b(M(9, "cent") - 0.05, "tampon", gain_db=-8),
    # ---- la foudre de Thor entre dans l'armure, ressort contre lui
    b(T_THOR_J - 0.1, "whoosh", gain_db=-6), b(T_STRIKE - 0.03, "foudre", gain_db=-2), b(T_STRIKE, "impact", gain_db=-2), b(T_STRIKE + 0.05, "tremble", duree_s=0.8, gain_db=-8), b(T_STRIKE + 0.25, "foudre", gain_db=-10),
    b(T_RET - 0.05, "foudre", gain_db=-3), b(T_RET_HIT, "impact", gain_db=-2), b(T_RET_HIT + 0.2, "raclement", duree_s=0.6, gain_db=-9), b(T_RET_HIT + 0.9, "roche", gain_db=-10),
    # ---- la Torche : « fwoomp », flammes qui rugissent puis s'inversent
    b(T_FEU - 0.3, "forge", gain_db=-8), b(T_FEU, "forge", gain_db=-5), b(T_VERT0, "ombre", duree_s=1.4, gain_db=-9), b(T_VERT0 + 0.1, "forge", gain_db=-9), b(T_RETOUR0, "coulisse", variante="descend", gain_db=-10),
    b(T_TOR, "impact", gain_db=-4), b(T_TOR, "foudre", gain_db=-9), b(T_TOR + 0.3, "extinction", gain_db=-14),
    # ---- le bouclier : siffle, puis « tiiing » métallique net sur le doigt
    b(T_LANCE, "whoosh", gain_db=-5), b(T_LANCE + 0.2, "whoosh", gain_db=-9), b(T_DOIGT, "ding", hz=1976, gain_db=-3), b(T_DOIGT, "clic", gain_db=-5), b(T_DOIGT + 0.01, "impact", gain_db=-9),
    b(T_CLANG, "gong", gain_db=-12), b(T_CLANG, "impact", gain_db=-8),
    # ---- la moitié à terre : onde verte, éclairs, chutes
    b(T_STAMP - 0.02, "impact", gain_db=0), b(T_STAMP, "tremble", duree_s=1.0, gain_db=-6), b(T_STAMP + 0.05, "foudre", gain_db=-5),
] + [e for k, v in HITS.items() for e in (b(v - 0.12, "foudre", gain_db=-7), b(v, "impact", gain_db=-5), b(v + 0.45, "chute", gain_db=-10))] + [
    b(T_GRAZE - 0.1, "foudre", gain_db=-8), b(HITS["strange"] + 0.02, "coulisse", variante="descend", gain_db=-9),
    b(M(13, "moitié"), "ombre", duree_s=2.0, gain_db=-14),
    # ---- Spider-Man seul : le vide
    b(L(14), "ombre", duree_s=2.0, gain_db=-24),
    # ---- le masque : déclic métallique, puis silence et souffle
    b(T_HAND1, "clic", gain_db=-7), b(T_LEVE0 + 0.05, "raclement", duree_s=1.0, gain_db=-14), b(T_OFF, "clic", gain_db=-8),
    # ---- la réaction
    b(T_LACHE, "pop", gain_db=-14), b(T_SOUV - 0.02, "whoosh", gain_db=-11),
    # ---- les yeux virent au vert, noir sec
    b(T_VY, "ombre", duree_s=1.2, gain_db=-9), b(T_VY + 0.1, "pop", gain_db=-13), b(T_NOIR, "impact", gain_db=-3), b(T_NOIR, "tremble", duree_s=0.6, gain_db=-8),
]
m = {"duree_s": FIN, "tonalite": "mi mineur", "tempo": 92, "graine": 50, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
