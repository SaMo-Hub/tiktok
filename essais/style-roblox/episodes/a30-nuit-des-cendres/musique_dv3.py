"""Musique originale « La deuxième vie » partie 3 (a30) : arpège de guitare claire en croches, 92 bpm, si mineur.

Grille de 4 mesures, un accord par mesure : Bm9 | Gmaj7#11 | Gm6 | F#7(b9), voix intérieure chromatique B -> Bb -> A#.
Écrit musique-brute.wav (-16 LUFS) et musique.wav (déjà baissée sous la voix) ; --apercu écrit l'aperçu mp3.
Commande : voir musique-notes.md.
"""
import sys, os, json
import numpy as np
from scipy import signal

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "..", "..", "outils", "musique"))
from dsp import (SR, TAU, ns, tt, rng, lp, hp, bp, peq, ramp, fades, st, place, make_ir, convolve_st, integrated,
                 true_peak, read_audio, write_wav, write_mp3, dbg)
from instruments import pluck, pad, m2f, cymbal_swell

BPM = 92.0
BEAT = 60.0 / BPM
E = BEAT / 2                      # croche
BAR = 4 * BEAT
LG = json.load(open(os.path.join(ICI, "lignes.json")))
_MOTS = json.load(open(os.path.join(ICI, "mots.json")))["mots"]
T_GRIS0 = [m for m in _MOTS if m["ligne"] == 0 and m["mot"].lower() == "dans"][1]["debut"]   # v4 : « Dans la première, cette nuit-là » (début de la séquence grise)
T_CUT = LG[30]["debut"] - 0.13    # coupure nette avant « Elle devait mourir cette nuit »
T_CARTON = LG[30]["fin"]          # fin de la voix
T_FIN = T_CARTON + 2.7
SWING = 0.55

# ---- grille (notes MIDI) -------------------------------------------------------------------------------------------
BASSE = [47, 43, 43, 42]          # B2 G2 G2 F#2
PAD = [[54, 57, 61, 62], [55, 59, 62, 66], [55, 58, 62, 64], [54, 58, 61, 64]]
# deux variantes d'arpège (cycles pairs / impairs), 8 croches par mesure ; la 4e croche porte la voix B -> Bb -> A#
ARP_A = [[62, 69, 66, 71, 69, 66, 61, 66],
         [62, 67, 66, 71, 67, 66, 61, 62],
         [62, 67, 64, 70, 67, 64, 62, 67],
         [61, 66, 64, 70, 67, 64, 61, 66]]
ARP_B = [[66, 69, 62, 71, 69, 66, 62, 61],
         [67, 71, 66, 71, 67, 62, 66, 61],
         [64, 67, 62, 70, 67, 64, 62, 64],
         [66, 70, 67, 70, 64, 61, 64, 66]]
# mélodie : (mesure dans le cycle, croche de départ, durée en croches, note)
MELO = [(0, 0, 6, 78), (0, 6, 2, 76),
        (1, 0, 4, 74), (1, 4, 4, 78),
        (2, 0, 6, 76), (2, 6, 2, 74),
        (3, 0, 4, 73), (3, 4, 4, 70)]


def q(t):
    return round(t / E) * E


# sections : (début s, nom)
# C menace (lignes 0-2) · D première vie (3) · K montée (4) · E combat (5-16) · Z silence net · N nappe grave (17-21) · F Lina (22-26) · G Aurel (27-30)
T_SIL0 = LG[16]["fin"] + 0.05
T_SIL1 = T_SIL0 + 0.8
# v4 : P = passé gris de l'intro (lignes 0d-0f : arpège seul, sec, très filtré, sans nappe ni batterie), puis la menace reprend sur 1a-2c
SECTIONS = [(0.0, "C"), (q(T_GRIS0 - 0.2), "P"), (q(LG[1]["debut"] - 0.2), "C"), (q(LG[3]["debut"] - 0.2), "D"), (q(LG[4]["debut"] - 0.2), "K"), (q(LG[5]["debut"] - 0.15), "E"), (T_SIL0, "Z"), (T_SIL1, "N"),
            (q(LG[22]["debut"] - 0.3), "F"), (q(LG[27]["debut"] - 0.3), "G")]
DEB = {n: t for t, n in SECTIONS}
DEB["H"] = T_CUT
# mélodie : cycles de 4 mesures (t absolu) entièrement dans le combat, un cycle (3 mesures) pendant Lina
MEL_CYCLES = {c: (0, 4) for c in range(60) if DEB["E"] <= c * 4 * BAR and (c + 1) * 4 * BAR <= T_SIL0}
_cf = [c for c in range(60) if c * 4 * BAR >= DEB["F"]][0]
MEL_CYCLES[_cf] = (0, 3)


def inten(t):
    """intensité du combat : monte à chaque saut (lignes 13, 14, 15) et au coup (16)"""
    return 0.9 + 0.1 * sum(1 for i in (13, 14, 15, 16) if t >= LG[i]["debut"] - 0.1)


def section(t):
    s = "A"
    for d, n in SECTIONS:
        if t >= d - 1e-6:
            s = n
    return s


# ---- instruments ---------------------------------------------------------------------------------------------------
def cents(f, c):
    return f * 2 ** (c / 1200.0)


def guitare(f, vel, r, dur, bright, cut):
    y = pluck(f, vel, r, dur=dur, bright=bright, pos=0.2)
    y = hp(lp(y, cut), 230)
    return peq(y, 760, 5.0, 0.7)


def moddelay(x, base, depth, rate, ph=0.0):
    n = x.shape[-1]
    t = np.arange(n) / SR
    d = (base + depth * np.sin(TAU * rate * t + ph)) * SR
    idx = np.arange(n) - d
    if x.ndim == 1:
        return np.interp(idx, np.arange(n), x, left=0.0)
    return np.stack([np.interp(idx, np.arange(n), c, left=0.0) for c in x])


def wow(x):
    """léger « wow » de bande : hauteur +-5 cents à 0,3 Hz (retard modulé de 1,5 ms)"""
    return moddelay(x, 0.004, 0.0015, 0.3)


def lead(f, dur, vel, r):
    n = ns(dur + 0.6)
    t = np.arange(n) / SR
    vib = 1 + 0.0035 * np.sin(TAU * 5.1 * t) * np.clip((t - 0.3) / 0.4, 0, 1)
    ph = TAU * np.cumsum(f * vib) / SR
    y = np.sin(ph) + 0.28 * np.sin(2 * ph + 0.4) + 0.08 * np.sin(3 * ph)
    env = np.minimum(1, t / 0.05) ** 1.5
    env *= np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.25)) * np.exp(-0.25 * t)
    return lp(y * env, 3200) * vel


def kick(vel, r):
    t = tt(0.4)
    f = 46 + 70 * np.exp(-t / 0.035)
    y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.13)
    y = lp(y, 140) + 0.05 * lp(r.standard_normal(len(t)), 800) * np.exp(-t / 0.01)
    return fades(y * vel, 0.001, 0.05)


def rim(vel, r):
    t = tt(0.25)
    n = bp(r.standard_normal(len(t)), 1400, 4500) * np.exp(-t / 0.03)
    tone = np.sin(TAU * 410 * t) * np.exp(-t / 0.04) + 0.5 * np.sin(TAU * 810 * t) * np.exp(-t / 0.02)
    body = bp(r.standard_normal(len(t)), 700, 2800) * np.exp(-t / 0.08) * 0.35
    return fades(lp(n * 0.6 + tone * 0.5 + body, 6500) * vel, 0.0005, 0.04)


def hat(vel, r):
    t = tt(0.12)
    n = hp(r.standard_normal(len(t)), 6500) * np.exp(-t / 0.02) * (1 - np.exp(-t / 0.0012))
    return fades(lp(n, 10500) * vel, 0.0005, 0.03)


# ---- rendu d'un segment ----------------------------------------------------------------------------------------------
class Bus:
    def __init__(self, n):
        self.b = {k: np.zeros((2, n), dtype=np.float32) for k in
                  ("arp", "arpw", "pad", "padw", "bass", "mel", "melw", "kick", "rim", "hat", "riser")}
        self.partition = []     # [(t, midi, nom)] pour le contrôle d'originalité

    def add(self, k, x, t, g=1.0):
        place(self.b[k], x, t, g)


def render(seg_start, seg_len, plan, seed):
    """plan = 'main' ou 'carton' ; temps du segment : t absolu pour main, relatif pour carton"""
    n = ns(seg_len)
    B = Bus(n)
    r = rng(seed)
    carton = plan == "carton"
    t0 = 0.0

    def sec(t):
        return "J" if carton else section(t)

    # ---------- arpège (chorus : deux copies désaccordées +-8 cents, gauche / droite)
    nb = int(seg_len / E) + 1
    for k in range(nb):
        t = k * E
        if not carton and t >= T_CUT - 0.05:
            break
        if carton and k > 3:
            break
        bar, i = divmod(k, 8)
        cyc, bm = divmod(bar, 4)
        grille = ARP_A if cyc % 2 == 0 else ARP_B
        s = sec(t)
        m = grille[bm][i]
        if carton:
            m = [66, 69, 62, 71][k]
        # réglages par section
        vel, cut, dur, bright, wet = 0.8, 5200.0, 1.1, 0.35, 0.30
        if s == "Z" or (T_SIL0 - 0.05 <= t < T_SIL1):
            continue
        if s == "N":
            continue
        if s == "C":
            vel, cut, bright, wet = 0.8, 2600.0, 0.15, 0.32
        elif s == "D":
            vel, cut, dur, wet = 0.7, 1900.0, 0.5, 0.05
        elif s == "P":
            vel, cut, dur, wet = 0.55, 1500.0, 0.5, 0.05
        elif s == "E":
            vel, cut = 0.85 * inten(t), 5500.0
        elif s == "F":
            vel, cut = 0.62, 3800.0
        elif s == "G":
            u = (t - DEB["G"]) / (DEB["H"] - DEB["G"])
            cut = 5200.0 * (560.0 / 5200.0) ** u
            vel = 0.72 - 0.2 * u
            wet = 0.34
            if u > 0.55 and i % 2:
                continue
        elif s == "K":
            u = (t - DEB["K"]) / (DEB["E"] - DEB["K"])
            vel, cut, wet = 0.6 + 0.4 * u, 3600.0 + 3400.0 * u, 0.3
        elif s == "J":
            vel, cut, dur, wet = 0.85, 5200.0, 1.6, 0.4
        if s == "B" and t < DEB["B"] + 2:
            vel *= 0.85
        # accent : croche 1 et voix (4e) un peu plus fortes, fantômes aléatoires
        acc = {0: 1.0, 3: 1.0, 4: 0.88, 7: 0.85}.get(i, 0.72) * r.uniform(0.9, 1.05)
        tj = t + r.uniform(-0.004, 0.004)
        f = m2f(m)
        for sgn, p in ((-1, "L"), (1, "R")):
            y = guitare(cents(f, sgn * 8), vel * acc, r, dur, bright, cut)
            y2 = np.stack([y, y * 0.25]) if p == "L" else np.stack([y * 0.25, y])
            B.add("arp", y2, tj)
            B.add("arpw", y2, tj, wet)
        B.partition.append((round(tj + seg_start, 3), m, "arp"))
        if s == "K":                                             # octave au-dessus qui monte
            y = guitare(f * 2, vel * acc * 0.35 * (t - DEB["K"]) / (DEB["E"] - DEB["K"]), r, 0.7, 0.3, 7000.0)
            B.add("arp", st(y), tj)
            B.add("arpw", st(y), tj, 0.4)

    # ---------- nappe
    nbar = int(seg_len / BAR) + 1
    for bar in range(nbar):
        t = bar * BAR
        s = sec(t + 0.01)
        if carton:
            ch = PAD[0]
            if bar > 0:
                break
        else:
            ch = PAD[bar % 4]
        if not carton and t >= T_CUT:
            break
        # une mesure peut chevaucher deux sections : on regarde le milieu
        sm = sec(t + BAR / 2) if not carton else "J"
        g = {"C": 0.7, "K": 1.0, "E": 0.7, "N": 1.5, "F": 0.9, "G": 1.0, "J": 1.2}.get(sm)
        if g is None:
            continue
        kw = dict(att=0.7, rel=1.0, warm=750.0, detune=7.0)
        if sm == "N":
            ch = [x - 12 for x in ch]
            kw.update(att=1.2, rel=1.6, warm=520.0, detune=10.0)
        if sm in ("G", "H", "K"):
            kw.update(warm=900.0, detune=15.0)
            ch = ch + [ch[-1] + 5] if bar % 4 in (0, 3) else ch + [ch[0] + 12]   # un voisin tendu (quarte / octave)
        if sm == "J":
            kw.update(att=0.15, rel=1.6)
        dur = BAR if not carton else 2.0
        y = pad([m2f(x) for x in ch], dur, 0.5, rng(seed + bar), **kw)
        if sm == "K":
            y = y * (0.8 + 0.7 * min(1.0, max(0.0, (t - DEB["K"]) / (DEB["E"] - DEB["K"]))))
        B.add("pad", y, t, g)
        B.add("padw", y, t, g * 0.5)

    # ---------- basse (si fondamentales)
    if not carton:
        for bar in range(nbar):
            t = bar * BAR
            if t >= T_CUT:
                break
            sm = section(t + BAR / 2)
            ts = section(t + 0.01)
            if sm not in ("C", "E", "F", "K") and ts not in ("C", "E", "F", "K"):
                continue
            if section(t) in ("D", "G", "H", "Z", "N"):
                continue
            if T_SIL0 - 0.2 <= t < T_SIL1:
                continue
            f = m2f(BASSE[bar % 4])
            for off, ln, gv in ((0.0, 1.9, 1.0), (4.0 * E * 1.0 + E, 0.9, 0.55)) if sm != "K" else \
                    [(j * E, 0.5, 0.9 if j % 2 == 0 else 0.5) for j in range(8)]:
                tt_ = t + off
                if tt_ >= T_CUT:
                    continue
                tn = tt(ln + 0.1)
                y = np.sin(TAU * f * tn) + 0.18 * np.sin(TAU * 2 * f * tn)
                e = np.minimum(1, tn / 0.02) * np.exp(-tn / (ln * 0.55))
                y = fades(y * e * gv, 0.001, 0.06)
                B.add("bass", st(y), tt_)

    # ---------- mélodie
    if not carton:
        for cyc, (m0, m1) in MEL_CYCLES.items():
            for (bm, e0, ln, note) in MELO:
                if not (m0 <= bm < m1):
                    continue
                t = (cyc * 4 + bm) * BAR + e0 * E
                if t >= T_CUT - 0.2 or (T_SIL0 - 0.3 <= t < T_SIL1):
                    continue
                tm = t + r.uniform(0, 0.01)
                fr = m2f(note)
                vel = 0.8 if t < T_SIL0 else 0.5
                for sgn in (-5, 5):
                    y = lead(cents(fr, sgn), ln * E, vel * 0.7, r)
                    yp = np.stack([y * (0.75 if sgn < 0 else 0.35), y * (0.35 if sgn < 0 else 0.75)])
                    B.add("mel", yp, tm)
                    B.add("melw", yp, tm, 0.55)
                B.partition.append((round(tm, 3), note, "mel"))
    else:
        # dernière phrase : accord résolu sur Bm9 (si, fa#, la, do# aigus) arpégé, puis fa# tenu
        for j, m in enumerate([59, 66, 69, 73]):
            tm = 1.3 + j * 0.05
            B.add("arp", st(guitare(m2f(m), 0.7, r, 2.4, 0.3, 4200.0)), tm)
            B.add("arpw", st(guitare(m2f(m), 0.7, r, 2.4, 0.3, 4200.0)), tm, 0.5)
            B.partition.append((round(tm + seg_start, 3), m, "arp"))
        y = lead(m2f(78), 1.2, 0.5, r)
        B.add("mel", st(y), 1.3)
        B.add("melw", st(y), 1.3, 0.7)
        B.partition.append((round(1.3 + seg_start, 3), 78, "mel"))

    # ---------- batterie lo-fi (swing 55 % sur les croches impaires)
    if not carton:
        def temps(bar, i):
            t = bar * BAR + (i // 2) * BEAT + (i % 2) * BEAT * SWING
            return t
        for bar in range(nbar):
            tb = bar * BAR
            if tb >= T_CUT:
                break
            sm = section(tb + BAR / 2)
            ts = section(tb + 0.01)
            for i in range(8):
                t = temps(bar, i)
                if t >= T_CUT - 0.02 or t < 0:
                    continue
                s = section(t)
                if T_SIL0 - 0.05 <= t < T_SIL1:
                    continue
                if s == "C":
                    if i == 0:
                        B.add("kick", st(kick(0.9, r)), t)
                elif s == "E":
                    n_i = inten(t)
                    if i in (0, 5) or (i == 7 and bar % 4 == 3) or (n_i >= 1.1 and i == 3) or (n_i >= 1.2 and i in (2, 4)):
                        B.add("kick", st(kick((0.95 if i == 0 else 0.7) * min(1.1, n_i), r)), t)
                    if i in (2, 6):
                        B.add("rim", pan(rim(0.85 if i == 2 else 0.75, r)), t)
                    B.add("hat", pan(hat((1.0 if i % 2 == 0 else 0.55) * r.uniform(0.85, 1.05), r), -0.3 + 0.1 * (i % 3)), t)
                elif s == "K":
                    u = (t - DEB["K"]) / (DEB["E"] - DEB["K"])
                    if i in (0, 2, 4, 6):
                        B.add("kick", st(kick(0.5 + 0.5 * u, r)), t)
                    B.add("hat", pan(hat((0.5 + 0.7 * u) * r.uniform(0.9, 1.05), r), 0.2), t)
                    B.add("hat", pan(hat((0.4 + 0.6 * u) * r.uniform(0.9, 1.05), r), -0.2), t + E / 2)
                    if i in (6, 7) and bar % 2 == 1:
                        B.add("rim", pan(rim(0.4 + 0.5 * u, r)), t)
        # montée : souffle à l'envers sur la dernière mesure
        td = DEB["K"]
        sw = cymbal_swell(DEB["E"] - td, 0.5, rng(seed + 7), 0.6)
        B.add("riser", st(sw), td)
        # la chute : un seul coup de grosse caisse à la sortie du silence, puis plus rien que la nappe
        B.add("kick", st(kick(1.0, r)), T_SIL1)
        B.add("kick", st(kick(0.55, r)), T_SIL1 + 0.5)
    return B, r


def pan(x, p=0.0):
    th = (float(np.clip(p, -1, 1)) + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)]) * np.sqrt(2)


# ---- mélange d'un segment ------------------------------------------------------------------------------------------
OFFSETS = dict(arp=0.0, pad=-11.0, bass=-14.0, mel=-5.5, kick=-14.0, rim=-17.0, hat=-24.0, riser=-27.0)


def lufs_active(x):
    return integrated(x)


def mix_segment(B, ir, ref_lufs, seg_len, fin_fade, wow_on=True):
    b = {k: v.astype(np.float64) for k, v in B.b.items()}
    # niveaux des couches par rapport à l'arpège (calés sur la sonie intégrée de chaque couche)
    g = {}
    for k, off in OFFSETS.items():
        L = integrated(b[k]) if np.abs(b[k]).max() > 1e-9 else -np.inf
        g[k] = dbg(ref_lufs + off - L) if np.isfinite(L) else 0.0
    gw = {"arpw": g["arp"], "padw": g["pad"], "melw": g["mel"]}
    mel = (b["arp"] * g["arp"] + b["pad"] * g["pad"] + b["bass"] * g["bass"] + b["mel"] * g["mel"])
    send = b["arpw"] * gw["arpw"] + b["padw"] * gw["padw"] * 0.6 + b["melw"] * gw["melw"]
    if wow_on:
        mel = wow(mel)
        send = wow(send)
    send = hp(lp(send, 7000), 220)
    wet = convolve_st(send, ir)
    drums = b["kick"] * g["kick"] + b["rim"] * g["rim"] + b["hat"] * g["hat"] + b["riser"] * g["riser"]
    drums_send = hp(b["rim"] * g["rim"], 300) * 0.25
    wet = wet + convolve_st(drums_send, ir)
    out = mel + wet + drums
    out = hp(out, 32)
    out = fades(out, 0.004, fin_fade)
    assert np.all(np.isfinite(out))
    return out


def vinyl(n, seed):
    r = rng(seed)
    hiss = lp(r.standard_normal(n), 4500) * 0.012
    pops = np.zeros(n)
    k = r.poisson(5.5 * n / SR)
    idx = r.integers(0, n, k)
    pops[idx] = r.exponential(1.0, k) * r.choice([-1, 1], k)
    pops = hp(lp(pops, 5500), 600) * 0.1
    rumble = lp(r.standard_normal(n), 60) * 0.002
    y = hiss + pops
    return np.stack([y, np.roll(y, 37)]) + rumble


# ---- construction -----------------------------------------------------------------------------------------------------
def construire():
    ir = make_ir(1.6, 11, hf=1.5, pre=0.015, early=[(0.021, 0.5, -0.5), (0.034, 0.4, 0.6)])
    Bm, rm = render(0.0, T_CUT, "main", 29)
    Bc, rc = render(T_CARTON, T_FIN - T_CARTON, "carton", 31)
    # sonie de référence de l'arpège de la partie principale (même ref pour le carton)
    ref = integrated(Bm.b["arp"].astype(np.float64))
    main = mix_segment(Bm, ir, ref, T_CUT, 0.012)
    cart = mix_segment(Bc, ir, ref, T_FIN - T_CARTON, 1.3, wow_on=False)
    n = ns(T_FIN)
    out = np.zeros((2, n))
    out[:, :main.shape[1]] += main
    i = ns(T_CARTON)
    out[:, i:i + cart.shape[1]] += cart[:, :n - i]
    v = vinyl(n, 5)
    # le vinyle suit la coupure : silence total pendant la phrase coupée
    mask = np.ones(n)
    a, bb = ns(T_CUT), ns(T_CARTON)
    mask[a:bb] = 0
    # niveau du vinyle : ~ -38 dB sous la musique
    Lm = integrated(out)
    Lv = integrated(v)
    out += v * mask * dbg(Lm - 38 - Lv)
    # coupure nette de tout (y compris le vinyle) avec fondus de 12 ms
    out[:, a:bb] = 0
    s0, s1 = ns(T_SIL0), ns(T_SIL1 - 0.03)          # silence net après « Jusqu'à la garde » (fondu de 12 ms)
    out[:, s1:s1 + ns(0.03)] *= 1.0
    out[:, s0:s1] = 0
    out[:, s0 - ns(0.012):s0] *= ramp(ns(0.012))[::-1]
    out[:, a - ns(0.012):a] *= ramp(ns(0.012))[::-1]
    out[:, bb:bb + ns(0.02)] *= ramp(ns(0.02))
    out = fades(out, 0.002, 1.3)
    # sonie -16 LUFS intégrée, true peak <= -1 dBTP
    out *= dbg(-16 - integrated(out))
    for _ in range(4):
        tp = true_peak(out)
        if tp <= -1.0:
            break
        out = np.tanh(out / 0.8) * 0.8     # écrêtage doux des rares crêtes de batterie
        out *= dbg(-16 - integrated(out))
    parts = sorted(Bm.partition + Bc.partition)
    return out, parts


# ---- voix et baisse sous la parole --------------------------------------------------------------------------------------
PERSOS = {"aurel", "kael", "lina", "bete"}


def courbe_niveau(out_len):
    """gain relatif (dB) par échantillon : narration 0, répliques -4, silences > 0,6 s +6, montée finale +3"""
    mots = json.load(open(os.path.join(ICI, "mots.json")))["mots"]
    lignes = {}
    for m in mots:
        l = lignes.setdefault(m["ligne"], [m["debut"], m["fin"], m["qui"]])
        l[0] = min(l[0], m["debut"])
        l[1] = max(l[1], m["fin"])
    segs = sorted(lignes.values())
    # fusion des mots d'une même ligne déjà faite ; les silences entre lignes ne comptent que s'ils dépassent 0,6 s
    fs = 100
    n = int(T_FIN * fs) + 2
    cible = np.zeros(n)                       # dB
    voix = np.zeros(n, bool)
    t = np.arange(n) / fs
    # silences longs : +6 dB (entre deux lignes, marge 0,1 s de part et d'autre)
    prev = 0.0
    for d, f, qui in segs + [(T_CARTON, T_CARTON, "x")]:
        if d - prev > 0.4:
            a, b = int((prev + 0.1) * fs), int((d - 0.1) * fs)
            cible[a:b] = 4.0
        prev = max(prev, f)
    for d, f, qui in segs:
        a, b = int((d - 0.05) * fs), int((f + 0.05) * fs)
        cible[a:b] = -3.0 if qui in PERSOS else 0.0
        voix[a:b] = qui not in PERSOS
    # carton : musique pleine
    cible[int(T_CARTON * fs):] = 6.0
    # montée finale (lignes 29-30)
    cible[(t >= DEB["K"]) & (t < DEB["E"]) & (cible >= 0)] += 3.0
    # lissage asymétrique : baisse en 80 ms, remontée en 350 ms
    lis = np.zeros(n)
    cur = cible[0]
    for i in range(n):
        c = cible[i]
        k = 1 - np.exp(-1 / (fs * (0.08 if c < cur else 0.35)))
        cur += (c - cur) * k
        lis[i] = cur
    g = np.interp(np.arange(out_len) / SR, t, lis)
    return g, segs


def mixer(brute):
    voice = read_audio(os.path.join(ICI, "voice.mp3"), mono=True)
    g, segs = courbe_niveau(brute.shape[1])
    # sonie de la narration seule
    narr = np.concatenate([voice[ns(d):ns(f)] for d, f, qui in segs if qui not in PERSOS])
    chars = np.concatenate([voice[ns(d):ns(f)] for d, f, qui in segs if qui in PERSOS])
    Ln, Lc, Lt = integrated(narr), integrated(chars), integrated(voice)
    # passe-haut doux 120 Hz partout ; creux de -3 dB vers 1,5-3 kHz pendant la parole seulement
    hpb = hp(brute, 120, 1)
    eq = peq(hpb, 2200, -3.0, 0.8)
    mk = np.zeros(brute.shape[1])
    for d, f, qui in segs:
        mk[ns(d - 0.05):ns(f + 0.05)] = 1.0
    mk = lp(mk, 6, 1)
    hpb = hpb * (1 - mk) + eq * mk
    sh = hpb * dbg(g)[None, :]
    morceaux = np.concatenate([sh[:, ns(d):ns(f)] for d, f, qui in segs if qui not in PERSOS], axis=1)
    L0 = integrated(morceaux)
    gain = dbg(Ln - 10 - L0)
    mix = sh * gain
    return mix, dict(voix_totale=Lt, narration=Ln, repliques=Lc, gain_db=20 * np.log10(gain),
                     narration_musique=integrated(np.concatenate(
                         [mix[:, ns(d):ns(f)] for d, f, qui in segs if qui not in PERSOS], axis=1)),
                     repliques_musique=integrated(np.concatenate(
                         [mix[:, ns(d):ns(f)] for d, f, qui in segs if qui in PERSOS], axis=1)))


def apercu(mix, chemin):
    import subprocess
    tmp = os.path.join(ICI, "_apercu.wav")
    write_wav(tmp, mix, 24)
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ICI, "voice.mp3"), "-i", tmp, "-filter_complex",
                    f"[0:a]aformat=channel_layouts=stereo,apad=whole_dur={T_FIN:.3f}[v];[v][1:a]amix=inputs=2:normalize=0:duration=longest[o]",
                    "-map", "[o]", "-c:a", "libmp3lame", "-b:a", "192k", chemin], check=True)
    os.remove(tmp)


if __name__ == "__main__":
    brute, parts = construire()
    n = brute.shape[1]
    print("durée", n / SR, "s ; LUFS", round(integrated(brute), 2), "; true peak", round(true_peak(brute), 2),
          "; NaN", int(np.isnan(brute).sum()), "; pic", round(float(np.abs(brute).max()), 3))
    if "--brute" in sys.argv:
        write_wav(os.path.join(ICI, "musique-brute.wav"), brute, 24)
    json.dump(parts, open(os.path.join(ICI, "musique-partition.json"), "w"))
    mix, info = mixer(brute)
    print({k: round(float(v), 2) for k, v in info.items()})
    print("mix true peak", round(true_peak(mix), 2), "NaN", int(np.isnan(mix).sum()))
    write_wav(os.path.join(ICI, "musique.wav"), mix, 24)
    if "--apercu" in sys.argv:
        apercu(mix, os.path.join(ICI, "..", "..", "out", "t4", "dv3", "musique-apercu.mp3"))
