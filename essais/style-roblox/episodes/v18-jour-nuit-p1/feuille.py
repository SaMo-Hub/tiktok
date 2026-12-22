"""Bruitages de « Le jour et la nuit » partie 1 (musique.json), écrits depuis les temps de la voix (lignes.json / mots.json).
Pas de musique (règle de la chaîne). Sons sur mesure (ambiance au fil du récit, scintillements, linge, roseaux, marteau, pas,
rire de Sacha avec écho sur l'eau) synthétisés ici dans `sons/`, puis posés par le type « fichier » ; le reste vient de la
bibliothèque de bruitages (niveau ×0,45, soit -7 dB sous le réglage par défaut).
Usage : ../../outils/python/.venv/bin/python episodes/v18-jour-nuit-p1/feuille.py
   puis ../../outils/python/.venv/bin/python outils/musique/compose.py episodes/v18-jour-nuit-p1"""
import json, os, sys, wave
import numpy as np
from scipy import signal
D = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(D))
sys.path.insert(0, f"{RACINE}/outils/musique")
from dsp import SR, momentary, integrated, read_audio, st  # noqa: E402

LG = json.load(open(f"{D}/lignes.json")); MT = json.load(open(f"{D}/mots.json"))["mots"]
L = lambda i: LG[i]["debut"]
def M(i, m, n=0):
    return [q for q in MT if q["ligne"] == i and q["mot"] == m][n]["debut"]
TOTAL = round(round((LG[-1]["fin"] + 0.8) * 30) / 30, 3)
VOIX = st(read_audio(f"{D}/voice.mp3"))                 # comme compose.py : voix mono posée en stéréo
V_REF = integrated(VOIX)
r = np.random.default_rng(1822)
N = int(TOTAL * SR)
os.makedirs(f"{D}/sons", exist_ok=True)

# ------------------------------------------------------------ outils
def t_(d): return np.arange(int(d * SR)) / SR
def filt(x, typ, f, o=2): return signal.sosfilt(signal.butter(o, f, typ, fs=SR, output="sos"), x)
def bruit(n): return r.standard_normal(n)
def lent(n, hz):
    """bruit lent 0…1 (houle, rafales)"""
    k = max(4, int(n / SR * hz) + 4)
    return np.interp(np.linspace(0, k - 1, n), np.arange(k), r.uniform(0, 1, k))
def large(x, ms=11.0):
    """mono -> stéréo élargie"""
    d = int(ms / 1000 * SR); y = np.concatenate([np.zeros(d), x[:-d]])
    return np.stack([x + 0.35 * y, x - 0.35 * y])
def cale(x, cible):
    """met un son stéréo à `cible` LUFS (momentané max)"""
    return x * 10 ** ((cible - float(np.max(momentary(x)))) / 20)
def ecrire(nom, x):
    x = np.clip(x, -0.99, 0.99)
    with wave.open(f"{D}/sons/{nom}.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x.T * 32767).astype("<i2").tobytes())
def pose(nom, t, x, **o):
    """pose un son déjà à son niveau : gain_db tel que compose.py l'applique à 0 dB (cible = v_ref - 6 - 3 + gain_db)"""
    ecrire(nom, x)
    y = read_audio(f"{D}/sons/{nom}.wav", mono=False)
    B.append({"t_s": round(t, 3), "type": "fichier", "fichier": f"episodes/v18-jour-nuit-p1/sons/{nom}.wav",
              "gain_db": round(float(np.max(momentary(y))) - (V_REF - 9.0), 2), **o})

# ------------------------------------------------------------ ambiance, selon le moment
def eau(n, clapot=1.0):
    x = filt(bruit(n), "bandpass", [180, 1100]) * (0.35 + 0.65 * lent(n, 0.9) ** 2)
    tt = np.arange(n) / SR
    for _ in range(int(n / SR * 1.3 * clapot)):              # petits clapotis
        i = r.integers(0, max(1, n - SR // 2)); m = int(0.16 * SR); tb = np.arange(m) / SR
        f0 = r.uniform(320, 700)
        g = np.sin(2 * np.pi * np.cumsum(f0 + 2400 * tb) / SR) * np.exp(-tb / 0.035) * np.clip(tb / 0.004, 0, 1)
        x[i:i + m] += g[:len(x[i:i + m])] * r.uniform(0.25, 0.8)
    return x
def oiseaux(n):
    x = np.zeros(n)
    t = 0.3
    while t < n / SR - 0.6:
        f0 = r.uniform(2600, 3900)
        for k in range(int(r.integers(2, 5))):
            i = int((t + 0.11 * k) * SR); m = int(0.08 * SR); tb = np.arange(m) / SR
            g = np.sin(2 * np.pi * np.cumsum(f0 + 700 * np.sin(np.pi * tb / 0.08)) / SR) * np.sin(np.pi * tb / 0.08) ** 2
            x[i:i + m] += g[:len(x[i:i + m])] * r.uniform(0.4, 1.0)
        t += r.uniform(0.9, 2.2)
    return x
def grillons(n):
    tt = np.arange(n) / SR
    x = np.zeros(n)
    for f, per, ph, a in ((4350, 0.74, 0.0, 1.0), (4720, 0.93, 0.31, 0.6), (3900, 1.21, 0.62, 0.45)):
        u = (tt + ph) % per
        env = np.where(u < 0.24, np.abs(np.sin(np.pi * u * 25)) ** 3 * np.sin(np.pi * np.clip(u / 0.24, 0, 1)), 0)
        x += a * np.sin(2 * np.pi * f * tt) * env
    return x
def vent(n):
    g = lent(n, 0.35) ** 2
    return filt(bruit(n), "bandpass", [1600, 5200]) * (0.15 + g) + 0.6 * filt(bruit(n), "bandpass", [250, 700]) * g

# moments (début de section) : jour, nuit, crep, calme (30a -> 33a : l'eau seule, très bas)
MOMENTS = [(0, "crep"), (L(1) - 0.1, "jour"), (M(1, "Les") - 0.06, "nuit"), (L(2) - 0.08, "jour"), (M(3, "On") - 0.06, "nuit"),
           (L(4) - 0.1, "jour"), (L(5) - 0.1, "nuit"), (L(6) - 0.1, "crep"), (L(8) - 0.06, "jour"), (L(10) - 0.06, "crep"),
           (L(17) - 0.08, "jour"), (M(17, "Et") - 0.06, "crep"), (L(23) - 0.08, "jour"), (L(24) - 0.08, "crep"),
           (L(25) - 0.08, "nuit"), (M(25, "Maintenant") - 0.07, "jour"), (L(26) - 0.08, "crep"),
           (L(29) - 0.08, "calme"), (L(33) - 0.08, "nuit"), (L(38) - 0.08, "crep"), (M(38, "Et") - 0.07, "nuit")]
def masque(nom):
    m = np.zeros(N)
    for k, (a, q) in enumerate(MOMENTS):
        if q == nom:
            b = MOMENTS[k + 1][0] if k + 1 < len(MOMENTS) else TOTAL
            m[int(a * SR):int(b * SR)] = 1
    f = int(0.5 * SR)                                        # fondus de 0,5 s
    c = np.concatenate([[0], np.cumsum(np.pad(m, (f // 2, f - f // 2), mode="edge"))])
    return (c[f:f + N] - c[:N]) / f
def couche(x, lufs):
    x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
    return x * 10 ** (lufs / 20)
# niveaux relatifs entre couches (dB), le total est calé ensuite à ~20 dB sous la voix
EAU, OIS, GRI, VEN = couche(eau(N), -20), couche(oiseaux(N), -26), couche(grillons(N), -27), couche(vent(N), -25)
amb = (masque("jour") * (EAU * 0.8 + OIS) + masque("nuit") * (EAU * 0.9 + GRI) + masque("crep") * (EAU + VEN)
       + masque("calme") * EAU * 0.3)
amb = large(amb, 17)
amb *= 10 ** ((V_REF - 21.0 - integrated(amb)) / 20)

B = []
pose("ambiance", 0.0, amb)

# ------------------------------------------------------------ sons sur mesure
def scintillement(argent=False, d=1.1):
    notes = [2637, 3136, 3520, 4186, 5274] if argent else [1568, 2093, 2349, 2794, 3136]
    x = np.zeros(int(d * SR))
    for k in range(11):
        i = int((k * 0.055 + r.uniform(0, 0.03)) * SR); tb = np.arange(len(x) - i) / SR
        f = notes[int(r.integers(0, len(notes)))] * r.uniform(0.997, 1.003)
        x[i:] += (np.sin(2 * np.pi * f * tb) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tb)) * np.exp(-tb / 0.17) * np.clip(tb / 0.003, 0, 1) * r.uniform(0.4, 1)
    return cale(large(x, 13), V_REF - 12.0)
DOR, ARG = scintillement(False), scintillement(True)
def eclat(t, argent): pose(f"eclat_{'argent' if argent else 'dore'}", t, ARG if argent else DOR)

def claque(k=0):
    d = 0.3; tb = t_(d)
    x = filt(bruit(len(tb)), "bandpass", [250, 2600]) * (np.exp(-tb / 0.028) + 0.6 * np.exp(-((tb - 0.09) / 0.02) ** 2)) * np.clip(tb / 0.006, 0, 1)
    return cale(large(x, 9), V_REF - 13.0)
def froisse(d=1.6):
    n = int(d * SR)
    x = filt(bruit(n), "bandpass", [1800, 7000]) * lent(n, 14) ** 3 * np.sin(np.pi * np.arange(n) / n)
    return cale(large(x, 9), V_REF - 13.0)
def metal():
    tb = t_(0.5)
    x = sum(a * np.sin(2 * np.pi * f * tb) * np.exp(-tb / q) for f, a, q in ((820, 1, 0.12), (1930, 0.5, 0.09), (3110, 0.3, 0.05)))
    x += filt(bruit(len(tb)), "lowpass", 900) * np.exp(-tb / 0.015) * 2
    return cale(large(x * np.clip(tb / 0.002, 0, 1), 7), V_REF - 12.0)
def marteau():
    tb = t_(0.35)
    x = filt(bruit(len(tb)), "lowpass", 1800) * np.exp(-tb / 0.014) * 1.5 + np.sin(2 * np.pi * 190 * tb) * np.exp(-tb / 0.05) + 0.35 * np.sin(2 * np.pi * 2350 * tb) * np.exp(-tb / 0.06)
    return cale(large(x * np.clip(tb / 0.001, 0, 1), 9), V_REF - 8.0)
def croute():
    d = 0.7; n = int(d * SR); x = np.zeros(n)
    for i in r.integers(0, int(0.55 * SR), 70):
        m = min(n - i, int(0.012 * SR)); x[i:i + m] += bruit(m) * np.exp(-np.arange(m) / SR / 0.0025) * r.uniform(0.2, 1)
    return cale(large(filt(x, "highpass", 900), 7), V_REF - 10.0)
def pas(sec=False):
    tb = t_(0.2)
    x = filt(bruit(len(tb)), "lowpass", 700 if not sec else 1100) * np.exp(-tb / 0.022) + 0.25 * filt(bruit(len(tb)), "highpass", 2500) * np.exp(-tb / 0.008)
    return cale(large(x * np.clip(tb / 0.003, 0, 1), 7), V_REF - 16.0)
def cloche():
    tb = t_(4.0)
    x = sum(a * np.sin(2 * np.pi * f * tb) * np.exp(-tb / q) for f, a, q in ((262, 0.6, 2.2), (523, 1, 1.5), (622, 0.45, 1.1), (784, 0.35, 0.9), (1046, 0.2, 0.6)))
    x = filt(x * np.clip(tb / 0.006, 0, 1), "lowpass", 1400)                     # lointaine
    y = x.copy()
    for dt, g in ((0.11, 0.4), (0.23, 0.25), (0.41, 0.15)):
        k = int(dt * SR); y[k:] += g * x[:-k]
    y[-SR // 2:] *= np.linspace(1, 0, SR // 2)
    return cale(large(y, 19), V_REF - 19.0)

# cloche lointaine : au crépuscule seulement (7a, dernier soir), jamais dans le silence de 30a-33a
for k, t in enumerate((L(6) + 0.15, L(6) + 2.7, L(28) + 0.1)):
    pose(f"cloche{k}", t, cloche())

# effacements et apparitions (doré = le jour, argent = la nuit)
eclat(0.25, False); eclat(0.85, True)                                        # 1a : la carte postale
eclat(M(0, "Au") - 0.06 + 0.45, False)                                       # 1b
T_EFF = M(4, "t'effaces") - 0.05; eclat(T_EFF, True)                         # 5a
eclat(M(4, "exactement") + 0.1 + 0.2, True)                                  # 5b : il revient
for d, argent in ((0.15, False), (0.5, True), (1.0, True)):                  # 7a : ils apparaissent sur le quai
    eclat(L(6) - 0.1 + d, argent)
eclat(M(13, "et") - 0.06 + 0.08, True)                                       # 14b : Lila se rassemble
eclat(M(16, "j'ai") - 0.45, False)                                           # 17b : le garçon s'efface

for k, t in enumerate((L(2) + 0.25, L(2) + 1.5, L(3) - 0.05 + 0.2, L(3) + 0.9, L(3) + 1.7)):   # linge
    pose(f"claque{k}", t, claque(k))
pose("lanterne", M(3, "marches") - 0.05, metal())                            # 4b : lanterne posée
pose("froisse12", L(11) + 0.3, froisse(1.8)); pose("froisse12b", L(11) + 2.6, froisse(1.2))
pose("froisse18", M(17, "Et") - 0.06, froisse(1.0))
for k, d in enumerate((0.25, 0.8, 1.35)):                                    # 24a : trois coups de marteau
    pose(f"marteau{k}", L(23) - 0.08 + d, marteau())
T_B41 = M(40, "C'était") - 0.08
pose("croute", T_B41 + 0.3, croute())                                        # 41b
k = 0
for a, b, pas_s, sec in ((L(39) - 0.07, L(40) - 0.1, 0.42, False), (M(41, "Puis") - 0.07, L(42) - 0.1, 0.58, True)):   # 40a, 42b
    t = a + 0.08
    while t < b:
        pose(f"pas{k}", t, pas(sec)); t += pas_s; k += 1

# ---- ligne 35 : le vrai rire de Sacha, ~4 dB sous sa sonie, et son écho sur l'eau
rire = st(read_audio(f"{D}/rire-35.wav"))
rire = rire * 10 ** (-4.0 / 20)
T_RIRE = 130.45
n = rire.shape[1] + int(1.5 * SR)
y = np.zeros((2, n))
y[:, :rire.shape[1]] += rire
for dt, g, fc, pan in ((0.40, -13.0, 2600, 0.7), (0.80, -19.0, 1800, -0.7), (1.20, -25.0, 1200, 0.5)):
    k = int(dt * SR); e = signal.sosfilt(signal.butter(2, fc, "lowpass", fs=SR, output="sos"), rire, axis=1)
    y[:, k:k + e.shape[1]] += e * 10 ** (g / 20) * np.array([[1 - 0.5 * pan], [1 + 0.5 * pan]])
tt = np.arange(n) / SR + T_RIRE                                              # la voix reprend : le rire se retire
y *= np.interp(tt, [0, LG[34]["fin"] - 0.1, LG[34]["fin"] + 0.05, L(35) - 0.15, L(35) + 0.15, 1e9], [10 ** (-4 / 20), 10 ** (-4 / 20), 1, 1, 10 ** (-7 / 20), 10 ** (-7 / 20)])   # « sur l’eau » reste devant
y[:, -int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
pose("rire", T_RIRE, y)

# ------------------------------------------------------------ bibliothèque (×0,45 : -7 dB)
b = lambda t, typ, g=0.0, **o: B.append({"t_s": round(float(t), 3), "type": typ, "gain_db": round(-7.0 + g, 1), **o})
T_SURS = M(8, "sursaute") + 0.02
b(T_SURS + 0.02, "whoosh", -10)                                              # 9a2 : sursaut
b(T_SURS + 0.25, "impact", -9)                                               # le pain tombe
b(M(10, "pain") + 0.35, "pop", -10)                                          # 10b : le pain posé sur la marche
T_A22 = L(21) - 0.08
b(T_A22 + 0.35, "gratte", -4)                                                # 22a : le caillou grave
b(L(24) - 0.08 + 0.75, "pop", -10)                                           # 25a : la miche posée

B.sort(key=lambda x: x["t_s"])
m = {"duree_s": TOTAL, "tonalite": "ré majeur", "tempo": 80, "graine": 1822,
     "sections": [{"debut_s": 0, "fin_s": TOTAL, "ambiance": "silence"}], "evenements": [], "bruitages": B}
json.dump(m, open(f"{D}/musique.json", "w"), ensure_ascii=False, indent=1)
print("musique.json :", len(B), "bruitages, durée", TOTAL, "s, voix", round(float(V_REF), 1), "LUFS")
