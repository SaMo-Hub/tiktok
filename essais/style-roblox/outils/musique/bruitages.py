# Bruitages synthétisés de la chaîne.
# Première partie : générateurs portés du dépôt « claude-animated-shorts » (templates/audio/sfx_gen.py), licence MIT,
# Copyright (c) 2026 Mr omi (copie et LICENSE dans references/claude-animated-shorts/) : moteur de grincement
# (frottement collé-glissé), cliquetis, whoosh, voix par formants (brouhaha, « oh », hourras), applaudissements.
# Seconde partie (après « BRUITAGES DE LA CHAÎNE ») : bruitages propres à la chaîne et registre BRUITAGES.
import numpy as np
from scipy import signal
from dsp import (SR, TAU, ns, tt, rng, lp, hp, bp, reson, resbank, peq, colored, smooth_noise, ramp, fades, shape,
                 phase, modal, impulse_train, pan, st, widen)


def _place_mono(buf, x, t):
    i = ns(t)
    a, b = max(0, i), min(len(buf), i + len(x))
    if b > a:
        buf[a:b] += x[a - i: b - i]


# ================================================================ creak engine (stick-slip friction)
def stick_slip(dur, rate, r, jitter=0.12, amp=None, accel_noise=0.0):
    """impulse train whose instantaneous rate follows `rate` (array or float, Hz); returns (impulses, times)"""
    n = ns(dur)
    rt = np.full(n, rate, float) if np.isscalar(rate) else np.interp(np.arange(n), np.linspace(0, n - 1, len(rate)), rate)
    x = np.zeros(n)
    t = r.uniform(0, 1.0 / max(rt[0], 1))
    while t < dur:
        k = ns(t)
        if k >= n:
            break
        a = 1.0 if amp is None else amp[min(k, len(amp) - 1)]
        x[k] += a * r.uniform(0.55, 1.0)
        t += (1.0 / max(rt[k], 1.0)) * (1 + r.normal(0, jitter))
    return x


WOOD = [(230, 9, 1.0), (520, 12, 0.8), (940, 14, 0.55), (1650, 16, 0.35), (2800, 18, 0.18)]
TIMBER = [(95, 7, 1.0), (180, 9, 0.9), (330, 11, 0.7), (560, 12, 0.5), (930, 14, 0.3), (1500, 15, 0.15)]
CHAIN = [(190, 28, 0.9), (430, 34, 1.0), (760, 38, 0.8), (1180, 42, 0.6), (1720, 45, 0.45), (2500, 50, 0.3), (3400, 55, 0.18)]
SMALLMETAL = [(1850, 40, 1.0), (3100, 45, 0.8), (4600, 50, 0.6), (6900, 55, 0.35)]


def creak(dur, r, rate0=110, rate1=180, modes=WOOD, shape_pts=None, rough=0.12, noise=0.05, scale=1.0):
    """wooden/metal creak: friction impulses exciting a resonator bank; rate glides rate0 -> rate1 (with a bend)"""
    n = ns(dur)
    u = np.linspace(0, 1, 64)
    rate = rate0 + (rate1 - rate0) * u + 0.15 * (rate0 + rate1) / 2 * np.sin(np.pi * u) * r.uniform(-1, 1)
    env_pts = shape_pts or [(0, 0), (0.15, 1), (0.7, 0.85), (1.0, 0)]
    env = np.interp(np.linspace(0, 1, n), [p[0] for p in env_pts], [p[1] for p in env_pts])
    x = stick_slip(dur, rate, r, rough, env)
    md = [(f * scale * r.uniform(0.94, 1.06), q, g) for f, q, g in modes]
    y = resbank(x, md)
    y += noise * bp(r.standard_normal(n), 400, 4000, 1) * env
    return fades(y, 0.004, 0.03)


def clink(r, f0=None, dur=0.12, bright=1.0):
    """one small metal-on-metal clink (chain link, buckle, canteen)"""
    f0 = f0 or np.exp(r.uniform(np.log(1800), np.log(5200)))
    modes = [(f0, 1.0, r.uniform(0.012, 0.03)), (f0 * r.uniform(2.3, 2.9), 0.5 * bright, 0.01), (f0 * r.uniform(3.9, 5.1), 0.25 * bright, 0.006)]
    y = modal(dur, modes, r)
    t = tt(dur)
    y += hp(r.standard_normal(len(t)), 3000) * np.exp(-t / 0.0008) * 0.4
    return y


def rattle(dur, r, density=30.0, env=None, heavy=False):
    """chain / kit rattle: a cloud of clinks"""
    n = ns(dur)
    y = np.zeros(n)
    cnt = int(density * dur) + 1
    times = np.sort(r.uniform(0, dur, cnt))
    for tm in times:
        k = ns(tm)
        a = 1.0 if env is None else env[min(k, n - 1)]
        if a < 0.02:
            continue
        c = clink(r, np.exp(r.uniform(np.log(700 if heavy else 1600), np.log(2600 if heavy else 5500))), 0.1)
        _place_mono(y, c * a * r.uniform(0.4, 1.0), tm)
    return y



def whoosh(dur, r, peak=0.3, f_lo=350, f_hi=2200, width=0.8, tail=0.25, air=0.15):
    """noise whoosh: band centre and level rise to `peak` then fall (ease-out burst when peak is early)"""
    n = ns(dur)
    nz = colored(n, r, 0.6)
    t = np.arange(n) / SR
    env = np.where(t < peak, (t / peak) ** 2.2, np.exp(-(t - peak) / tail))
    fc = lambda T: f_lo + (f_hi - f_lo) * np.interp(T, t, np.where(t < peak, t / peak, np.exp(-(t - peak) / (tail * 1.3))))
    y = shape(nz, lambda T, F: np.exp(-0.5 * (np.log2(np.maximum(F[:, None], 20) / fc(T)[None, :]) / width) ** 2), 1024, 256)
    y = y * env + air * hp(nz, 4000) * env ** 2
    return fades(y, 0.005, 0.04)


# ================================================================ formant voices
VOW = {"a": (730, 1090, 2440, 3400), "o": (570, 840, 2410, 3400), "u": (300, 870, 2240, 3300), "U": (440, 1020, 2240, 3300),
       "A": (640, 1190, 2390, 3400), "e": (530, 1840, 2480, 3500), "i": (270, 2290, 3010, 3600), "ae": (660, 1720, 2410, 3400),
       "er": (490, 1350, 1690, 3300), "E": (580, 1700, 2500, 3500), "ei": (400, 2000, 2550, 3500)}
BWS = np.array([85.0, 110.0, 160.0, 220.0])


def vox(f0, forms, amp, r, scale=1.0, tilt=1.15, breath=0.12, fmax=5500.0, jitter=0.012):
    """additive source-filter voice: f0 (n,), forms (n, 4) formant tracks, amp (n,) -> mono"""
    n = len(f0)
    jit = 1 + jitter * smooth_noise(n, r, 18.0)
    ph = phase(f0 * jit)
    y = np.zeros(n)
    K = int(fmax / max(f0.min(), 60))
    Fm = forms * scale
    for k in range(1, K + 1):
        fk = k * f0
        H = np.ones(n)
        for i in range(4):
            Fi = Fm[:, i]
            H *= Fi ** 2 / np.sqrt((Fi ** 2 - fk ** 2) ** 2 + (fk * BWS[i] * (1 + 0.3 * (scale - 1))) ** 2)
        y += H * k ** (-tilt) * np.sin(k * ph + r.uniform(0, TAU)) * (fk < fmax)
    asp = peq(bp(r.standard_normal(n), 500, 5000, 1), float(np.mean(Fm[:, 1])), 8, 1.5)
    y = y / (np.std(y) + 1e-9) + breath * asp / (np.std(asp) + 1e-9)
    return y * amp


def _track(n, pts, t_rel):
    """pts = [(time_s, value)] -> per-sample curve"""
    return np.interp(t_rel, [p[0] for p in pts], [p[1] for p in pts])


def vowel_track(n, segs):
    """segs = [(time_s, vowel)] -> (n, 4) formant tracks with smooth transitions"""
    t = np.arange(n) / SR
    out = np.zeros((n, 4))
    for i in range(4):
        out[:, i] = np.interp(t, [s[0] for s in segs], [VOW[s[1]][i] for s in segs])
    return out



def whoa(r, base=None, dur=None):
    base = base or r.uniform(105, 165)
    d = dur or r.uniform(0.38, 0.55)
    n = ns(d)
    t = np.arange(n) / SR
    f0 = base * _track(n, [(0, 1.0), (d * 0.4, 1.35), (d, 1.1)], t)
    forms = vowel_track(n, [(0, "u"), (0.07, "o"), (d * 0.6, "a"), (d, "A")])
    amp = np.clip(t / 0.05, 0, 1) * np.clip((d - t) / 0.08, 0, 1)
    return vox(f0, forms, amp, r, r.uniform(0.95, 1.1), tilt=1.0, breath=0.25)


def babble(dur, r, base, scale, rate=4.2, active=0.75, fmax=3600):
    """one person talking far away: random syllables, consonant puffs, pauses"""
    n = ns(dur)
    t = np.arange(n) / SR
    segs, fp, ap = [], [], []
    tm = r.uniform(0, 0.4)
    vs = list(VOW)
    while tm < dur:
        if r.uniform() > active:
            tm += r.uniform(0.25, 0.8)
            ap += [(tm - 0.01, 0.0)]
            continue
        L = r.uniform(0.6, 1.4) / rate
        v = vs[r.integers(len(vs))]
        segs.append((tm + L * 0.5, v))
        fp += [(tm, r.uniform(0.9, 1.2)), (tm + L, r.uniform(0.8, 1.1))]
        ap += [(tm, 0.05), (tm + L * 0.25, r.uniform(0.6, 1.0)), (tm + L * 0.8, r.uniform(0.4, 0.8)), (tm + L, 0.05)]
        tm += L
    if len(segs) < 2:
        return np.zeros(n)
    forms = vowel_track(n, [(0, segs[0][1])] + segs)
    f0 = base * _track(n, [(0, 1.0)] + sorted(fp), t) * (1 - 0.08 * t / dur)
    amp = _track(n, [(0, 0.0)] + sorted(ap) + [(dur, 0.0)], t)
    y = vox(f0, forms, amp, r, scale, tilt=1.25, breath=0.2, fmax=fmax)
    cons = hp(r.standard_normal(n), 2500) * np.clip(np.abs(np.gradient(amp)) * SR * 0.02, 0, 1) * 0.3
    return y + cons


def hurrah(r, base, scale, kid=False):
    """one 'hurrah!' / 'hooray!' / 'hey!'"""
    kind = r.integers(3)
    if kind == 0:   # hur-RAH
        d = r.uniform(0.6, 0.85)
        segs = [(0, "er"), (0.08, "er"), (0.16, "a"), (d, "A")]
        fpts = [(0, 1.15), (0.12, 1.2), (0.2, 1.6), (d * 0.7, 1.5), (d, 1.15)]
    elif kind == 1:  # hoo-RAY
        d = r.uniform(0.55, 0.8)
        segs = [(0, "u"), (0.1, "U"), (0.2, "e"), (d * 0.6, "ei"), (d, "i")]
        fpts = [(0, 1.2), (0.15, 1.25), (0.25, 1.65), (d, 1.3)]
    else:           # HEY!
        d = r.uniform(0.3, 0.45)
        segs = [(0, "E"), (d * 0.7, "ei"), (d, "i")]
        fpts = [(0, 1.5), (0.08, 1.7), (d, 1.35)]
    n = ns(d)
    t = np.arange(n) / SR
    f0 = base * _track(n, fpts, t)
    forms = vowel_track(n, segs)
    amp = np.clip(t / 0.04, 0, 1) * np.clip((d - t) / 0.1, 0, 1) * (0.7 + 0.3 * np.clip((t - 0.15) / 0.1, 0, 1))
    h = hp(r.standard_normal(n), 800) * np.clip(1 - t / 0.06, 0, 1) * 0.4
    return vox(f0, forms, amp, r, scale, tilt=0.9 if not kid else 0.95, breath=0.3) + h


def applause(dur, r, people=36, env=None):
    n = ns(dur)
    out = np.zeros((2, n))
    for p in range(people):
        rate = r.uniform(3.6, 5.6)
        fc = r.uniform(900, 2600)
        cup = r.uniform(0.0, 0.6)
        tm = r.uniform(0, 1 / rate)
        y = np.zeros(n)
        while tm < dur:
            k = ns(tm)
            L = ns(0.05)
            if k + L >= n:
                break
            tl = np.arange(L) / SR
            c = reson(r.standard_normal(L), fc * r.uniform(0.9, 1.1), 1.4) * np.exp(-tl / r.uniform(0.005, 0.009))
            c += cup * reson(r.standard_normal(L), r.uniform(400, 700), 4) * np.exp(-tl / 0.012)
            y[k:k + L] += c * r.uniform(0.6, 1.0)
            tm += (1 / rate) * r.uniform(0.9, 1.1)
        out += pan(y, r.uniform(-0.9, 0.9))
    if env is not None:
        out *= env[None, :]
    return out


# =====================================================================================================================
# BRUITAGES DE LA CHAÎNE (synthèse maison, numpy/scipy)
# Chaque générateur prend (r, p) — r : générateur aléatoire, p : paramètres de la feuille — et renvoie
# (tampon stéréo (2, n), décalage de la crête en s). Le compositeur pose la crête sur t_s.
# =====================================================================================================================
from dsp import place, st as _st, widen as _widen, make_ir as _make_ir, convolve_st as _conv, shelf as _shelf, dbg as _dbg


def _pan_fil(y, p0, p1):
    """panoramique qui file de p0 à p1 (puissance constante)"""
    n = len(y)
    p = np.linspace(p0, p1, n)
    th = (np.clip(p, -1, 1) + 1) * np.pi / 4
    return np.stack([y * np.cos(th), y * np.sin(th)]) * np.sqrt(2)


def _salle(x, rt=0.6, mix=0.18, seed=5):
    ir = _make_ir(rt, seed, pre=0.008, hf=1.6)
    return _st(x) + mix * _conv(_st(x).mean(0), ir)


def b_whoosh(r, p):
    d = float(p.get("duree_s", 0.55))
    pk = 0.55 * d
    y = whoosh(d, r, peak=pk, f_lo=280, f_hi=2600, width=0.85, tail=0.22 * d, air=0.25)
    sens = -1 if p.get("sens", "droite") == "gauche" else 1
    return _pan_fil(y, -0.85 * sens, 0.85 * sens), pk


def b_impact(r, p):
    d = 1.6
    t = tt(d)
    nz = r.standard_normal(len(t))
    boom = np.exp(-t / 0.32) * np.sin(phase(68 * (1 - 0.42 * (1 - np.exp(-t / 0.12))))) * 1.6
    corps = np.exp(-t / 0.09) * np.sin(phase(118 * (1 + 0.3 * np.exp(-t / 0.01)))) * 0.9
    thump = lp(nz, 320, 2) * np.exp(-t / 0.03) * 1.2
    crack = bp(nz, 900, 7000, 2) * np.exp(-t / 0.006) * 0.9
    bois = resbank(lp(nz, 1500) * np.exp(-t / 0.02), [(f * r.uniform(0.95, 1.05), q, g) for f, q, g in TIMBER[:5]]) * 0.5
    y = boom + corps + thump + crack + bois
    y[:len(t)] += 0.15 * rattle(d, r, 25, np.exp(-t / 0.15), heavy=True)
    y = hp(y, 30, 2)
    return _salle(_widen(fades(y, 0.0, 0.2), r, 9, 0.5), 0.9, 0.15), 0.0


def b_pop(r, p):
    d = 0.2
    t = tt(d)
    h = float(p.get("hauteur", 1.0)) * r.uniform(0.95, 1.05)
    f = h * (360 + 820 * (1 - np.exp(-t / 0.018)))
    ph = phase(f)
    env = (1 - np.exp(-t / 0.002)) * np.exp(-t / 0.045)
    y = (np.sin(ph) + 0.25 * np.sin(2 * ph + 0.3)) * env
    y += bp(r.standard_normal(len(t)), 1200, 5000, 1) * np.exp(-t / 0.0025) * 0.35
    return _salle(fades(y, 0.0005, 0.02), 0.4, 0.1), 0.0


def b_ding(r, p):
    f = float(p.get("hz", 1568.0))
    d = 2.4
    t = tt(d)
    y = modal(d, [(f, 1.0, 1.1), (f * 1.0025, 0.7, 1.0), (f * 2.32, 0.35, 0.35), (f * 4.25, 0.15, 0.12), (f * 6.63, 0.06, 0.05)], r)
    y += hp(r.standard_normal(len(t)), 4000) * np.exp(-t / 0.0008) * 0.3
    return _salle(fades(y, 0.0003, 0.2), 1.0, 0.2), 0.0


def b_gratte(r, p):
    d = float(p.get("duree_s", 0.9))
    n = ns(d)
    y = np.zeros(n)
    tm = 0.0
    k = 0
    while tm < d - 0.05:
        L = r.uniform(0.07, 0.1)
        x = stick_slip(L, r.uniform(700, 1400), r, 0.45)
        x = resbank(x, [(r.uniform(2600, 3400), 6, 1.0), (r.uniform(4500, 5600), 7, 0.7), (r.uniform(7000, 8500), 8, 0.4)])
        x += bp(r.standard_normal(len(x)), 2000, 9000, 1) * 0.25
        x *= np.sin(np.pi * np.linspace(0, 1, len(x))) ** 1.5 * (1.0 if k % 2 == 0 else 0.75)
        _place_mono(y, x, tm)
        tm += L + r.uniform(0.005, 0.03)
        k += 1
    y = fades(y, 0.005, 0.03)
    return _widen(y, r, 6, 0.4), 0.0


def b_papier(r, p):
    var = p.get("variante", "feuille")
    if var == "froisse":
        d = float(p.get("duree_s", 0.7))
        n = ns(d)
        t = np.arange(n) / SR
        y = np.zeros(n)
        dens = 300 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7 + 10
        tm = 0.0
        while tm < d - 0.01:
            L = r.uniform(0.002, 0.009)
            c = bp(r.standard_normal(ns(0.02)), r.uniform(1200, 3000), r.uniform(4000, 9000), 1) * np.exp(-tt(0.02) / L)
            _place_mono(y, c * r.uniform(0.2, 1.0), tm)
            tm += r.exponential(1 / dens[min(ns(tm), n - 1)])
        y += bp(r.standard_normal(n), 600, 5000, 1) * np.sin(np.pi * t / d) ** 2 * 0.08
        return _widen(fades(y, 0.005, 0.05), r, 8, 0.6), 0.0
    # feuille qu'on tourne / qu'on pose : glissement d'air + claquement léger
    d = 0.45
    t = tt(d)
    nz = r.standard_normal(len(t))
    sw = shape(nz, lambda T_, F_: np.exp(-0.5 * (np.log2(np.maximum(F_[:, None], 20) / (1500 + 2500 * np.minimum(T_[None, :] / 0.25, 1))) / 1.0) ** 2), 512, 128)
    sw *= np.sin(np.pi * np.clip(t / 0.3, 0, 1)) ** 2 * 0.5
    flap = np.zeros(len(t))
    k = ns(0.28)
    flap[k:] = bp(nz[k:], 300, 4000, 1) * np.exp(-(t[k:] - t[k]) / 0.012)
    y = sw + flap * 0.9
    return _pan_fil(fades(y, 0.005, 0.04), -0.3, 0.3), 0.28


def _voix_type(r):
    k = r.uniform()
    if k < 0.45:
        return r.uniform(95, 140), r.uniform(0.95, 1.05)
    if k < 0.85:
        return r.uniform(175, 235), r.uniform(1.12, 1.2)
    return r.uniform(260, 330), r.uniform(1.25, 1.35)


def _rire(r, base, scale):
    n_syl = int(r.integers(4, 8))
    segs, fp, ap = [(0, "a")], [(0, 1.3)], [(0, 0.0)]
    tm = 0.02
    for j in range(n_syl):
        L = r.uniform(0.09, 0.13)
        segs += [(tm, "a"), (tm + L, "A")]
        fp += [(tm, 1.35 - 0.05 * j), (tm + L, 1.25 - 0.05 * j)]
        ap += [(tm, 0.0), (tm + 0.02, 1.0 - 0.08 * j), (tm + L * 0.8, 0.6), (tm + L, 0.0)]
        tm += L + r.uniform(0.04, 0.07)
    d = tm + 0.05
    n = ns(d)
    t = np.arange(n) / SR
    y = vox(base * _track(n, fp, t), vowel_track(n, segs), _track(n, ap + [(d, 0.0)], t), r, scale, tilt=1.0, breath=0.45)
    return y


def b_foule(r, p):
    var = p.get("variante", "murmure")
    d = float(p.get("duree_s", 2.5))
    n = ns(d)
    out = np.zeros((2, n))
    if var == "murmure":
        for v in range(int(p.get("voix", 12))):
            base, scale = _voix_type(r)
            y = babble(d, r, base, scale, r.uniform(3.6, 4.8), r.uniform(0.55, 0.8), fmax=3400)
            out += pan(lp(y, r.uniform(2200, 3400), 1) * r.uniform(0.3, 1.0), r.uniform(-0.85, 0.85))
        return fades(out, 0.3, 0.6), 0.0
    if var == "oh":
        for v in range(10):
            base, scale = _voix_type(r)
            y = whoa(r, base, r.uniform(0.45, 0.7))
            place(out, pan(lp(y, 3500, 1) * r.uniform(0.4, 1.0), r.uniform(-0.8, 0.8)), r.uniform(0.0, 0.12))
        return fades(out, 0.005, 0.2), 0.05
    if var == "rires":
        for v in range(int(p.get("voix", 8))):
            base, scale = _voix_type(r)
            for rep in range(1 + int(r.uniform() < 0.5)):
                y = _rire(r, base, scale)
                place(out, pan(lp(y, 4000, 1) * r.uniform(0.35, 1.0), r.uniform(-0.85, 0.85)), r.uniform(0.0, 0.35) + rep * r.uniform(0.6, 0.9))
        return fades(out, 0.005, 0.3), 0.05
    # acclamation
    t = np.arange(n) / SR
    for v in range(22):
        base, scale = _voix_type(r)
        h = hurrah(r, base, scale, kid=scale > 1.2)
        place(out, pan(lp(h, 4000, 1) * r.uniform(0.35, 1.0), r.uniform(-0.9, 0.9)), r.uniform(0.05, 0.9))
    env = np.interp(t, [0, 0.3, 0.9, d * 0.7, d], [0.0, 0.6, 1.0, 0.7, 0.0])
    out += applause(d, r, 36, env) * 0.9
    return fades(out, 0.02, 0.4), 0.1


def b_boing(r, p):
    d = float(p.get("duree_s", 0.75))
    t = tt(d)
    f0 = float(p.get("hz", 150.0))
    f = f0 * (1 + 0.35 * np.exp(-t / 0.22) * np.sin(TAU * 11 * t)) * (1 + 0.15 * np.exp(-t / 0.05))
    ph = phase(f)
    fc = 700 + 900 * np.exp(-t / 0.18) * (0.5 + 0.5 * np.sin(TAU * 11 * t))
    y = np.zeros(len(t))
    for k in range(1, 16):
        y += np.sin(k * ph) / k * np.exp(-((k * f - fc) / 500) ** 2)
    y *= (1 - np.exp(-t / 0.003)) * np.exp(-t / 0.28)
    return _salle(fades(y, 0.0005, 0.05), 0.5, 0.1), 0.0


def b_grincement(r, p):
    d = float(p.get("duree_s", 1.1))
    y = creak(d, r, 55, 150, WOOD, [(0, 0), (0.2, 1), (0.8, 0.8), (1, 0)], rough=0.15, scale=r.uniform(0.9, 1.1))
    y += 0.4 * creak(d, r, 300, 420, SMALLMETAL, [(0, 0), (0.3, 0.6), (0.7, 1), (1, 0)], rough=0.08, noise=0.01)
    return _salle(y, 0.7, 0.15), 0.0


def b_sirene(r, p):
    d = float(p.get("duree_s", 3.0))
    t = tt(d)
    if p.get("variante", "us") == "fr":
        f = np.where((t % 1.1) < 0.55, 435.0, 488.0)
        f = lp(f, 25, 1)
    else:
        f = 900 + 520 * np.sin(TAU * t / 1.9 - np.pi / 2)
    ph = phase(f)
    y = sum(np.sin(k * ph) / k for k in (1, 3, 5, 7)) + 0.3 * np.sin(2 * ph)
    y = bp(y, 400, 4000, 1)
    y = lp(y, 3200, 1)                                     # au loin
    y *= np.clip(t / 0.5, 0, 1) * np.clip((d - t) / 0.7, 0, 1)
    return _salle(_widen(y, r, 15, 0.6), 1.4, 0.35), 0.0


def b_tictac(r, p):
    d = float(p.get("duree_s", 2.0))
    n = ns(d)
    y = np.zeros(n)
    k = 0
    tm = 0.0
    while tm < d - 0.05:
        f = 2500 if k % 2 == 0 else 1900
        c = modal(0.06, [(f * r.uniform(0.98, 1.02), 1.0, 0.006), (f * 2.3, 0.4, 0.003)], r)
        c += hp(r.standard_normal(ns(0.06)), 2000) * np.exp(-tt(0.06) / 0.0008) * 0.5
        _place_mono(y, c, tm)
        tm += 0.5
        k += 1
    return pan(y, 0.2), 0.0


def b_clic(r, p):
    y = np.zeros(ns(0.12))
    for tm, f, a in [(0.0, 4200, 1.0), (0.028, 3100, 0.6)]:
        c = modal(0.06, [(f, 1.0, 0.004), (f * 1.9, 0.5, 0.002), (900, 0.4, 0.006)], r)
        c += hp(r.standard_normal(ns(0.06)), 2500) * np.exp(-tt(0.06) / 0.0006) * 0.6
        _place_mono(y, c * a, tm)
    return pan(y, 0.0), 0.0


def b_tampon(r, p):
    d = 0.6
    t = tt(d)
    nz = r.standard_normal(len(t))
    y = lp(nz, 220, 2) * np.exp(-t / 0.035) * 2.0
    y += np.exp(-t / 0.06) * np.sin(phase(95 * (1 + 0.3 * np.exp(-t / 0.008)))) * 1.2
    y += bp(nz, 700, 3500, 1) * np.exp(-t / 0.01) * 0.6
    y += resbank(lp(nz, 2000) * np.exp(-t / 0.01), [(f, q, g) for f, q, g in WOOD[:3]]) * 0.4
    return _salle(fades(y, 0.0, 0.1), 0.5, 0.12), 0.0


def b_coulisse(r, p):
    """sifflet à coulisse : glissando qui monte ou descend (chute, surprise)"""
    d = float(p.get("duree_s", 0.8))
    t = tt(d)
    descend = p.get("variante", "descend") != "monte"
    a, b = (1700.0, 420.0) if descend else (420.0, 1700.0)
    u = (t / d) ** (0.8 if descend else 1.3)
    f = a * (b / a) ** u * (1 + 0.006 * np.sin(TAU * 6 * t))
    ph = phase(f)
    y = np.sin(ph) + 0.06 * np.sin(2 * ph) + 0.03 * bp(r.standard_normal(len(t)), 1000, 6000, 1)
    y *= np.clip(t / 0.03, 0, 1) * np.clip((d - t) / 0.08, 0, 1)
    return _salle(fades(y, 0.002, 0.02), 0.6, 0.12), 0.0


def b_bip(r, p):
    """bip de censure télé (1 kHz pur) qui couvre un gros mot ; « duree_s » (défaut 0,38 s)"""
    d = float(p.get("duree_s", 0.38))
    t = tt(d)
    f = float(p.get("hz", 1000.0))
    y = np.sin(TAU * f * t) + 0.04 * np.sin(TAU * 2 * f * t)
    y *= np.clip(t / 0.006, 0, 1) * np.clip((d - t) / 0.006, 0, 1)
    return pan(y * 0.8, 0.0), 0.0


def b_klaxon(r, p):
    """klaxon de voiture (deux notes en tierce, timbre nasal) ; « duree_s » (défaut 0,45 s)"""
    d = float(p.get("duree_s", 0.45))
    t = tt(d)
    y = np.zeros(len(t))
    for f in (415.0, 523.0):
        ph = phase(f * (1 + 0.004 * np.sin(TAU * 7 * t)))
        y += np.sign(np.sin(ph)) * 0.35 + np.sin(2 * ph) * 0.2
    y = bp(y, 300, 3200, 2)
    y *= np.clip(t / 0.01, 0, 1) * np.clip((d - t) / 0.04, 0, 1)
    return _salle(fades(y, 0.002, 0.02), 0.4, 0.1), 0.0


# nom -> (générateur, décalage de niveau en dB par rapport à la règle « 6 dB sous la voix », description)
BRUITAGES = {
    "whoosh": (b_whoosh, -3.0, "souffle filé de gauche à droite (panoramique, transition rapide)"),
    "impact": (b_impact, 1.0, "choc sourd + craquement (secousse de caméra)"),
    "pop": (b_pop, -2.0, "« plop » qui monte (apparition d'un objet, d'une étiquette)"),
    "ding": (b_ding, -2.0, "clochette accordée sur la tonique (idée, bonne réponse)"),
    "gratte": (b_gratte, -2.0, "grattage (ticket à gratter, ongle, crayon)"),
    "papier": (b_papier, -2.0, "papier : « feuille » (glissé + claquement) ou « froisse »"),
    "foule": (b_foule, -3.0, "foule : « murmure », « oh », « rires », « acclamation »"),
    "boing": (b_boing, -2.0, "ressort de dessin animé"),
    "grincement": (b_grincement, -2.0, "porte ou trappe qui grince"),
    "sirene": (b_sirene, -4.0, "sirène de police au loin (« us » ou « fr »)"),
    "tictac": (b_tictac, -5.0, "horloge (tic-tac, 2 par seconde)"),
    "clic": (b_clic, -4.0, "clic mécanique (bouton, appareil photo)"),
    "tampon": (b_tampon, 0.0, "coup de tampon sur un document"),
    "coulisse": (b_coulisse, -3.0, "sifflet à coulisse (« descend » : chute, « monte » : surprise)"),
    "bip": (b_bip, 2.0, "bip de censure (1 kHz) qui couvre un gros mot ; « duree_s »"),
    "klaxon": (b_klaxon, -1.0, "klaxon de voiture (bouchons, queue de poisson) ; « duree_s »"),
}


# ================================================================ a22 v5 (16/12/2026) : pluie, prise, chute, raclement, ombre
def b_pluie(r, p):
    """pluie continue (« duree_s ») : souffle rosé filtré + milliers de gouttes (clics résonants), entrée et sortie en fondu"""
    d = float(p.get("duree_s", 4.0))
    n = ns(d)
    t = tt(d)
    lit = bp(colored(n, r, 1.0), 400, 7000, 2) * 0.35 * (1 + 0.15 * smooth_noise(n, r, 0.6))
    g = np.zeros(n)
    k = r.integers(0, n, int(d * 900))
    g[k] = r.uniform(0.2, 1.0, len(k)) * np.sign(r.standard_normal(len(k)))
    gouttes = hp(reson(g, 3200, 3) + 0.6 * reson(g, 1800, 4), 900, 2) * 0.5
    y = (lit + gouttes) * np.clip(t / 0.35, 0, 1) * np.clip((d - t) / 0.5, 0, 1)
    return _salle(widen(y, r, 13, 0.7), 0.8, 0.12), 0.0


def b_prise(r, p):
    """deux mains qui empoignent des manches : froissement d'étoffe sec + claque sourde"""
    d = 0.45
    t = tt(d)
    nz = r.standard_normal(len(t))
    tissu = bp(nz, 900, 5200, 2) * np.exp(-t / 0.06) * (1 + 0.5 * np.sin(t * 90))
    claque = lp(nz, 600, 2) * np.exp(-t / 0.018) * 1.4
    y = tissu + claque
    y2 = np.roll(y, ns(0.045)) * 0.8
    return _salle(fades(y + y2, 0.0005, 0.05), 0.5, 0.12), 0.0


def b_raclement(r, p):
    """semelles traînées sur la pierre (« duree_s ») : raclements rythmés, frottement granuleux"""
    d = float(p.get("duree_s", 1.2))
    t = tt(d)
    nz = r.standard_normal(len(t))
    pas = 0.5 + 0.5 * np.abs(np.sin(t * np.pi * 3.6))
    y = bp(nz, 1200, 4800, 2) * pas * (0.6 + 0.4 * smooth_noise(len(t), r, 8)) + 0.4 * lp(nz, 300) * pas
    return _salle(fades(y, 0.02, 0.1), 0.6, 0.15), 0.0


def b_chute(r, p):
    """corps qui tombe sur des pavés mouillés : choc sourd, os de bois, gerbe d'eau"""
    d = 1.4
    t = tt(d)
    nz = r.standard_normal(len(t))
    boom = np.exp(-t / 0.18) * np.sin(phase(58 * (1 - 0.3 * (1 - np.exp(-t / 0.08))))) * 1.5
    thump = lp(nz, 380, 2) * np.exp(-t / 0.035) * 1.3
    eau = bp(nz, 700, 6500, 2) * (np.exp(-t / 0.22) * np.clip(t / 0.01, 0, 1)) * 0.9
    g = np.zeros(len(t)); k = r.integers(ns(0.02), ns(0.7), 120); g[k] = r.uniform(0.3, 1, 120) * np.exp(-t[k] / 0.3)
    gouttes = hp(reson(g, 2600, 4), 900) * 0.6
    y = hp(boom + thump + eau + gouttes, 30, 2)
    return _salle(widen(fades(y, 0.0, 0.2), r, 9, 0.5), 0.9, 0.15), 0.0


def b_ombre(r, p):
    """l'ombre : son grave et étouffé (« duree_s ») — souffle très bas qui enfle, battement de sous-basse, comme entendu à travers un mur"""
    d = float(p.get("duree_s", 2.0))
    n = ns(d)
    t = tt(d)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    sub = np.sin(phase(41 + 3 * np.sin(t * 1.3))) * 1.0 + 0.5 * np.sin(phase(61.5))
    batt = 0.6 + 0.4 * np.sin(t * TAU * 1.1) ** 8
    souffle = lp(colored(n, r, 2.0), 220, 2) * 0.7
    y = lp((sub * batt + souffle) * env, 300, 4)
    return _salle(widen(y, r, 17, 0.4), 2.2, 0.3), 0.0


def b_extinction(r, p):
    """des flammes qui s'éteignent d'un coup : souffle aspiré grave (« whoomp ») qui retombe"""
    d = 1.3
    t = tt(d)
    nz = r.standard_normal(len(t))
    env = np.clip(t / 0.25, 0, 1) ** 2 * np.exp(-np.clip(t - 0.25, 0, None) / 0.18)
    y = lp(nz, 520, 2) * env * 1.2 + np.sin(phase(52)) * env * 0.8
    return _salle(widen(y, r, 13, 0.5), 1.6, 0.25), 0.25


BRUITAGES.update({
    "pluie": (b_pluie, -6.0, "pluie continue (« duree_s ») : souffle + gouttes"),
    "prise": (b_prise, -2.0, "deux mains qui empoignent des manches (étoffe + claque)"),
    "raclement": (b_raclement, -6.0, "semelles traînées sur la pierre (« duree_s »)"),
    "chute": (b_chute, 1.0, "corps qui tombe sur des pavés mouillés (choc + gerbe d'eau)"),
    "ombre": (b_ombre, -1.0, "l'ombre : grave, étouffé, qui enfle (« duree_s »)"),
    "extinction": (b_extinction, 0.0, "flammes qui s'éteignent d'un coup (souffle aspiré grave)"),
})


# ================================================================ a22 v6 (16/12/2026) : la ville au travail (forge, eau, roche, foudre, rue)
def b_forge(r, p):
    """le foyer s'embrase : souffle de flamme (« whoomp » qui monte), crépitement de braises, coup d'enclume au loin"""
    d = 1.6
    t = tt(d)
    nz = r.standard_normal(len(t))
    env = np.clip(t / 0.08, 0, 1) * np.exp(-t / 0.55)
    flamme = bp(nz, 120, 2600, 2) * env * 1.3 + np.sin(phase(70 + 40 * np.exp(-t / 0.2))) * env * 0.5
    g = np.zeros(len(t)); k = r.integers(0, len(t), 90); g[k] = r.uniform(0.2, 1, 90) * np.exp(-t[k] / 0.9)
    crepite = hp(reson(g, 3400, 6) + 0.5 * reson(g, 1900, 5), 1200) * 0.5
    enclume = np.zeros(len(t)); i0 = ns(0.32)
    tn = t[i0:] - t[i0]
    enclume[i0:] = (np.sin(phase(1240)) [:len(tn)] * 0.6 + np.sin(phase(2210))[:len(tn)] * 0.35 + np.sin(phase(3480))[:len(tn)] * 0.2) * np.exp(-tn / 0.35) * 0.35
    y = flamme + crepite + enclume
    return _salle(widen(fades(y, 0.002, 0.2), r, 11, 0.5), 0.7, 0.12), 0.0


def b_eau(r, p):
    """filet d'eau versé dans un seau (« duree_s ») : bouillonnement, glouglou qui monte en hauteur à mesure qu'il se remplit"""
    d = float(p.get("duree_s", 1.2))
    t = tt(d)
    nz = r.standard_normal(len(t))
    jet = bp(nz, 500, 5000, 2) * 0.5 * (0.7 + 0.3 * smooth_noise(len(t), r, 12))
    g = np.zeros(len(t)); k = r.integers(0, len(t), int(d * 60)); g[k] = r.uniform(0.3, 1, len(k))
    f = 500 + 700 * t / d
    bulles = np.zeros(len(t))
    for i in k:
        n2 = min(len(t) - i, ns(0.06)); tb = np.arange(n2) / SR
        bulles[i:i + n2] += np.sin(TAU * (f[i] + 900 * tb) * tb) * np.exp(-tb / 0.015) * g[i]
    y = (jet + bulles * 0.6) * np.clip(t / 0.05, 0, 1) * np.clip((d - t) / 0.2, 0, 1)
    return _salle(widen(y, r, 9, 0.4), 0.5, 0.12), 0.0


def b_roche(r, p):
    """pierres qui jaillissent du sol et s'empilent : grondement, frottements de pierre, chocs secs en cascade"""
    d = float(p.get("duree_s", 1.3))
    t = tt(d)
    nz = r.standard_normal(len(t))
    gronde = lp(colored(len(t), r, 2.0), 140, 2) * np.clip(t / 0.05, 0, 1) * np.exp(-t / 0.7) * 1.6
    frotte = bp(nz, 300, 2200, 2) * 0.35 * np.exp(-t / 0.6) * (0.5 + 0.5 * smooth_noise(len(t), r, 14))
    chocs = np.zeros(len(t))
    for _ in range(14):
        i = int(r.uniform(0.08, d * 0.85) * SR); n2 = min(len(t) - i, ns(0.12)); tb = np.arange(n2) / SR
        chocs[i:i + n2] += (lp(r.standard_normal(n2), 900, 2) * 1.6 + np.sin(TAU * r.uniform(180, 320) * tb) * 0.6) * np.exp(-tb / 0.03) * r.uniform(0.4, 1)
    y = hp(gronde + frotte + chocs, 30, 2)
    return _salle(widen(fades(y, 0.002, 0.2), r, 13, 0.5), 0.9, 0.15), 0.0


def b_foudre(r, p):
    """foudre qui file (« duree_s ») : crépitement électrique, bourdonnement qui grésille, claquement à la fin"""
    d = float(p.get("duree_s", 0.9))
    t = tt(d)
    nz = r.standard_normal(len(t))
    gres = hp(nz, 2500, 2) * (smooth_noise(len(t), r, 40) > 0.2) * 0.45
    bour = np.sign(np.sin(phase(110 + 30 * np.sin(t * 17)))) * 0.12
    zap = np.zeros(len(t)); i0 = max(0, len(t) - ns(0.25)); tb = np.arange(len(t) - i0) / SR
    zap[i0:] = (bp(r.standard_normal(len(tb)), 400, 6000, 2) * 1.6 + np.sin(phase(900 - 700 * tb / 0.25))[:len(tb)] * 0.4) * np.exp(-tb / 0.06)
    y = (gres + bour) * np.clip(t / 0.03, 0, 1) + zap
    return _salle(widen(fades(y, 0.001, 0.05), r, 7, 0.6), 0.6, 0.12), 0.0


def b_rue(r, p):
    """rue animée au loin (« duree_s ») : brouhaha de passants, oiseaux, marteau d'artisan"""
    d = float(p.get("duree_s", 4.0))
    n = ns(d)
    t = tt(d)
    y = np.zeros(n)
    for i in range(5):
        y += babble(d, r, r.uniform(110, 230), r.uniform(0.9, 1.2), active=0.55) * 0.12
    for _ in range(int(d * 1.5)):
        i = int(r.uniform(0, d - 0.3) * SR); n2 = ns(0.18); tb = np.arange(n2) / SR
        f0 = r.uniform(2800, 4200)
        y[i:i + n2] += np.sin(TAU * (f0 + 900 * np.sin(tb * 60)) * tb) * np.exp(-tb / 0.05) * 0.08
    for k in range(int(d / 0.7)):
        i = int((0.2 + k * 0.7) * SR); n2 = min(n - i, ns(0.2)); tb = np.arange(n2) / SR
        if n2 > 0: y[i:i + n2] += (np.sin(TAU * 1900 * tb) * 0.4 + lp(r.standard_normal(n2), 2000)) * np.exp(-tb / 0.03) * 0.05
    y = lp(y, 5000) * np.clip(t / 0.4, 0, 1) * np.clip((d - t) / 0.4, 0, 1)
    return _salle(widen(y, r, 15, 0.7), 1.0, 0.2), 0.0


BRUITAGES.update({
    "forge": (b_forge, -2.0, "foyer de forge qui s'embrase (souffle, braises, enclume)"),
    "eau": (b_eau, -4.0, "filet d'eau versé dans un seau (« duree_s »)"),
    "roche": (b_roche, -1.0, "pierres qui jaillissent et s'empilent (grondement, chocs)"),
    "foudre": (b_foudre, -3.0, "foudre qui file (crépitement, grésillement, claquement)"),
    "rue": (b_rue, -12.0, "rue animée au loin (passants, oiseaux, marteau) ; « duree_s »"),
})


# ================================================================ a22 v9 (16/12/2026) : la mère tousse, les pièces sur la table
def b_toux(r, p):
    """quinte de toux (« n » quintes, défaut 4, une toutes les 0,3 s) : souffle rauque bref et voisé, de plus en plus faible"""
    nq = int(p.get("n", 4)); d = 0.3 * nq + 0.5
    y = np.zeros(ns(d))
    for k in range(nq):
        n2 = ns(0.26); t = np.arange(n2) / SR
        env = np.clip(t / 0.008, 0, 1) * np.exp(-t / 0.07)
        nz = r.standard_normal(n2)
        souffle = bp(nz, 350, 3200, 2) * 1.0 + reson(nz, 800 + 120 * k, 5) * 0.25 + reson(nz, 1500, 6) * 0.15
        voix = np.sin(TAU * (230 - 40 * t / 0.26) * t) * np.exp(-t / 0.04) * 0.35
        a = (1.0 - 0.18 * k) * r.uniform(0.85, 1.0)
        i = ns(0.3 * k + r.uniform(-0.02, 0.02)); i = max(0, i)
        y[i:i + n2] += (souffle + voix) * env * a
    return _salle(widen(fades(lp(y, 4200), 0.0, 0.1), r, 5, 0.3), 0.5, 0.18), 0.0


def b_pieces(r, p):
    """quelques pièces posées / qui roulent sur une table en bois (« n », défaut 3) : tintements clairs, petit roulement"""
    nq = int(p.get("n", 3)); d = 0.25 * nq + 0.6
    y = np.zeros(ns(d))
    for k in range(nq):
        c = clink(r, f0=r.uniform(2600, 3600), dur=0.22, bright=1.2)
        i = ns(0.2 * k + r.uniform(0, 0.05)); y[i:i + len(c)] += c[: len(y) - i] * (1 - 0.15 * k)
    n2 = ns(0.4); t = np.arange(n2) / SR; i = ns(0.2 * nq)
    roule = bp(r.standard_normal(n2), 2500, 6000, 2) * (0.5 + 0.5 * np.sin(t * TAU * 18)) * np.exp(-t / 0.15) * 0.15
    y[i:i + n2] += roule[: len(y) - i]
    return _salle(widen(fades(y, 0.0, 0.1), r, 3, 0.3), 0.4, 0.12), 0.0


BRUITAGES.update({
    "toux": (b_toux, -4.0, "quinte de toux (« n » quintes) : souffle rauque bref et voisé"),
    "pieces": (b_pieces, -6.0, "pièces posées sur une table (« n ») : tintements, petit roulement"),
})


# ================================================================ a22 v10 (16/12/2026) : bruitage enregistré (fichier)
def b_fichier(r, p):
    """son déjà fabriqué (« fichier », chemin depuis essais/style-roblox, wav mono ou stéréo, 48 kHz conseillé) : rires de foule
    faits avec la voix de Sacha… « duree_s » coupe avec un fondu de sortie ; le début du fichier tombe sur t_s (« crete_s »
    pour décaler)."""
    import os, subprocess
    racine = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    f = os.path.join(racine, p["fichier"])
    raw = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).T.astype(np.float64)
    if "duree_s" in p:
        n = min(x.shape[1], ns(float(p["duree_s"])))
        x = x[:, :n].copy()
        fo = min(n, ns(0.3))
        x[:, n - fo:] *= np.linspace(1, 0, fo) ** 2
    return x, float(p.get("crete_s", 0.0))


BRUITAGES.update({
    "fichier": (b_fichier, -3.0, "son enregistré (« fichier ») : rires de la voix de Sacha…"),
})


# ================================================================ a24 (17/12/2026) : le tournoi (gong, verre qui se forme, bois, mains qui claquent, rire de l'ombre)
def b_gong(r, p):
    """gong de bronze (coup mou puis longue résonance de modes inharmoniques qui battent)"""
    d = 3.2
    t = tt(d)
    f0 = 92.0
    modes = [(1.0, 1.0, 2.2), (1.52, 0.7, 1.8), (2.31, 0.6, 1.5), (2.93, 0.45, 1.2), (4.1, 0.35, 0.9), (5.4, 0.22, 0.6)]
    y = np.zeros(len(t))
    for k, (m, a, tau) in enumerate(modes):
        y += a * np.sin(phase(f0 * m * (1 + 0.004 * np.sin(t * (2.5 + k)))) + k) * np.exp(-t / tau)
    nz = r.standard_normal(len(t))
    y += bp(nz, 700, 5000, 2) * np.exp(-t / 0.35) * 0.45 + lp(nz, 300, 2) * np.exp(-t / 0.02) * 1.0
    y *= np.clip(t / 0.004, 0, 1)
    return _salle(widen(fades(y, 0.0, 0.5), r, 11, 0.5), 1.8, 0.28), 0.0


def b_verre(r, p):
    """sable qui fond puis devient verre (« duree_s ») : crépitement de braise qui monte, sifflement de chaleur, tintements de cristal à la fin"""
    d = float(p.get("duree_s", 3.2))
    n = ns(d)
    t = tt(d)
    nz = r.standard_normal(n)
    env = np.clip(t / 1.2, 0, 1) ** 1.5
    sizzle = hp(nz, 3000, 2) * env * (smooth_noise(n, r, 55) > 0.0) * 0.25
    braise = lp(colored(n, r, 1.0), 260, 2) * env * 0.9
    g = np.zeros(n); k = r.integers(0, n, int(d * 90)); g[k] = r.uniform(0.3, 1, len(k)) * env[k]
    crep = hp(reson(g, 2900, 6) + 0.6 * reson(g, 4200, 5), 1500) * 0.6
    y = sizzle + braise + crep
    # le verre : tintements aigus qui apparaissent sur le dernier tiers
    for _ in range(14):
        ti = r.uniform(d * 0.62, d - 0.15); i = ns(ti); n2 = min(n - i, ns(0.5)); tb = np.arange(n2) / SR
        f = r.uniform(2400, 6200)
        y[i:i + n2] += (np.sin(TAU * f * tb) + 0.4 * np.sin(TAU * f * 2.76 * tb)) * np.exp(-tb / r.uniform(0.08, 0.22)) * r.uniform(0.08, 0.2)
    return _salle(widen(fades(y, 0.05, 0.4), r, 9, 0.5), 0.9, 0.15), 0.0


def b_bois(r, p):
    """barrière de bois qui éclate : claquement sec, éclats et planches qui roulent"""
    d = 1.4
    t = tt(d)
    nz = r.standard_normal(len(t))
    crack = bp(nz, 500, 5500, 2) * np.exp(-t / 0.05) * 1.6 + np.sin(phase(150 * np.exp(-t / 0.05))) * np.exp(-t / 0.06) * 1.2
    y = crack.copy()
    for _ in range(18):
        i = int(r.uniform(0.04, d * 0.8) * SR); n2 = min(len(t) - i, ns(0.1)); tb = np.arange(n2) / SR
        f = r.uniform(180, 520)
        y[i:i + n2] += (np.sin(TAU * f * tb) * 0.7 + lp(r.standard_normal(n2), 2500, 2) * 0.8) * np.exp(-tb / 0.018) * r.uniform(0.2, 0.8) * np.exp(-i / SR / 0.6)
    return _salle(widen(fades(y, 0.0, 0.2), r, 9, 0.5), 0.8, 0.14), 0.0


def b_claps(r, p):
    """mains qui applaudissent lentement (« n » claps, un toutes les « pas_s » s) : claquement sec de paumes"""
    n_cl = int(p.get("n", 4)); pas = float(p.get("pas_s", 0.55))
    d = pas * n_cl + 0.6
    y = np.zeros(ns(d))
    for k in range(n_cl):
        i = ns(0.02 + k * pas); n2 = ns(0.18); tb = np.arange(n2) / SR
        nz = r.standard_normal(n2)
        c = (bp(nz, 1200, 6500, 2) * np.exp(-tb / 0.012) * 1.5 + lp(nz, 700, 2) * np.exp(-tb / 0.02) * 0.8)
        y[i:i + n2] += c * r.uniform(0.85, 1.0)
    return _salle(widen(fades(y, 0.0, 0.3), r, 7, 0.4), 1.4, 0.3), 0.0


def b_roc_vole(r, p):
    """rocher lancé : souffle grave lourd (« duree_s » court) qui passe, puis rien (l'impact est un autre bruitage)"""
    d = float(p.get("duree_s", 0.5))
    t = tt(d)
    nz = r.standard_normal(len(t))
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.4
    y = (bp(nz, 120, 900, 2) * 1.2 + np.sin(phase(70 + 50 * env)) * 0.4) * env
    return _salle(widen(y, r, 9, 0.5), 0.7, 0.12), 0.0


def b_rire_ombre(r, p):
    """rire grave étouffé de l'ombre : voix très basse (≈ 62 Hz), voyelles « o », hoquets lents, comme entendu à travers un lit"""
    syl = int(p.get("n", 7))
    segs, fp, ap = [(0, "o")], [(0, 1.0)], [(0, 0.0)]
    tm = 0.05
    for j in range(syl):
        L = r.uniform(0.2, 0.28)
        segs += [(tm, "o"), (tm + L, "U")]
        fp += [(tm, 1.05 - 0.03 * j), (tm + L, 0.95 - 0.03 * j)]
        ap += [(tm, 0.0), (tm + 0.04, 1.0 - 0.05 * j), (tm + L * 0.8, 0.55), (tm + L, 0.0)]
        tm += L + r.uniform(0.08, 0.14)
    d = tm + 0.1
    n = ns(d)
    t = np.arange(n) / SR
    y = vox(62.0 * _track(n, fp, t), vowel_track(n, segs), _track(n, ap + [(d, 0.0)], t), r, 1.9, tilt=1.1, breath=0.3)
    y = lp(y, 900, 3)
    return _salle(widen(fades(y, 0.02, 0.3), r, 15, 0.5), 1.4, 0.22), 0.0


BRUITAGES.update({
    "gong": (b_gong, -3.0, "gong de bronze (coup + résonance)"),
    "verre": (b_verre, -4.0, "sable qui fond puis devient verre (« duree_s ») : braise, sifflement, tintements"),
    "bois": (b_bois, -1.0, "barrière de bois qui éclate"),
    "claps": (b_claps, -3.0, "mains qui applaudissent lentement (« n », « pas_s »)"),
    "roc_vole": (b_roc_vole, -4.0, "rocher lancé qui passe (« duree_s »)"),
    "rire_ombre": (b_rire_ombre, -4.0, "rire grave étouffé de l'ombre"),
})


# ================================================================ a24 v4 (17/12/2026) : combat de Côme contre Naïa (vague, eau qui bout, explosion de vapeur)
def b_vague(r, p):
    """vague lancée (« duree_s ») : masse d'eau qui monte (grondement + souffle), déferle (fracas blanc) puis ruisselle"""
    d = float(p.get("duree_s", 1.6))
    n = ns(d); t = tt(d)
    nz = r.standard_normal(n)
    monte = np.clip(t / (d * 0.35), 0, 1) ** 2
    deferle = np.exp(-np.clip(t - d * 0.35, 0, None) / 0.45) * (t > d * 0.35)
    corps = lp(colored(n, r, 1.0), 500, 2) * (monte * 0.6 + deferle * 1.2)
    blanc = bp(nz, 900, 7000, 2) * (monte * 0.25 + deferle * 0.9) * (0.75 + 0.25 * smooth_noise(n, r, 18))
    g = np.zeros(n); k = r.integers(ns(d * 0.35), n, int(d * 120)); g[k] = r.uniform(0.2, 1, len(k)) * np.exp(-(k / SR - d * 0.35) / 0.6)
    gouttes = hp(reson(g, 2400, 4) + 0.5 * reson(g, 1300, 5), 700, 2) * 0.4
    y = (corps + blanc + gouttes) * np.clip((d - t) / 0.25, 0, 1)
    return _salle(widen(y, r, 11, 0.7), 0.9, 0.16), 0.0


def b_bouillir(r, p):
    """eau qui se met à bouillir (« duree_s ») : frémissement aigu, puis grosses bulles graves de plus en plus serrées, sifflement de vapeur"""
    d = float(p.get("duree_s", 2.0))
    n = ns(d); t = tt(d)
    env = np.clip(t / d, 0, 1)
    fremit = hp(r.standard_normal(n), 2500, 2) * 0.12 * env
    y = fremit.copy()
    nb = int(d * 70)
    for j in range(nb):
        ti = d * np.sqrt(r.uniform(0, 1)); i = ns(ti); n2 = min(n - i, ns(0.09)); tb = np.arange(n2) / SR
        f0 = r.uniform(140, 420) * (1.3 - 0.6 * ti / d)
        y[i:i + n2] += np.sin(TAU * (f0 + 1600 * tb) * tb) * np.exp(-tb / r.uniform(0.02, 0.05)) * r.uniform(0.3, 1.0) * (0.3 + 0.7 * ti / d)
    siffle = bp(r.standard_normal(n), 3500, 9000, 2) * 0.18 * env ** 2
    y = (y + siffle) * np.clip((d - t) / 0.15, 0, 1)
    return _salle(widen(y, r, 9, 0.5), 0.7, 0.14), 0.0


def b_vapeur(r, p):
    """explosion de vapeur (« duree_s ») : boum sourd, souffle blanc énorme qui s'étale et siffle, puis retombe en chuintement"""
    d = float(p.get("duree_s", 2.4))
    n = ns(d); t = tt(d)
    nz = r.standard_normal(n)
    boum = np.sin(phase(65 * np.exp(-t / 0.25) + 35)) * np.exp(-t / 0.3) * 1.4 + lp(nz, 200, 2) * np.exp(-t / 0.08) * 1.2
    souffle = bp(colored(n, r, 0.6), 600, 8000, 2) * np.exp(-t / (d * 0.45)) * np.clip(t / 0.03, 0, 1) * 1.1
    chuinte = hp(nz, 4000, 2) * 0.35 * np.exp(-t / (d * 0.6)) * (0.6 + 0.4 * smooth_noise(n, r, 9))
    y = (boum + souffle + chuinte) * np.clip((d - t) / 0.3, 0, 1)
    return _salle(widen(y, r, 13, 0.8), 1.2, 0.22), 0.0


BRUITAGES.update({
    "vague": (b_vague, -3.0, "vague lancée (« duree_s ») : monte, déferle, ruisselle"),
    "bouillir": (b_bouillir, -4.0, "eau qui se met à bouillir (« duree_s ») : bulles qui grossissent, sifflement"),
    "vapeur": (b_vapeur, -2.0, "explosion de vapeur (« duree_s ») : boum sourd + souffle blanc qui siffle"),
})


# ================================================================ v02 « La montagne de cadeaux » (17/12/2026) : moteur, neige, paquets, tremblement
def b_moteur(r, p):
    """moteur diesel de pelleteuse (« duree_s ») : ralenti grave qui cogne (≈ 14 Hz), clapet métallique, souffle ; « force » 0…1.5"""
    d = float(p.get("duree_s", 2.0))
    fo = float(p.get("force", 1.0))
    n = ns(d)
    t = tt(d)
    cog = (np.mod(t * 13.5, 1.0) < 0.35).astype(float)
    cog = lp(cog, 90, 2)
    y = np.sin(phase(52 + 6 * np.sin(t * 2.1))) * (0.5 + 0.8 * cog) + 0.5 * np.sin(phase(104 + 12 * np.sin(t * 2.1))) * cog
    y += lp(colored(n, r, 1.5), 400, 2) * 0.6 * (0.6 + 0.6 * cog)
    y += bp(r.standard_normal(n), 800, 3000, 2) * 0.05 * cog
    y = lp(y, 1800, 2) * fo * np.clip(t / 0.25, 0, 1) * np.clip((d - t) / 0.4, 0, 1)
    return _salle(widen(y, r, 9, 0.5), 0.7, 0.12), 0.0


def b_neige(r, p):
    """pas dans la neige fraîche (« n » pas, « pas_s » cadence) : crissement grave et granuleux, deux appuis"""
    nb = int(p.get("n", 4))
    pas_s = float(p.get("pas_s", 0.5))
    d = nb * pas_s + 0.3
    y = np.zeros(ns(d))
    for k in range(nb):
        L = 0.17
        t = tt(L)
        nz = r.standard_normal(len(t))
        x = bp(nz, 1500, 7000, 2) * np.sin(np.pi * t / L) ** 1.3 * (0.6 + 0.4 * smooth_noise(len(t), r, 40))
        x += lp(nz, 260, 2) * np.exp(-t / 0.03) * 0.8
        _place_mono(y, x * r.uniform(0.7, 1.0), k * pas_s + r.uniform(-0.02, 0.02))
    return _pan_fil(fades(y, 0.005, 0.1), -0.25, 0.25), 0.0


def b_paquets(r, p):
    """paquets qui tombent ou s'empilent (« n » chocs, « duree_s » étalement) : chocs sourds de carton, froissement de papier"""
    nb = int(p.get("n", 6))
    d = float(p.get("duree_s", 1.0))
    y = np.zeros(ns(d + 0.5))
    for k in range(nb):
        L = 0.3
        t = tt(L)
        nz = r.standard_normal(len(t))
        f0 = r.uniform(70, 130)
        x = np.sin(phase(f0 * (1 - 0.3 * (1 - np.exp(-t / 0.04))))) * np.exp(-t / 0.07) * 1.1 + lp(nz, 700, 2) * np.exp(-t / 0.02) * 0.8
        x += bp(nz, 1500, 6000, 1) * np.exp(-t / 0.05) * 0.3
        _place_mono(y, x * r.uniform(0.5, 1.0), r.uniform(0, d))
    return _salle(widen(fades(y, 0.002, 0.1), r, 9, 0.5), 0.6, 0.12), 0.0


def b_tremble(r, p):
    """plafond qui craque et tremble (« duree_s ») : grondement très grave, craquements de carton, poussière"""
    d = float(p.get("duree_s", 2.0))
    n = ns(d)
    t = tt(d)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.8
    gr = lp(colored(n, r, 2.0), 160, 2) * 1.4 + np.sin(phase(38 + 5 * np.sin(t * 7))) * 0.7
    cr = np.zeros(n)
    k = r.integers(0, n, int(d * 18))
    cr[k] = r.uniform(0.2, 1.0, len(k)) * np.sign(r.standard_normal(len(k)))
    cr = bp(reson(cr, 500, 6), 200, 2500, 1) * 0.7
    y = (gr * (0.6 + 0.4 * np.sin(t * TAU * 6.5) ** 2) + cr) * env
    return _salle(widen(y, r, 11, 0.5), 1.4, 0.2), 0.0


BRUITAGES.update({
    "moteur": (b_moteur, -4.0, "moteur diesel de pelleteuse (« duree_s », « force »)"),
    "neige": (b_neige, -6.0, "pas dans la neige fraîche (« n », « pas_s »)"),
    "paquets": (b_paquets, -3.0, "paquets qui tombent (« n », « duree_s »)"),
    "tremble": (b_tremble, -3.0, "plafond qui craque et tremble (« duree_s »)"),
})


# ================================================================ « Les lutins » (v03, 17/12/2026)
def _cloche(r, f, d=0.9, tau=0.28):
    """une clochette (grelot) : trois modes inharmoniques + cliquetis d'attaque"""
    t = tt(d)
    y = modal(d, [(f, 1.0, tau), (f * 2.76, 0.35, tau * 0.45), (f * 5.4, 0.12, tau * 0.2)], r)
    y += hp(r.standard_normal(len(t)), 5000) * np.exp(-t / 0.0012) * 0.25
    return y


def b_pouf(r, p):
    """« pouf » à grelots : bouffée de nuage (souffle mou + coup sourd qui descend) puis gerbe de clochettes qui scintillent"""
    d = 1.5
    t = tt(d)
    nz = r.standard_normal(len(t))
    souffle = (lp(nz, 2200, 2) * np.exp(-t / 0.09) + 0.3 * bp(nz, 2500, 9000, 1) * np.exp(-t / 0.04)) * (1 - np.exp(-t / 0.004))
    corps = np.sin(phase(260 * (1 - 0.55 * (1 - np.exp(-t / 0.06))))) * np.exp(-t / 0.11) * (1 - np.exp(-t / 0.002)) * 0.9
    y = souffle * 0.9 + corps
    notes = [2349, 2794, 3136, 3520, 4186, 4699, 3951, 5274]
    for k in range(9):
        f = notes[r.integers(0, len(notes))] * r.uniform(0.99, 1.01)
        _place_mono(y, _cloche(r, f, 0.9, r.uniform(0.15, 0.3)) * r.uniform(0.25, 0.5) * (1 - k * 0.07), 0.05 + k * r.uniform(0.04, 0.07))
    return _salle(widen(fades(y, 0.0004, 0.25), r, 9, 0.4), 0.7, 0.14), 0.0


def b_clochettes(r, p):
    """grelots secoués (« duree_s », « n » clochettes) : nuage de clochettes aiguës, aléatoire, qui s'efface"""
    d = float(p.get("duree_s", 1.2))
    nb = int(p.get("n", 14))
    y = np.zeros(ns(d + 0.9))
    for k in range(nb):
        f = r.choice([2637, 3136, 3520, 4186, 4699, 5274, 3951]) * r.uniform(0.99, 1.01)
        u = r.uniform(0, 1) ** 1.3
        _place_mono(y, _cloche(r, f, 0.8, r.uniform(0.12, 0.26)) * r.uniform(0.3, 0.8) * (1 - 0.5 * u), u * d)
    return _pan_fil(fades(y, 0.002, 0.3), -0.3, 0.3) * 1.0, 0.0


def b_atelier(r, p):
    """atelier des lutins (« duree_s », continu) : petits marteaux de bois, ronronnement de machines, clic de machine à coudre, quelques grelots au loin"""
    d = float(p.get("duree_s", 4.0))
    n = ns(d)
    t = tt(d)
    y = np.zeros(n)
    # ronronnement : tapis roulants et machines
    y += lp(colored(n, r, 1.8), 220, 2) * 0.55 + np.sin(phase(62 + 3 * np.sin(t * 1.3))) * 0.12
    y += bp(r.standard_normal(n), 900, 2600, 1) * 0.04 * (0.6 + 0.4 * smooth_noise(n, r, 6))
    # petits coups de marteau de bois (une cinquantaine de lutins, loin) : tok sec + résonance
    for k in range(int(d * 9)):
        L = 0.12
        tl = tt(L)
        f = r.uniform(420, 900)
        x = np.sin(phase(f * (1 - 0.15 * (1 - np.exp(-tl / 0.01))))) * np.exp(-tl / 0.018) * 0.8 + bp(r.standard_normal(len(tl)), 1500, 5000, 1) * np.exp(-tl / 0.004) * 0.5
        _place_mono(y, x * r.uniform(0.2, 0.7), r.uniform(0, d - 0.15))
    # machine à coudre / cliquetis rapides
    for k in range(int(d * 3)):
        t0 = r.uniform(0, d - 0.6)
        for j in range(int(r.integers(5, 12))):
            L = 0.02
            tl = tt(L)
            _place_mono(y, bp(r.standard_normal(len(tl)), 2500, 7000, 1) * np.exp(-tl / 0.004) * 0.25, t0 + j * 0.045)
    # grelots au loin
    for k in range(int(d * 1.2)):
        _place_mono(y, _cloche(r, r.choice([2637, 3136, 3520, 4186]), 0.6, 0.15) * 0.12, r.uniform(0, d - 0.2))
    return _salle(widen(fades(y, 0.5, 0.6), r, 9, 0.5), 1.1, 0.25), 0.0


def b_porte_grince(r, p):
    """porte lourde qui grince longuement en s'entrouvrant (« duree_s ») : bois grave qui glisse, couinement de gonds, petit claquement de loquet à la fin"""
    d = float(p.get("duree_s", 1.7))
    y = creak(d, r, 38, 105, WOOD, [(0, 0), (0.12, 1), (0.6, 0.75), (1, 0)], rough=0.2, noise=0.03, scale=0.8)
    y += 0.5 * creak(d, r, 240, 520, SMALLMETAL, [(0, 0), (0.2, 0.5), (0.55, 1), (0.85, 0.3), (1, 0)], rough=0.1, noise=0.01)
    y = np.concatenate([y, np.zeros(ns(0.15))])
    t = tt(0.1)
    clac = (np.sin(phase(180)) * np.exp(-t / 0.02) * 0.6 + bp(r.standard_normal(len(t)), 800, 4000, 1) * np.exp(-t / 0.005) * 0.4) * 0.5
    _place_mono(y, clac, d + 0.02)
    return _salle(y, 0.9, 0.2), 0.0


def b_fauteuil_pivote(r, p):
    """fauteuil de bureau qui pivote lentement (« duree_s ») : cuir qui craque, couinement de l'axe, roulettes, grave et lent"""
    d = float(p.get("duree_s", 1.5))
    n = ns(d)
    t = tt(d)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6
    y = creak(d, r, 22, 48, [(f, q, g) for f, q, g in TIMBER[:4]], [(0, 0), (0.2, 1), (0.8, 0.9), (1, 0.2)], rough=0.25, noise=0.02)
    y += 0.55 * creak(d, r, 70, 130, SMALLMETAL, [(0, 0), (0.25, 0.7), (0.7, 1), (1, 0.1)], rough=0.12, noise=0.01, scale=0.6)
    y += lp(colored(n, r, 1.5), 700, 2) * 0.18 * env + np.sin(phase(55 + 8 * t / d)) * 0.08 * env
    return _salle(widen(fades(y, 0.01, 0.08), r, 9, 0.4), 0.9, 0.18), 0.0


BRUITAGES.update({
    "pouf": (b_pouf, -1.0, "« pouf » à grelots : nuage + gerbe de clochettes (changement en lutin)"),
    "clochettes": (b_clochettes, -6.0, "grelots secoués (« duree_s », « n »)"),
    "atelier": (b_atelier, -9.0, "atelier des lutins (« duree_s ») : marteaux, machines, clics, grelots"),
    "porte_grince": (b_porte_grince, -3.0, "porte lourde qui grince en s'entrouvrant (« duree_s »)"),
    "fauteuil_pivote": (b_fauteuil_pivote, -3.0, "fauteuil de bureau qui pivote lentement (« duree_s »)"),
})


# ================================================================ a55 (22/12/2026) : pas, vent, grillons, oiseaux, feu, ballon, volet (ajouts seuls)
def b_pas(r, p):
    """un pas (« variante » : « dalle » = semelle sur la pierre avec écho, « paves » = course sèche, « herbe » = froissement doux)"""
    var = p.get("variante", "dalle")
    d = 0.3
    t = tt(d)
    nz = r.standard_normal(len(t))
    if var == "herbe":
        y = bp(nz, 700, 4200, 2) * np.exp(-t / 0.05) * np.clip(t / 0.012, 0, 1) + lp(nz, 260, 2) * np.exp(-t / 0.02) * 1.2
        return _salle(fades(y, 0.002, 0.05), 0.35, 0.05), 0.0
    talon = np.sin(phase(105 * r.uniform(0.9, 1.1) * (1 - 0.3 * (1 - np.exp(-t / 0.03))))) * np.exp(-t / 0.028) * 1.1
    claque = bp(nz, 800, 3800, 2) * np.exp(-t / 0.007) * 0.9 + lp(nz, 500, 2) * np.exp(-t / 0.02) * 1.0
    y = fades(talon + claque, 0.0005, 0.04)
    if var == "paves":
        return _salle(y, 0.4, 0.1), 0.0
    y = np.concatenate([y, np.zeros(ns(0.5))])
    return _salle(y, 1.3, 0.3), 0.0


def b_vent(r, p):
    """vent seul (« duree_s ») : souffle large qui respire, léger sifflement, entrée et sortie en fondu (« fondu_s »)"""
    d = float(p.get("duree_s", 4.0))
    n = ns(d)
    t = tt(d)
    f = float(p.get("fondu_s", 0.5))
    souffle = bp(colored(n, r, 1.3), 120, 1100, 2) * (1 + 0.45 * smooth_noise(n, r, 0.7))
    sif = reson(r.standard_normal(n), 620, 14) * (0.5 + 0.5 * smooth_noise(n, r, 0.5))
    y = souffle / (np.std(souffle) + 1e-9) + 0.22 * sif / (np.std(sif) + 1e-9)
    y *= np.clip(t / f, 0, 1) * np.clip((d - t) / f, 0, 1)
    return widen(y, r, 19, 0.8), 0.0


def b_grillons(r, p):
    """grillons de nuit (« duree_s ») : trois insectes à des hauteurs et des cadences différentes, discrets"""
    d = float(p.get("duree_s", 4.0))
    n = ns(d)
    t = tt(d)
    out = np.zeros((2, n))
    for f0, per, pn in ((4350, 0.74, -0.6), (4720, 0.93, 0.55), (3980, 1.31, 0.1)):
        env = np.zeros(n)
        tm = r.uniform(0, per)
        while tm < d:
            for k in range(3):
                i = ns(tm + 0.045 * k); m = min(n - i, ns(0.028))
                if m > 0:
                    env[i:i + m] = np.sin(np.pi * np.arange(m) / m) ** 2
            tm += per * r.uniform(0.92, 1.1)
        out += pan(np.sin(TAU * f0 * t) * env * r.uniform(0.6, 1.0), pn)
    return out * np.clip(t / 0.4, 0, 1) * np.clip((d - t) / 0.4, 0, 1), 0.0


def b_oiseaux(r, p):
    """oiseaux : « variante » « envol » (nuée qui passe : battements d'ailes + petits cris) ou « chant » (matin), « duree_s »"""
    d = float(p.get("duree_s", 2.0))
    n = ns(d)
    t = tt(d)
    y = np.zeros(n)
    envol = p.get("variante", "chant") == "envol"
    if envol:
        for _ in range(int(d * 34)):
            L = ns(0.05); i = int(r.uniform(0, d - 0.06) * SR); tb = np.arange(L) / SR
            y[i:i + L] += lp(r.standard_normal(L), r.uniform(900, 2200), 2) * np.sin(np.pi * tb / 0.05) ** 2 * r.uniform(0.2, 0.9)
    for _ in range(int(d * (5 if envol else 3.2))):
        base = r.uniform(2400, 4200); tm = r.uniform(0, max(0.05, d - 0.4))
        for k in range(int(r.integers(1, 4))):
            L = ns(r.uniform(0.05, 0.11)); i = ns(tm + 0.13 * k); L = min(L, n - i)
            if L <= 0:
                break
            tb = np.arange(L) / SR
            fr = base * (1 + r.uniform(-0.25, 0.35) * tb / 0.1) + 160 * np.sin(tb * 220)
            y[i:i + L] += np.sin(phase(fr)) * np.sin(np.pi * np.arange(L) / L) ** 2 * r.uniform(0.25, 0.6)
    y *= np.clip(t / 0.2, 0, 1) * np.clip((d - t) / 0.3, 0, 1)
    if envol:
        return _salle(_pan_fil(y, -0.7, 0.7), 1.2, 0.2), 0.0
    return _salle(widen(y, r, 23, 0.8), 1.2, 0.25), 0.0


def b_feu(r, p):
    """feu qui brûle (« duree_s ») : souffle grave qui ondule et crépitements secs"""
    d = float(p.get("duree_s", 2.0))
    n = ns(d)
    t = tt(d)
    lit = bp(colored(n, r, 1.5), 90, 900, 2)
    lit = lit / (np.std(lit) + 1e-9) * 0.12 * (1 + 0.4 * smooth_noise(n, r, 3))
    g = np.zeros(n); k = r.integers(0, n, int(d * 26)); g[k] = r.uniform(0.15, 1.0, len(k)) ** 2
    crep = hp(reson(g, 2600, 3) + 0.5 * reson(g, 1300, 4), 700)
    crep = crep / (np.abs(crep).max() + 1e-9)
    y = (lit + crep) * np.clip(t / 0.12, 0, 1) * np.clip((d - t) / 0.35, 0, 1)
    return _salle(widen(y, r, 11, 0.4), 0.5, 0.1), 0.0


def b_rebond(r, p):
    """rebond d'un ballon de jeu en cuir/caoutchouc sur les pavés (« hauteur »)"""
    d = 0.35
    t = tt(d)
    h = float(p.get("hauteur", 1.0))
    f = h * 150 * (1 + 0.7 * np.exp(-t / 0.015))
    y = np.sin(phase(f)) * np.exp(-t / 0.055) + 0.4 * np.sin(phase(f * 2.31)) * np.exp(-t / 0.03)
    y += bp(r.standard_normal(len(t)), 600, 3200, 1) * np.exp(-t / 0.006) * 0.5
    return _salle(fades(y, 0.0005, 0.04), 0.5, 0.14), 0.0


def b_volet(r, p):
    """volet de bois qui claque contre le mur"""
    d = 0.4
    t = tt(d)
    nz = r.standard_normal(len(t))
    y = resbank(lp(nz, 3500) * np.exp(-t / 0.008), [(f * r.uniform(0.92, 1.08), q, g) for f, q, g in WOOD]) * 1.4
    y += bp(nz, 900, 5000, 2) * np.exp(-t / 0.004) * 0.7 + lp(nz, 300, 2) * np.exp(-t / 0.02)
    return _salle(fades(y, 0.0003, 0.05), 0.6, 0.15), 0.0


def b_eclatement(r, p):
    """ballon qui éclate : claquement sec, coup d'air, lambeaux qui retombent"""
    d = 0.9
    t = tt(d)
    nz = r.standard_normal(len(t))
    y = hp(nz, 500, 2) * np.exp(-t / 0.012) * 1.8 + lp(nz, 420, 2) * np.exp(-t / 0.05) * 1.4
    y += np.sin(phase(90 * (1 - 0.4 * (1 - np.exp(-t / 0.05))))) * np.exp(-t / 0.09)
    y += bp(nz, 1500, 6000, 2) * np.exp(-((t - 0.16) / 0.09) ** 2) * 0.18 * np.abs(smooth_noise(len(t), r, 30))
    return _salle(widen(fades(y, 0.0002, 0.1), r, 7, 0.5), 1.0, 0.2), 0.0


def b_envol(r, p):
    """ballon qui file dans l'air (« duree_s ») : sifflement doux qui monte puis s'éloigne, sur un souffle"""
    d = float(p.get("duree_s", 3.0))
    n = ns(d)
    t = tt(d)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.2
    f = 880 + 520 * (t / d) ** 1.4 + 9 * np.sin(t * TAU * 5.2)
    sif = np.sin(phase(f)) * 0.45 + bp(r.standard_normal(n), 900, 2600, 2) * 0.35
    y = sif * env * (1 + 0.15 * smooth_noise(n, r, 4))
    return _salle(_pan_fil(y, -0.4, 0.4), 1.4, 0.25), 0.0


def b_halete(r, p):
    """souffle court de coureur (« n » expirations, « pas_s » entre deux) : air seul, sans voix"""
    nq = int(p.get("n", 6)); pas = float(p.get("pas_s", 0.42))
    y = np.zeros(ns(nq * pas + 0.3))
    for k in range(nq):
        L = ns(0.2 if k % 2 else 0.24); tb = np.arange(L) / SR
        x = bp(r.standard_normal(L), 500 if k % 2 else 800, 2200 if k % 2 else 3200, 2) * np.sin(np.pi * np.arange(L) / L) ** 2
        i = ns(k * pas)
        y[i:i + L] += x * (1.0 if k % 2 == 0 else 0.6)
    return _salle(y, 0.3, 0.06), 0.0


BRUITAGES.update({
    "pas": (b_pas, -7.0, "un pas (« dalle » résonnant, « paves », « herbe »)"),
    "vent": (b_vent, -10.0, "vent seul (« duree_s »)"),
    "grillons": (b_grillons, -15.0, "grillons de nuit (« duree_s »)"),
    "oiseaux": (b_oiseaux, -9.0, "oiseaux : « envol » ou « chant » (« duree_s »)"),
    "feu": (b_feu, -8.0, "feu qui brûle et crépite (« duree_s »)"),
    "rebond": (b_rebond, -4.0, "rebond d'un ballon sur les pavés"),
    "volet": (b_volet, -4.0, "volet de bois qui claque"),
    "eclatement": (b_eclatement, 0.0, "ballon qui éclate"),
    "envol": (b_envol, -9.0, "ballon qui file dans l'air (« duree_s »)"),
    "halete": (b_halete, -9.0, "souffle court de coureur (« n », « pas_s »)"),
})
