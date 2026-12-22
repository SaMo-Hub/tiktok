"""Feuille de sons de a52 (« Le Roi Démon » partie 1) : bruitages seuls (la musique est montée à part par musique_a52.py, ne pas y toucher).
python3 episodes/a52-roi-demon/feuille.py  puis
../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a52-roi-demon --sortie episodes/a52-roi-demon/son
→ episodes/a52-roi-demon/son/bruitages.mp3 (à mixer à 0,6 avec voice.mp3 et musique.wav). Aucun rire, aucun éternuement synthétique
(le « Atchoum » éventuel se fait avec la voix de Sacha). Temps repris de src/t4/RoiDemon.tsx."""
import json, os, re, unicodedata
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
def norm(s): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and norm(q["mot"]) == norm(m)]
    if len(w) <= n: return round((LG[i]["debut"] + LG[i]["fin"]) / 2, 3)
    w = w[n]; return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
FIN = round(LG[-1]["fin"] + 0.35, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
B = [
    b(0.2, "ombre", duree_s=2.0, gain_db=-22), b(2.1, "ombre", duree_s=1.6, gain_db=-18),
    b(3.6, "ding", hz=1568, gain_db=-20), b(3.75, "ding", hz=2349, gain_db=-22),
    # il y a 500 ans : feu qui rugit, yeux rouges
    b(5.4, "forge", gain_db=-14), b(6.9, "forge", gain_db=-16), b(8.1, "impact", gain_db=-8), b(8.1, "ombre", duree_s=1.2, gain_db=-12), b(8.2, "forge", gain_db=-9),
    b(M(3, "Roi") - 0.05, "ombre", duree_s=0.9, gain_db=-14),
    # un pour cent : étincelle, crayon qui casse, pupitre qui craque
    b(17.0, "ding", hz=2637, gain_db=-18), b(17.7, "extinction", gain_db=-20),
    b(19.0, "bois", gain_db=-12), b(19.12, "impact", gain_db=-16),
    # l'éternuement : souffle, vitre, montagne
    b(21.7, "fichier", fichier="episodes/a52-roi-demon/sons/atchoum.wav", gain_db=3), b(21.9, "pouf", gain_db=-8), b(21.95, "whoosh", gain_db=-5), b(22.05, "verre", gain_db=-5),
    b(22.95, "roche", duree_s=2.0, gain_db=-8), b(24.5, "roche", duree_s=1.5, gain_db=-7), b(24.95, "impact", gain_db=-5), b(25.0, "pouf", gain_db=-9),
]
# pas de Haru dans la rue (plans 16-17) : un petit claquement sur les pavés tous les 0,3 s
t = 25.6
while t < 27.9:
    B.append(b(t, "clic", gain_db=-26)); t += 0.3
for i in range(5): B.append(b(26.9 + i * 0.2, "pouf", gain_db=-22))
B += [
    # escrime
    b(28.45, "bois", gain_db=-14), b(28.85, "bois", gain_db=-14), b(29.3, "whoosh", gain_db=-9), b(29.55, "chute", gain_db=-8), b(30.15, "bois", gain_db=-10),
    b(30.62, "impact", gain_db=-12), b(31.02, "bois", gain_db=-9),
    # bulletin
    b(33.2, "gratte", gain_db=-16), b(34.0, "gratte", gain_db=-16), b(36.9, "papier", variante="feuille", gain_db=-14),
    # cantine
    b(38.9, "pouf", gain_db=-18), b(40.5, "pouf", gain_db=-20), b(46.0, "whoosh", gain_db=-10), b(46.35, "impact", gain_db=-14),
    b(49.0, "ombre", duree_s=1.4, gain_db=-20), b(50.9, "clic", gain_db=-9), b(51.48, "clic", gain_db=-7), b(51.5, "ding", hz=3136, gain_db=-16),
    b(54.9, "ombre", duree_s=2.4, gain_db=-20),
    # Tenzo
    b(57.3, "porte_grince", gain_db=-14), b(57.4, "foule", variante="murmure", duree_s=1.8, gain_db=-18),
    b(59.62, "whoosh", gain_db=-8), b(60.07, "impact", gain_db=-4), b(60.07, "gong", gain_db=-11), b(60.1, "ding", hz=2093, gain_db=-14),
    b(62.75, "claps", duree_s=1.4, gain_db=-14), b(64.4, "ombre", duree_s=1.8, gain_db=-24), b(68.6, "gong", gain_db=-12), b(68.65, "extinction", gain_db=-20),
    b(70.9, "ding", hz=2637, gain_db=-18),
    # l'épée choisit
    b(72.3, "ombre", duree_s=1.6, gain_db=-20), b(73.7, "whoosh", gain_db=-12),
    b(78.2, "clic", gain_db=-16), b(78.8, "clic", gain_db=-16), b(79.3, "clic", gain_db=-16), b(79.35, "pouf", gain_db=-16),
    b(81.5, "ding", hz=1760, gain_db=-14),
    b(82.95, "whoosh", gain_db=-6), b(83.2, "ding", hz=1568, gain_db=-10), b(83.4, "ding", hz=2093, gain_db=-11), b(83.6, "ding", hz=2637, gain_db=-12), b(83.4, "verre", gain_db=-14),
    b(86.3, "whoosh", gain_db=-12), b(86.9, "whoosh", gain_db=-12), b(87.5, "whoosh", gain_db=-12),
    b(88.8, "whoosh", gain_db=-6), b(M(30, "moi") - 0.05, "gong", gain_db=-10),
    b(89.7, "impact", gain_db=-16), b(90.4, "impact", gain_db=-16), b(91.05, "impact", gain_db=-15), b(91.55, "impact", gain_db=-14),
    b(92.1, "impact", gain_db=-4), b(92.12, "ombre", duree_s=2.2, gain_db=-9), b(92.3, "roche", duree_s=1.2, gain_db=-8), b(M(31, "cent") + 0.1, "clic", gain_db=-10),
    b(94.8, "whoosh", gain_db=-8), b(94.9, "ding", hz=2349, gain_db=-14), b(96.5, "ombre", duree_s=1.5, gain_db=-16),
]
B.sort(key=lambda e: e["t_s"])
m = {"duree_s": FIN, "tonalite": "ré mineur", "tempo": 92, "graine": 52, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
