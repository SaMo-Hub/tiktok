# Arrangements des ambiances du compositeur « Karma au volant ».
# Une section = une ambiance jouée de t0 à t1 dans la tonalité de la section, en 4/4, sur une grille d'accords tirée
# de theorie.PROGRESSIONS. Chaque instrument a sa piste ; les pistes sont équilibrées entre elles (cibles en LU),
# passent dans une même salle (réverbération synthétique), puis la section est normalisée à REF LUFS.
#
# enquete    : basse pizzicato qui marche sur la pointe des pieds, accords pizz sur les contretemps, balais,
#              mélodie de vibraphone piquée avec approches chromatiques, léger swing (mineur)
# comique    : tuba oom-pah (fondamentale / quinte), cuivres sur les contretemps, mélodie sifflée doublée au
#              glockenspiel (fifre la 2e fois), caisse claire légère, petite montée du tuba entre les phrases (majeur)
# tension    : nappe grave, pulsation de croches en pédale de tonique qui enfle, timbales, motif de demi-ton au
#              vibraphone, roulement de timbales et cymbale à l'envers en fin de section (mineur)
# revelation : nappe lumineuse qui enfle, arpèges montants de glockenspiel, mélodie de cor doublée au vibraphone,
#              tuba doux, roulement et cymbale à l'envers vers la suite (majeur)
# calme      : nappe chaude, basse pizz en blanches, mélodie de vibraphone qui résonne, boîte à musique (majeur)
# final      : levée de glockenspiel, accord de tonique percuté (cuivres, timbale, cymbale) qui résonne (majeur)
# --- ambiances propres à la chaîne (route, chauffard, karma, règle du Code)
# chauffard  : groove funk qui roule sur la route, sûr de lui : basse funk en doubles croches syncopées, charleston,
#              caisse claire sur les temps 2 et 4, coups d'orgue sur les contretemps, riffs de cuivres, mélodie
#              d'orgue ou de cor ; plus la section avance, plus la basse remplit (mineur)
# karma      : marche moqueuse de « tout s'effondre » : tuba oom-pah, cuivres, mélodie de fifre doublée au
#              glockenspiel, caisse claire, et un cuivre qui tombe (« wah-wah-waaah ») en fin de phrase (majeur)
# regle      : posé et net, le moment « ce que dit la loi » : orgue doux, basse pizz en blanches, tic régulier de
#              bloc de bois comme une horloge (les « deux secondes »), mélodie de vibraphone, scintillement de
#              glockenspiel sur chaque chiffre fort (majeur)
import numpy as np
from dsp import SR, ns, tt, rng, pan, place, dbg, integrated, convolve_st, fades, hp
import instruments as I
import theorie as T

F = I.m2f
PRE, POST = 1.5, 3.5
REF = -20.0

ENVOIS = {"basse": 0.10, "pizz": 0.16, "melodie": 0.22, "glock": 0.24, "balais": 0.10, "tuba": 0.10, "pah": 0.16,
          "caisse": 0.12, "cymbale": 0.18, "triangle": 0.25, "nappe": 0.20, "pulsation": 0.10, "timbales": 0.18,
          "motif": 0.30, "souffle": 0.10, "cor": 0.20, "vibes": 0.28, "arpege": 0.25, "boite": 0.30, "stab": 0.16,
          "bloc": 0.12, "sifflet": 0.06, "funk": 0.06, "hat": 0.08, "orgue": 0.20, "riff": 0.14, "chute": 0.16,
          "tic": 0.10}

CIBLES = {  # équilibre interne de chaque ambiance (LU relatifs, mesurés sur la partie active de chaque piste)
    "enquete": {"basse": -1.0, "pizz": -7.0, "melodie": 0.0, "glock": -9.0, "balais": -10.0, "bloc": -13.0},
    "comique": {"tuba": -1.5, "pah": -6.5, "melodie": 0.0, "sifflet": 0.0, "glock": -7.0, "caisse": -11.0,
                "cymbale": -13.0, "triangle": -15.0},
    "tension": {"nappe": -1.5, "pulsation": -3.0, "timbales": -4.5, "motif": -2.5, "glock": -12.0, "souffle": -9.0},
    "revelation": {"nappe": -2.0, "arpege": -4.0, "cor": 0.0, "vibes": -8.0, "tuba": -6.0, "timbales": -8.0,
                   "souffle": -9.0, "triangle": -15.0},
    "calme": {"nappe": -3.0, "melodie": 0.0, "basse": -5.0, "boite": -9.0},
    "chauffard": {"funk": -1.0, "chuck": -8.0, "hat": -13.0, "caisse": -9.0, "orgue": -6.0, "riff": -7.0,
                  "melodie": 0.0, "glock": -12.0},
    "karma": {"sifflet": 0.0, "tuba": -1.5, "pah": -6.5, "melodie": 0.0, "glock": -7.0, "caisse": -10.0, "cymbale": -12.0,
              "chute": -4.0, "triangle": -15.0, "timbales": -9.0},
    "regle": {"orgue": -2.0, "basse": -4.0, "tic": -10.0, "melodie": 0.0, "glock": -8.0, "nappe": -6.0},
    "final": {"stab": -1.0, "tuba": -4.0, "nappe": -5.0, "glock": -6.0, "vibes": -4.0, "timbales": -5.0,
              "cymbale": -11.0, "triangle": -14.0},
}
SWING = {"enquete": 0.6, "chauffard": 0.56}
_IR = {}


def salle():
    if "h" not in _IR:
        from dsp import make_ir
        _IR["h"] = make_ir(1.3, 7, pre=0.015, hf=1.4)
    return _IR["h"]


class Section:
    """une section rendue dans son propre tampon local [t0 - PRE, t1 + POST]"""

    def __init__(self, amb, t0, t1, tempo, pc, mode, seed, idx=0, prog=None, melodie=True, instrument=None,
                 swing=None, suivante=None):
        self.amb, self.t0, self.t1, self.tempo = amb, t0, t1, tempo
        self.pc, self.mode, self.seed, self.idx = pc, mode, seed, idx
        self.bs = 60.0 / tempo
        self.n_beats = max(1, int(round((t1 - t0) / self.bs)))
        self.n_bars = int(np.ceil(self.n_beats / 4))
        self.swing = SWING.get(amb, 0.5) if swing is None else swing
        self.joue_melodie, self.instrument, self.suivante = melodie, instrument, suivante
        self.o = t0 - PRE
        self.n = ns(t1 - t0 + PRE + POST)
        self.tr, self.notes_melodie, self.cues = {}, [], []
        self.R = rng(T.graine(seed, amb, idx, "section"))
        progs = T.PROGRESSIONS.get(amb, T.PROGRESSIONS["calme"])
        if isinstance(prog, list):
            self.prog = prog
        else:
            k = prog if isinstance(prog, int) else int(rng(T.graine(seed, amb, "prog")).integers(len(progs)))
            self.prog = progs[k % len(progs)]
        self.grid = T.grille(self.prog, self.n_bars, mode)

    # ---- temps et hauteurs
    def t(self, beat):
        fl = np.floor(beat)
        fr = beat - fl
        if self.swing != 0.5:
            fr = fr / 0.5 * self.swing if fr <= 0.5 else self.swing + (fr - 0.5) / 0.5 * (1 - self.swing)
        return self.t0 + (fl + fr) * self.bs

    def h(self, s=0.004):
        return float(self.R.normal(0, s))

    def r(self):
        return rng(int(self.R.integers(1 << 30)))

    def note(self, rel_pc, centre):
        return T.proche((self.pc + rel_pc) % 12, centre)

    def accord(self, beat):
        return T.accord_a(self.grid, beat)

    def voicing(self, c, centre, n=3, basse=False):
        """accord en position serrée autour de `centre` (fondamentale à la basse si basse=True)"""
        ms = sorted(self.note(p, centre) for p in c.notes[:n])
        if basse:
            ms = [self.note(c.racine, centre - 12)] + ms
        return sorted(set(ms))

    def add(self, name, x, t, p=0.0, g=1.0):
        if name not in self.tr:
            self.tr[name] = np.zeros((2, self.n))
        place(self.tr[name], pan(x, p) if np.ndim(x) == 1 else x, t - self.o, g)

    def cue(self, beat, txt):
        self.cues.append((self.t(beat), txt))

    # ---- rendu
    def rendu(self):
        cibles = CIBLES[self.amb]
        dry = np.zeros((2, self.n))
        wet = np.zeros((2, self.n))
        for k, x in self.tr.items():
            L = integrated(x)
            if not np.isfinite(L):
                continue
            g = dbg(REF + cibles.get(k, -6.0) - L)
            dry += x * g
            wet += ENVOIS.get(k, 0.15) * x * g
        out = dry + 0.7 * convolve_st(wet.mean(0), salle())
        out = hp(out, 32, 2)
        L = integrated(out)
        if np.isfinite(L):
            out *= dbg(REF - L)
        return out


# ================================================================ ambiances
def _melodie(S, lo, hi, chromatique=False):
    if not S.joue_melodie:
        return []
    th = T.Theme(S.amb, S.seed)
    notes = T.melodie(th, S.grid, 60 + S.pc, lo, hi, S.n_beats, chromatique, seed=T.graine(S.seed, S.amb, S.idx))
    S.notes_melodie = notes
    return notes


def enquete(S):
    nb = S.n_beats
    approche = {}
    for k in range(S.n_bars):
        for beat in range(4):
            b = 4 * k + beat
            if b >= nb:
                break
            c = S.accord(b)
            R = S.note(c.racine, 43)
            if beat == 0:
                m = R
            elif beat == 1:
                m = S.note(c.notes[2], R - 5)
            elif beat == 2:
                m = R + 12 if R + 12 <= 55 else R
            else:
                nxt = S.accord(b + 1) if b + 1 < nb else c
                m = (S.note(nxt.racine, 43) - 1) if nxt.racine != c.racine else S.note(c.notes[2], R + 7)
                approche[k] = (m - 60 - S.pc) % 12 not in c.pcs()
            if k % 2 == 1 and beat == 1:
                continue                                   # une mesure sur deux : silence sur le 2e temps
            S.add("basse", I.pluck(F(m), 0.85 if beat == 0 else 0.7, S.r(), dur=0.42 * S.bs + 0.08, bright=0.4),
                  S.t(b) + S.h(), -0.05)
        # accords pizz sur les contretemps ; si la basse fait une approche chromatique au 4e temps, l'accord
        # passe sur le contretemps du 3e (pas de frottement fa / fa# entre la basse et l'accord)
        for off in (1.5, 2.5 if approche.get(k) else 3.5):
            b = 4 * k + off
            if b >= nb:
                continue
            for j, m in enumerate(S.voicing(S.accord(b), 62)):
                S.add("pizz", I.pluck(F(m), 0.4, S.r(), dur=0.22, bright=0.65), S.t(b) + 0.006 * j + S.h(), 0.3 - 0.15 * j)
        for beat in range(4):
            b = 4 * k + beat
            if b >= nb:
                break
            if beat in (0, 2):
                S.add("balais", I.brush(0.5, S.r(), dur=S.bs, swish=True), S.t(b) - 0.04, 0.1)
            else:
                S.add("balais", I.brush(0.45, S.r()), S.t(b) + S.h(), 0.15)
            if beat == 3:
                S.add("balais", I.brush(0.25, S.r()), S.t(b + 0.5) + S.h(), 0.2)
        if k % 2 == 1 and 4 * k + 3.5 < nb:
            S.add("bloc", I.woodblock(F(S.note(7, 84)), 0.5, S.r()), S.t(4 * k + 3.5), 0.35)
    for (b, d, m, v) in _melodie(S, 62, 81, chromatique=True):
        phrase = int(b // 32)
        damp = max(0.12, d * S.bs * 0.8)
        S.add("melodie", I.vibes(F(m), v * 0.8, S.r(), dur=damp + 0.6, damp=damp, trem_depth=0.12), S.t(b) + S.h(), -0.2)
        if phrase % 2 == 1:
            S.add("glock", I.glock(F(m + 12), v * 0.45, S.r(), dur=1.0), S.t(b) + S.h(), 0.3)
    S.cue(0, f"enquête ({T.nom_tonalite(S.pc, S.mode)}, swing {S.swing:.2f}) : basse pizz, accords pizz sur les contretemps, balais, vibraphone piqué")


def comique(S):
    nb = S.n_beats
    for k in range(S.n_bars):
        for beat in range(4):
            b = 4 * k + beat
            if b >= nb:
                break
            c = S.accord(b)
            if beat in (0, 2):
                R = S.note(c.racine, 40)
                m = R if beat == 0 else S.note(c.notes[2], R + 5)
                S.add("tuba", I.brass(F(m), 0.3 * S.bs / 0.5, 0.75 if beat == 0 else 0.66, S.r(), "tuba"), S.t(b) + S.h(), -0.1)
            else:
                vo = [S.note(p, 58) for p in (c.notes[1], c.notes[2], c.notes[3] if len(c.notes) > 3 else c.racine)]
                for j, m in enumerate(sorted(vo)):
                    S.add("pah", I.brass(F(m), 0.14, 0.4, S.r(), "horn", scoop=-12), S.t(b) + 0.004 * j + S.h(), 0.32 - 0.12 * j)
                S.add("caisse", I.snare(0.28, S.r()), S.t(b) + S.h(), 0.05)
        # petite montée du tuba vers l'accord suivant, une mesure sur deux
        b3 = 4 * k + 3
        if k % 2 == 1 and b3 + 1 < nb and S.accord(b3 + 1).racine != S.accord(b3).racine:
            c, nxt = S.accord(b3), S.accord(b3 + 1)
            cible = S.note(nxt.racine, 40)
            gam = T.notes_gamme(60 + S.pc, c, cible - 5, cible - 1)
            for j, m in enumerate(gam[-2:]):
                S.add("tuba", I.brass(F(m), 0.13, 0.55, S.r(), "tuba", scoop=-30), S.t(b3 + 0.5 * j + 0.0) + S.h(), -0.1)
        if k % 8 == 7 and 4 * k + 4 <= nb:
            for j in range(8):
                b = 4 * k + 2 + j * 0.25
                S.add("caisse", I.snare(0.25 + 0.06 * j, S.r(), buzz=False), S.t(b) + S.h(0.002), 0.05)
        if k % 8 == 0:
            S.add("cymbale", I.cymbal(0.35, S.r(), dur=1.8), S.t(4 * k), 0.0)
        if k % 8 == 4:
            S.add("triangle", I.triangle(0.4, S.r()), S.t(4 * k), 0.35)
    notes = _melodie(S, 74, 91)
    phrases = {}
    for n in notes:
        phrases.setdefault(int(n[0] // 32), []).append(n)
    for p, ns_ in phrases.items():
        inst = S.instrument or ("sifflet" if p % 2 == 0 else "fifre")
        if inst == "sifflet":
            r = S.r()
            ev = [(S.t(b) - S.t0, d * S.bs, m, v) for (b, d, m, v) in ns_]
            t0, y = I.whistle(ev, r, vib_depth=14.0)
            S.add("sifflet", y, S.t0 + t0, 0.0)
        else:
            for (b, d, m, v) in ns_:
                S.add("melodie", I.fife(F(m), d * S.bs * 0.9, v * 0.8, S.r()), S.t(b) + S.h(), 0.15)
        for (b, d, m, v) in ns_:
            S.add("glock", I.glock(F(m + 12 if m + 12 <= 100 else m), v * 0.5, S.r(), dur=1.2), S.t(b) + S.h(), -0.3)
    S.cue(0, f"comique ({T.nom_tonalite(S.pc, S.mode)}) : tuba oom-pah, cuivres sur les contretemps, sifflement + glockenspiel")


def tension(S):
    nb = S.n_beats
    pedale = {"i", "bII", "viio7", "iio"}
    for k in range(S.n_bars):
        u = k / max(S.n_bars - 1, 1)
        for e in range(8):
            b = 4 * k + 0.5 * e
            if b >= nb:
                break
            c = S.accord(b)
            m = S.note(0 if c.nom in pedale else c.racine, 40)
            v = (0.4 + 0.35 * u) * (1.25 if e == 0 else 1.0 if e % 2 == 0 else 0.8)
            S.add("pulsation", I.pluck(F(m), v, S.r(), dur=0.24, bright=0.55), S.t(b) + S.h(0.003), -0.05)
    # nappe : un accord par changement d'harmonie
    segs = []
    for k, bar in enumerate(S.grid):
        for (a, z, c) in bar:
            b0, b1 = 4 * k + a, min(4 * k + z, nb)
            if b0 >= nb:
                continue
            if segs and segs[-1][2].nom == c.nom:
                segs[-1][1] = b1
            else:
                segs.append([b0, b1, c])
    for (b0, b1, c) in segs:
        u = b0 / max(nb, 1)
        ms = [S.note(c.racine if c.nom not in pedale else 0, 45)] + [S.note(p, 58) for p in c.notes[:3]]
        S.add("nappe", I.pad([F(m) for m in ms], (b1 - b0) * S.bs, 0.45 + 0.25 * u, S.r(), att=0.5, rel=0.8, warm=1000),
              S.t(b0), 0.0)
    for k in range(0, S.n_bars, 2):
        if 4 * k < nb:
            S.add("timbales", I.timpani(F(S.note(0, 45)), 0.75, S.r()), S.t(4 * k), -0.1)
    for b in range(nb):
        S.add("glock", I.glock(F(S.note(7, 88)), 0.25 if b % 4 else 0.35, S.r(), dur=0.5), S.t(b) + S.h(0.002), 0.3)
    for k in range(0, S.n_bars, 2):
        b = 4 * k
        if b + 4 > nb:
            break
        c = S.accord(b)
        a = S.note(c.notes[2], 76)
        gam = {p % 12 for p in c.gamme}
        nb_ = a + 1 if (a + 1 - 60 - S.pc) % 12 in gam else a - 1
        for (o, d, m) in [(0, 1.5, a), (2, 1, nb_), (3, 1, a)]:
            S.add("motif", I.vibes(F(m), 0.45, S.r(), dur=d * S.bs + 1.0, trem=4.0, trem_depth=0.3), S.t(b + o), 0.25)
    if S.n_beats >= 8:
        _roulement_timbales(S, max(0, nb - 2), nb, S.note(0, 45))
        if S.suivante not in (None, "silence"):
            d = min(2 * S.bs, 1.6)
            S.add("souffle", I.cymbal_swell(d, 0.6, S.r()), S.t(nb) - d, 0.0)
    S.cue(0, f"tension ({T.nom_tonalite(S.pc, S.mode)}) : nappe grave, pulsation de croches en pédale, timbales, motif de demi-ton")


def _roulement_timbales(S, b0, b1, m, v0=0.15, v1=0.7, rate=14.0):
    ta, tz = S.t(b0), S.t(b1)
    n = int((tz - ta) * rate)
    for j in range(n):
        u = j / max(n - 1, 1)
        S.add("timbales", I.timpani(F(m), (v0 + (v1 - v0) * u ** 1.5) * S.R.uniform(0.9, 1.05), S.r(), dur=0.7),
              ta + j / rate + S.h(0.002), -0.1)


def revelation(S):
    nb = S.n_beats
    for k, bar in enumerate(S.grid):
        for (a, z, c) in bar:
            b0, b1 = 4 * k + a, min(4 * k + z, nb)
            if b0 >= nb:
                continue
            u = b0 / max(nb, 1)
            ms = sorted({S.note(p, 64) for p in c.notes[:3]} | {S.note(c.racine, 52)})
            S.add("nappe", I.pad([F(m) for m in ms], (b1 - b0) * S.bs, 0.35 + 0.3 * u, S.r(), att=0.35, rel=0.7, warm=1500),
                  S.t(b0), 0.0)
            R = S.note(c.racine, 40)
            S.add("tuba", I.brass(F(R), min(2, b1 - b0) * S.bs * 0.9, 0.5, S.r(), "soft", scoop=-8), S.t(b0) + 0.02, -0.1)
            if b1 - b0 >= 4 and b0 + 2 < nb:
                S.add("tuba", I.brass(F(S.note(c.notes[2], R + 5)), 2 * S.bs * 0.9, 0.45, S.r(), "soft", scoop=-8),
                      S.t(b0 + 2) + 0.02, -0.1)
        # arpège montant de glockenspiel (croches)
        for j in range(8):
            b = 4 * k + 0.5 * j
            if b >= nb:
                break
            c = S.accord(b)
            base = S.note(c.racine, 79 + min(k, 4))
            asc = [m for m in range(base, base + 30) if (m - 60 - S.pc) % 12 in c.pcs()]
            u = b / max(nb, 1)
            S.add("arpege", I.glock(F(asc[j % len(asc)]), 0.3 + 0.3 * u, S.r(), dur=1.0), S.t(b) + S.h(), -0.3 + 0.08 * j)
        if k % 2 == 0:
            S.add("triangle", I.triangle(0.3, S.r()), S.t(4 * k), 0.35)
    for (b, d, m, v) in _melodie(S, 62, 79):
        S.add("cor", I.brass(F(m), d * S.bs * 0.95, 0.5 + 0.3 * v, S.r(), "horn", scoop=-10, rel=0.12), S.t(b) + S.h(), 0.1)
        S.add("vibes", I.vibes(F(m + 12), v * 0.5, S.r(), dur=d * S.bs + 0.8), S.t(b) + S.h(), -0.2)
    S.add("timbales", I.timpani(F(S.note(0, 45)), 0.6, S.r()), S.t(0), -0.1)
    if nb >= 8:
        _roulement_timbales(S, nb - 2, nb, S.note(7, 45), 0.1, 0.55)
        if S.suivante not in (None, "silence"):
            d = min(2 * S.bs, 1.6)
            S.add("souffle", I.cymbal_swell(d, 0.6, S.r()), S.t(nb) - d, 0.0)
    S.cue(0, f"révélation ({T.nom_tonalite(S.pc, S.mode)}) : nappe lumineuse qui enfle, arpèges de glockenspiel, mélodie de cor")


def calme(S):
    nb = S.n_beats
    for k, bar in enumerate(S.grid):
        for (a, z, c) in bar:
            b0, b1 = 4 * k + a, min(4 * k + z, nb)
            if b0 >= nb:
                continue
            ms = sorted({S.note(p, 60) for p in c.notes[:3]})
            S.add("nappe", I.pad([F(m) for m in ms], (b1 - b0) * S.bs, 0.4, S.r(), att=0.6, rel=0.9, warm=800), S.t(b0), 0.0)
            R = S.note(c.racine, 43)
            S.add("basse", I.pluck(F(R), 0.6, S.r(), dur=1.4 * S.bs, bright=0.3), S.t(b0) + S.h(), -0.05)
            if b1 - b0 >= 4 and b0 + 2 < nb:
                S.add("basse", I.pluck(F(S.note(c.notes[2], R + 5)), 0.5, S.r(), dur=1.4 * S.bs, bright=0.3), S.t(b0 + 2) + S.h(), -0.05)
        if k % 2 == 1 and 4 * k < nb:
            c = S.accord(4 * k)
            S.add("boite", I.musicbox(F(S.note(c.notes[1], 88)), 0.5, S.r()), S.t(4 * k), 0.3)
    for (b, d, m, v) in _melodie(S, 67, 84):
        S.add("melodie", I.vibes(F(m), v * 0.75, S.r(), dur=max(1.2, d * S.bs + 0.8), trem_depth=0.2), S.t(b) + S.h(), -0.15)
    S.cue(0, f"calme ({T.nom_tonalite(S.pc, S.mode)}) : nappe chaude, basse pizz, vibraphone")


def final(S):
    c = T.Accord("I", "majeur")
    # levée : quatre doubles croches de glockenspiel (5-6-7-8) juste avant l'accord (pas si la musique est coupée)
    coupe = any(S.t0 - S.bs - 0.01 < ts < S.t0 for (ts, tr) in getattr(S, "stops", []))
    for j, rel in enumerate([] if coupe else [7, 9, 11, 12]):
        S.add("glock", I.glock(F(S.note(0, 84) - 12 + rel if rel < 12 else S.note(0, 84)), 0.45 + 0.08 * j, S.r(), dur=0.8),
              S.t0 - S.bs + j * S.bs / 4, -0.3)
    ms = [S.note(0, 46), S.note(7, 55), S.note(0, 60), S.note(4, 64), S.note(7, 67), S.note(0, 72)]
    for m in sorted(set(ms)):
        S.add("stab", I.brass(F(m), 0.32, 0.78, S.r(), "stab", scoop=-14), S.t0, (m - 60) / 30)
    S.add("tuba", I.brass(F(S.note(0, 36)), 0.5, 0.8, S.r(), "tuba"), S.t0, -0.1)
    S.add("timbales", I.timpani(F(S.note(0, 45)), 0.85, S.r()), S.t0, -0.1)
    S.add("cymbale", I.cymbal(0.45, S.r(), dur=2.6), S.t0, 0.0)
    S.add("triangle", I.triangle(0.4, S.r(), dur=2.0), S.t0 + 0.01, 0.35)
    S.add("glock", I.glock(F(S.note(0, 96)), 0.6, S.r(), dur=2.0), S.t0, -0.3)
    dur = max(1.0, S.t1 - S.t0)
    S.add("nappe", I.pad([F(m) for m in sorted({S.note(p, 64) for p in c.notes} | {S.note(0, 48)})], dur, 0.45, S.r(),
                         att=0.08, rel=1.2, warm=1000), S.t0, 0.0)
    for j, rel in enumerate([0, 4, 7, 12]):
        m = S.note(0, 70) + rel
        S.add("vibes", I.vibes(F(m), 0.55, S.r(), dur=min(4.0, dur + 1.0), trem_depth=0.25), S.t0 + 0.06 + 0.07 * j, -0.2 + 0.15 * j)
    S.cue(0, f"final ({T.nom_tonalite(S.pc, S.mode)}) : levée de glockenspiel, accord de tonique percuté qui résonne")


def chauffard(S):
    """groove funk : 16 doubles croches par mesure, riff de basse qui tourne sur la grille d'accords"""
    nb = S.n_beats
    riffs = [[0, 3, 6, 10, 12, 14], [0, 2, 6, 7, 10, 13], [0, 3, 4, 8, 11, 14]]
    riff = riffs[int(S.R.integers(len(riffs)))]
    for k in range(S.n_bars):
        u = k / max(S.n_bars - 1, 1)
        for sx in range(16):
            b = 4 * k + sx * 0.25
            if b >= nb:
                break
            c = S.accord(b)
            R = S.note(c.racine, 38)
            plein = sx in riff or (u > 0.5 and sx % 4 == 2)
            if plein:
                m = R if sx in (0, 6, 12) else (R + 12 if sx in (3, 10) else S.note(c.notes[2], R + 5))
                S.add("funk", I.funkbass(F(m), 0.9 if sx == 0 else 0.7, S.r(), dur=0.12 * S.bs / 0.5 + 0.05), S.t(b) + S.h(0.002), -0.05)
            elif sx % 2 == 1 and u > 0.25:
                S.add("funk", I.funkbass(F(R), 0.4, S.r(), dur=0.06, ghost=True), S.t(b) + S.h(0.002), -0.05)
            # charleston : croches, ouvert sur le « et » du 4
            if sx % 2 == 0:
                ouvert = sx == 14
                S.add("hat", I.hat((0.55 if sx % 4 == 0 else 0.35) * (1 + 0.25 * u), S.r(), open_=ouvert), S.t(b) + S.h(0.002), 0.25)
        for beat in (1, 3):                                   # caisse claire sur 2 et 4
            b = 4 * k + beat
            if b < nb:
                S.add("caisse", I.snare(0.55 + 0.15 * u, S.r(), dur=0.2), S.t(b) + S.h(0.002), 0.05)
        # coups d'orgue sur les contretemps (et du 2, et du 4), accord en position serrée
        for off in (1.5, 3.5):
            b = 4 * k + off
            if b >= nb:
                continue
            ms = S.voicing(S.accord(b), 60, n=3)
            S.add("orgue", I.organ([F(m) for m in ms], 0.2 * S.bs / 0.5, 0.55, S.r(), att=0.006, rel=0.05), S.t(b) + S.h(0.002), 0.2)
        # riff de cuivres une mesure sur quatre, sur la tierce et la quinte, façon « poum-pa-pam »
        if k % 4 == 3 and 4 * k + 3.5 <= nb:
            c = S.accord(4 * k + 3)
            for off, rel in ((2.5, 7), (3.0, 7), (3.5, 10)):
                m = S.note(rel if rel in (7, 10) else c.racine, 64)
                S.add("riff", I.brass(F(m), 0.17, 0.7, S.r(), "stab", scoop=-14), S.t(4 * k + off) + S.h(0.002), -0.2)
    # petite guitare étouffée (« chuck ») sur les contretemps, à la place des pizz
    for k in range(S.n_bars):
        for off in (0.5, 1.5, 2.5, 3.5):
            b = 4 * k + off
            if b >= nb:
                continue
            for j, m in enumerate(S.voicing(S.accord(b), 66)):
                S.add("chuck", I.pluck(F(m), 0.32, S.r(), dur=0.07, bright=0.9), S.t(b) + 0.004 * j + S.h(0.002), 0.35 - 0.15 * j)
    for (b, d, m, v) in _melodie(S, 62, 79, chromatique=True):
        if (b // 32) % 2 == 0:
            S.add("melodie", I.organ([F(m)], d * S.bs * 0.9, v * 0.9, S.r(), leslie=6.8), S.t(b) + S.h(), -0.15)
        else:
            S.add("melodie", I.brass(F(m), d * S.bs * 0.85, 0.5 + 0.3 * v, S.r(), "horn", scoop=-10, rel=0.1), S.t(b) + S.h(), 0.1)
        if d >= 1:
            S.add("glock", I.glock(F(m + 12), v * 0.4, S.r(), dur=0.8), S.t(b) + S.h(), 0.3)
    if nb >= 8 and S.suivante not in (None, "silence"):
        _roulement_timbales(S, max(0, nb - 1), nb, S.note(0, 45), 0.1, 0.5)
    S.cue(0, f"chauffard ({T.nom_tonalite(S.pc, S.mode)}) : basse funk, charleston, caisse claire, coups d'orgue, riffs de cuivres")


def karma(S):
    """marche moqueuse : comique() + cuivre qui tombe en fin de phrase et timbale sur les accords de fin"""
    comique(S)
    nb = S.n_beats
    for k in range(S.n_bars):
        if k % 4 == 3 and 4 * k + 3 < nb:                          # « wah-wah-waaah » : trois cuivres qui descendent
            c = S.accord(4 * k + 2)
            h = S.note(c.notes[2], 60)
            for j, (off, d, dm) in enumerate(((2.0, 0.5, 0), (2.5, 0.5, -1), (3.0, 1.0, -3))):
                S.add("chute", I.brass(F(h + dm), d * S.bs * 0.9, 0.62, S.r(), "horn", scoop=-18, fall=0.0 if j < 2 else 2.0),
                      S.t(4 * k + off) + S.h(), 0.15)
        if k % 4 == 0 and 4 * k < nb:
            S.add("timbales", I.timpani(F(S.note(0, 45)), 0.55, S.r()), S.t(4 * k), -0.1)
    S.cue(0, f"karma ({T.nom_tonalite(S.pc, S.mode)}) : marche moqueuse, tuba oom-pah, fifre, cuivre qui tombe")


def regle(S):
    """la règle : orgue doux, basse en blanches, tic d'horloge, vibraphone, glockenspiel"""
    nb = S.n_beats
    for k, bar in enumerate(S.grid):
        for (a, z, c) in bar:
            b0, b1 = 4 * k + a, min(4 * k + z, nb)
            if b0 >= nb:
                continue
            ms = sorted({S.note(p, 60) for p in c.notes[:3]})
            S.add("orgue", I.organ([F(m) for m in ms], (b1 - b0) * S.bs * 0.97, 0.45, S.r(), att=0.05, rel=0.25, leslie=5.2, perc=False),
                  S.t(b0), 0.0)
            S.add("nappe", I.pad([F(m) for m in ms], (b1 - b0) * S.bs, 0.3, S.r(), att=0.5, rel=0.8, warm=900), S.t(b0), 0.0)
            R = S.note(c.racine, 41)
            S.add("basse", I.pluck(F(R), 0.7, S.r(), dur=1.6 * S.bs, bright=0.35), S.t(b0) + S.h(), -0.05)
            if b1 - b0 >= 4 and b0 + 2 < nb:
                S.add("basse", I.pluck(F(S.note(c.notes[2], R + 5)), 0.55, S.r(), dur=1.4 * S.bs, bright=0.3), S.t(b0 + 2) + S.h(), -0.05)
        for beat in range(4):                                     # le tic : un bloc de bois par temps, accent sur le 1
            b = 4 * k + beat
            if b < nb:
                S.add("tic", I.woodblock(F(S.note(7, 90)) if beat == 0 else F(S.note(0, 84)), 0.5 if beat == 0 else 0.3, S.r()),
                      S.t(b), 0.3)
        if k % 2 == 1 and 4 * k < nb:
            c = S.accord(4 * k)
            S.add("glock", I.glock(F(S.note(c.notes[1], 88)), 0.45, S.r(), dur=1.4), S.t(4 * k + 2), 0.3)
    for (b, d, m, v) in _melodie(S, 64, 81):
        S.add("melodie", I.vibes(F(m), v * 0.8, S.r(), dur=max(1.0, d * S.bs + 0.8), trem_depth=0.18), S.t(b) + S.h(), -0.15)
    S.cue(0, f"règle ({T.nom_tonalite(S.pc, S.mode)}) : orgue doux, basse en blanches, tic de bloc de bois, vibraphone")


AMBIANCES = {"enquete": enquete, "comique": comique, "tension": tension, "revelation": revelation, "calme": calme, "final": final,
              "chauffard": chauffard, "karma": karma, "regle": regle}


# ================================================================ événements musicaux
def stab(t, pc, accord, r, force=1.0):
    """accord percuté (cuivres + timbale + petite cymbale), tampon stéréo, départ à t - 0.0"""
    n = ns(3.0)
    out = np.zeros((2, n))
    notes = sorted(set([T.proche((pc + accord.racine) % 12, 41)] + [T.proche((pc + p) % 12, c) for p, c in
                                                                      zip(accord.notes[:3] + [accord.racine], (58, 62, 66, 70))]))
    for m in notes:
        place(out, pan(I.brass(F(m), 0.22, 0.8 * force, rng(int(r.integers(1 << 30))), "stab", scoop=-12), (m - 58) / 30), 0.0)
    place(out, pan(I.timpani(F(T.proche((pc + accord.racine) % 12, 45)), 0.8 * force, rng(int(r.integers(1 << 30)))), -0.1), 0.0, 0.8)
    place(out, I.cymbal(0.3 * force, rng(int(r.integers(1 << 30))), dur=1.5), 0.0, 0.5)
    return out


def montee(dur, pc, mode, r, accent=False):
    """roulement de caisse claire + timbales + cymbale à l'envers + gamme de glockenspiel qui monte, crête à `dur`"""
    n = ns(dur + 2.5)
    out = np.zeros((2, n))
    sub = lambda: rng(int(r.integers(1 << 30)))
    for (tm, v) in I.snare_roll(0.0, dur, 0.1, 0.75, sub()):
        place(out, pan(I.snare(v, sub(), dur=0.14, buzz=True), 0.05), tm)
    k = int(dur * 12)
    dom = T.proche((pc + 7) % 12, 45)
    for j in range(k):
        u = j / max(k - 1, 1)
        place(out, pan(I.timpani(F(dom), 0.12 + 0.5 * u ** 1.5, sub(), dur=0.6), -0.1), j / 12, 0.7)
    sw = I.cymbal_swell(min(dur, 1.6), 0.6, sub())
    place(out, sw, dur - len(sw) / SR, 0.8)
    gamme = T.MAJ if mode == "majeur" else T.HARM
    run = [T.proche(pc % 12, 80) + g for g in gamme] + [T.proche(pc % 12, 80) + 12]
    run = run[-6:]
    step = min(0.09, dur * 0.5 / len(run))
    for j, m in enumerate(run[:-1]):
        place(out, pan(I.glock(F(m), 0.35 + 0.06 * j, sub(), dur=0.6), -0.3), dur - (len(run) - 1 - j) * step - 0.02)
    if accent:
        place(out, I.cymbal(0.5, sub(), dur=2.0), dur)
        place(out, pan(I.timpani(F(T.proche(pc % 12, 45)), 0.85, sub()), -0.1), dur)
    return out
