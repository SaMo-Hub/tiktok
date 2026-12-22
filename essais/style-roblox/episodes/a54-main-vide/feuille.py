"""Feuille de sons de a54 (« La main vide ») : bruitages seuls (la musique, musique.wav, est validée : ne pas y toucher).
python3 episodes/a54-main-vide/feuille.py  puis
../../outils/python/.venv/bin/python outils/musique/compose.py episodes/a54-main-vide --sortie episodes/a54-main-vide/son
→ episodes/a54-main-vide/son/bruitages.mp3 (mixé à 0,6 par outils/assembler_a54.sh).
Rires = voix de Sacha (outils/rires_a54.py), jamais synthétiques. Temps repris des scènes src/t4/MainVide*.tsx et de CombatMV.ts."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
FIN = 141.0
S = "episodes/a54-main-vide/sons/"
b = lambda t, typ, **o: {"t_s": round(t, 3), "type": typ, **o}
B = [
    # ouverture : le Cercle vide, les torches
    b(0.1, "ombre", duree_s=1.2, gain_db=-22),
    # 2 : le coup, à genoux ; 3 : le pouvoir aspiré ; 4 : l'étincelle meurt
    b(1.22, "whoosh", gain_db=-10), b(1.35, "impact", gain_db=-6), b(1.75, "pouf", gain_db=-14),
    b(2.2, "extinction", gain_db=-14), b(2.3, "whoosh", gain_db=-10), b(3.3, "ding", hz=2093, gain_db=-16),
    b(5.0, "ding", hz=1760, gain_db=-22), b(5.3, "extinction", gain_db=-18), b(7.0, "pouf", gain_db=-22),
    # 6-7 : les pouvoirs des ados, l'entrée dans le Cercle
    b(7.8, "forge", gain_db=-18), b(8.4, "ding", hz=2637, gain_db=-20), b(9.0, "foudre", gain_db=-22),
    b(9.65, "foule", variante="acclamation", duree_s=1.8, gain_db=-14),
    # 8 : rafale de combats
    b(10.85, "forge", gain_db=-9), b(10.93, "eau", duree_s=0.6, gain_db=-12), b(11.08, "impact", gain_db=-8), b(11.3, "impact", gain_db=-11),
    b(11.55, "foudre", gain_db=-7), b(11.63, "impact", gain_db=-9), b(12.35, "foule", variante="acclamation", duree_s=1.1, gain_db=-10),
    b(12.45, "whoosh", gain_db=-12),
    # 10-12 : la main vide ; les autres font jaillir leurs pouvoirs
    b(18.3, "forge", gain_db=-20), b(18.9, "ding", hz=2349, gain_db=-21), b(19.5, "foudre", gain_db=-23), b(19.8, "whoosh", gain_db=-16),
    b(20.2, "forge", gain_db=-20), b(20.5, "ding", hz=2637, gain_db=-22),
    # 13 : Eli frappé, tombe dans la poussière
    b(22.22, "whoosh", gain_db=-8), b(22.46, "impact", gain_db=-6), b(22.88, "chute", gain_db=-9), b(22.9, "pouf", gain_db=-10), b(23.14, "pouf", gain_db=-18),
    b(24.6, "whoosh", gain_db=-20),
    # 18-22 : Nao, le bandage et ses lueurs
    b(30.0, "whoosh", gain_db=-8), b(30.25, "impact", gain_db=-11), b(31.0, "ding", hz=1568, gain_db=-22),
    b(33.45, "forge", gain_db=-15), b(34.02, "ding", hz=2349, gain_db=-16), b(34.47, "foudre", gain_db=-16),
    b(35.3, "papier", variante="froisse", gain_db=-22), b(38.2, "ding", hz=1568, gain_db=-21),
    # 23-26 : le bâton tendu sur le toit
    b(40.1, "whoosh", gain_db=-20), b(40.95, "prise", gain_db=-14), b(46.2, "papier", variante="froisse", gain_db=-23),
    # 27-31 : un an d'entraînement
    b(48.95, "bois", gain_db=-11), b(49.0, "whoosh", gain_db=-14), b(49.95, "bois", gain_db=-9), b(50.3, "chute", gain_db=-13),
    b(51.35, "whoosh", gain_db=-15), b(52.6, "whoosh", gain_db=-18), b(53.0, "bois", gain_db=-16), b(53.8, "bois", gain_db=-17),
    b(54.4, "ombre", duree_s=2.2, gain_db=-25), b(54.45, "whoosh", gain_db=-18), b(55.55, "bois", gain_db=-11), b(55.95, "pouf", gain_db=-8), b(55.95, "chute", gain_db=-17),
    b(56.1, "whoosh", gain_db=-20), b(57.45, "whoosh", gain_db=-8), b(58.45, "whoosh", gain_db=-8), b(58.9, "bois", gain_db=-14),
    b(59.5, "whoosh", gain_db=-24), b(60.3, "whoosh", gain_db=-23),
    # 33-34 : le premier coup qui touche
    b(62.4, "whoosh", gain_db=-9), b(63.3, "impact", gain_db=-12), b(63.34, "ding", hz=2093, gain_db=-20),
    # 35-40 : la chambre, la plume, la toux
    b(65.6, "porte_grince", gain_db=-20), b(68.3, "gratte", gain_db=-17), b(69.95, "gratte", gain_db=-13), b(70.7, "gratte", gain_db=-15),
    b(71.35, "papier", variante="feuille", gain_db=-20), b(72.8, "ombre", duree_s=1.8, gain_db=-17),
    b(74.85, "fichier", fichier=S + "toux.wav", gain_db=-8), b(75.35, "fichier", fichier=S + "toux.wav", gain_db=-10), b(75.6, "extinction", gain_db=-23),
    # 41-44 : le Cercle plein, les plaques
    b(76.35, "foule", variante="acclamation", duree_s=2.0, gain_db=-10), b(79.0, "roche", duree_s=0.6, gain_db=-14), b(79.05, "forge", gain_db=-16),
    b(79.9, "roche", duree_s=0.6, gain_db=-12), b(79.95, "forge", gain_db=-14), b(80.7, "impact", gain_db=-14), b(81.3, "foule", variante="oh", duree_s=0.9, gain_db=-17),
    # 45-47 : le costaud et les rires (voix de Sacha)
    b(83.74, "fichier", fichier=S + "rire-homme.wav", duree_s=1.2, gain_db=-4),
    b(84.02, "fichier", fichier=S + "rire-foule-a.wav", duree_s=1.6, gain_db=1),
    b(84.15, "fichier", fichier=S + "rire-foule-b.wav", duree_s=1.6, gain_db=-2),
    # 48-52 : deux secondes et par terre
    b(85.05, "whoosh", gain_db=-10), b(85.95, "whoosh", gain_db=-5), b(86.3, "impact", gain_db=-5), b(86.4, "whoosh", gain_db=-9),
    b(87.16, "chute", gain_db=-7), b(87.17, "impact", gain_db=-9), b(87.2, "pouf", gain_db=-8),
    b(89.7, "pouf", gain_db=-22), b(90.2, "raclement", duree_s=0.4, gain_db=-18), b(90.85, "prise", gain_db=-11), b(91.4, "raclement", duree_s=0.3, gain_db=-20),
    # 56-57 : feu, roulade
    b(92.75, "forge", gain_db=-9), b(93.05, "whoosh", gain_db=-4), b(93.07, "forge", gain_db=-6), b(93.5, "pouf", gain_db=-13), b(93.85, "impact", gain_db=-9),
    # 58-59 : glace, saut
    b(94.36, "verre", gain_db=-8), b(94.38, "roche", duree_s=0.6, gain_db=-12), b(94.86, "whoosh", gain_db=-9), b(95.45, "chute", gain_db=-13),
    # 60-61 : foudre
    b(95.56, "foudre", gain_db=-2), b(95.58, "impact", gain_db=-5), b(96.1, "chute", gain_db=-9), b(96.18, "pouf", gain_db=-11), b(96.66, "raclement", duree_s=0.3, gain_db=-18),
    # 62-64 : vent, veines, course
    b(97.28, "whoosh", gain_db=-3), b(97.45, "whoosh", gain_db=-7), b(97.4, "raclement", duree_s=0.6, gain_db=-12), b(97.95, "ombre", duree_s=0.8, gain_db=-12),
    # 65-68 : le mur de feu et la brèche
    b(99.29, "impact", gain_db=-4), b(99.29, "forge", gain_db=-3), b(99.3, "ombre", duree_s=3.8, gain_db=-12),
    b(100.3, "forge", gain_db=-11), b(101.34, "whoosh", gain_db=-5), b(101.42, "forge", gain_db=-8), b(102.3, "forge", gain_db=-9),
    # 69-73 : la garde baissée, le coup de paume, la chute au ralenti
    b(104.98, "whoosh", gain_db=-8), b(105.3, "impact", gain_db=0), b(105.32, "whoosh", gain_db=-6), b(105.62, "extinction", gain_db=-10),
    b(107.6, "chute", gain_db=-11), b(107.65, "pouf", gain_db=-13),
    # 73-80 : les 47 lumières
    b(105.7, "ding", hz=1568, gain_db=-12), b(106.1, "ding", hz=2093, gain_db=-14), b(106.55, "ding", hz=2349, gain_db=-14), b(107.0, "ding", hz=2637, gain_db=-15),
    b(108.1, "whoosh", gain_db=-18), b(109.0, "ding", hz=3136, gain_db=-20), b(112.75, "ding", hz=2093, gain_db=-20), b(113.6, "ding", hz=2637, gain_db=-22),
    b(115.9, "ding", hz=1760, gain_db=-20), b(117.5, "whoosh", gain_db=-10), b(118.0, "whoosh", gain_db=-14), b(119.05, "whoosh", gain_db=-9),
    b(120.55, "ding", hz=1568, gain_db=-13), b(120.9, "ding", hz=2093, gain_db=-16), b(121.3, "ding", hz=2349, gain_db=-16), b(121.7, "ding", hz=2637, gain_db=-17),
    # la foule se tait (108-111), puis murmure de joie
    b(111.1, "foule", variante="murmure", duree_s=1.6, gain_db=-22), b(121.8, "foule", variante="murmure", duree_s=3.6, gain_db=-17),
    b(122.95, "forge", gain_db=-20), b(123.0, "ding", hz=2349, gain_db=-17),
    # 81b : le bandage tombe ; 82 : le carnet
    b(124.25, "papier", variante="froisse", gain_db=-13), b(125.3, "pouf", gain_db=-21),
    b(125.55, "papier", variante="feuille", gain_db=-11), b(125.75, "gratte", gain_db=-14), b(126.3, "gratte", gain_db=-16), b(126.8, "gratte", gain_db=-17),
    # fin
    b(127.4, "extinction", gain_db=-24), b(134.6, "prise", gain_db=-14), b(135.2, "raclement", duree_s=0.5, gain_db=-24),
]
B.sort(key=lambda e: e["t_s"])
m = {"duree_s": FIN, "tonalite": "ré mineur", "tempo": 92, "graine": 54, "sous_voix_lu": 21.5, "remontee_db": 4,
     "sections": [{"debut_s": 0, "fin_s": FIN, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", FIN)
