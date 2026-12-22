"""Musique et bruitages de cb01 « On m'a payé un million… » (chaîne Costard blanc). Écrit musique.json depuis les temps de la voix
(lignes.json / mots.json), puis : ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/cb01-million
Règles (plan, veille Toromation § 6) : musique continue ~9 LU sous la voix, tension feutrée et insolente ; 5 coupures de 0,2-0,6 s avant
les répliques fortes (« deal », « Romy… », « Je te quitte », « Cinq cent mille », « cadeau ») ; bruitages d'interface sur les écrans, basse
sourde sur « Je te quitte », applaudissements seuls, gâteau qui s'écrase, portière ; montage final muet : musique remontée de +8 dB. Aucun rire
(les rires, s'il y en avait, seraient la voix de Sacha). Usage : python3 episodes/cb01-million/feuille.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def W(i, n=0):
    w = [q for q in MT if q["ligne"] == i]; return round(w[max(0, min(len(w) - 1, n))]["debut"], 3)
def E(i, n=0):
    w = [q for q in MT if q["ligne"] == i]; return round(w[max(0, min(len(w) - 1, n))]["fin"], 3)
NL = len(LG) - 1
T_MONT = round(E(NL, 2) + 0.12, 3); T_FIN = round(T_MONT + 10 * 0.72 + 0.2, 3); TOTAL = round(T_FIN + 0.1, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
B = [
    # ligne 0 : la mallette (image choc), liasses
    b(0.0, "impact", gain_db=-12), b(0.02, "ding", hz=1568, gain_db=-20), b(W(0, 4) - 0.04, "papier", variante="froisse", duree_s=0.45, gain_db=-16), b(W(0, 6), "papier", variante="froisse", duree_s=0.4, gain_db=-17),
    b(W(0, 8) - 0.04, "ding", hz=1760, gain_db=-17),
    # ligne 1 : la mallette qu'on pousse
    b(W(1, 5) - 0.02, "raclement", gain_db=-17), b(W(1, 7), "clic", gain_db=-18),
    # ligne 2 : souvenir (flash = whoosh à l'entrée et à la sortie)
    b(W(2, 2) - 0.1, "whoosh", gain_db=-14), b(LG[2]["fin"] - 0.02, "whoosh", gain_db=-14),
    # ligne 3 : le téléphone (photo de couple)
    b(W(3, 5) - 0.02, "ding", hz=1319, gain_db=-16), b(W(3, 5) + 0.12, "ding", hz=1760, gain_db=-18),
    # ligne 4 : la poignée de main, DEAL
    b(W(4, 3) - 0.02, "clic", gain_db=-16), b(W(4, 10) - 0.05, "impact", gain_db=-6), b(W(4, 10) - 0.05, "tampon", gain_db=-10), b(W(4, 10) + 0.0, "ding", hz=1047, gain_db=-14),
    # ligne 5 : message de Romy, collyre dans le sac
    b(W(5, 3) + 0.02, "ding", hz=1175, gain_db=-15), b(W(5, 3) + 0.25, "ding", hz=1480, gain_db=-17), b(W(5, 5) + 0.1, "clic", gain_db=-20), b(W(5, 5) + 0.3, "pop", gain_db=-20),
    # ligne 8 : la fête (foule, boule à facettes, caméra qui filme)
    b(L(8) - 0.2, "foule", variante="murmure", duree_s=L(9) - L(8) + 0.2, gain_db=-24), b(W(8, 19), "ding", hz=2349, gain_db=-20), b(W(8, 19) + 0.1, "clic", gain_db=-18),
    # ligne 9 : le micro, larsen
    b(W(9, 3) - 0.04, "impact", gain_db=-14), b(W(9, 3) + 0.02, "bip", hz=3150, duree_s=0.34, gain_db=-24), b(W(9, 3) + 0.2, "bip", hz=2800, duree_s=0.3, gain_db=-26),
    # ligne 10 : « Je te quitte » (basse sourde), silence de la salle
    b(W(10, 5) - 0.04, "impact", gain_db=-3), b(W(10, 5) - 0.02, "ombre", duree_s=1.5, gain_db=-9), b(E(10, 5) + 0.15, "foule", variante="oh", duree_s=0.9, gain_db=-20),
    # lignes 11-12 : Romy pleure (presque rien)
    b(W(11, 2), "ding", hz=392, gain_db=-24), b(W(12, 8), "impact", gain_db=-16),
    b(LG[12]["fin"] + 0.05, "ding", hz=2093, gain_db=-22),
    # ligne 13 : elle part, la table, le gâteau
    b(W(13, 10) - 0.04, "whoosh", gain_db=-14), b(W(13, 13), "foule", variante="oh", duree_s=0.8, gain_db=-20),
    b(W(13, 15) + 0.2, "impact", gain_db=-8), b(W(13, 17) + 0.05, "papier", variante="froisse", duree_s=0.6, gain_db=-12), b(W(13, 17) + 0.3, "impact", gain_db=-6), b(W(13, 17) + 0.34, "chute", gain_db=-14),
    b(W(13, 20) + 0.1, "bois", gain_db=-12), b(W(13, 20) + 0.15, "ding", hz=2637, gain_db=-17), b(W(13, 20) + 0.2, "ding", hz=3136, gain_db=-20), b(W(13, 22) + 0.2, "whoosh", gain_db=-16),
    # ligne 14 : Inès applaudit, toute seule
    b(L(14) + 0.05, "claps", n=10, pas_s=0.2, gain_db=-4), b(W(14, 3) + 0.1, "claps", n=4, pas_s=0.38, gain_db=-6),
    # ligne 15-16 : la mallette, la porte
    b(L(16) - 0.02, "clic", gain_db=-14), b(L(16) + 0.1, "impact", gain_db=-14), b(W(16, 9) + 0.25, "impact", gain_db=-9), b(W(16, 9) + 0.28, "tampon", gain_db=-14),
    # ligne 17 : la rue, la limousine, la portière
    b(L(17) - 0.05, "rue", duree_s=LG[17]["fin"] - L(17) + 0.5, gain_db=-20), b(W(17, 5) + 0.45, "clic", gain_db=-12), b(W(17, 5) + 0.5, "impact", gain_db=-10),
    # ligne 18 : retournement
    b(L(18) - 0.04, "whoosh", gain_db=-10), b(L(18) - 0.02, "tampon", gain_db=-8), b(L(18) + 0.0, "ding", hz=784, gain_db=-13), b(W(18, 2), "ding", hz=1568, gain_db=-17),
    # ligne 19 : le virement
    b(W(19, 1), "clic", gain_db=-14), b(W(19, 2), "ding", hz=1175, gain_db=-12), b(W(19, 2) + 0.4, "ding", hz=1568, gain_db=-11), b(W(19, 2) + 0.4, "ding", hz=2093, gain_db=-14),
    # ligne 21 : cadeau
    b(W(21, 2) - 0.02, "impact", gain_db=-8), b(E(21, 2) + 0.0, "whoosh", gain_db=-12),
    # montage-récompense muet (aucune voix)
    b(T_MONT + 0.05, "whoosh", gain_db=-12), b(T_MONT + 0.12, "pop", gain_db=-12), b(T_MONT + 0.25, "pop", gain_db=-13), b(T_MONT + 0.32, "ding", hz=2093, gain_db=-10), b(T_MONT + 0.36, "ding", hz=2637, gain_db=-12), b(T_MONT + 0.9, "pop", gain_db=-12),
    b(T_MONT, "moteur", duree_s=6 * 0.72, force=0.3, gain_db=-18), b(T_MONT + 3 * 0.72, "foule", variante="murmure", voix=5, duree_s=0.72 * 2, gain_db=-26),
    *[b(T_MONT + 2 * 0.72 + 0.09 * k, "papier", variante="feuille", gain_db=-9 - k * 0.5) for k in range(8)], b(T_MONT + 2 * 0.72, "whoosh", gain_db=-10),
    b(T_MONT + 4 * 0.72 + 0.1, "ombre", duree_s=1.4, gain_db=-24), b(T_MONT + 4 * 0.72 + 0.4, "ding", hz=2349, gain_db=-16), b(T_MONT + 8 * 0.72 + 0.05, "pieces", n=3, gain_db=-9),
    b(T_MONT + 6 * 0.72 - 0.15, "clic", gain_db=-9), b(T_MONT + 6 * 0.72 - 0.1, "impact", gain_db=-9), b(T_MONT + 6 * 0.72 + 0.1, "moteur", duree_s=2.6, force=0.9, gain_db=-8),
    b(T_MONT + 8 * 0.72 + 0.3, "papier", variante="froisse", duree_s=0.3, gain_db=-14),
]
# ---- v2 : SANS MUSIQUE (règle de la chaîne) : voix + bruitages ; l'ambiance (café, salle, rue, moteur) remplit les blancs et se coupe aux silences voulus
AMB = [
    # café : murmure de salle, tasses (0 → fin du souvenir et ligne 3)
    b(0.0, "foule", variante="murmure", voix=7, duree_s=L(3) + 0.3, gain_db=-17),
    b(1.2, "pieces", n=2, gain_db=-22), b(9.5, "pieces", n=2, gain_db=-24), b(L(2) + 2.0, "clic", gain_db=-24),
    # chambre : la ville par la fenêtre, très bas
    b(L(3) + 0.1, "rue", duree_s=L(8) - L(3), gain_db=-22),
    # fête : musique de salle absente, mais 100 invités ; coupée net avant « Romy… » (silence voulu)
    b(L(8) - 0.2, "foule", variante="murmure", voix=18, duree_s=L(10) - 0.45 - (L(8) - 0.2), gain_db=-12),
    b(L(8) + 1.0, "foule", variante="oh", duree_s=0.9, gain_db=-26), b(W(8, 4), "pop", gain_db=-24),
    # après « Je te quitte » : chuchotements, puis presque rien
    b(E(10, 5) + 0.9, "foule", variante="murmure", voix=6, duree_s=L(13) - E(10, 5) - 0.5, gain_db=-19),
    b(W(13, 12), "foule", variante="murmure", voix=10, duree_s=W(13, 20) - W(13, 12), gain_db=-15),
    # salle vide du plan 15 : un souffle de ventilation
    b(L(14), "ombre", duree_s=LG[15]["fin"] - L(14), gain_db=-30),
    # limousine : moteur sourd + roulement de la ville derrière la vitre teintée
    b(L(18) - 0.1, "moteur", duree_s=T_MONT - L(18) + 0.2, force=0.25, gain_db=-20), b(L(18), "rue", duree_s=T_MONT - L(18), gain_db=-26),
]
B += AMB
m = {"duree_s": TOTAL, "tonalite": "la mineur", "tempo": 98, "graine": 2112, "sous_voix_lu": 9, "remontee_db": 3,
     "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json (v2, sans musique) :", len(B), "bruitages, durée", TOTAL, "; T_MONT", T_MONT, "T_FIN", T_FIN)
