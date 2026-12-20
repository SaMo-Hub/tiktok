"""Musique originale « Doomsday » (a49) : arpège de guitare claire en croches, 92 bpm, la mineur.

Grille d'une mesure par accord : Am9 | Fmaj7 | Dm9 | E7sus4 -> E7. Sections calées sur la voix (lignes.json / mots.json),
silences nets sur les trois tampons et sur « Victor » (ligne 12), accord résolu Am9 -> A sur « Victor » final.
Écrit musique-brute.wav, musique.wav / musique.mp3 (baissées sous la voix), partition ; --apercu écrit l'aperçu mp3.
Commande : voir musique-notes.md.
"""
import sys, os, json, subprocess
import numpy as np
from scipy import signal

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "..", "..", "outils", "musique"))
from dsp import (SR, TAU, ns, tt, rng, lp, hp, bp, peq, ramp, fades, st, place, make_ir, convolve_st, integrated,
                 true_peak, read_audio, write_wav, write_mp3, dbg)
from instruments import pluck, pad, m2f, cymbal_swell

BPM = 92.0
BEAT = 60.0 / BPM
E = BEAT / 2
BAR = 4 * BEAT
T_VOIX = 79.371
T_FIN = T_VOIX + 0.4
SWING = 0.55
T_ACC = 78.37                      # « Victor » final : accord résolu

# ---- grille (notes MIDI) ---------------------------------------------------------------------------------------------
BASSE = [45, 41, 38, 40]           # A2 F2 D2 E2
PAD = [[57, 64, 67, 71], [53, 60, 64, 69], [50, 57, 60, 64], [52, 57, 59, 62]]
ARP_A = [[64, 69, 72, 71, 67, 71, 64, 67],
         [65, 69, 72, 76, 72, 69, 64, 69],
         [62, 65, 69, 72, 76, 72, 65, 69],
         [64, 69, 71, 69, 68, 71, 74, 71]]
ARP_B = [[69, 64, 67, 72, 71, 64, 67, 60],
         [60, 65, 69, 72, 64, 69, 76, 72],
         [69, 62, 65, 72, 64, 69, 65, 62],
         [71, 64, 69, 74, 68, 64, 71, 68]]
MELO = [(0, 0, 3, 76), (0, 3, 3, 79), (0, 6, 2, 76),
        (1, 0, 3, 72), (1, 3, 5, 77),
        (2, 0, 2, 76), (2, 2, 2, 74), (2, 4, 4, 72),
        (3, 0, 4, 74), (3, 4, 4, 80)]

SECTIONS = [("A", 0.0, 4.068), ("B", 4.068, 8.556), ("C", 8.556, 31.725), ("D", 31.725, 38.728),
            ("E", 38.728, 54.891), ("F", 54.891, 59.726), ("G", 62.277, 70.325), ("H", 70.325, 73.079),
            ("I", 73.079, 77.62)]
GAPS = [(12.217, 12.567), (17.051, 17.401), (22.89, 23.24), (59.726, 62.277), (77.65, 78.35)]
NERV = (41.362, 46.539)            # ligne 9 : l'action
T_DOUZE = 71.826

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


# ---- rendu ---------------------------------------------------------------------------------------------------------------
class Bus:
    def __init__(self, n):
        self.b = {k: np.zeros((2, n), dtype=np.float32) for k in
                  ("arp", "arpw", "pad", "padw", "bass", "mel", "melw", "kick", "rim", "hat", "riser")}
        self.partition = []

    def add(self, k, x, t, g=1.0):
        place(self.b[k], x, t, g)


def pan(x, p=0.0):
    th = (float(np.clip(p, -1, 1)) + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)]) * np.sqrt(2)


def arp_params(s, t, t0, t1):
    u = (t - t0) / (t1 - t0)
    vel, cut, dur, bright, wet = 0.8, 5200.0, 1.1, 0.35, 0.30
    if s == "A":
        vel, cut, dur, bright, wet = 1.0, 7000.0, 1.3, 0.5, 0.28
    elif s == "B":
        vel, cut, wet = 0.9, 6500.0, 0.32
    elif s == "C":
        vel, cut, dur, bright, wet = 0.85, 6200.0, 0.4, 0.4, 0.15
    elif s == "D":
        vel, cut, bright, wet = 0.6, 1800.0, 0.15, 0.35
    elif s == "E":
        vel, cut, bright, wet = 0.7, 2300.0, 0.15, 0.25
        if NERV[0] <= t < NERV[1]:
            vel, cut = 0.92, 3400.0
    elif s == "F":
        vel, cut, wet = 0.7 - 0.35 * u, 2300.0 * (1100.0 / 2300.0) ** u, 0.3
    elif s == "G":
        vel, cut, dur, wet = 0.62, 4200.0, 1.3, 0.35
    elif s == "H":
        vel, cut, wet = 0.65 + 0.3 * u, 4200.0 + 2800.0 * u, 0.34
    elif s == "I":
        vel, cut, dur, bright, wet = 0.6, 6500.0, 1.4, 0.45, 0.38
    return vel, cut, dur, bright, wet


def render(seed):
    n = ns(T_FIN)
    B = Bus(n)
    r = rng(seed)
    for s, t0, t1 in SECTIONS:
        # ---------- arpège (chorus : deux copies désaccordées +-8 cents)
        k = 0
        while t0 + k * E < t1 - 0.02:
            t = t0 + k * E
            bar, i = divmod(k, 8)
            cyc, bm = divmod(bar, 4)
            m = (ARP_A if cyc % 2 == 0 else ARP_B)[bm][i]
            vel, cut, dur, bright, wet = arp_params(s, t, t0, t1)
            acc = {0: 1.0, 2: 0.85, 4: 0.9, 6: 0.85}.get(i, 0.72) * r.uniform(0.9, 1.05)
            if s == "C" and i % 2 == 1:
                acc *= 0.8                                   # rebond pizzicato
            tj = t + r.uniform(-0.004, 0.004)
            f = m2f(m)
            for sgn, p in ((-1, "L"), (1, "R")):
                y = guitare(cents(f, sgn * 8), vel * acc, r, dur, bright, cut)
                y2 = np.stack([y, y * 0.25]) if p == "L" else np.stack([y * 0.25, y])
                B.add("arp", y2, tj)
                B.add("arpw", y2, tj, wet)
            B.partition.append((round(tj, 3), m, "arp"))
            if s == "H" and t >= T_DOUZE - 0.1:              # octave au-dessus sur « douze minutes »
                y = guitare(f * 2, vel * acc * 0.4, r, 0.7, 0.3, 7000.0)
                B.add("arp", st(y), tj)
                B.add("arpw", st(y), tj, 0.4)
            k += 1

        # ---------- nappe
        gp = {"B": None, "F": None, "G": 1.1, "H": None, "I": 0.6}.get(s, 0)
        if s in ("B", "F", "G", "H", "I"):
            nbar = int((t1 - t0) / BAR) + 1
            for bar in range(nbar):
                t = t0 + bar * BAR
                if t >= t1 - 0.2:
                    break
                u = (t - t0) / (t1 - t0)
                g = {"B": 0.45 + 0.85 * u, "F": 0.7 * (1 - u), "G": 1.1, "H": 1.0 + 0.5 * u, "I": 0.6}[s]
                kw = dict(att=0.7, rel=1.0, warm=750.0, detune=7.0)
                if s in ("G", "H"):
                    kw.update(warm=900.0, detune=12.0)
                if s == "B":
                    kw.update(att=1.2)
                y = pad([m2f(x) for x in PAD[bar % 4]], BAR, 0.5, rng(seed + bar + int(t0)), **kw)
                B.add("pad", y, t, g)
                B.add("padw", y, t, g * 0.5)

        # ---------- basse
        if s in ("E", "F", "G"):
            nbar = int((t1 - t0) / BAR) + 1
            for bar in range(nbar):
                t = t0 + bar * BAR
                if t >= t1 - 0.1 or (s == "F" and bar > 0):
                    continue
                f = m2f(BASSE[bar % 4])
                nerv = NERV[0] <= t < NERV[1]
                if s == "G":
                    notes = [(0.0, 2.2, 0.55)]
                elif nerv:
                    notes = [(j * E, 0.5, 0.9 if j % 2 == 0 else 0.5) for j in range(8)]
                else:
                    notes = [(0.0, 1.9, 1.0), (5 * E, 0.9, 0.55)]
                if s == "F":
                    notes = [(0.0, 1.2, 0.7)]
                for off, ln, gv in notes:
                    tn = tt(ln + 0.1)
                    y = np.sin(TAU * f * tn) + 0.18 * np.sin(TAU * 2 * f * tn)
                    e = np.minimum(1, tn / 0.02) * np.exp(-tn / (ln * 0.55))
                    B.add("bass", st(fades(y * e * gv, 0.001, 0.06)), t + off)

        # ---------- batterie
        nbar = int((t1 - t0) / BAR) + 1
        for bar in range(nbar):
            for i in range(8):
                t = t0 + bar * BAR + (i // 2) * BEAT + (i % 2) * BEAT * SWING
                if t >= t1 - 0.02:
                    continue
                u = (t - t0) / (t1 - t0)
                if s == "A":
                    if i % 2 == 0:
                        B.add("kick", st(kick(1.2 if (bar == 0 and i == 0) else 0.95, r)), t)
                elif s == "B":
                    if i in (0, 4):
                        B.add("kick", st(kick(0.85, r)), t)
                elif s == "C":
                    if i in (2, 6):
                        B.add("rim", pan(rim(0.35, r), 0.2), t)
                    if i % 2 == 0:
                        B.add("hat", pan(hat(0.3 * r.uniform(0.85, 1.05), r), -0.2), t)
                elif s == "E":
                    nerv = NERV[0] <= t < NERV[1]
                    if nerv:
                        if i in (0, 3, 5, 7):
                            B.add("kick", st(kick(1.0 if i == 0 else 0.75, r)), t)
                        if i in (2, 6):
                            B.add("rim", pan(rim(0.9, r)), t)
                        B.add("hat", pan(hat(r.uniform(0.85, 1.05), r), 0.2), t)
                        B.add("hat", pan(hat(0.55 * r.uniform(0.9, 1.05), r), -0.2), t + E / 2)
                    else:
                        if i in (0, 5) or (i == 7 and bar % 4 == 3):
                            B.add("kick", st(kick(0.95 if i == 0 else 0.7, r)), t)
                        if i in (2, 6):
                            B.add("rim", pan(rim(0.85 if i == 2 else 0.75, r)), t)
                        B.add("hat", pan(hat((1.0 if i % 2 == 0 else 0.55) * r.uniform(0.85, 1.05), r),
                                         -0.3 + 0.1 * (i % 3)), t)
                elif s == "F":
                    if i in (0, 5) and t < 56.6:
                        B.add("kick", st(kick(0.7 * (1 - u), r)), t)

        # ---------- mélodie
        melo = None
        if s == "G":
            melo = (t0, (0, 3), 0.7)
        elif s == "I":
            melo = (t0, (0, 2), 0.6)
        if melo:
            tm0, (m0, m1), vm = melo
            for (bm, e0, ln, note) in MELO:
                if not (m0 <= bm < m1):
                    continue
                t = tm0 + bm * BAR + e0 * E
                if t >= t1 - 0.3:
                    continue
                tm = t + r.uniform(0, 0.01)
                fr = m2f(note)
                for sgn in (-5, 5):
                    y = lead(cents(fr, sgn), ln * E, vm * 0.7, r)
                    yp = np.stack([y * (0.75 if sgn < 0 else 0.35), y * (0.35 if sgn < 0 else 0.75)])
                    B.add("mel", yp, tm)
                    B.add("melw", yp, tm, 0.55)
                B.partition.append((round(tm, 3), note, "mel"))

    # ---------- souffles à l'envers : « Doomsday » (ligne 1) et « douze minutes »
    sw = cymbal_swell(4.2, 0.5, rng(seed + 7), 0.6)
    B.add("riser", st(sw), 4.068)
    sw2 = cymbal_swell(1.3, 0.5, rng(seed + 8), 0.6)
    B.add("riser", st(sw2), 71.75, 0.5)

    # ---------- accord résolu sur « Victor » : Am9 puis A
    for j, m in enumerate([57, 64, 67, 71, 76]):
        y = guitare(m2f(m), 0.7, r, 2.4, 0.3, 4200.0)
        B.add("arp", st(y), T_ACC + j * 0.06)
        B.add("arpw", st(y), T_ACC + j * 0.06, 0.5)
        B.partition.append((round(T_ACC + j * 0.06, 3), m, "arp"))
    for j, m in enumerate([57, 61, 64, 69, 73]):
        y = guitare(m2f(m), 0.65, r, 2.4, 0.3, 4400.0)
        B.add("arp", st(y), T_ACC + 0.9 + j * 0.06)
        B.add("arpw", st(y), T_ACC + 0.9 + j * 0.06, 0.5)
        B.partition.append((round(T_ACC + 0.9 + j * 0.06, 3), m, "arp"))
    y = pad([m2f(x) for x in [57, 64, 67, 71]], 1.0, 0.5, rng(seed + 90), att=0.2, rel=0.6, warm=800.0, detune=7.0)
    B.add("pad", y, T_ACC, 1.1); B.add("padw", y, T_ACC, 0.6)
    y = pad([m2f(x) for x in [57, 61, 64, 69]], 2.2, 0.5, rng(seed + 91), att=0.3, rel=1.6, warm=800.0, detune=7.0)
    B.add("pad", y, T_ACC + 0.9, 1.2); B.add("padw", y, T_ACC + 0.9, 0.6)
    tn = tt(3.0)
    yb = (np.sin(TAU * m2f(45) * tn) + 0.18 * np.sin(TAU * 2 * m2f(45) * tn)) * np.minimum(1, tn / 0.02) * np.exp(-tn / 1.6)
    B.add("bass", st(fades(yb * 0.8, 0.001, 0.2)), T_ACC)
    yl = lead(m2f(76), 0.8, 0.45, r); B.add("mel", st(yl), T_ACC + 0.05); B.add("melw", st(yl), T_ACC + 0.05, 0.7)
    yl = lead(m2f(85), 1.4, 0.4, r); B.add("mel", st(yl), T_ACC + 0.9); B.add("melw", st(yl), T_ACC + 0.9, 0.7)
    B.partition.append((T_ACC + 0.05, 76, "mel")); B.partition.append((T_ACC + 0.9, 85, "mel"))
    return B


# ---- mélange d'un segment ------------------------------------------------------------------------------------------
OFFSETS = dict(arp=0.0, pad=-11.0, bass=-14.0, mel=-5.5, kick=-12.0, rim=-17.0, hat=-24.0, riser=-27.0)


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



# ---- construction ---------------------------------------------------------------------------------------------------
def construire():
    ir = make_ir(1.6, 11, hf=1.5, pre=0.015, early=[(0.021, 0.5, -0.5), (0.034, 0.4, 0.6)])
    Bm = render(49)
    ref = integrated(Bm.b["arp"].astype(np.float64))
    out = mix_segment(Bm, ir, ref, T_FIN, 0.004)
    n = ns(T_FIN)
    out = out[:, :n]
    v = vinyl(n, 5)
    Lm, Lv = integrated(out), integrated(v)
    out = out + v * dbg(Lm - 38 - Lv)
    for a, b in GAPS:                                         # silences nets (12 ms de fondu avant, 20 ms après)
        ia, ib = ns(a), ns(b)
        out[:, ia - ns(0.012):ia] *= ramp(ns(0.012))[::-1]
        out[:, ia:ib] = 0
        out[:, ib:ib + ns(0.02)] *= ramp(ns(0.02))
    out = fades(out, 0.002, 1.0)
    out *= dbg(-16 - integrated(out))
    for _ in range(4):
        if true_peak(out) <= -1.0:
            break
        out = np.tanh(out / 0.8) * 0.8
        out *= dbg(-16 - integrated(out))
    return out, sorted(Bm.partition)


def lignes():
    return [(l["debut"], l["fin"]) for l in json.load(open(os.path.join(ICI, "lignes.json")))]


def courbe_niveau(out_len):
    """gain relatif (dB) : narration 0, silences > 0,4 s +4 (soit -6 dB sous la voix), montée « douze minutes » +2, queue +6"""
    segs = lignes()
    fs = 100
    n = int(T_FIN * fs) + 2
    cible = np.zeros(n)
    t = np.arange(n) / fs
    prev = 0.0
    for d, f in segs + [(T_FIN, T_FIN)]:
        if d - prev > 0.4:
            cible[int((prev + 0.1) * fs):int((d - 0.1) * fs)] = 4.0
        prev = max(prev, f)
    cible[t >= segs[-1][1] + 0.06] = 6.0
    cible[(t >= T_DOUZE) & (t < 73.079) & (cible >= 0)] += 2.0
    lis = np.zeros(n)
    cur = cible[0]
    for i in range(n):
        c = cible[i]
        cur += (c - cur) * (1 - np.exp(-1 / (fs * (0.08 if c < cur else 0.35))))
        lis[i] = cur
    return np.interp(np.arange(out_len) / SR, t, lis), segs


def mixer(brute):
    voice = read_audio(os.path.join(ICI, "voice.mp3"), mono=True)
    g, segs = courbe_niveau(brute.shape[1])
    narr = np.concatenate([voice[ns(d):ns(f)] for d, f in segs])
    Ln, Lt = integrated(narr), integrated(voice)
    hpb = hp(brute, 120, 1)
    eq = peq(hpb, 2200, -3.0, 0.8)
    mk = np.zeros(brute.shape[1])
    for d, f in segs:
        mk[ns(d - 0.05):ns(f + 0.05)] = 1.0
    mk = lp(mk, 6, 1)
    hpb = hpb * (1 - mk) + eq * mk
    sh = hpb * dbg(g)[None, :]
    L0 = integrated(np.concatenate([sh[:, ns(d):ns(f)] for d, f in segs], axis=1))
    gain = dbg(Ln - 10 - L0)
    mix = sh * gain
    return mix, dict(voix_narration=Ln, voix_totale=Lt, gain_db=20 * np.log10(gain),
                     musique_sous_narration=integrated(np.concatenate([mix[:, ns(d):ns(f)] for d, f in segs], axis=1)),
                     musique_totale=integrated(mix))


def apercu(chemin):
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ICI, "voice.mp3"), "-i", os.path.join(ICI, "musique.wav"),
                    "-filter_complex", f"[0:a]aformat=channel_layouts=stereo,apad=whole_dur={T_FIN:.3f}[v];"
                    "[v][1:a]amix=inputs=2:normalize=0:duration=longest[o]",
                    "-map", "[o]", "-c:a", "libmp3lame", "-b:a", "192k", chemin], check=True)


if __name__ == "__main__":
    brute, parts = construire()
    print("durée", brute.shape[1] / SR, "s ; LUFS", round(integrated(brute), 2), "; true peak", round(true_peak(brute), 2),
          "; NaN", int(np.isnan(brute).sum()))
    write_wav(os.path.join(ICI, "musique-brute.wav"), brute, 24)
    json.dump(parts, open(os.path.join(ICI, "musique-partition.json"), "w"))
    mix, info = mixer(brute)
    print({k: round(float(v), 2) for k, v in info.items()})
    print("mix true peak", round(true_peak(mix), 2), "NaN", int(np.isnan(mix).sum()))
    write_wav(os.path.join(ICI, "musique.wav"), mix, 24)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ICI, "musique.wav"), "-c:a", "libmp3lame", "-b:a", "256k",
                    os.path.join(ICI, "musique.mp3")], check=True)
    apercu(os.path.join(ICI, "..", "..", "out", "t4", "doomsday", "musique-apercu.mp3"))
