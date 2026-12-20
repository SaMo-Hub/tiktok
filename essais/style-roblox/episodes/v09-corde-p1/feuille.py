"""Bruitages de « La corde de lettres » partie 1 (musique.json), écrits depuis les temps de la voix (lignes.json / mots.json).
Relancer après toute nouvelle voix, puis outils/musique/compose.py. Usage : python3 episodes/v09-corde-p1/feuille.py
Pas de musique (règle de la chaîne) : une seule section « silence » ; voix + bruitages. En haut : vent doux et oiseaux légers ;
en bas : brouillard sourd, corne de brume lointaine ; poulie qui grince, seau en fer, pluie de papier, « bonk » du colis,
« toc » du croissant, « CLAC » des ciseaux, longue chute en sifflement, papier qui s'effondre en vagues, puis presque rien
(froissement de la feuille) sur les lignes 18-20. Aucun rire."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i, k=0: round(LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"]), 3)
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]
    return round(w["debut"] + k * (w["fin"] - w["debut"]), 3)
NL = len(LG) - 1
T_FIGE = round(L(NL, 1) + 0.9, 3); T_NOIR = round(T_FIGE + 0.2, 3); FIN = round(T_NOIR + 0.2, 3); TOTAL = round(FIN + 30 / 30, 3)
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
T_CLAC = M(16, "Clac") - 0.02
B = [
    # 0 : carte postale, deux mondes : vent d'en haut (souffle doux), brume basse, oiseaux
    b(L(0) - 0.2, "whoosh", gain_db=-24), b(L(0) + 0.2, "ding", hz=1568, gain_db=-24), b(M(0, "nuages") + 0.1, "ding", hz=2093, gain_db=-26),
    b(M(0, "L'autre") - 0.1, "ombre", duree_s=L(1) - L(0), gain_db=-20),
    # 1 : brouillard, pigeon dedans, corde, seau
    b(L(1), "ombre", duree_s=L(2) - L(1) + 0.3, gain_db=-17), b(M(1, "purée") + 0.1, "pop", gain_db=-14), b(M(1, "purée") + 0.55, "boing", gain_db=-14),
    b(M(1, "corde") - 0.05, "grincement", gain_db=-15), b(M(1, "seau") - 0.1, "clic", gain_db=-14), b(M(1, "seau") + 0.0, "impact", gain_db=-24),
    b(M(1, "passe") - 0.05, "pop", gain_db=-16), b(M(1, "passe") + 0.05, "boing", gain_db=-18),
    # 2 : le facteur jette ; pluie de papier ; colis sur la tête
    b(L(2) - 0.1, "papier", variante="feuille", gain_db=-14), b(M(2, "jette") + 0.1, "whoosh", gain_db=-12),
    *[b(M(2, "bord") + 0.05 * k, "papier", variante="feuille", gain_db=-17 - k) for k in range(3)],
    b(M(2, "lettres") - 0.1, "papier", variante="froisse", gain_db=-14), b(M(2, "tête") - 0.02, "impact", gain_db=-8), b(M(2, "tête") + 0.0, "bois", gain_db=-10), b(M(2, "tête") + 0.12, "ding", hz=1760, gain_db=-14),
    # 3 : croissants dans le seau, seau en fer, toc
    b(M(3, "envoie") + 0.05, "pop", gain_db=-13), b(M(3, "seau") + 0.1, "clic", gain_db=-12), b(M(3, "seau") + 0.18, "impact", gain_db=-20),
    b(M(3, "durs") - 0.12, "bois", gain_db=-8), b(M(3, "durs") - 0.12, "clic", gain_db=-13), b(M(3, "croient") + 0.02, "pop", gain_db=-14), b(M(3, "biscuit") - 0.2, "gratte", gain_db=-14), b(M(3, "biscuit") + 0.15, "ding", hz=1319, gain_db=-14),
    # 4 : les factures, soupirs sourds en bas
    b(L(4) + 0.1, "papier", variante="feuille", gain_db=-15), b(M(4, "factures") + 0.05, "papier", variante="froisse", gain_db=-14), b(M(4, "factures") + 0.2, "impact", gain_db=-22),
    # 5 : Léo, le gris
    b(L(5), "ombre", duree_s=L(6) - L(5), gain_db=-19), b(M(5, "gris") + 0.05, "whoosh", gain_db=-20),
    # 6-7 : dessin du ciel, dessin du brouillard
    b(M(6, "dessin") - 0.2, "grincement", gain_db=-17), b(M(6, "dessin") + 0.05, "papier", variante="feuille", gain_db=-13), b(M(6, "bleu") + 0.05, "ding", hz=1568, gain_db=-17), b(M(6, "jaune") + 0.05, "ding", hz=2093, gain_db=-16),
    b(M(6, "Céleste") - 0.05, "gratte", gain_db=-15),
    b(M(7, "renvoyé") + 0.05, "papier", variante="feuille", gain_db=-14), b(M(7, "renvoyé") + 0.3, "grincement", gain_db=-17), b(M(7, "magnifique") - 0.05, "ding", hz=1760, gain_db=-14),
    # 8 : montage seau, étoiles, flaque dans le bocal
    b(L(8) + 0.1, "grincement", gain_db=-16), b(M(8, "descend") + 0.05, "grincement", gain_db=-16), b(M(8, "étoiles") - 0.15, "ding", hz=2349, gain_db=-14), b(M(8, "étoiles") + 0.1, "ding", hz=2637, gain_db=-17),
    b(M(8, "flaque") + 0.0, "pop", gain_db=-13), b(M(8, "bocal") - 0.1, "clic", gain_db=-13), b(M(8, "bocal") + 0.1, "pop", gain_db=-14), b(M(8, "jamais") - 0.1, "ding", hz=1760, gain_db=-14),
    # 9-10 : le pot de yaourt, le fil, Céleste (soleil, oiseaux)
    b(M(9, "yaourt") - 0.1, "pop", gain_db=-13), b(M(9, "fil") - 0.05, "grincement", gain_db=-20), b(M(9, "fil") + 0.1, "ding", hz=1568, gain_db=-14),
    b(L(10) - 0.1, "ding", hz=1568, gain_db=-26), b(M(10, "beau") + 0.1, "ding", hz=2093, gain_db=-24), b(M(10, "toujours") - 0.05, "ombre", duree_s=1.8, gain_db=-24),
    # 11 : la corde est en papier
    b(M(11, "papier") - 0.1, "papier", variante="froisse", gain_db=-13), b(M(11, "papier") + 0.12, "papier", variante="feuille", gain_db=-15), b(M(11, "centaines") - 0.05, "whoosh", gain_db=-16), b(L(11) + 0.2, "ombre", duree_s=L(12) - L(11), gain_db=-23),
    # 12 : personne ne sait, le maire tourne la tête
    b(M(12, "tournant") - 0.2, "whoosh", gain_db=-14), b(M(12, "tournant") + 0.2, "boing", gain_db=-18),
    # 13 : l'ascenseur payant, mégaphone, tampon
    b(M(13, "annoncé") - 0.1, "clic", gain_db=-12), b(M(13, "ascenseur") - 0.1, "klaxon", duree_s=0.35, gain_db=-22), b(M(13, "Payant") - 0.02, "tampon", gain_db=-9), b(M(13, "Payant") + 0.0, "ding", hz=1047, gain_db=-14),
    # 14 : midi, horloge, ciseaux qui s'approchent (pas lourds, suspense)
    b(L(14) - 0.2, "tictac", duree_s=1.0, gain_db=-15), b(M(14, "midi") + 0.0, "ding", hz=784, gain_db=-12), b(M(14, "midi") + 0.35, "ding", hz=659, gain_db=-12),
    b(M(14, "ciseaux") - 0.35, "ombre", duree_s=M(14, "ciseaux") - L(14) + 0.9, gain_db=-12), b(M(14, "ciseaux") + 0.15, "clic", gain_db=-9),
    # 15 : Céleste crie, court vers le seau
    b(L(15) - 0.05, "whoosh", gain_db=-15), b(M(15, "coupe") - 0.1, "ding", hz=988, gain_db=-14), b(M(15, "t'envoie") + 0.05, "grincement", gain_db=-14),
    # 16 : CLAC, la corde tombe en sifflement, papier qui s'effondre
    b(T_CLAC - 0.08, "clic", gain_db=-3), b(T_CLAC, "impact", gain_db=-3), b(T_CLAC + 0.0, "tampon", gain_db=-6), b(T_CLAC + 0.03, "papier", variante="froisse", gain_db=-8),
    b(T_CLAC + 0.12, "coulisse", variante="descend", duree_s=1.6, gain_db=-12),
    b(M(16, "tombée") - 0.05, "whoosh", gain_db=-9), b(M(16, "tombée") + 0.0, "papier", variante="froisse", gain_db=-10),
    b(M(16, "kilomètres") - 0.1, "ombre", duree_s=2.4, gain_db=-9),
    *[b(M(16, "papier") - 0.25 + 0.17 * k, "papier", variante="froisse", gain_db=-9 - k * 0.7) for k in range(6)],
    *[b(M(16, "papier") - 0.2 + 0.28 * k, "impact", gain_db=-17 - k) for k in range(4)],
    b(M(16, "ville") - 0.05, "foule", variante="oh", duree_s=1.0, gain_db=-19), b(M(16, "ville") + 0.1, "papier", variante="froisse", gain_db=-11),
    # 17 : plus de seau, plus de Céleste : presque le silence
    b(L(17) + 0.05, "ombre", duree_s=L(18) - L(17) - 0.2, gain_db=-24), b(M(17, "brouillard") + 0.05, "ding", hz=392, gain_db=-24),
    # 18 : le bout de corde, la tresse défaite, la lettre
    b(M(18, "ramassé") + 0.0, "papier", variante="froisse", gain_db=-12), b(M(18, "défait") + 0.0, "papier", variante="froisse", gain_db=-11), b(M(18, "tresse") + 0.1, "papier", variante="feuille", gain_db=-13),
    b(M(18, "lettre") + 0.2, "ding", hz=1047, gain_db=-17), b(M(18, "Mille") - 0.05, "ding", hz=1319, gain_db=-14),
    # 19 : la facture à côté de la lettre
    b(M(19, "l'écriture") - 0.2, "papier", variante="feuille", gain_db=-14), b(M(19, "factures") - 0.05, "tampon", gain_db=-14),
    # 20 : « du maire » : coup sec sur la signature, puis presque rien
    b(M(20, "maire") - 0.04, "ding", hz=494, gain_db=-12), b(M(20, "maire") - 0.02, "impact", gain_db=-11), b(L(20) - 0.1, "ombre", duree_s=T_FIGE - L(20) + 0.5, gain_db=-16),
    # carton
    b(FIN + 0.0, "impact", gain_db=-9), b(FIN + 0.05, "ding", hz=392, gain_db=-14),
]
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 84, "graine": 1966, "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL, "; T_FIGE", T_FIGE, "T_CLAC", T_CLAC)
