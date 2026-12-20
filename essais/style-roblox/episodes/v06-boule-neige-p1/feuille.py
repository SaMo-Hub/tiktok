"""Feuille de sons de « La boule à neige » (v06 v3, épisode unique, 18/12/2026) : pas de musique, bruitages seuls sous la voix (voir bruitages-liste.md).
Usage : python3 episodes/v06-boule-neige-p1/feuille.py puis ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/v06-boule-neige-p1
Repères : mêmes que src/t4/BouleP1.tsx (T_SEC, T_NOIR, T_CLAQUE)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
D23 = L(24) - L(23)
T_NOIR = round(LG[29]["fin"] + 1.5, 3); TOTAL = round(T_NOIR + 0.3, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
def secousse(t0, long=2.4):
    return [b(t0, "tremble", duree_s=long, gain_db=-8), b(t0 + 0.05, "impact", gain_db=-9), b(t0 + 0.2, "ding", hz=2349, gain_db=-17),
            b(t0 + 0.6, "ding", hz=3136, gain_db=-19), b(t0 + 1.0, "clochettes", n=8, duree_s=1.0, gain_db=-17), b(t0 + 1.5, "ding", hz=2093, gain_db=-20)]
def carillon(t0, n=3): return [b(t0 + 0.55 * k, "ding", hz=392 if k % 2 == 0 else 330, gain_db=-8) for k in range(n)]
B = [
    b(0.0, "neige", n=5, pas_s=0.4, gain_db=-24),
    b(M(0, "boule") - 0.05, "whoosh", duree_s=0.9, gain_db=-12), b(M(0, "neige") + 0.02, "ding", hz=1568, gain_db=-17),
    *carillon(M(1, "dix-huit") - 0.1), b(M(1, "quelqu'un") - 0.2, "prise", gain_db=-10),
    *secousse(M(1, "secoue") - 0.1),
    b(M(2, "visse"), "raclement", duree_s=0.5, gain_db=-13), *[b(M(2, "croissants") + 0.14 * k, "clic", gain_db=-10) for k in range(5)],
    b(M(2, "statue") - 0.1, "clic", gain_db=-9), *[b(M(2, "statue") + 0.1 + 0.2 * k, "ding", hz=1760 + 120 * (k % 3), gain_db=-18) for k in range(4)],
    b(M(2, "soupe") + 0.1, "pop", hauteur=0.7, gain_db=-8), b(M(2, "plafond") + 0.1, "pop", hauteur=0.5, gain_db=-9),
    b(M(3, "Noël"), "clochettes", n=10, duree_s=1.0, gain_db=-17),
    b(M(4, "cheminée"), "vapeur", duree_s=1.3, gain_db=-22), b(M(4, "boule") - 0.05, "ding", hz=2093, gain_db=-17),
    b(M(5, "écharpe") - 0.2, "grincement", duree_s=0.6, gain_db=-14), b(M(5, "écharpe") + 0.15, "papier", variante="froisse", gain_db=-14),
    b(M(5, "même"), "pop", hauteur=1.3, gain_db=-9), b(M(5, "même") + 0.2, "boing", gain_db=-14),
    *[b(M(6, "m'attache") - 0.5 + 0.11 * k, "clic", gain_db=-11) for k in range(5)], b(M(6, "long") - 0.1, "coulisse", variante="descend", gain_db=-16),
    *secousse(M(7, "secoue") - 0.1, 2.0), b(M(7, "vole"), "whoosh", duree_s=1.1, gain_db=-8), b(M(7, "Contre") + 0.15, "impact", gain_db=-12),
    b(L(8), "ding", hz=1760, gain_db=-20), b(M(8, "cheminée") - 0.1, "foule", variante="murmure", gain_db=-24), b(M(8, "vraie"), "ding", hz=1047, gain_db=-16),
    b(M(9, "existe") + 0.1, "ding", hz=1568, gain_db=-16),
    b(M(10, "lettre") - 0.2, "papier", variante="feuille", gain_db=-11),
    b(M(11, "patte"), "tampon", gain_db=-8), *[b(M(11, "signé") + 0.2 * k, "gratte", gain_db=-14) for k in range(3)],
    *[b(M(11, "pages", 0.4) + 0.2 * k, "tampon", gain_db=-9) for k in range(3)],
    # 13 : la fissure
    b(M(12, "fissure") - 0.15, "vapeur", duree_s=1.0, gain_db=-26), b(M(12, "fissure"), "ding", hz=2637, gain_db=-17), b(M(12, "lettres") + 0.05, "ding", hz=392, gain_db=-14),
    # 14 : 20 décembre, 18 h, la lettre dans les dents, j'ai volé (secousse à T_SEC[2] + 0,85)
    b(M(13, "heures") + 0.1, "tictac", gain_db=-14), b(M(13, "dents") - 0.4, "papier", variante="froisse", duree_s=0.5, gain_db=-12),
    *secousse(M(13, "volé") - 1.25 + 0.85 - 0.1, 2.2), b(M(13, "volé") - 0.1, "whoosh", duree_s=1.1, gain_db=-8),
    b(M(14, "poussé"), "papier", variante="froisse", duree_s=0.5, gain_db=-11), b(M(14, "passée") - 0.05, "pop", hauteur=1.4, gain_db=-9), b(M(14, "passée") + 0.9, "pop", hauteur=0.6, gain_db=-13),
    # 16 : personne n'a secoué (silence pesant, horloge seule)
    *carillon(M(15, "soir") - 0.1, 1), b(M(15, "personne"), "tictac", gain_db=-10), b(M(15, "Pour") - 0.1, "tictac", gain_db=-10),
    # 17 : minuit, la lumière, l'œil énorme
    b(M(16, "lumière") - 0.1, "clic", gain_db=-9), b(M(16, "lumière"), "ding", hz=1175, gain_db=-17), b(M(16, "allumée"), "clochettes", n=6, duree_s=1.4, gain_db=-18),
    b(M(16, "œil") - 0.1, "foule", variante="oh", gain_db=-16), b(M(16, "œil"), "impact", gain_db=-16),
    # 18 : sourire, dent en moins
    b(M(17, "sourire") - 0.1, "pop", hauteur=1.1, gain_db=-10), b(M(17, "moins") - 0.1, "ding", hz=1568, gain_db=-14),
    # 19 : petite fille, neige douce
    b(M(18, "petite") + 0.05, "papier", variante="feuille", duree_s=0.4, gain_db=-16), b(M(18, "Elle"), "neige", n=3, pas_s=0.6, gain_db=-24), b(M(18, "pour"), "clochettes", n=6, duree_s=1.6, gain_db=-22),
    # 20 : écrit en énorme, feuille plaquée
    b(M(19, "écrit") - 0.05, "gratte", gain_db=-13), b(M(19, "énorme") + 0.1, "papier", variante="feuille", gain_db=-9), b(M(19, "énorme") + 0.3, "impact", gain_db=-16),
    # 21 : cheminée, suie, bottes
    b(L(20), "neige", n=3, pas_s=0.7, gain_db=-26), b(M(20, "des") + 0.1, "vapeur", duree_s=0.8, gain_db=-24), b(M(20, "bottes") + 0.15, "impact", gain_db=-14), b(M(20, "bottes") + 0.5, "impact", gain_db=-13),
    # 22 : pages, soupir
    *[b(M(21, "trois") + 0.35 * k, "papier", variante="feuille", gain_db=-12 - k) for k in range(3)], b(M(21, "maire") + 0.1, "coulisse", variante="descend", gain_db=-18),
    # 23 : fissure, rire
    b(L(22) + 0.3, "ding", hz=2093, gain_db=-17), b(M(22, "Et") + 0.15, "fichier", fichier="episodes/v06-boule-neige-p1/rires/ho-ho-ho.wav", gain_db=-8),
    # 24 : claquement (L23 + 0,55), il rapetisse, le traîneau apparaît, passage de la fissure, spirale, atterrissage : grelots et whoosh en continu
    b(L(23) + 0.55, "clic", gain_db=-5), b(L(23) + 0.55, "clochettes", n=16, duree_s=1.3, gain_db=-12),
    b(L(23) + 0.19 * D23, "coulisse", variante="descend", gain_db=-13), b(L(23) + 0.19 * D23, "whoosh", duree_s=0.9, gain_db=-10),
    b(L(23) + 0.33 * D23, "clochettes", n=18, duree_s=1.4, gain_db=-12), b(L(23) + 0.33 * D23 + 0.2, "pop", hauteur=1.5, gain_db=-10),
    b(L(23) + 0.44 * D23 - 0.1, "whoosh", duree_s=1.2, gain_db=-9), *[b(L(23) + 0.44 * D23 + 0.18 * k, "pop", hauteur=0.8 + 0.12 * k, gain_db=-14) for k in range(5)],
    b(L(23) + 0.44 * D23, "clochettes", n=30, duree_s=2.4, gain_db=-12),
    b(L(23) + 0.68 * D23 - 0.1, "whoosh", duree_s=1.3, gain_db=-9), b(L(23) + 0.68 * D23, "clochettes", n=34, duree_s=2.2, gain_db=-12),
    b(L(23) + 0.68 * D23 + 0.15, "foule", variante="acclamation", gain_db=-14), b(L(24) - 0.4, "impact", gain_db=-14), b(L(24) - 0.4, "foule", variante="acclamation", gain_db=-11),
    # 25 : charbon
    b(M(24, "En") - 0.05, "impact", gain_db=-9), b(M(24, "charbon") - 0.05, "pop", hauteur=0.4, gain_db=-8), b(M(24, "charbon") + 0.3, "fichier", fichier="episodes/v06-boule-neige-p1/rires/foule-charbon.wav", gain_db=-9),
    # 26 : croquette, aboiement
    b(L(25) + 0.2, "boing", gain_db=-12), b(M(25, "Plus") - 0.1, "impact", gain_db=-9), b(M(25, "Plus") + 0.1, "pop", hauteur=1.3, gain_db=-10),
    # 27 : maman
    b(M(26, "écharpe") - 0.1, "papier", variante="froisse", gain_db=-13), b(M(26, "vie") - 0.1, "ding", hz=1319, gain_db=-14),
    # 28 : ceinture
    b(L(27) + 0.1, "papier", variante="froisse", duree_s=0.6, gain_db=-12), b(M(27, "ceinture") + 0.05, "clic", gain_db=-8), b(M(27, "Je"), "pop", hauteur=1.2, gain_db=-10), b(M(27, "Je") + 0.5, "boing", gain_db=-14),
    # 29-30 : colle, silence, neige douce, noir sec
    b(M(28, "recoller") - 0.1, "clic", gain_db=-11),
    b(M(29, "Comme") + 0.4, "neige", n=4, pas_s=0.8, gain_db=-26), b(M(29, "revenir") + 0.1, "ding", hz=1568, gain_db=-17), b(M(29, "revenir") + 0.1, "clochettes", n=8, duree_s=2.0, gain_db=-24),
    b(T_NOIR, "impact", gain_db=-5),
]
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 1220, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": sorted(B, key=lambda x: x["t_s"])}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL)
