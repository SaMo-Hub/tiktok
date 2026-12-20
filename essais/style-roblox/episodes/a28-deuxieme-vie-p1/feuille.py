"""Feuille de sons de a28 (« La deuxième vie » partie 1, 17/12/2026) : pas de musique (ajoutée dans TikTok, la chaîne publie en « rappel »),
bruitages seuls sous la voix. Usage : python3 episodes/a28-deuxieme-vie-p1/feuille.py puis
../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a28-deuxieme-vie-p1
Les temps reprennent ceux de src/t4/DeuxiemeVieP1.tsx (T_PLANTE, T_L1, T_COUP…)."""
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
T_ROI = M(0, "roi"); T_PLANTE = M(0, "planté"); T_DOS = M(0, "dos")
T_G = M(5, "gris"); T_BL = M(6, "bleu"); T_OR = M(7, "or")
T_OR13 = M(16, "or"); T_OR14 = M(17, "feu"); T_G15 = M(18, "gris"); T_OR27 = M(30, "or"); T_G27 = M(30, "gris")
DUEL_G1 = M(26, "gauche"); T_L1 = M(26, "pas") - 0.12
T_SAUT = M(27, "saute") - 0.12; T_L2 = T_SAUT + 0.32
T_HES = M(28, "hésite"); T_PRISE = M(28, "fallait") - 0.95
T_COUP = M(29, "balai") - 0.04; T_PLOUF = T_COUP + 0.32
B = [
    # ouverture : salle du trône, couronnement, lame
    b(0.0, "foule", variante="murmure", duree_s=2.4, gain_db=-14), b(0.05, "ombre", duree_s=2.2, gain_db=-14),
    b(M(0, "devenu") - 0.05, "ding", hz=1568, gain_db=-12), b(T_ROI, "ding", hz=2093, gain_db=-10),
    b(T_PLANTE - 0.1, "whoosh", gain_db=-8), b(T_PLANTE, "impact", gain_db=-2), b(T_PLANTE + 0.02, "ding", hz=2637, gain_db=-8),
    b(T_PLANTE + 0.5, "impact", gain_db=-9), b(T_PLANTE + 1.1, "impact", gain_db=-10),  # battement de cœur
    b(T_DOS, "chute", gain_db=-6), b(T_DOS + 0.1, "foule", variante="oh", duree_s=1.2, gain_db=-8),
    b(L(1) + 0.05, "ombre", duree_s=1.2, gain_db=-12), b(M(2, "marches") + 0.0, "pieces", n=2, gain_db=-8),
    # réveil : aube, oiseaux (grincement léger de bois), souffle
    b(L(3) + 0.2, "ding", hz=1760, gain_db=-14), b(L(3) + 0.25, "papier", variante="froisse", gain_db=-9),
    b(M(3, "Trois") + 0.2, "ding", hz=1568, gain_db=-14),
    # les rangs : ding + nappe par rang
    b(L(4) + 0.05, "foule", variante="murmure", duree_s=2.4, gain_db=-13), b(M(4, "cristal") - 0.04, "ding", hz=2637, gain_db=-10),
    b(T_G - 0.04, "ding", hz=1175, gain_db=-8), b(T_G, "ombre", duree_s=1.0, gain_db=-12), b(M(5, "mines") - 0.1, "roche", duree_s=0.5, gain_db=-10),
    b(M(5, "mines") + 0.15, "impact", gain_db=-12), b(M(5, "mines") + 0.45, "impact", gain_db=-12), b(M(5, "mines") + 0.75, "impact", gain_db=-12),
    b(T_BL - 0.04, "ding", hz=1760, gain_db=-8), b(M(6, "l'armée") - 0.05, "pieces", n=4, gain_db=-4),
    b(T_OR - 0.04, "ding", hz=2349, gain_db=-6), b(T_OR + 0.02, "foule", variante="acclamation", duree_s=1.4, gain_db=-14),
    b(M(7, "gardes") + 0.1, "impact", gain_db=-3), b(M(7, "gardes") + 0.12, "gong", gain_db=-14),
    # la première vie : désaturé, mine, feu
    b(L(8) + 0.1, "fichier", fichier="episodes/a22-flamme-blanche/rires-village-v10.wav", duree_s=1.6, gain_db=-12),
    b(M(9, "fond") - 0.4, "roche", duree_s=0.5, gain_db=-8), b(M(9, "fond") - 0.1, "impact", gain_db=-8), b(M(9, "fond") + 0.35, "impact", gain_db=-8),
    b(M(9, "village") - 0.15, "forge", gain_db=-10), b(M(9, "brûlé") - 0.2, "foudre", duree_s=1.4, gain_db=-12), b(M(9, "sœur") - 0.1, "ombre", duree_s=1.6, gain_db=-8),
    # Lina
    b(L(11) - 0.1, "boing", gain_db=-8), b(L(11) + 0.05, "chute", gain_db=-8), b(M(12, "Vivante") + 0.1, "ding", hz=2093, gain_db=-12),
    b(M(13, "couronne") + 0.4, "pieces", n=1, gain_db=-14), b(L(14) + 0.1, "ombre", duree_s=1.4, gain_db=-12), b(M(14, "épée") + 0.1, "ding", hz=1175, gain_db=-12),
    # cérémonie
    b(L(15), "foule", variante="murmure", duree_s=3.0, gain_db=-12), b(M(15, "comme") + 0.2, "foule", variante="acclamation", duree_s=1.2, gain_db=-16),
    b(T_OR13 - 0.04, "ding", hz=2349, gain_db=-6), b(M(16, "Rang") - 0.05, "foule", variante="acclamation", duree_s=2.2, gain_db=-6),
    b(L(17) + 0.1, "foule", variante="oh", duree_s=1.0, gain_db=-14), b(T_OR14 - 0.1, "forge", gain_db=-12), b(T_OR14, "ding", hz=2093, gain_db=-8),
    b(T_G15 - 0.03, "ding", hz=880, gain_db=-7), b(T_G15 + 0.05, "extinction", gain_db=-8),
    b(M(19, "Rang") + 0.0, "fichier", fichier="episodes/a22-flamme-blanche/rires-foule-v10-a.wav", duree_s=1.8, gain_db=-6), b(M(19, "pioche") - 0.2, "whoosh", gain_db=-8), b(M(19, "pioche") + 0.28, "impact", gain_db=-6),
    b(M(19, "pioche") + 0.3, "fichier", fichier="episodes/a22-flamme-blanche/rires-foule-v10-b.wav", duree_s=1.6, gain_db=-5),
    # la règle
    b(M(21, "peut") + 0.1, "papier", variante="feuille", gain_db=-9), b(M(21, "gagne") - 0.05, "foule", variante="oh", duree_s=1.4, gain_db=-11),
    b(L(22) + 0.2, "foule", variante="murmure", duree_s=1.2, gain_db=-16), b(M(22, "défié") - 0.1, "whoosh", gain_db=-10), b(M(22, "défié") + 0.1, "foule", variante="oh", duree_s=1.2, gain_db=-8),
    b(L(23, 1) + 0.02, "fichier", fichier="episodes/a22-flamme-blanche/rire-come-v10.wav", gain_db=-4), b(L(23) + 0.4, "fichier", fichier="episodes/a22-flamme-blanche/rires-foule-v10-c.wav", duree_s=1.6, gain_db=-8),
    # duel
    b(L(24) + 0.45, "claps", n=2, pas_s=0.3, gain_db=-16),
    b(DUEL_G1 - 0.05, "ding", hz=2637, gain_db=-12), b(DUEL_G1, "whoosh", gain_db=-14),
    b(T_L1 - 0.4, "forge", gain_db=-12), b(T_L1 - 0.03, "whoosh", gain_db=-3), b(T_L1 + 0.66, "impact", gain_db=-2), b(T_L1 + 0.68, "roche", duree_s=0.8, gain_db=-6),
    b(T_SAUT - 0.4, "whoosh", sens="gauche", gain_db=-14), b(T_SAUT, "whoosh", gain_db=-6), b(T_L2 - 0.4, "forge", gain_db=-14), b(T_L2 - 0.03, "whoosh", gain_db=-3),
    b(T_L2 + 0.5, "impact", gain_db=-2), b(T_L2 + 0.52, "roche", duree_s=0.8, gain_db=-6),
    b(T_HES, "ombre", duree_s=0.9, gain_db=-14), b(T_PRISE + 0.05, "raclement", duree_s=0.25, gain_db=-8), b(T_PRISE + 0.1, "foule", variante="oh", duree_s=0.8, gain_db=-14),
    b(T_COUP - 0.18, "whoosh", gain_db=-2), b(T_COUP, "impact", gain_db=0), b(T_COUP + 0.02, "bois", gain_db=-6),
    b(T_PLOUF, "eau", duree_s=1.6, gain_db=-2), b(T_PLOUF + 0.05, "chute", gain_db=-8), b(T_PLOUF + 0.9, "toux", n=3, gain_db=-8),
    b(M(29, "fontaine") + 0.2, "fichier", fichier="episodes/a22-flamme-blanche/rires-foule-v10-a.wav", duree_s=1.4, gain_db=-8),
    # (27 : silence jusqu'à « Puis »)
    b(T_OR27 - 0.04, "ding", hz=2349, gain_db=-5), b(T_OR27 + 0.02, "foule", variante="acclamation", duree_s=1.5, gain_db=-12),
    b(T_G27 - 0.04, "ding", hz=880, gain_db=-8), b(T_G27 + 0.05, "extinction", gain_db=-10),
    b(L(31) - 0.05, "foule", variante="acclamation", duree_s=3.0, gain_db=-4),
    # le doute
    b(M(32, "clochait") - 0.05, "ombre", duree_s=2.0, gain_db=-14), b(M(32, "Aurel") + 0.1, "papier", variante="froisse", gain_db=-14),
    b(L(32) + 0.1, "foule", variante="acclamation", duree_s=2.4, gain_db=-15), b(M(32, "surpris") - 0.1, "ombre", duree_s=1.6, gain_db=-8),
    b(L(33) + 0.1, "foule", variante="murmure", duree_s=2.2, gain_db=-16), b(M(33, "tendu") - 0.1, "ding", hz=1568, gain_db=-12),
    b(M(35, "Majesté") + 0.1, "ombre", duree_s=2.4, gain_db=-9),
    b(M(36, "souviens") - 0.05, "impact", gain_db=-6),  # un seul battement de cœur
]
m = {"duree_s": FIN, "tonalite": "ré mineur", "tempo": 96, "graine": 28, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
