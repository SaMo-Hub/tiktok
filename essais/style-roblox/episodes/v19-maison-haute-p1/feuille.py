"""Bruitages de « La maison la plus haute » partie 1 (lot A : lignes 1 à 15, plans 1a à 15a). Le lot B ajoute les lignes 16 à 30 dans B
(avant la ligne « # carton / fin »), puis relance : python3 episodes/v19-maison-haute-p1/feuille.py puis outils/musique/compose.py
-> bruitages.mp3 (passer AVEC_BRUITAGES à true dans src/t4/MaisonHaute.tsx).
Pas de musique (règle de la chaîne) : voix + bruitages. Vent en altitude, clapotis de piscine, ambiance de décharge en bas, échelle qui grince,
ascenseurs (ding + glissement). Aucun rire ni cri synthétique."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
NL = len(LG) - 1
TOTAL = round(LG[NL]["fin"] + 0.5 + 1.0, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
B = [
    # 1a : carte postale, vent d'altitude qui monte avec la caméra
    b(0.0, "ombre", duree_s=L(1) - 0.2, gain_db=-24), b(0.1, "whoosh", gain_db=-22), b(L(1) - 0.3, "whoosh", gain_db=-17),
    b(L(1) - 0.2, "ding", hz=1568, gain_db=-24),
    # 2a / 2b : la fosse, cabanes, porte qui grince
    b(L(1) - 0.1, "rue", duree_s=L(2) - L(1) + 0.5, gain_db=-14), b(M(1, "petites") + 0.05, "grincement", gain_db=-17), b(M(1, "petites") + 0.9, "clic", gain_db=-14),
    # 3 : les immeubles
    b(L(2) + 0.0, "rue", duree_s=L(3) - L(2), gain_db=-17), b(M(2, "petites") + 0.2, "pop", gain_db=-20),
    # 4a : la montée, flash blanc
    b(L(3) - 0.1, "whoosh", gain_db=-13), b(L(3) + 0.3, "coulisse", variante="monte", duree_s=0.9, gain_db=-19), b(L(3) + 0.7, "ding", hz=2093, gain_db=-17),
    # 5 : au-dessus des nuages, piscine, toboggan, ascenseurs
    b(L(4) - 0.1, "ombre", duree_s=L(5) - L(4), gain_db=-27), b(L(4), "eau", duree_s=2.4, gain_db=-17),
    b(M(4, "toboggans") - 0.6, "whoosh", gain_db=-15), b(M(4, "toboggans") - 0.5, "coulisse", variante="descend", duree_s=0.8, gain_db=-20),
    b(M(4, "ascenseurs") - 0.1, "ding", hz=1319, gain_db=-17), b(M(4, "ascenseurs") + 0.1, "coulisse", variante="monte", duree_s=0.9, gain_db=-20),
    # 6 : milliardaires, les tours qui montent
    b(L(5) - 0.05, "whoosh", gain_db=-15), b(L(5) + 0.1, "ombre", duree_s=L(6) - L(5), gain_db=-25),
    # 7 : l'espace, le silence du vide
    b(L(6) - 0.05, "whoosh", gain_db=-14), b(L(6) + 0.2, "ombre", duree_s=L(7) - L(6), gain_db=-23), b(M(6, "l'espace") + 0.05, "ding", hz=1760, gain_db=-22),
    # 8a : la piscine qui flotte près de la Lune
    b(L(7) - 0.05, "eau", duree_s=L(8) - L(7), gain_db=-16), b(M(7, "Lune") - 0.1, "ding", hz=1047, gain_db=-22),
    # 9a : retour brutal en bas, petit souffle
    b(L(8) - 0.09, "whoosh", gain_db=-16), b(L(8) - 0.04, "rue", duree_s=L(9) - L(8) + 0.5, gain_db=-13), b(M(8, "c'est") + 0.1, "pop", gain_db=-20),
    # 10 : la décharge, mouettes, le toit
    b(L(9) + 0.2, "grincement", gain_db=-18), b(M(9, "décharge") - 0.1, "rue", duree_s=2.0, gain_db=-12), b(M(9, "décharge") + 0.4, "pop", gain_db=-22),
    # 11 : l'échelle, l'ascenseur de l'enfant riche
    b(L(10) - 0.05, "rue", duree_s=L(11) - L(10) - 0.5, gain_db=-15), b(M(10, "pour") + 0.05, "coulisse", variante="monte", duree_s=1.0, gain_db=-21),
    b(M(10, "grimpe") + 0.1, "grincement", gain_db=-18), b(M(10, "grimpe") + 0.9, "grincement", gain_db=-19), b(M(10, "grimpe") + 1.8, "grincement", gain_db=-19), b(M(10, "grimpe") + 2.7, "grincement", gain_db=-20),
    # 12 : 200e étage, vent
    b(L(11) - 0.05, "whoosh", gain_db=-15), b(L(11) + 0.1, "ombre", duree_s=L(12) - L(11), gain_db=-24), b(M(11, "étage") + 0.05, "ding", hz=1319, gain_db=-18),
    # 13 : toboggan, piscine, dinosaure
    b(L(12) - 0.1, "whoosh", gain_db=-14), b(L(12) + 0.1, "eau", duree_s=3.0, gain_db=-17), b(M(12, "dinosaure") - 0.1, "boing", gain_db=-19),
    # 14 : le vigile, l'ascenseur
    b(L(13) - 0.05, "ding", hz=1047, gain_db=-18), b(M(13, "Mais") - 0.04, "impact", gain_db=-17), b(M(13, "mis") - 0.1, "coulisse", variante="descend", duree_s=0.7, gain_db=-21),
    b(M(13, "mis") + 0.35, "clic", gain_db=-14), b(M(13, "mis") + 0.4, "impact", gain_db=-20),
    # 15a : contre-plongée sur la tour
    b(L(14) - 0.05, "whoosh", gain_db=-14), b(L(14) + 0.1, "ombre", duree_s=L(14, 1) - L(14), gain_db=-24), b(M(14, "au-dessus") + 0.1, "ding", hz=1568, gain_db=-22),
    # 16 : tremblement de terre (grave qui monte, coupé net avant « Et puis… boum »)
    b(L(15, 0.3), "ombre", duree_s=L(17) - L(15, 0.3) - 0.05, gain_db=-22), b(M(16, "tremblement"), "ombre", duree_s=L(17) - M(16, "tremblement") - 0.05, gain_db=-17),
    b(M(16, "gens") - 0.1, "rue", duree_s=L(17) - M(16, "gens") - 0.1, gain_db=-20),
    # 17 : silence avant le boum, puis impact et grave qui s'éteint
    b(M(17, "boum") - 0.02, "impact", gain_db=-9), b(M(17, "boum") + 0.05, "ombre", duree_s=2.4, gain_db=-16),
    # 18-19 : poussière qui retombe, mur d'or
    b(M(18, "tombé") - 0.9, "whoosh", gain_db=-16), b(L(18) + 0.4, "rue", duree_s=2.6, gain_db=-22), b(L(19) + 0.3, "ding", hz=2093, gain_db=-24),
    b(M(19, "piscine") + 0.1, "eau", duree_s=1.6, gain_db=-20),
    # 20 : la foule murmure
    b(L(20), "rue", duree_s=L(21) - L(20), gain_db=-16), b(M(20, "personne"), "ombre", duree_s=1.2, gain_db=-24),
    # 21-22 : calme, la clé qui tinte
    b(L(21), "ombre", duree_s=L(22) - L(21), gain_db=-26), b(M(22, "clé") + 0.05, "ding", hz=2637, gain_db=-20),
    # 23 : clé ramassée, grandes portes
    b(M(23, "ramassée") + 0.1, "clic", gain_db=-14), b(M(23, "grandes") - 0.15, "coulisse", variante="monte", duree_s=1.6, gain_db=-18),
    b(M(23, "portes") + 0.1, "impact", gain_db=-16), b(M(23, "ouvertes") - 0.2, "grincement", gain_db=-16),
    # 24 : écran géant qui s'allume
    b(M(24, "écran"), "whoosh", gain_db=-17), b(M(24, "allumé") - 0.05, "ding", hz=1760, gain_db=-17), b(M(24, "allumé") + 0.05, "ombre", duree_s=1.2, gain_db=-22),
    # 25-26 : voix de robot, visage sur tous les écrans
    b(L(25) - 0.1, "ding", hz=1047, gain_db=-20), b(M(26, "visage") + 0.2, "pop", gain_db=-19), b(M(26, "écrans") + 0.1, "ding", hz=1568, gain_db=-22),
    b(M(26, "milliardaires") - 0.2, "whoosh", gain_db=-18), b(M(26, "l'espace"), "ombre", duree_s=1.4, gain_db=-26),
    # 27 : le froid qui tombe
    b(L(27), "ombre", duree_s=L(28) - L(27) - 0.3, gain_db=-24), b(M(27, "glacé") - 0.1, "ombre", duree_s=1.0, gain_db=-20),
    # 28 : alarme grave sur « Attention »
    b(M(28, "Attention") - 0.05, "impact", gain_db=-14), b(M(28, "Attention"), "ombre", duree_s=1.8, gain_db=-16), b(M(28, "poussé") + 0.1, "impact", gain_db=-18),
    # 29-30 : les manoirs descendent, moteurs et vent
    b(L(29) - 0.1, "whoosh", gain_db=-14), b(M(29, "manoirs") - 0.1, "ombre", duree_s=TOTAL - M(29, "manoirs") - 0.3, gain_db=-17),
    b(M(29, "bouger"), "rue", duree_s=2.0, gain_db=-20), b(M(29, "vers") - 0.1, "whoosh", gain_db=-13),
    # ===== LOT B : ajouter ici les lignes 16 à 30 =====
]
# (v2, 22/12/2026) les bruitages étaient ~25 dB sous la voix (inaudibles sur téléphone) : +9 dB sur tous, et le « boum » (impact énorme) +15 dB (au total, pas en plus)
BOOST = 9.0; T_BOUM = M(17, "boum")
for q in B:
    q["gain_db"] = round(q.get("gain_db", 0.0) + (15.0 if q["type"] == "impact" and abs(q["t_s"] - (T_BOUM - 0.02)) < 0.01 else BOOST), 2)
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 2112, "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL)
