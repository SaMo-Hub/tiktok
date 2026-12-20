"""Bruitages de « La minute grise » partie 1 (musique.json), écrits depuis les temps de la voix (lignes.json / mots.json).
Relancer après toute nouvelle voix, puis outils/musique/compose.py. Usage : python3 episodes/v07-minute-grise-p1/feuille.py
Pas de musique (règle de la chaîne) : une seule section « silence » ; voix + bruitages seulement, AUCUN rire.
Ambiance jour (rue, oiseaux) côté jour, grave étouffé côté nuit ; pigeon, ronflements, volets en béton, coq qui ne chante pas, coup de cloche
(6a seulement), nappe douce de la minute grise, fenêtres, pierre et bocal, soupe, aimant, tic-tac (18, 22a, 26), silence net en 22b-22d,
porte (24b), pas dans l'escalier, lanterne (27a), puis silence sur « Bonjour, Léo »."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
NL = len(LG) - 1
T_FIGE = L(NL, 1) + 0.04; T_NOIR = T_FIGE + 0.4; FIN = T_NOIR + 0.14; TOTAL = round(FIN + 1.0, 3)
T_VOLETS = M(2, "volets") - 0.15; T_PIG = M(1, "t'endors") - 0.12; T_MON = M(1, "Sur"); T_CH = T_MON + 0.06
T_SIX = M(5, "à") + 0.12; T_CLOCHE = T_SIX + 0.02; T_GRIS0 = M(5, "minute") - 0.05; T_ASSIS = M(5, "réveillé") - 0.3
T_REL = M(10, "lancé") + 0.1; T_CAT = M(10, "chaude", 1); T_RELB = M(12, "lancé") + 0.06; T_CATB = T_RELB + 0.5
T_SOUPE = M(14, "soupe") - 0.12; T_AIMANT = M(14, "Debout") + 0.12; T_LEVE = L(16) + 0.3; T_DEPOSE = M(16, "qu'elle") + 0.1
T_PORTE = M(23, "entré") - 0.05; T_DAME = M(26, "montait"); P8C = M(7, "avec") - 0.05
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
B = [
    # 1 : la carte postale, la rue (jour), le grave de la nuit
    b(0.05, "rue", duree_s=4.4, gain_db=-23), b(0.6, "ombre", duree_s=3.4, gain_db=-30),
    # 2 : la ligne, le pigeon qui s'endort, le monsieur qui s'effondre en ronflant
    b(M(1, "Si") + 0.2, "whoosh", gain_db=-22), b(T_PIG + 0.05, "coulisse", variante="descend", gain_db=-20), b(T_PIG + 0.5, "impact", gain_db=-24), b(T_PIG + 0.95, "ombre", duree_s=0.9, gain_db=-24),
    b(T_CH + 0.02, "coulisse", variante="descend", gain_db=-18), b(T_CH + 0.35, "chute", gain_db=-14), b(T_CH + 0.9, "ombre", duree_s=1.0, gain_db=-22),
    # 3 : les volets en béton (claquement lourd, poussière), l'enfant qui dort
    b(L(2) + 0.1, "rue", duree_s=2.1, gain_db=-24), b(T_VOLETS + 0.36, "impact", gain_db=-3), b(T_VOLETS + 0.4, "tremble", duree_s=0.8, gain_db=-14), b(T_VOLETS + 0.9, "ombre", duree_s=1.2, gain_db=-24),
    # 4 : le coq qui ne chante pas (souffle ridicule), la toile d'araignée
    b(L(3) + 0.1, "ombre", duree_s=2.4, gain_db=-28), b(M(3, "chanté") - 0.2, "whoosh", gain_db=-20), b(M(3, "chanté") + 0.15, "coulisse", variante="descend", gain_db=-24),
    b(M(3, "quarante") + 0.25, "papier", gain_db=-24),
    # 5 : le maire ronfle (trois ronflements), les deux fiches de paie
    *[b(L(4) + 0.3 + 1.15 * k, "ombre", duree_s=0.95, gain_db=-20) for k in range(3)], b(M(4, "Deux") + 0.15, "papier", gain_db=-17),
    # 6 : six heures, le coup de cloche ; la minute grise (nappe douce) ; les fenêtres s'ouvrent, tout le monde est réveillé
    b(T_CLOCHE, "gong", gain_db=-9), b(T_CLOCHE + 0.01, "ding", hz=392, gain_db=-24),
    b(T_GRIS0, "ombre", duree_s=3.3, gain_db=-22), b(T_GRIS0 + 0.1, "clochettes", duree_s=1.6, n=6, gain_db=-30),
    *[b(M(5, "Et") + 0.05 + 0.26 * k, "grincement", gain_db=-24) for k in range(4)], b(M(5, "monde"), "foule", variante="murmure", duree_s=1.8, gain_db=-24),
    b(T_ASSIS + 0.2, "coulisse", variante="monte", gain_db=-24),
    # 7-9 : Léo, la fille à la lampe frontale (clics de la lampe qu'elle tapote)
    b(L(6), "rue", duree_s=4.0, gain_db=-27), *[b(P8C + 0.45 + 0.07 * k, "clic", gain_db=-16 - k) for k in range(4)], b(M(7, "frontale"), "ding", hz=1568, gain_db=-24),
    # 10 : la trotteuse (tic-tac) pendant les soixante secondes
    b(M(9, "On"), "tictac", duree_s=M(9, "ce") - M(9, "On"), gain_db=-22),
    # 11 : la pierre chaude (sifflement, attrapée), 12 : sur la joue
    b(T_REL - 0.05, "whoosh", gain_db=-13), b(T_CAT, "pop", gain_db=-12), b(T_CAT + 0.02, "ding", hz=1047, gain_db=-20),
    # 13 : le bocal (sifflement, tintement du verre), les lucioles
    b(T_RELB - 0.05, "whoosh", gain_db=-14), b(T_CATB, "pop", gain_db=-12), b(T_CATB + 0.02, "clochettes", duree_s=0.8, n=5, gain_db=-20),
    b(M(12, "Dedans") + 0.15, "clochettes", duree_s=1.2, n=8, gain_db=-27), b(M(12, "lucioles") + 0.1, "clochettes", duree_s=1.0, n=8, gain_db=-28),
    # 14 : chaque matin ; il compte les secondes (pied qui tape)
    *[b(M(13, "Je") + 0.15 + 0.57 * k, "clic", gain_db=-19) for k in range(3)],
    # 15 : papi s'endort partout (soupe, escalier, debout : l'aimant tombe)
    b(L(14) + 0.1, "ombre", duree_s=0.9, gain_db=-22), b(T_SOUPE, "pop", gain_db=-12), b(T_SOUPE + 0.02, "eau", duree_s=0.9, gain_db=-13), b(T_SOUPE + 0.6, "ombre", duree_s=1.0, gain_db=-22),
    b(M(14, "Dans", 0, 1) + 0.15, "ombre", duree_s=0.9, gain_db=-22), b(T_AIMANT + 0.55, "clic", gain_db=-13), b(T_AIMANT + 0.78, "clic", gain_db=-17), b(M(14, "Debout") + 0.3, "ombre", duree_s=0.8, gain_db=-24),
    # 16 : les chaussons mouillés (goutte)
    b(M(15, "toujours") + 0.5, "pop", gain_db=-13), b(M(15, "rosée") + 0.4, "pop", gain_db=-13),
    # 17 : le cadre photo qu'on redresse puis qu'on repose
    b(T_LEVE + 0.5, "clic", gain_db=-18), b(T_DEPOSE + 0.45, "clic", gain_db=-16),
    # 18 : la tour (tic-tac de l'horloge), les serrures
    b(L(17), "tictac", duree_s=M(17, "Personne") + 1.8 - L(17), gain_db=-26), b(M(17, "Un"), "ding", hz=1568, gain_db=-24), b(M(17, "une", 0, 1), "ding", hz=1047, gain_db=-24),
    # 19 : la fenêtre allumée
    b(L(18) + 0.2, "ombre", duree_s=2.6, gain_db=-28), b(M(18, "Tous") + 0.1, "rue", duree_s=1.0, gain_db=-28),
    # 20 : le salon, le téléphone (rien ne répond)
    b(L(19) + 0.1, "ombre", duree_s=2.2, gain_db=-30),
    # 21-22 : à la ligne ; six heures : tic-tac, puis SILENCE NET (22b à 22d)
    b(L(20), "rue", duree_s=2.4, gain_db=-27), b(L(21), "tictac", duree_s=M(21, "Rien") - L(21) - 0.1, gain_db=-22),
    # 23-24 : la porte du jour qui grince
    b(T_PORTE, "porte_grince", duree_s=1.6, gain_db=-9),
    # 25 : pas dans l'escalier, la goutte du chausson
    *[b(L(24) + 0.12 + 0.17 * k, "clic", gain_db=-22 - 0.5 * (k % 2)) for k in range(5)], b(M(24, "Mouillé") + 0.2, "pop", gain_db=-14),
    # 26 : la salle du haut (tic-tac lent, rouages), papi qui dort
    b(L(25), "tictac", duree_s=M(25, "ligne") - L(25), gain_db=-28), b(M(25, "dormait") + 0.15, "ombre", duree_s=1.1, gain_db=-23), b(M(25, "clé") - 0.1, "ding", hz=1760, gain_db=-22),
    # 27 : la lanterne qui grince, des pas sur les dernières marches
    b(T_DAME + 0.2, "grincement", gain_db=-22), *[b(T_DAME + 0.45 + 0.34 * k, "clic", gain_db=-25) for k in range(4)],
    # puis silence sur « Bonjour, Léo » ; carton : un grave doux
    b(FIN + 0.05, "ombre", duree_s=1.0, gain_db=-16),
]
B = [x for x in B if x["t_s"] < TOTAL]
for x in B:
    if "gain_db" in x: x["gain_db"] = min(x["gain_db"] + 6, -3)   # niveau global relevé de 6 dB (mesuré : -40,5 LUFS au premier jet, -34 pour la p3 du Mur d'eau)
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 1219, "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": sorted(B, key=lambda x: x["t_s"])}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL)
