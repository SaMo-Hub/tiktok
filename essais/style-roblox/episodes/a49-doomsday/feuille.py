"""Feuille de bruitages de a49 (« Doomsday »). La musique est composée à part (musique_dd.py) : cette feuille ne sert qu'aux bruitages.
python3 episodes/a49-doomsday/feuille.py puis
../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a49-doomsday --sortie out/t4/doomsday/son   (ne pas écraser musique.mp3)
Les temps reprennent ceux de src/t4/Doomsday.tsx."""
import json, os, re, unicodedata
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def norm(s): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and norm(q["mot"]) == norm(m)]
    if len(w) <= n: return round(L(i, 0.5) + k * 0.2, 3)
    w = w[n]; return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
FIN = round(M(18, "Victor", 1) + 1.6, 3)
T_ARR = M(0, "Avengers") - 0.06; T_LAND = T_ARR + 0.3
T_LN = M(2, "lancer") + 0.3; T_SAUT = M(3, "sauté") - 0.3; T_CH = M(3, "Refusé")
T_TH = M(9, "lancé") + 0.05; T_CATCH = M(9, "Fatalis", 0, 1) + 0.12; T_FLAND = L(9) + 1.3
T1 = L(6) + 0.5
B = [
    b(0.0, "moteur", duree_s=2.7, gain_db=-8), b(T_LAND - 0.05, "impact", gain_db=-3), b(T_LAND, "tremble", gain_db=-6), b(T_ARR + 0.1, "coulisse", variante="descend", gain_db=-12),
    b(M(0, "recruter") - 0.1, "foule", variante="murmure", duree_s=1.6, gain_db=-15),
    b(M(1, "jour") - 0.1, "ombre", duree_s=1.5, gain_db=-12), b(M(1, "Doomsday"), "gong", gain_db=-14), b(M(1, "attaque") - 0.05, "foudre", gain_db=-8), b(M(1, "attaque") + 0.22, "foudre", gain_db=-10),
    b(L(2) + 0.05, "bouillir", duree_s=1.8, gain_db=-16), b(T_LN - 0.2, "whoosh", gain_db=-6), b(T_LN + 0.4, "prise", gain_db=-10), b(M(2, "Refusé") - 0.02, "tampon", gain_db=-3), b(M(2, "Refusé"), "ding", hz=392, gain_db=-12),
    b(L(3) + 0.2, "foule", variante="murmure", duree_s=1.2, gain_db=-17), b(T_SAUT + 0.2, "whoosh", gain_db=-9),
    b(T_SAUT + 0.55, "boing", gain_db=-10), b(T_SAUT + 0.8, "boing", gain_db=-10), b(T_SAUT + 1.05, "boing", gain_db=-11),
    b(T_CH - 0.05, "coulisse", variante="descend", gain_db=-9), b(T_CH + 0.02, "chute", gain_db=-8), b(T_CH + 0.02, "impact", gain_db=-8), b(T_CH - 0.02, "tampon", gain_db=-3), b(T_CH + 0.5, "pop", gain_db=-16),
    b(M(3, "plâtré"), "toux", n=1, gain_db=-14),
    b(M(4, "chaussures") + 0.1, "bois", gain_db=-9), b(M(4, "chaussures") + 0.42, "bois", gain_db=-9),
    b(M(4, "Hulk", 0, 1) + 0.1, "boing", gain_db=-11), b(M(4, "Hulk", 0, 1) + 0.4, "pop", gain_db=-12), b(M(4, "prise") - 0.03, "tampon", gain_db=-3), b(M(4, "prise"), "ding", hz=784, gain_db=-9),
    b(L(5) + 0.3, "pop", gain_db=-18), b(M(5, "pouvoir") + 0.2, "whoosh", gain_db=-24), b(M(5, "badge") + 0.1, "clic", gain_db=-8), b(M(5, "badge") + 0.1, "pop", gain_db=-12),
    b(T1 - 0.1, "whoosh", gain_db=-10), b(T1 + 0.85 - 0.1, "whoosh", gain_db=-10), b(T1 + 0.25, "whoosh", gain_db=-16), b(T1 + 0.6, "whoosh", gain_db=-16), b(M(6, "Avec", 0, 1) + 0.3, "ding", hz=2093, gain_db=-12),
    b(L(7) + 0.05, "clic", gain_db=-8), b(M(7, "Fatalis") - 0.05, "ombre", duree_s=1.2, gain_db=-16), b(M(7, "Je") + 0.2, "clic", gain_db=-10),
    b(M(8, "ciel") - 0.05, "ombre", duree_s=1.6, gain_db=-11), b(M(8, "vert") - 0.05, "foudre", gain_db=-7),
    b(L(9) + 0.1, "foudre", gain_db=-9), b(T_FLAND - 0.05, "impact", gain_db=-3), b(T_FLAND, "roche", gain_db=-9), b(T_FLAND, "tremble", gain_db=-8), b(T_TH - 0.1, "whoosh", gain_db=-6), b(T_TH + 0.05, "foudre", gain_db=-12),
    b(T_CATCH - 0.02, "prise", gain_db=-6), b(T_CATCH, "impact", gain_db=-4), b(T_CATCH + 0.03, "raclement", duree_s=0.5, gain_db=-10),
    b(M(10, "reculé") - 0.05, "raclement", duree_s=0.7, gain_db=-10), b(M(10, "Fatalis") + 0.05, "raclement", duree_s=0.6, gain_db=-11), b(M(10, "Un") + 0.02, "raclement", duree_s=0.5, gain_db=-8),
    b(M(11, "couru") + 0.5, "foudre", gain_db=-9),
    b(L(12) + 0.1, "pop", gain_db=-13), b(L(12) + 0.55, "pop", gain_db=-13), b(L(12) + 1.0, "pop", gain_db=-13),
    b(L(13), "ombre", duree_s=1.8, gain_db=-22),
    b(M(14, "range") + 0.05, "papier", variante="froisse", gain_db=-11),
    b(M(15, "rendu") + 0.25, "prise", gain_db=-12), b(M(15, "Et") + 0.05, "raclement", duree_s=1.3, gain_db=-12),
    b(L(16) + 0.05, "tictac", duree_s=1.6, gain_db=-8), b(M(16, "douze") + 0.3, "clochettes", gain_db=-10),
    b(M(17, "dîner") - 0.02, "coulisse", variante="monte", gain_db=-10), b(M(17, "dîner") + 0.35, "bois", gain_db=-9),
    b(L(18) + 0.3, "pieces", n=1, gain_db=-20),
]
m = {"duree_s": FIN, "tonalite": "la mineur", "tempo": 92, "graine": 49, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
