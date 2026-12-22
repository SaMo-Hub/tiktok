"""Cale les pauses de script.json de « La main vide » (a54) sur le gabarit de 141 s (repères de la musique MONTAGEM SETHRON).
Lit les durées réelles de lignes.json (dernière synthèse), réécrit le 3e champ de chaque ligne de script.json :
  - entre deux lignes « ancrées » (début imposé), le temps libre est réparti selon les poids des pauses ;
  - une pause sans ancre après elle garde sa valeur (poids = secondes).
Puis relancer outils/voix_episode.py (cache : rien n'est resynthétisé).
Usage (depuis essais/style-roblox) : python3 episodes/a54-main-vide/caler_pauses.py
"""
import json, os

ICI = os.path.dirname(os.path.abspath(__file__))
PAUSE, DEBUT, QUEUE, FIN = 0.08, 0.25, 0.58, 141.0   # voix_episode : durée = fin de la dernière ligne + 0,08 + 0,5

# (qui, texte, poids de la pause après — négatif = pause fixe de |valeur| s —, ancre = début imposé de la ligne)
L = [
    ("narr", "Dans ce monde, si tu bats quelqu'un, tu lui prends son pouvoir.", 1.2, None),
    ("narr", "Le perdant, lui, n'a plus rien. Pour toujours.", 1.5, None),
    ("narr", "Une fois par an, tous ceux qui ont quinze ans entrent dans le Cercle. Et ils se battent.", 1.5, None),
    ("narr", "Moi, c'est Eli.", -1.043, 13.0),
    ("narr", "Et cette année, j'ai quinze ans.", -2.0, None),
    ("narr", "Le problème, c'est que je suis né sans pouvoir. Le seul de toute la ville.", -0.331, None),
    ("narr", "Personne comme moi n'a jamais gagné un combat.", -0.331, None),
    ("gamine", "Hé, la case vide ! T'as rien à perdre, toi !", -1.419, None),
    ("narr", "Mon grand frère, Nao, lui, n'a jamais perdu. Quarante-sept combats. Quarante-sept pouvoirs.", -1.514, None),
    ("narr", "Le feu, la glace, la foudre… Il les garde tous dans son bras droit, sous un bandage.", -1.703, None),
    ("narr", "Le seul qui a accepté de m'entraîner, c'était lui.", -0.687, None),
    ("nao", "Ils regardent tous les pouvoirs.", -0.916, None),
    ("nao", "Personne ne surveille une main vide.", -2.5, None),
    ("narr", "Pendant un an, chaque nuit, sur le toit.", 1.0, None),
    ("narr", "Et un soir, pour la première fois, je l'ai touché.", -2.0, None),
    ("narr", "Il y avait juste un truc bizarre.", -1.013, None),
    ("narr", "Chaque soir, Nao écrivait un nom dans un vieux carnet. Quarante-sept noms. Ceux qu'il avait battus.", -0.503, None),
    ("narr", "Et son bandage remontait vers son cœur. Un peu plus chaque mois.", -0.640, None),
    ("narr", "Le jour du Cercle, toute la ville était là.", -0.35, 76.3),
    ("narr", "Et le tirage a donné le pire combat possible. Eli contre Nao.", -0.6, None),
    ("homme", "Le frère sans pouvoir ? Ça va durer trois secondes !", -0.7, None),
    ("narr", "Une seconde. Deux. J'étais déjà par terre.", -0.5, None),
    ("nao", "Relève-toi. Main vide.", -0.45, None),
    ("narr", "Alors j'ai fermé le poing. Et j'ai attendu qu'il ne regarde plus ma main.", 1.0, None),
    ("nao", "Maintenant.", 1.0, 103.0),
    ("narr", "Nao est tombé.", 1.0, 111.0),
    ("narr", "Et ses quarante-sept pouvoirs sont sortis de son bras.", 1.2, None),
    ("narr", "Mais moi, je n'avais pas de place pour les prendre.", 1.5, None),
    ("narr", "Alors ils sont rentrés chez eux. Quarante-sept lumières, dans quarante-sept poitrines.", 2.5, None),
    ("narr", "Le carnet, c'était une liste de choses à rendre.", 1.5, None),
    ("narr", "Ils le dévoraient.", 0.3, None),
    ("narr", "Il attendait juste quelqu'un qui ne pouvait rien prendre.", 1.4, None),
    ("nao", "Tu vois ?", 0.4, None),
    ("nao", "Personne ne surveille une main vide.", 1.4, None),
    ("narr", "Mon frère n'avait jamais perdu. Sauf une fois. Et toi, t'aurais rendu les tiens ?", 0.0, None),   # finit à 141 s : débute vers 137
]

sc = json.load(open(os.path.join(ICI, "script.json")))
dur = {}
lj = os.path.join(ICI, "lignes.json")
if os.path.exists(lj):
    for l in json.load(open(lj)):
        dur[(l["qui"], l["texte"].strip())] = l["fin"] - l["debut"]
manque = [t for q, t, _, _ in L if (q, t) not in dur]
d = [dur.get((q, t), 0.27 * len(t.split())) for q, t, _, _ in L]   # estimation si pas encore synthétisée
pauses = [p for _, _, p, _ in L]
L[0] = L[0][:3] + (DEBUT,)   # la première ligne commence à 0,25 s (voix_episode)
ancres = [i for i, (*_, a) in enumerate(L) if a is not None] + [len(L)]
for a, b in zip(ancres, ancres[1:]):
    cible = FIN - QUEUE if b == len(L) else L[b][3]
    occupe = sum(d[i] + PAUSE for i in range(a, b))
    libre = cible - L[a][3] - occupe - (0 if b < len(L) else -PAUSE)
    gaps = list(range(a, b)) if b < len(L) else list(range(a, b - 1))
    # les pauses suivies d'une ligne sans ancre jusqu'à b gardent leur poids, sauf si le segment se termine sur une ancre :
    # on répartit tout le temps libre au prorata des poids
    fixes = [i for i in gaps if pauses[i] < 0]
    for i in fixes:
        pauses[i] = -pauses[i]; libre -= pauses[i]
    var = [i for i in gaps if i not in fixes]
    w = sum(pauses[i] for i in var) or 1
    for i in var:
        pauses[i] = round(max(0.15, libre * pauses[i] / w), 3)
pauses[-1] = 0.0
sc["lignes"] = [[q, t, pauses[i]] for i, (q, t, _, _) in enumerate(L)]
json.dump(sc, open(os.path.join(ICI, "script.json"), "w"), ensure_ascii=False, indent=1)
t = DEBUT
for i, (q, tx, _, a) in enumerate(L):
    print(f"{i:2d} {t:7.2f}{'*' if a is not None else ' '} {(f'(cible {a})' if a is not None else ''):12} dur {d[i]:5.2f} pause {pauses[i]:5.2f}  {q:6} {tx[:50]}")
    t += d[i] + PAUSE + pauses[i]
print(f"fin prévue {t - PAUSE + QUEUE:.2f} s ; lignes à synthétiser : {len(manque)}")
