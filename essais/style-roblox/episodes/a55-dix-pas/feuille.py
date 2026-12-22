"""Feuille de sons de a55 (« Dix pas ») : bruitages seuls (la musique, musique.wav, est montée à part : ne pas y toucher).
python3 episodes/a55-dix-pas/feuille.py  puis
../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a55-dix-pas --sortie episodes/a55-dix-pas/son
→ episodes/a55-dix-pas/son/bruitages.mp3 (prévu pour un mixage à 0,6 ; en copier une version dans public/ep/a55-dix-pas/).
Aucun rire. Repères parlés lus dans mots.json / lignes.json ; les autres temps sont repris des scènes src/t4/DixPas*.tsx."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
FIN = 135.0
L = {l["ligne"]: l for l in json.load(open(f"{D}/lignes.json"))}
M = json.load(open(f"{D}/mots.json"))["mots"]


def mot(ligne, m, n=0):
    return [x["debut"] for x in M if x["ligne"] == ligne and x["mot"] == m][n]


b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
pas = lambda t, v="dalle", g=0.0, **o: b(t, "pas", variante=v, gain_db=g, **o)
B = []

# ---------------- S1 : le monde
B += [b(0.05, "vent", duree_s=2.9, fondu_s=0.6, gain_db=-6), b(2.6, "whoosh", duree_s=0.8, gain_db=-12),   # 1A : la caméra tombe
      b(mot(1, "mur"), "impact", gain_db=-16), b(mot(1, "porte"), "impact", gain_db=-15),
      b(4.5, "vent", duree_s=1.2, fondu_s=0.3, gain_db=-5),
      # 2A : les dalles, chaque pas compté
      pas(5.3, g=-3), pas(mot(2, "Huit"), g=0), pas(mot(2, "Neuf"), g=0), pas(mot(2, "Dix"), g=1),
      b(mot(2, "Dix") + 0.2, "extinction", gain_db=-10),
      b(7.3, "foule", variante="oh", duree_s=0.9, gain_db=-13),
      b(7.9, "vent", duree_s=1.4, fondu_s=0.4, gain_db=-4), b(8.2, "papier", variante="froisse", gain_db=-20),
      # 3A-3B : la porte qu'on referme, claquement sur « Vite »
      b(mot(3, "Au"), "foule", variante="murmure", duree_s=2.0, gain_db=-20),
      b(11.15, "porte_grince", duree_s=0.8, gain_db=-12), b(11.15, "raclement", duree_s=0.85, gain_db=-12),
      b(mot(3, "Vite"), "impact", gain_db=-5), b(mot(3, "Vite") + 0.01, "volet", gain_db=-6),
      b(12.55, "whoosh", gain_db=-12),
      # 4A : les volets « vue sur mur »
      b(mot(4, "vue"), "volet", gain_db=-9, pan=-0.3), b(mot(4, "vue") + 0.17, "volet", gain_db=-10, pan=0.3),
      b(mot(4, "vue") + 0.42, "volet", gain_db=-13),
      b(14.55, "oiseaux", variante="chant", duree_s=1.1, gain_db=-12),
      # 5A-5C : le ballon s'envole, un autre retombe, le feu
      b(15.85, "rue", duree_s=2.6, gain_db=-6), b(15.95, "envol", duree_s=0.85, gain_db=-9),
      b(16.82, "foule", variante="oh", duree_s=0.8, gain_db=-21),
      b(17.35, "whoosh", gain_db=-14), b(18.22, "rebond", gain_db=-6), b(18.82, "rebond", gain_db=-10),
      b(mot(5, "brûle"), "forge", gain_db=-13), b(mot(5, "brûle") + 0.45, "feu", duree_s=2.0, gain_db=-4)]

# ---------------- S2 : Nino et Timo
B += [b(20.85, "feu", duree_s=2.8, gain_db=-7), b(20.85, "foule", variante="murmure", duree_s=2.8, gain_db=-17),
      # 7A-7C : souvenir doré, Timo sur les dalles
      b(23.62, "vent", duree_s=5.4, fondu_s=0.8, gain_db=-7), b(24.0, "oiseaux", variante="chant", duree_s=2.0, gain_db=-14)]
B += [pas(23.6 + (i + 0.74) * 0.6, g=-5) for i in range(4)]
B += [pas(26.9, g=-6), pas(27.85, g=-4), pas(28.25, g=-1), b(28.34, "extinction", gain_db=-9),
      b(28.55, "porte_grince", duree_s=0.5, gain_db=-15), b(29.08, "impact", gain_db=-9),
      # 8A : les bougies du mur des disparus
      b(30.9, "prise", gain_db=-22), b(31.15, "pouf", gain_db=-26),
      # 9A : le ballon rouge rebondit trois fois
      b(32.25, "whoosh", gain_db=-18), b(32.92, "rebond", gain_db=1), b(33.75, "rebond", hauteur=1.05, gain_db=-2),
      b(34.35, "rebond", hauteur=1.1, gain_db=-5), b(34.75, "rebond", hauteur=1.18, gain_db=-10)]

# ---------------- S3 : le message
B += [pas(35.18 + 0.27 * i, "paves", -6 + i) for i in range(5)]
B += [b(36.12, "prise", gain_db=-14), b(36.3, "foule", variante="murmure", duree_s=1.3, gain_db=-18),
      b(mot(11, "étoile"), "ding", hz=2093, gain_db=-17),
      b(41.0, "papier", variante="froisse", gain_db=-20),
      b(mot(13, "Compte"), "vent", duree_s=1.4, fondu_s=0.4, gain_db=-9),
      b(45.9, "vent", duree_s=1.8, fondu_s=0.5, gain_db=-5),
      # 14A : la craie, dix traits (un toutes les 0,15 s à partir de 47,75)
      ]
B += [b(47.75 + 0.15 * i, "gratte", duree_s=0.13, gain_db=-10 - (i % 2) * 2) for i in range(10)]
B += [# 15 : les oiseaux par-dessus le mur
      b(50.4, "oiseaux", variante="envol", duree_s=2.4, gain_db=-3), b(50.5, "vent", duree_s=4.6, fondu_s=0.6, gain_db=-8),
      b(52.75, "extinction", gain_db=-14), b(53.85, "oiseaux", variante="envol", duree_s=1.6, gain_db=-4),
      b(54.1, "prise", gain_db=-18)]

# ---------------- S4 : la porte, la nuit
B += [b(55.18, "grillons", duree_s=6.6, gain_db=0)]
B += [pas(55.3 + 0.33 * i, "paves", -8) for i in range(9)]
B += [b(58.19, "vent", duree_s=3.6, fondu_s=0.7, gain_db=-7),
      b(mot(18, "ouvert") - 0.1, "porte_grince", duree_s=1.1, gain_db=-5),
      b(62.3, "vent", duree_s=2.6, fondu_s=0.25, gain_db=2), b(62.35, "papier", variante="feuille", gain_db=-16),
      b(63.95, "prise", gain_db=-17), b(64.2, "rebond", hauteur=0.8, gain_db=-14),
      b(64.9, "grillons", duree_s=8.4, gain_db=-1), b(64.9, "vent", duree_s=8.4, fondu_s=0.6, gain_db=-8),
      pas(65.15, "herbe", -5), pas(65.65, "herbe", -5), pas(66.3, g=-5),
      pas(mot(20, "Un"), g=-4), pas(mot(20, "Deux"), g=-4), pas(mot(20, "Trois"), g=-4), pas(68.6, g=-1),
      # 21A : pas 5 à 7 hors champ, les fenêtres s'allument
      pas(69.25, g=-6), pas(69.95, g=-8), pas(71.1, g=-8)]
B += [b(69.5 + 0.3 * i, "clic", gain_db=-22) for i in range(6)]
B += [pas(mot(22, "Huit"), g=-1), pas(mot(22, "Neuf"), g=-1)]
# de « Dix. » à « Onze. » : RIEN que le vent (les grillons et le vent précédent s'arrêtent avant)
dix, onze = mot(23, "Dix"), mot(24, "Onze")
B += [b(dix - 0.3, "vent", duree_s=onze - dix + 0.45, fondu_s=0.45, gain_db=5)]

# ---------------- S5 : Onze
B += [b(onze + 0.2, "grillons", duree_s=11.3, gain_db=-2), b(onze + 0.15, "vent", duree_s=10.0, fondu_s=1.0, gain_db=-7),
      b(78.0, "papier", variante="froisse", gain_db=-24),
      b(mot(25, "retourné"), "raclement", duree_s=0.5, gain_db=-18), b(mot(25, "disparu"), "extinction", gain_db=-13),
      b(mot(26, "entrouverte"), "porte_grince", duree_s=0.9, gain_db=-15)]
B += [pas(84.0 + 0.55 * i, "herbe", -8) for i in range(4)]
B += [b(88.45, "grillons", duree_s=1.5, gain_db=-5)]
# 27B : Nino court, saute dans les bras de Timo, qui tourne
B += [pas(89.72 + 0.14 * i, "herbe", -2) for i in range(3)]
B += [b(90.12, "whoosh", gain_db=-10), b(90.42, "prise", gain_db=-6), b(90.75, "whoosh", gain_db=-15),
      b(91.25, "grillons", duree_s=8.0, gain_db=-4), b(91.3, "foule", variante="murmure", duree_s=3.6, gain_db=-15),
      b(91.3, "feu", duree_s=7.2, gain_db=-9),
      b(95.6, "gratte", duree_s=1.0, gain_db=-13),
      b(97.45, "whoosh", gain_db=-13), b(97.5, "envol", duree_s=1.1, gain_db=-10), b(98.62, "extinction", gain_db=-14),
      # 30 : côté ville, le ballon apparaît, tombe, au feu
      b(99.43, "pouf", gain_db=-20), b(99.45, "envol", duree_s=1.4, gain_db=-14), b(101.0, "rebond", gain_db=-9),
      b(101.32, "whoosh", gain_db=-14), b(101.75, "forge", gain_db=-15), b(101.8, "feu", duree_s=1.7, gain_db=-2)]

# ---------------- S6 : fermez la porte, la course
B += [b(103.45, "grillons", duree_s=1.9, gain_db=-5),
      b(104.0, "raclement", duree_s=0.6, gain_db=-12)]
B += [pas(104.05 + 0.16 * i, "paves", -5) for i in range(5)]
B += [b(104.6, "porte_grince", duree_s=0.9, gain_db=-6)]
B += [pas(105.52 + 0.2 * i, "herbe", -1 - (i % 2) * 2) for i in range(26)]          # course 105,5 → 110,7
B += [b(105.55, "halete", n=12, pas_s=0.42, gain_db=-1),
      b(105.5, "vent", duree_s=5.6, fondu_s=0.3, gain_db=-4),
      b(105.6, "whoosh", gain_db=-9), b(106.2, "porte_grince", duree_s=0.5, gain_db=-7),
      b(107.3, "foule", variante="murmure", duree_s=2.4, gain_db=-10),
      b(107.9, "porte_grince", duree_s=0.6, gain_db=-7), b(108.5, "whoosh", gain_db=-13),
      b(109.7, "porte_grince", duree_s=0.3, gain_db=-8),
      b(109.95, "eclatement", gain_db=1),
      b(110.73, "impact", gain_db=-2), b(110.74, "bois", gain_db=-12),
      b(111.03, "impact", gain_db=-9), b(111.3, "raclement", duree_s=1.2, gain_db=-7),
      b(111.4, "halete", n=8, pas_s=0.4, gain_db=-3)]
B += [pas(112.0 + 0.11 * i, "herbe", -6) for i in range(9)]                         # dix personnes arrivent
B += [b(112.45, "raclement", duree_s=2.0, gain_db=-6), b(112.6, "impact", gain_db=-13),
      b(113.2, "foule", variante="murmure", duree_s=2.6, gain_db=-8), b(113.3, "porte_grince", duree_s=1.3, gain_db=-6),
      b(115.92, "whoosh", duree_s=1.2, gain_db=-3), b(115.95, "extinction", gain_db=-4), b(116.15, "impact", gain_db=-10)]

# ---------------- S7 : le retour, la pierre
B += [b(116.75, "foule", variante="murmure", duree_s=3.4, gain_db=-20), pas(116.95, "paves", -8), pas(117.45, "paves", -8),
      pas(117.95, "paves", -9),
      b(118.55, "prise", gain_db=-20), b(119.0, "bois", gain_db=-17), b(119.02, "extinction", gain_db=-18),
      b(120.45, "oiseaux", variante="chant", duree_s=8.0, gain_db=-4), b(120.45, "vent", duree_s=8.0, fondu_s=1.0, gain_db=-9)]

# ---------------- S8 : la fin
B += [b(128.64, "vent", duree_s=6.36, fondu_s=0.8, gain_db=-7), b(128.65, "oiseaux", variante="chant", duree_s=3.6, gain_db=-11)]
B += [pas(129.0 + 0.42 * i, "herbe", -10) for i in range(5)]
B += [b(131.95, "whoosh", gain_db=-10), b(132.0, "envol", duree_s=3.0, gain_db=-4), b(134.4, "whoosh", duree_s=0.9, gain_db=-9)]

B.sort(key=lambda e: e["t_s"])
m = {"duree_s": FIN, "tonalite": "ré mineur", "tempo": 92, "graine": 55, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
