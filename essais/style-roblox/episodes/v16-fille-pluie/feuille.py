"""Bruitages de « La fille qui arrête la pluie » (v16), tout l'épisode. Pas de musique : voix + bruitages.
Usage (depuis essais/style-roblox) : python3 episodes/v16-fille-pluie/feuille.py puis outils/musique/compose.py -> bruitages.mp3.
Pluie continue (forte dehors, étouffée dedans, tambour sur les vitres), laverie, tonnerre rare, train (roulement, « ding » par
station, freins), oiseaux et calme au soleil, applaudissements lointains, goutte et clapotis, courant, plouf puis vent d'altitude.
Coupe sèche du son avec l'image à la fin. Aucun rire."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i - 1]["debut"] + k * (LG[i - 1]["fin"] - LG[i - 1]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i - 1 and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
TOTAL = round(L(36, 1) + 0.1, 3)  # coupe sèche avec l'image
B = []
def b(t, typ, **o): B.append({"t_s": round(max(0, t), 3), "type": typ, **o})
def nappe(typ, a, z, g, **o): b(a, typ, duree_s=round(min(z, TOTAL) - a, 3), gain_db=g, **o)
def pluie_dehors(a, z, g=-13): nappe("pluie", a, z, g)
def pluie_dedans(a, z, g=-22): nappe("pluie", a, z, g); nappe("ombre", a, z, -30)

# ---- lot A (lignes 1 à 17)
pluie_dehors(0.0, L(3) - 0.1, -12); b(L(1) + 0.05, "foudre", gain_db=-27); b(M(2, "sauf"), "ding", hz=1568, gain_db=-25); b(L(2) - 0.1, "whoosh", gain_db=-20)
# 3 : la fugue sous la pluie
pluie_dehors(L(3) - 0.1, L(4) - 0.1, -14); b(L(3) - 0.1, "whoosh", gain_db=-19); b(M(3, "douze"), "pieces", gain_db=-18)
# 4 : la laverie (machines, pluie derrière la vitrine)
pluie_dedans(L(4) - 0.1, L(5) - 0.1, -24); nappe("moteur", L(4) - 0.1, L(5) - 0.1, -23); nappe("eau", L(4) - 0.1, L(5) - 0.1, -27); b(L(4) - 0.05, "clic", gain_db=-17); b(M(4, "Gratuitement"), "ding", hz=1319, gain_db=-22)
# 5-7 : le toit, la flaque, la prière et le rayon
pluie_dehors(L(5) - 0.1, M(7, "rayon") - 0.1, -14); b(M(5, "portail") - 0.1, "ding", hz=1047, gain_db=-24); b(M(6, "bleu"), "ding", hz=1760, gain_db=-21)
b(M(6, "pleuvait") - 0.1, "foudre", gain_db=-25); b(M(7, "rayon") - 0.15, "whoosh", gain_db=-15); b(M(7, "rayon"), "clochettes", gain_db=-18)
nappe("rue", M(7, "rayon"), L(8) - 0.1, -20); b(M(7, "caleçon"), "pop", gain_db=-18)
# 8-9 : Nao, sous la pluie revenue
pluie_dehors(L(8) - 0.1, L(10) - 0.1, -17); b(L(8) - 0.1, "whoosh", gain_db=-21); b(M(9, "gratuitement"), "boing", gain_db=-22)
# 10-11 : le salon, le site
pluie_dedans(L(10) - 0.1, L(12) - 0.1); b(M(10, "site"), "clic", gain_db=-14); b(M(10, "internet"), "clic", gain_db=-17); b(L(11) + 0.05, "ding", hz=2093, gain_db=-19); b(M(11, "soleil"), "pop", gain_db=-20)
# 12-16 : le train du retour (roulement, « ding » à chaque station, freins)
nappe("moteur", L(12) - 0.1, L(17) - 0.1, -21); pluie_dedans(L(12) - 0.1, L(17) - 0.1, -23)
for i in range(int((L(17) - L(12)) / 1.05)):
    t = L(12) - 0.05 + 1.05 * i
    if t < L(17) - 0.5: b(t, "bois", gain_db=-28); b(t + 0.16, "bois", gain_db=-30)
b(L(12), "coulisse", variante="monte", duree_s=0.7, gain_db=-24)
for i in range(11): b(M(13, "onze") - 0.05 + i * (L(14) - M(13, "onze") - 0.2) / 11, "ding", hz=1319 if i % 2 == 0 else 1047, gain_db=-23)
b(L(14) - 0.55, "grincement", gain_db=-21); b(L(15) - 0.3, "raclement", gain_db=-28)
# 17 : l'été (oiseaux, calme, cloches de mariage, kermesse, linge)
nappe("rue", L(17) - 0.05, L(18) - 0.15, -14); b(L(17) - 0.1, "whoosh", gain_db=-17); b(M(17, "ciel"), "ding", hz=2093, gain_db=-22)
b(M(17, "mariages"), "clochettes", gain_db=-17); b(M(17, "kermesses"), "claps", n=16, pas_s=0.09, gain_db=-24); b(M(17, "lessive") - 0.05, "pop", gain_db=-19)

# ---- lot B (lignes 18 à 36)
# 18-20 : le train, le soir ; la main en eau
nappe("moteur", L(18) - 0.1, L(21) - 0.1, -21); pluie_dedans(L(18) - 0.1, L(21) - 0.1, -23); b(L(18) - 0.1, "whoosh", gain_db=-21)
for i in range(int((L(21) - L(18)) / 1.05)):
    t = L(18) + 0.2 + 1.05 * i
    if t < L(21) - 0.6: b(t, "bois", gain_db=-29); b(t + 0.16, "bois", gain_db=-31)
b(L(18, 0.02), "ding", hz=1047, gain_db=-24)
b(M(18, "passent") + 0.1, "eau", duree_s=1.0, gain_db=-14); b(M(18, "travers"), "chute", gain_db=-24)
for t in (M(19, "change"), M(19, "eau") + 0.1, M(19, "eau") + 0.75, M(19, "quoi") + 0.3): b(t, "ding", hz=2637, gain_db=-27)
nappe("eau", M(19, "change") - 0.1, M(19, "eau") + 0.6, -22)
b(M(20, "supprimé") + 0.1, "clic", gain_db=-11); b(M(20, "site") + 0.05, "ding", hz=880, gain_db=-20); b(M(20, "Et") - 0.3, "grincement", variante="frein", gain_db=-25)
# 21 : deux semaines de pluie, le fleuve
pluie_dedans(L(21) - 0.1, M(21, "Le") - 0.1, -19)
for i in range(14): b(L(21) + 0.12 + i * (M(21, "s'arrêter") + 0.25 - L(21) - 0.12) / 14, "tictac", gain_db=-22)
b(M(21, "semaines"), "foudre", gain_db=-24)
pluie_dehors(M(21, "Le") - 0.1, L(22) - 0.1, -13); b(M(21, "Le") - 0.1, "vague", duree_s=1.5, gain_db=-14); b(M(21, "déborde") - 0.05, "impact", gain_db=-18)
# 22 : le bateau de secours (fenêtre puis dehors : courant)
pluie_dedans(L(22) - 0.1, M(22, "descendre") - 0.06, -20); pluie_dehors(M(22, "descendre") - 0.06, L(23) - 0.1, -15)
nappe("eau", M(22, "descendre") - 0.06, L(23) - 0.1, -17); b(M(22, "bateau"), "bois", gain_db=-22); b(M(22, "bateau") + 0.4, "chute", gain_db=-28)
# 23-26 : le salon inondé
pluie_dedans(L(23) - 0.1, M(25, "ville") - 0.06, -21); nappe("eau", L(23) - 0.1, M(25, "ville") - 0.06, -27)
b(M(23, "disparu") + 0.1, "ombre", duree_s=1.2, gain_db=-23); b(L(24) - 0.05, "foudre", gain_db=-27)
# 25 : le triptyque au soleil, puis Sora
nappe("rue", M(25, "ville") - 0.06, L(25, 0.4), -15); b(M(25, "ville") - 0.08, "whoosh", gain_db=-18); b(M(25, "soleil"), "clochettes", gain_db=-21)
pluie_dedans(M(25, "La") - 0.06, L(27) - 0.1, -21); b(M(25, "disparaîtrai"), "ombre", duree_s=1.4, gain_db=-20); b(M(25, "moi"), "ding", hz=2637, gain_db=-25); b(L(26) - 0.06, "impact", gain_db=-22)
# 27 : la nuit, les yeux qui se ferment
pluie_dedans(L(27) - 0.1, L(28) - 0.1, -23)
for i in range(4): b(M(27, "et") + 0.1 + 0.55 * i, "tictac", gain_db=-21)
# 28 : le matin, les applaudissements
nappe("rue", L(28) - 0.08, L(29) - 0.1, -17)
for k, (dt, pas, g) in enumerate(((0.0, 0.13, -20), (0.04, 0.155, -22), (0.09, 0.118, -23), (0.15, 0.17, -24))):
    b(M(28, "au") - 0.3 + dt, "claps", n=int(2.0 / pas), pas_s=pas, gain_db=g)
b(M(28, "Le", n=1), "clochettes", gain_db=-22)
for t in (M(28, "vide"), M(28, "dégouline") + 0.05, M(28, "dégouline") + 0.4, M(28, "d'eau"), M(28, "d'eau") + 0.3): b(t, "ding", hz=2349, gain_db=-22)
nappe("eau", M(28, "dégouline") - 0.1, L(29) - 0.15, -23)
# 29-31 : le toit au soleil
nappe("rue", L(29) - 0.1, L(32) - 0.1, -17); b(L(29) - 0.08, "porte_grince", gain_db=-23); b(M(29, "trouvée"), "whoosh", gain_db=-20)
b(L(30) + 0.1, "tremble", gain_db=-30); b(L(31) - 0.07, "whoosh", gain_db=-19); b(M(31, "Sora"), "ding", hz=1568, gain_db=-21); nappe("eau", L(31), M(31, "Seule"), -27); nappe("ombre", M(31, "Seule") - 0.1, L(32) - 0.1, -25)
# 32 : le plongeon (plouf) puis le vent d'altitude jusqu'à la fin
b(M(32, "plonges") + 0.05, "whoosh", gain_db=-15); b(M(32, "centimètres") - 0.12, "chute", gain_db=-11); b(M(32, "centimètres") - 0.08, "eau", duree_s=1.0, gain_db=-15)
b(M(32, "Et") - 0.06, "whoosh", gain_db=-14)
nappe("ombre", M(32, "Et") - 0.04, M(32, "nuages") + 0.6, -15); nappe("neige", M(32, "Et") - 0.04, M(32, "nuages") + 0.6, -20)
b(M(32, "nuages"), "clochettes", gain_db=-20)
nappe("ombre", M(32, "nuages") + 0.5, TOTAL, -24); nappe("neige", M(32, "nuages") + 0.5, TOTAL, -29)
b(L(34) - 0.05, "whoosh", gain_db=-22); b(L(36) - 0.5, "whoosh", gain_db=-23); b(M(36, "que") + 0.02, "ding", hz=1319, gain_db=-20)
# les bruitages restent ~13 LU sous la voix (même réglage que v19 : +15,5 dB sur tous)
BOOST = 15.5
for q in B: q["gain_db"] = round(q.get("gain_db", 0.0) + BOOST, 2)
B.sort(key=lambda q: q["t_s"])
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 1616, "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL)
