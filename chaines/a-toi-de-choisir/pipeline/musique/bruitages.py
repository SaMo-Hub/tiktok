# Bruitages synthétisés de la chaîne « À toi de choisir » (repris de karma-au-volant, + « toc »).
# Première partie : générateurs portés du dépôt « claude-animated-shorts » (templates/audio/sfx_gen.py), licence MIT,
# Copyright (c) 2026 Mr omi (texte MIT : https://opensource.org/license/mit) : moteur de grincement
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
# BRUITAGES DE LA CHAÎNE « Karma au volant » (synthèse maison, numpy/scipy)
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



# ---------------------------------------------------------------- bruitages de la route (Karma au volant)
def b_klaxon(r, p):
    """klaxon à deux tons (tierce majeure), nasal ; duree_s court (0,3) ou long (1,0)"""
    d = float(p.get("duree_s", 0.55))
    t = tt(d)
    base = float(p.get("hz", 415.0)) * r.uniform(0.99, 1.01)
    y = np.zeros(len(t))
    for f, a in ((base, 1.0), (base * 1.26, 0.9)):
        ph = phase(f * (1 + 0.0015 * np.sin(TAU * 7 * t)))
        y += a * sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 12))
    y = bp(y, 300, 3800, 1)
    y *= (1 - np.exp(-t / 0.006)) * np.clip((d - t) / 0.03, 0, 1) * (1 + 0.3 * np.exp(-t / 0.05))
    return _pan_fil(_salle(fades(y, 0.002, 0.02), 0.5, 0.12).mean(0), -0.15, 0.15), 0.03


def b_crissement(r, p):
    """pneus qui crissent (freinage serré) : bruit large résonnant, grain de caoutchouc, hauteur qui retombe"""
    d = float(p.get("duree_s", 1.0))
    t = tt(d)
    nz = r.standard_normal(len(t))
    fc = 2300 - 650 * (t / d) + 120 * np.sin(TAU * 9 * t)
    y = np.zeros(len(t))
    for h, a in ((1.0, 1.0), (1.55, 0.6), (2.3, 0.3)):
        ph = phase(fc * h)
        y += a * np.sin(ph) * (0.6 + 0.4 * smooth_noise(len(t), r, 40))
    y = 0.55 * y + 0.9 * bp(nz, 1400, 4200, 2) * (0.6 + 0.4 * np.sin(TAU * 85 * t) ** 2) + 0.25 * hp(nz, 5000)
    y *= np.clip(t / 0.05, 0, 1) ** 0.8 * np.clip((d - t) / 0.25, 0, 1) ** 1.4
    return _pan_fil(_salle(y, 0.5, 0.1).mean(0), -0.3, 0.3), 0.1


def b_phares(r, p):
    """appel de phares : relais « clac » + petit souffle montant"""
    d = 0.22
    t = tt(d)
    y = bp(r.standard_normal(len(t)), 1500, 5500, 1) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2 * 0.5
    y += hp(r.standard_normal(len(t)), 2500) * np.exp(-t / 0.002) * 0.7
    return _salle(fades(y, 0.0005, 0.03), 0.4, 0.1), 0.0


def b_flash(r, p):
    """flash de radar : « clic » sec + éclair électrique qui retombe"""
    d = 0.5
    t = tt(d)
    f = 7000 * np.exp(-t / 0.08) + 700
    y = np.sin(phase(f)) * np.exp(-t / 0.06) * 0.7
    y += bp(r.standard_normal(len(t)), 3000, 12000, 1) * np.exp(-t / 0.02) * 0.6
    y += hp(r.standard_normal(len(t)), 4000) * np.exp(-t / 0.0006) * 1.0
    return _salle(fades(y, 0.0003, 0.1), 0.6, 0.15), 0.0


def b_clignotant(r, p):
    """clignotant : tic-tac de relais, 2,7 fois par seconde ; duree_s"""
    d = float(p.get("duree_s", 2.0))
    n = ns(d)
    y = np.zeros(n)
    tm, k = 0.0, 0
    while tm < d - 0.08:
        f = 2000 if k % 2 == 0 else 1500
        c = modal(0.07, [(f * r.uniform(0.98, 1.02), 1.0, 0.008), (f * 2.4, 0.5, 0.004), (700, 0.4, 0.01)], r)
        c += hp(r.standard_normal(ns(0.07)), 1800) * np.exp(-tt(0.07) / 0.0009) * 0.7
        _place_mono(y, c, tm)
        tm += 0.37
        k += 1
    return pan(y, 0.25), 0.0


def b_kaching(r, p):
    """caisse enregistreuse : clac du tiroir puis cloche (l'amende tombe)"""
    d = 1.6
    t = tt(d)
    y = np.zeros(len(t))
    clac = bp(r.standard_normal(ns(0.12)), 400, 3500, 1) * np.exp(-tt(0.12) / 0.02) * 1.0
    clac += modal(0.12, [(210, 1.0, 0.03), (520, 0.5, 0.02)], r)
    _place_mono(y, clac, 0.0)
    for tm, f in ((0.09, 2093.0), (0.17, 3136.0)):
        c = modal(1.2, [(f, 1.0, 0.8), (f * 2.76, 0.4, 0.2), (f * 5.4, 0.15, 0.08)], r)
        _place_mono(y, c * 0.7, tm)
    return _salle(fades(y, 0.0003, 0.2), 0.7, 0.15), 0.09


def b_moteur(r, p):
    """voiture qui passe ou démarre : ronflement dont la hauteur monte puis retombe (effet Doppler), panoramique qui file ;
    variante « demarre » : ralenti puis montée en régime"""
    d = float(p.get("duree_s", 2.0))
    t = tt(d)
    u = t / d
    if p.get("variante", "passe") == "demarre":
        rpm = 38 + 70 * u ** 2.2
        pk = d * 0.9
        a = u ** 0.7
        p0, p1 = -0.4, 0.4
    else:
        rpm = 52 + 55 * np.exp(-((u - 0.45) / 0.2) ** 2) - 30 * np.clip((u - 0.5) * 2, 0, 1) ** 1.5 + 10
        pk = d * 0.45
        a = np.sin(np.pi * np.clip(u, 0, 1)) ** 1.6
        p0, p1 = -0.9, 0.9
    ph = phase(rpm)
    y = sum(np.sin(k * ph + k) / k ** 0.7 for k in range(1, 18))
    y *= 1 + 0.35 * np.sin(TAU * 4 * rpm / 52 * t)                                  # ratés des cylindres
    w = np.clip(a, 0, 1)
    y = lp(y, 200, 2) * (1 - w) + lp(y, 1000, 2) * w                                # plus clair quand elle approche
    y += 0.12 * bp(r.standard_normal(len(t)), 200, 2500, 1) * a                      # bruit de roulement
    y *= a
    return _pan_fil(_salle(y, 0.5, 0.1).mean(0), p0, p1), pk


def b_trombone(r, p):
    """« wah-wah-wah-waaah » : trombone bouché qui tombe, la dernière note glisse vers le bas"""
    base = float(p.get("hz", 233.0))
    notes = [(0.0, 0.34, 1.0, 0.0), (0.4, 0.34, 0.944, 0.0), (0.8, 0.34, 0.891, 0.0), (1.2, 1.1, 0.841, 1.0)]
    n = ns(2.6)
    y = np.zeros(n)
    for (t0, dd, ratio, glis) in notes:
        m = ns(dd + 0.08)
        t = tt(dd + 0.08)
        f = base * ratio * np.exp(-0.16 * glis * np.clip((t - 0.35) / dd, 0, 1) ** 1.5) * (1 + 0.006 * np.sin(TAU * 5.5 * t))
        ph = phase(f)
        raw = sum(np.sin(k * ph) / k ** 0.9 for k in range(1, 26))
        wah = 400 + 1500 * (0.5 - 0.5 * np.cos(TAU * np.clip(t / dd, 0, 1) * (1.0 if glis == 0 else 0.6)))
        out = np.zeros(m)
        # sourdine « wah » : filtre dont la fréquence balaie le timbre
        lo, hi = lp(raw, 700, 2), lp(raw, 2600, 2)
        w = (wah - 400) / 1500
        out = lo * (1 - w) + hi * w
        out *= np.clip(t / 0.03, 0, 1) * np.clip((dd + 0.08 - t) / 0.08, 0, 1)
        _place_mono(y, out, t0)
    return _salle(_widen(y * 0.8, r, 9, 0.3), 0.7, 0.12), 0.0


def b_bip(r, p):
    """bip électronique (radar, GPS, rappel de ceinture) : n impulsions pures"""
    nb = int(p.get("n", 3))
    f = float(p.get("hz", 1050.0))
    y = np.zeros(ns(0.2 * nb + 0.1))
    for j in range(nb):
        t = tt(0.1)
        c = np.sin(phase(np.full(len(t), f))) * np.clip(t / 0.004, 0, 1) * np.clip((0.1 - t) / 0.01, 0, 1) * 0.6
        _place_mono(y, c, 0.2 * j)
    return pan(y, 0.0), 0.0


def b_sifflet(r, p):
    """sifflet d'agent à bille : un coup bref (« court ») ou un long trille (duree_s), ~2,9 kHz roulé par la bille"""
    d = float(p.get("duree_s", 0.7))
    t = tt(d)
    bille = 26.0 + 4.0 * np.sin(TAU * 1.3 * t)
    f = 2850.0 + 180.0 * np.sin(phase(bille)) + 60 * r.standard_normal() * 0
    ton = np.sin(phase(f)) + 0.25 * np.sin(2 * phase(f))
    am = 0.72 + 0.28 * np.sin(phase(bille))
    souffle = bp(r.standard_normal(len(t)), 2400, 4200) * 0.18
    env = np.clip(t / 0.02, 0, 1) * np.clip((d - t) / 0.06, 0, 1)
    y = (ton * am + souffle) * env * 0.5
    return _salle(y, 0.5, 0.1), 0.0


# nom -> (générateur, décalage de niveau en dB par rapport à la règle « 6 dB sous la voix », description)
def b_toc(r, p):
    """coup de poing sur une porte en bois : choc sourd + résonance du panneau (série zombie)"""
    d = 0.5
    t = tt(d)
    nz = r.standard_normal(len(t))
    choc = lp(nz, 900, 2) * np.exp(-t / 0.012) * 1.4
    panneau = resbank(lp(nz, 1800) * np.exp(-t / 0.006), [(f * r.uniform(0.96, 1.04), q, g) for f, q, g in WOOD[:4]]) * 0.9
    sourd = np.exp(-t / 0.05) * np.sin(phase(110 * (1 + 0.4 * np.exp(-t / 0.01)))) * 0.8
    y = hp(choc + panneau + sourd, 50, 2)
    return _salle(fades(y, 0.0005, 0.08), 0.5, 0.12), 0.0


BRUITAGES = {
    "toc": (b_toc, -1.0, "coup frappé à une porte en bois (un coup ; en placer trois pour « toc toc toc »)"),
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
    "klaxon": (b_klaxon, -3.0, "klaxon à deux tons (duree_s 0,3 = coup bref, 1,0 = coup long)"),
    "crissement": (b_crissement, -3.0, "pneus qui crissent (freinage serré, jamais un accident)"),
    "phares": (b_phares, -4.0, "appel de phares (relais + souffle)"),
    "flash": (b_flash, -2.0, "flash de radar (clic + éclair)"),
    "clignotant": (b_clignotant, -6.0, "clignotant tic-tac (duree_s)"),
    "kaching": (b_kaching, -3.0, "caisse enregistreuse : l'amende tombe"),
    "moteur": (b_moteur, -5.0, "voiture qui passe (« passe », Doppler + panoramique) ou démarre (« demarre »)"),
    "trombone": (b_trombone, -3.0, "trombone bouché « wah-wah-wah-waaah » qui tombe (échec comique)"),
    "bip": (b_bip, -4.0, "bip électronique (n impulsions, hz)"),
    "sifflet": (b_sifflet, -6.0, "sifflet d'agent à bille (duree_s, 0,7 par défaut)"),
}
