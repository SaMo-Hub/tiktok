# Théorie musicale du compositeur « Karma au volant » : tonalités, accords (avec la gamme jouable sur chacun),
# progressions par ambiance, motifs et génération de mélodies sans note fausse.
#
# Règles de la mélodie (vérifiées par verifier_melodie) :
# - temps forts (temps 1 et 3), notes d'un temps ou plus, fins de phrase : uniquement des notes de l'accord ;
# - temps faibles : note de l'accord, ou note de passage / broderie de la gamme de l'accord qui se résout par
#   degré conjoint (1 ou 2 demi-tons) sur la note suivante ; en enquête, approche chromatique par en dessous ;
# - une note qui chevauche un changement d'accord doit appartenir au nouvel accord, sinon elle est raccourcie ;
# - en mineur, la sensible n'apparaît que sur l'accord de dominante (mineur harmonique), jamais de seconde augmentée
#   (6e → 7e haussée = 3 demi-tons, refusée par la règle de résolution conjointe).
import re
import zlib
import numpy as np

MAJ = [0, 2, 4, 5, 7, 9, 11]
MIN = [0, 2, 3, 5, 7, 8, 10]
HARM = [0, 2, 3, 5, 7, 8, 11]
PHRYG = [0, 1, 3, 5, 7, 8, 10]
LYD_V = [0, 2, 4, 6, 7, 9, 11]     # majeur avec 4te haussée (sur la dominante de la dominante)

# accords : nom -> (notes en demi-tons au-dessus de la tonique, gamme jouable sur l'accord)
ACCORDS_MAJ = {
    "I": ([0, 4, 7], MAJ), "ii": ([2, 5, 9], MAJ), "ii7": ([2, 5, 9, 0], MAJ), "iii": ([4, 7, 11], MAJ),
    "IV": ([5, 9, 0], MAJ), "V": ([7, 11, 2], MAJ), "V7": ([7, 11, 2, 5], MAJ), "vi": ([9, 0, 4], MAJ),
    "V/V": ([2, 6, 9, 0], LYD_V), "Isus4": ([0, 5, 7], MAJ),
}
ACCORDS_MIN = {
    "i": ([0, 3, 7], MIN), "iio": ([2, 5, 8], MIN), "III": ([3, 7, 10], MIN), "iv": ([5, 8, 0], MIN),
    "V": ([7, 11, 2], HARM), "V7": ([7, 11, 2, 5], HARM), "VI": ([8, 0, 3], MIN), "VII": ([10, 2, 5], MIN),
    "bII": ([1, 5, 8], PHRYG), "viio7": ([11, 2, 5, 8], HARM),
}

# progressions de 8 mesures (« X-Y » = deux accords dans la mesure)
PROGRESSIONS = {
    "enquete": [["i", "i", "iv", "i", "VI", "iio", "V7", "i"],
                ["i", "VI", "iv", "V7", "i", "VI", "iv-V7", "i"],
                ["i", "iv", "V7", "i", "VI", "iv", "V7", "i"],
                ["i", "i", "VI", "VI", "iv", "iv", "V7", "V7"]],
    "comique": [["I", "I", "V7", "V7", "V7", "V7", "I", "I"],
                ["I", "IV", "I", "V7", "I", "IV", "V7", "I"],
                ["I", "vi", "ii", "V7", "I", "vi", "ii-V7", "I"],
                ["I", "I", "V/V", "V7", "I", "IV", "V7", "I"]],
    "tension": [["i", "i", "bII", "i", "i", "i", "bII", "V7"],
                ["i", "VI", "i", "VI", "iv", "iv", "V7", "V7"],
                ["i", "bII", "i", "bII", "VI", "VI", "V7", "V7"]],
    "revelation": [["IV", "V", "iii", "vi", "IV", "V", "I", "I"],
                   ["vi", "IV", "I", "V", "vi", "IV", "V7", "I"],
                   ["I", "V", "vi", "IV", "I", "IV", "V7", "I"]],
    "calme": [["I", "vi", "IV", "V", "I", "vi", "IV-V", "I"],
              ["I", "iii", "IV", "I", "IV", "I", "V", "I"],
              ["I", "IV", "I", "V", "I", "IV", "V7", "I"]],
    "final": [["I"] * 8],
    # Karma au volant : le chauffard (groove mineur qui tourne sur i / bVII / bVI, sûr de lui), le karma (marche
    # comique majeure), la règle (posée, claire, qui avance par quartes et quintes)
    "chauffard": [["i", "i", "VII", "VII", "VI", "VI", "V7", "V7"],
                  ["i", "VII", "VI", "VII", "i", "VII", "VI", "V7"],
                  ["i", "i", "iv", "iv", "VI", "VII", "i", "V7"]],
    "karma": [["I", "IV", "I", "V7", "I", "IV", "V7", "I"],
              ["I", "I", "V7", "V7", "I", "IV", "V7", "I"],
              ["I", "vi", "IV", "V7", "I", "vi", "ii-V7", "I"]],
    "regle": [["I", "V", "vi", "iii", "IV", "I", "ii", "V7"],
              ["I", "IV", "V", "I", "vi", "IV", "ii-V7", "I"],
              ["I", "iii", "IV", "V", "I", "vi", "IV-V", "I"]],
}
MODE_AMBIANCE = {"enquete": "mineur", "tension": "mineur", "comique": "majeur", "revelation": "majeur",
                 "calme": "majeur", "final": "majeur", "silence": None,
                 "chauffard": "mineur", "karma": "majeur", "regle": "majeur"}

NOTES_FR = {"do": 0, "re": 2, "ré": 2, "mi": 4, "fa": 5, "sol": 7, "la": 9, "si": 11}
NOTES_EN = {"c": 0, "d": 2, "e": 4, "f": 5, "g": 7, "a": 9, "b": 11}
NOMS_PC = ["do", "do#", "ré", "mib", "mi", "fa", "fa#", "sol", "lab", "la", "sib", "si"]


def graine(*parts):
    """graine déterministe (hash() de Python change à chaque lancement : on utilise crc32)"""
    return zlib.crc32("|".join(str(p) for p in parts).encode()) & 0x7FFFFFFF


def parse_tonalite(s):
    """« ré mineur », « sib majeur », « fa# mineur », « Dm », « Bb », « F#m » -> (classe de hauteur 0-11, mode)"""
    t = s.strip().lower().replace("♯", "#").replace("♭", "b").replace("é", "e").replace("è", "e")
    m = re.match(r"^(do|re|mi|fa|sol|la|si)\s*(#|diese|b|bemol)?\s*(majeur|mineur)?$", t)
    if m:
        pc = NOTES_FR[m.group(1)] + {"#": 1, "diese": 1, "b": -1, "bemol": -1}.get(m.group(2) or "", 0)
        return pc % 12, (m.group(3) or "majeur")
    m = re.match(r"^([a-g])\s*(#|b)?\s*(m|min|minor|mineur|maj|major|majeur)?$", t)
    if m:
        pc = NOTES_EN[m.group(1)] + {"#": 1, "b": -1}.get(m.group(2) or "", 0)
        mode = "mineur" if (m.group(3) or "") in ("m", "min", "minor", "mineur") else "majeur"
        return pc % 12, mode
    raise ValueError(f"tonalité illisible : {s!r} (ex. « ré mineur », « sib majeur », « Dm », « Bb »)")


def nom_tonalite(pc, mode):
    return f"{NOMS_PC[pc % 12]} {mode}"


def tonalite_section(pc, mode, voulu):
    """même armure : en tonalité mineure, une ambiance majeure prend le relatif majeur (+3), et inversement (-3)"""
    if voulu is None or voulu == mode:
        return pc, mode
    return ((pc + 3) % 12, "majeur") if voulu == "majeur" else ((pc - 3) % 12, "mineur")


class Accord:
    def __init__(self, nom, mode):
        table = ACCORDS_MIN if mode == "mineur" else ACCORDS_MAJ
        if nom not in table:
            raise ValueError(f"accord {nom!r} inconnu en {mode} (connus : {', '.join(table)})")
        self.nom = nom
        self.notes, self.gamme = table[nom]
        self.racine = self.notes[0]

    def pcs(self):
        return {p % 12 for p in self.notes}

    def __repr__(self):
        return self.nom


def grille(prog, n_mesures, mode):
    """liste par mesure de [(temps_debut, temps_fin, Accord)] (temps en noires, 4/4)"""
    if n_mesures < len(prog):   # section courte : on garde le début et on finit sur la cadence de la progression
        prog = prog[: max(n_mesures - 1, 0)] + [prog[-1]] if n_mesures >= 2 else prog[:1]
    out = []
    for k in range(n_mesures):
        sym = prog[k % len(prog)]
        parts = sym.split("-")
        if len(parts) == 1:
            out.append([(0.0, 4.0, Accord(parts[0], mode))])
        else:
            out.append([(0.0, 2.0, Accord(parts[0], mode)), (2.0, 4.0, Accord(parts[1], mode))])
    return out


def accord_a(grid, beat):
    k = int(beat // 4)
    k = min(max(k, 0), len(grid) - 1)
    b = beat - 4 * k
    for (a, z, c) in grid[k]:
        if a <= b < z:
            return c
    return grid[k][-1][2]


def changements(grid):
    """temps (en noires depuis le début de la section) où l'accord change"""
    out = []
    prev = None
    for k, bar in enumerate(grid):
        for (a, z, c) in bar:
            if prev is not None and c.nom != prev:
                out.append(4 * k + a)
            prev = c.nom
    return out


# ---------------------------------------------------------------- hauteurs
def proche(pc_abs, centre):
    """note MIDI de classe pc_abs la plus proche de `centre`"""
    m = centre + ((pc_abs - centre) % 12)
    return m - 12 if m - centre > 6 else m


def notes_accord(tonique, accord, lo, hi):
    return [m for m in range(lo, hi + 1) if (m - tonique) % 12 in accord.pcs()]


def notes_gamme(tonique, accord, lo, hi):
    g = {p % 12 for p in accord.gamme}
    return [m for m in range(lo, hi + 1) if (m - tonique) % 12 in g]


# ---------------------------------------------------------------- rythmes et motifs
CELLULES = {
    "enquete": [[(0, .5), (1, .5), (1.5, .5), (3, 1)], [(.5, .5), (1, .5), (2, .5), (2.5, .5), (3, .5)],
                [(0, .5), (.5, .5), (1, .5), (2, 1), (3.5, .5)], [(0, 1), (1.5, .5), (2, .5), (2.5, 1)]],
    "comique": [[(0, .75), (.75, .25), (1, 1), (2, 1), (3, 1)], [(0, 1), (1, .5), (1.5, .5), (2, 1), (3, 1)],
                [(0, .5), (.5, .5), (1, .5), (1.5, .5), (2, 1), (3, .5), (3.5, .5)], [(0, 1.5), (1.5, .5), (2, .5), (2.5, .5), (3, 1)]],
    "revelation": [[(0, 1.5), (1.5, .5), (2, 2)], [(0, 1), (1, 1), (2, 2)], [(0, 2), (2, 1), (3, 1)], [(0, 3), (3, 1)]],
    "calme": [[(0, 2), (2, 1), (3, 1)], [(0, 3), (3, .5), (3.5, .5)], [(0, 1.5), (1.5, .5), (2, 2)]],
}
CELLULES["chauffard"] = [[(0, .5), (1.5, .5), (2, .5), (3, 1)], [(0.5, .5), (1, .5), (2, .5), (2.5, .5), (3.5, .5)],
                         [(0, .5), (.5, .5), (1.5, 1), (3, .5), (3.5, .5)], [(0, 1), (1.5, .5), (2.5, .5), (3, 1)]]
CELLULES["karma"] = CELLULES["comique"]
CELLULES["regle"] = [[(0, 1), (1, 1), (2, 2)], [(0, 2), (2, 1), (3, 1)], [(0, 1.5), (1.5, .5), (2, 1), (3, 1)]]
CADENCES = [[(0, 2)], [(0, 1), (1, 2)], [(0, .5), (.5, .5), (1, 2)]]
FORMES = {  # contours en degrés de la gamme (le premier pas part de la note d'appui)
    "arche": [0, 1, 1, -1, -1, -1, 1], "montee": [0, 1, 1, 1, -2, 1, 1], "descente": [0, -1, -1, -1, 2, -1, -1],
    "broderie": [0, 1, -1, 0, 2, -1, -1], "saut": [0, 3, -1, -1, -1, 2, -1], "zigzag": [0, 2, -1, 2, -1, -2, 1],
}


class Theme:
    """identité mélodique d'une ambiance pour toute la vidéo (même graine = même thème quand l'ambiance revient)"""

    def __init__(self, ambiance, seed):
        r = np.random.default_rng(graine(seed, ambiance, "theme"))
        cells = CELLULES[ambiance]
        i1 = int(r.integers(len(cells)))
        i2 = (i1 + 1 + int(r.integers(len(cells) - 1))) % len(cells)
        self.c1, self.c2 = cells[i1], cells[i2]
        noms = list(FORMES)
        self.f1 = FORMES["montee"] if ambiance == "revelation" else FORMES[noms[int(r.integers(len(noms)))]]
        self.f2 = [-s for s in self.f1]                       # renversement pour la mesure 3
        self.cad = CADENCES[int(r.integers(len(CADENCES)))]
        self.cad2 = CADENCES[int(r.integers(len(CADENCES)))]
        self.reprise = bool(r.integers(2))                    # levée de deux croches en fin de mesure 4
        self.depart = int(r.choice([0, 2, 4]))                # degré de départ (tonique, tierce, quinte)


def plan_phrase(theme, n_mesures):
    """rythme + contour de toute la mélodie de la section : [(temps, durée, pas, fort?, cadence?)]"""
    out = []
    for k in range(n_mesures):
        pos = k % 8
        b0 = 4 * k
        if pos in (3, 7):
            cad = theme.cad if pos == 3 else theme.cad2
            for j, (o, d) in enumerate(cad):
                out.append((b0 + o, d, -1 if j else 0, True, j == len(cad) - 1))
            if pos == 3 and theme.reprise:
                out.append((b0 + 3, .5, 1, False, False))
                out.append((b0 + 3.5, .5, 1, False, False))
            continue
        cell, forme = (theme.c2, theme.f2) if pos in (2, 6) else (theme.c1, theme.f1)
        if pos == 6:
            forme = [-s for s in forme][::-1]
        for j, (o, d) in enumerate(cell):
            fort = (o % 2 == 0) or d >= 1
            out.append((b0 + o, d, forme[j % len(forme)], fort, False))
    return out


def _saut(iv):
    """pénalité de saut : rien jusqu'à la tierce majeure, puis croissante ; triton et 7e évités"""
    a = abs(iv)
    return 0.35 * max(0, a - 4) + (3.0 if a in (6, 10, 11) or a > 12 else 0.0)


def melodie(theme, grid, tonique, lo, hi, n_beats, chromatique=False, seed=0):
    """réalise la mélodie : [(temps, durée, midi, vel)] ; tonique = MIDI de la tonique de section (n'importe quelle octave)"""
    r = np.random.default_rng(graine(seed, "melodie", lo, hi))
    plan = [p for p in plan_phrase(theme, len(grid)) if p[0] < n_beats - 0.01]
    if not plan:
        return []
    centre = (lo + hi) // 2
    gamme_cle = sorted({p % 12 for c in (accord_a(grid, 0),) for p in c.gamme})
    # cibles dans l'espace des degrés (on rebondit sur les bords de la tessiture)
    t0 = proche(tonique % 12, centre - 3)
    deg = [m for m in range(lo - 12, hi + 13) if (m - tonique) % 12 in gamme_cle]
    idx = int(np.argmin([abs(m - t0) for m in deg])) + theme.depart
    cibles = []
    for (b, d, pas, fort, cad) in plan:
        nxt = idx + pas
        if not (0 <= nxt < len(deg)) or deg[nxt] > hi - 1 or deg[nxt] < lo + 1:
            nxt = idx - pas
        idx = min(max(nxt, 0), len(deg) - 1)
        cibles.append(deg[idx])
    hauteurs = [None] * len(plan)
    prev = None
    # passe 1 : temps forts et cadences = notes de l'accord
    for i, (b, d, pas, fort, cad) in enumerate(plan):
        if not (fort or cad or i == len(plan) - 1):
            continue
        c = accord_a(grid, b)
        cands = notes_accord(tonique, c, lo, hi)
        if cad:
            k = int(b // 4) % 8
            if c.racine == 0:                        # sur la tonique : fondamentale en fin de période, tierce sinon
                pref = {0} if k == 7 else {c.notes[1] % 12, 0}
                cands = [m for m in cands if (m - tonique) % 12 in pref] or cands
        pas = plan[i][2]
        sc = [abs(m - cibles[i]) + (_saut(m - prev) + (2.0 if (m == prev and pas != 0) else 0.0)
                                    + (1.0 if pas * (m - prev) < 0 else 0.0) if prev is not None else 0.0) for m in cands]
        hauteurs[i] = cands[int(np.argmin(sc))]
        prev = hauteurs[i]
    # passe 2 (à rebours) : temps faibles, résolus par degré conjoint sur la note suivante
    for i in range(len(plan) - 1, -1, -1):
        if hauteurs[i] is not None:
            continue
        b = plan[i][0]
        c = accord_a(grid, b)
        q = hauteurs[i + 1]
        cands = [(m, 0.0) for m in notes_accord(tonique, c, lo, hi)]
        cands += [(m, 0.5) for m in notes_gamme(tonique, c, lo, hi) if 1 <= abs(m - q) <= 2 and (m - tonique) % 12 not in c.pcs()]
        if chromatique and lo <= q - 1 and (q - 1 - tonique) % 12 not in {p % 12 for p in c.gamme}:
            cands.append((q - 1, 0.3 + 1.2 * r.uniform()))
        sc = [abs(m - cibles[i]) + w + (2.5 if m == q and plan[i + 1][2] != 0 else 0) for m, w in cands]
        hauteurs[i] = cands[int(np.argmin(sc))][0]
    # durées : on ne tient pas une note à travers un changement d'accord si elle n'appartient pas au nouvel accord
    chg = changements(grid)
    out = []
    for i, (b, d, pas, fort, cad) in enumerate(plan):
        m = hauteurs[i]
        d = min(d, n_beats - b)
        for cb in chg:
            if b < cb < b + d and (m - tonique) % 12 not in accord_a(grid, cb).pcs():
                d = cb - b
        vel = (0.82 if b % 4 == 0 else 0.74 if fort else 0.62) * r.uniform(0.94, 1.04)
        out.append((b, d, m, vel))
    return out


def verifier_melodie(notes, grid, tonique):
    """contrôle : (nb de notes, nb hors accord, nb hors accord mal résolues, nb hors accord sur temps fort)"""
    hors, mal, fort = 0, 0, 0
    for i, (b, d, m, v) in enumerate(notes):
        c = accord_a(grid, b)
        if (m - tonique) % 12 in c.pcs():
            continue
        hors += 1
        if b % 2 == 0 or d >= 1:
            fort += 1
        if i + 1 >= len(notes) or not (1 <= abs(notes[i + 1][2] - m) <= 2):
            mal += 1
    return len(notes), hors, mal, fort
