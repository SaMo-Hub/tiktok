"""Sons de lames de a43 (synthèse numpy, wav stéréo 48 kHz dans sons/) : allumage rouge/bleu/or, chant, choc, casse, paillettes, grondement, tremblement, grille."""
import numpy as np, os, wave
SR = 48000; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sons"); os.makedirs(D, exist_ok=True)
r = np.random.default_rng(43)
def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y
def hp(x, fc): return x - lp(x, fc)
def ring(d, f0, partiels, tau):
    t = t_(d); y = np.zeros_like(t)
    for m, a, k in partiels: y += a * np.sin(2 * np.pi * f0 * m * t + r.uniform(0, 6)) * np.exp(-t / (tau * k))
    return y
def save(nom, y, gain=0.8):
    y = y / (np.max(np.abs(y)) + 1e-9) * gain
    st = np.stack([y, np.roll(y, 40)], 1); d = (st * 32767).astype(np.int16)
    with wave.open(f"{D}/{nom}.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
def allume(nom, f0, dur=1.1, cloche=False):
    t = t_(dur); sw = np.clip(t / (dur * 0.6), 0, 1); nz = r.standard_normal(len(t))
    souffle = hp(nz, 800) * sw ** 2 * 0.35 * np.exp(-np.clip(t - dur * 0.6, 0, None) / 0.3)
    f = f0 * (0.6 + 0.4 * sw); ph = 2 * np.pi * np.cumsum(f) / SR
    note = (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * sw ** 1.5 * np.exp(-np.clip(t - dur * 0.6, 0, None) / 0.5)
    y = souffle + 0.7 * note
    if cloche: y += ring(dur, f0 * 2, [(1, 1, 1), (2.76, .5, .6), (5.4, .3, .4)], 0.5) * np.clip((t - dur * 0.5) / 0.02, 0, 1) * 0.5
    save(nom, y)
allume("allume-rouge", 110); allume("allume-bleu", 440, 0.9); allume("allume-or", 523, 0.9, True)
save("chant", ring(3.2, 1175, [(1, 1, 1), (2.76, .6, .7), (5.4, .35, .5), (8.9, .2, .3)], 1.4) * np.clip(t_(3.2) / 0.002, 0, 1) + 0.2 * hp(r.standard_normal(int(3.2 * SR)), 3000) * np.exp(-t_(3.2) / 0.02))
def choc(nom, f0, force=1.0):
    d = 0.9; t = t_(d); nz = r.standard_normal(len(t))
    y = hp(nz, 2500) * np.exp(-t / 0.03) * 1.2 + ring(d, f0, [(1, 1, .4), (2.4, .6, .3), (4.1, .5, .25), (6.3, .3, .15)], 0.25) * 0.8
    save(nom, y * force)
choc("choc", 1900); choc("choc-fort", 1500, 1.0)
t = t_(1.6); nz = r.standard_normal(len(t))
save("casse", hp(nz, 1500) * np.exp(-t / 0.02) * 1.5 + np.sin(2 * np.pi * 180 * np.exp(-t / .1) * t) * np.exp(-t / .1) + ring(1.6, 1300, [(1, 1, 1), (2.3, .6, .7), (3.7, .4, .5)], 0.5) * np.clip(t / 0.01, 0, 1) * 0.6)
t = t_(1.8); y = np.zeros_like(t)
for _ in range(26):
    i = int(r.uniform(0, 1.3) * SR); f = r.uniform(3000, 7500); n = int(0.25 * SR); tb = np.arange(n) / SR
    y[i:i + n] += (np.sin(2 * np.pi * f * tb) * np.exp(-tb / 0.05) * r.uniform(.2, 1))[:len(y) - i]
save("paillettes", y, 0.5)
t = t_(2.4); save("gronde", (lp(r.standard_normal(len(t)), 120) * 6 + np.sin(2 * np.pi * 48 * t)) * np.clip(t / 0.15, 0, 1) * np.exp(-t / 1.2) * (1 + 0.5 * np.sin(2 * np.pi * 5 * t)))
t = t_(2.4); save("tremble", (np.sin(2 * np.pi * (1500 + 40 * np.sin(2 * np.pi * 7 * t)) * t) + 0.5 * np.sin(2 * np.pi * 2250 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * t)) * np.clip(t / 0.4, 0, 1) * np.clip((2.4 - t) / 0.3, 0, 1), 0.5)
t = t_(1.6); nz = r.standard_normal(len(t)); y = lp(nz, 400) * np.exp(-t / 0.04) * 3 + ring(1.6, 120, [(1, 1, 1), (2.7, .5, .6)], 0.6) * 0.8
for k in range(8):
    i = int((0.05 + k * 0.05 + r.uniform(0, .03)) * SR); n = int(.1 * SR); y[i:i + n] += (hp(r.standard_normal(n), 1500) * np.exp(-np.arange(n) / SR / 0.02) * .6)[:len(y) - i]
save("grille", y)
print("sons ok")
