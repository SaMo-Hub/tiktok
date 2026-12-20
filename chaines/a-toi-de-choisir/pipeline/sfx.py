#!/usr/bin/env python3
"""Bruitages cartoon de « Karma au volant », synthétisés en numpy (aucun son tiers, aucun droit).

Usage (depuis le dossier de la chaîne) : pipeline/.venv/bin/python pipeline/sfx.py
Écrit assets/sfx/<nom>.wav (44,1 kHz, mono, 16 bits, crête à −3 dBFS) et assets/sfx/LICENCES.md.
Remotion y accède par le lien remotion/public/sfx → staticFile("sfx/<nom>.wav").
Le mixage (×0,45 sous la voix) se fait dans la composition, pas ici. Pour cela, le script écrit aussi
assets/sfx/niveaux.json : {nom: gain} qui amène chaque son au niveau de la voix edge-tts
(RMS 100 ms, 95ᵉ centile ≈ −17 dBFS) ; la composition joue chaque son à gain × 0,45 × un facteur d'usage.
"""
import json
import os
import wave

import numpy as np

SR = 44100
ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, "..", "assets", "sfx")
RNG = np.random.default_rng(7)  # graine fixe : les fichiers sont identiques à chaque génération


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, r=0.05, forme="lin"):
    """Enveloppe attaque / maintien / relâche (secondes)."""
    e = np.ones(n)
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr) ** (2 if forme == "exp" else 1)
    return e


def decroit(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def osc(freq, d, forme="sin"):
    """Oscillateur à fréquence variable (freq : nombre ou tableau)."""
    n = int(d * SR)
    f = np.broadcast_to(np.asarray(freq, dtype=float), (n,)) if np.ndim(freq) == 0 else np.asarray(freq)[:n]
    ph = 2 * np.pi * np.cumsum(f) / SR
    if forme == "sin":
        return np.sin(ph)
    if forme == "carre":
        return np.tanh(4 * np.sin(ph))
    if forme == "scie":
        return 2 * ((ph / (2 * np.pi)) % 1) - 1
    raise ValueError(forme)


def passe_bas(x, fc):
    """Filtre passe-bas à un pôle (fc : nombre ou tableau)."""
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape)
    a = 1 - np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def passe_bande(x, fc, q=2.0):
    """Passe-bande (biquad RBJ) à fréquence centrale variable."""
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape)
    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for i in range(len(x)):
        w0 = 2 * np.pi * fc[i] / SR
        al = np.sin(w0) / (2 * q)
        b0, b2, a0, a1, a2 = al, -al, 1 + al, -2 * np.cos(w0), 1 - al
        yi = (b0 * x[i] + b2 * x2 - a1 * y1 - a2 * y2) / a0
        x2, x1, y2, y1 = x1, x[i], y1, yi
        y[i] = yi
    return y


def bruit(d):
    return RNG.standard_normal(int(d * SR))


def silence(d):
    return np.zeros(int(d * SR))


# ------------------------------------------------------------------ les sons
def whoosh():
    d = 0.7
    n = int(d * SR)
    fc = np.geomspace(300, 3200, n)
    x = passe_bande(bruit(d), fc, q=1.2)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return x * e


def fwip():  # appel de phares
    d = 0.18
    n = int(d * SR)
    x = passe_bande(bruit(d), np.geomspace(900, 5000, n), q=2.5)
    return x * env(n, 0.01, 0.12, "exp")


def pop():
    d = 0.14
    n = int(d * SR)
    f = np.geomspace(900, 260, n)
    return osc(f, d) * decroit(n, 0.035) * env(n, 0.002, 0.02)


def klaxon():
    d = 0.5
    n = int(d * SR)
    vib = 1 + 0.01 * np.sin(2 * np.pi * 7 * t_(d))
    x = osc(392 * vib, d, "carre") + 0.8 * osc(494 * vib, d, "carre")
    x = passe_bas(x, 2400)
    return x * env(n, 0.015, 0.06)


def sirene():  # deux tons, courte
    seg = []
    for _ in range(2):
        for f in (435, 580):
            d = 0.42
            x = osc(f, d, "carre") * 0.6 + osc(2 * f, d) * 0.2
            seg.append(passe_bas(x, 3000) * env(int(d * SR), 0.01, 0.03))
    x = np.concatenate(seg)
    x *= np.linspace(0.6, 1, len(x))
    return x


def tampon():  # impact sourd du tampon KARMA
    d = 0.45
    n = int(d * SR)
    f = np.geomspace(140, 48, n)
    corps = osc(f, d) * decroit(n, 0.09)
    clic = passe_bas(bruit(d), 2500) * decroit(n, 0.012)
    return corps + 0.6 * clic


def ding():
    d = 1.0
    n = int(d * SR)
    x = sum(a * osc(1318 * k, d) * decroit(n, 0.35 / k) for k, a in ((1, 1), (2.76, 0.4), (5.4, 0.2)))
    return x * env(n, 0.002, 0.1)


def crissement():  # léger, jamais un accident
    d = 0.55
    n = int(d * SR)
    f = 2800 + 300 * np.sin(2 * np.pi * 23 * t_(d))
    x = passe_bande(bruit(d), f, q=8) + 0.3 * osc(f, d)
    return x * env(n, 0.04, 0.2) * 0.7


def flash_radar():  # clic + éclair
    d = 0.35
    n = int(d * SR)
    clic = passe_bas(bruit(d), 6000) * decroit(n, 0.004)
    eclair = osc(np.geomspace(1800, 5200, n), d) * decroit(n, 0.08) * 0.5
    return clic + eclair


def boing():
    d = 0.6
    n = int(d * SR)
    tt = t_(d)
    f = 220 * (1 + 0.45 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 5)) * np.linspace(1, 1.35, n)
    return osc(f, d) * decroit(n, 0.25) * env(n, 0.003, 0.05)


def trombone_triste():  # « wouah wouah wouah wouaaah »
    notes = [(311, 0.42), (294, 0.42), (277, 0.42), (262, 1.2)]
    seg = []
    for i, (f0, d) in enumerate(notes):
        n = int(d * SR)
        tt = t_(d)
        vib = 1 + (0.025 * np.sin(2 * np.pi * 5.5 * tt) * np.clip(tt / 0.3, 0, 1) if i == 3 else 0)
        x = osc(f0 * vib, d, "scie")
        fc = 500 + 1600 * np.sin(np.linspace(0, np.pi, n)) ** 0.7  # le « wah » de la sourdine
        seg.append(passe_bas(x, fc) * env(n, 0.03, 0.08 if i < 3 else 0.4))
    return np.concatenate(seg)


def kaching():  # caisse enregistreuse
    d = 0.9
    n = int(d * SR)
    ka = passe_bande(bruit(d), 3500, q=3) * decroit(n, 0.02)
    ch = np.concatenate([silence(0.07), ding()[: n - int(0.07 * SR)]])
    tiroir = passe_bas(bruit(d), 900) * decroit(n, 0.05) * np.concatenate([silence(0.02), np.ones(n - int(0.02 * SR))])
    return 0.8 * ka + ch + 0.4 * tiroir


def clignotant():  # tic-tac, 4 cycles (1,6 s)
    out = []
    for i in range(8):
        d = 0.2
        n = int(d * SR)
        f = 2600 if i % 2 == 0 else 2100
        tic = passe_bande(bruit(d), f, q=6) * decroit(n, 0.006)
        out.append(tic)
    return np.concatenate(out)


def moteur():  # ronronnement bas, 6 s, bouclable (fondu croisé)
    d = 6.0
    n = int(d * SR)
    tt = t_(d)
    base = passe_bas(passe_bas(bruit(d), 140), 140) * 6
    hum = 0.35 * osc(46 + 1.5 * np.sin(2 * np.pi * 0.3 * tt), d, "scie")
    x = passe_bas(base + hum, 400)
    f = int(0.5 * SR)  # bouclage : la fin se fond dans le début
    x[:f] = x[:f] * np.linspace(0, 1, f) + x[-f:] * np.linspace(1, 0, f)
    return x[: n - f]


SONS = {
    "whoosh": (whoosh, "souffle qui passe (dépassement, transition)"),
    "fwip": (fwip, "appel de phares"),
    "pop": (pop, "apparition d'un élément, pastille"),
    "klaxon": (klaxon, "klaxon cartoon court"),
    "sirene": (sirene, "sirène deux tons, courte"),
    "tampon": (tampon, "impact sourd du tampon KARMA"),
    "ding": (ding, "ding clair (repère, bonne réponse)"),
    "crissement": (crissement, "crissement léger de pneus"),
    "flash-radar": (flash_radar, "clic + éclair du radar"),
    "boing": (boing, "boing comique"),
    "trombone-triste": (trombone_triste, "trombone triste, 4 notes descendantes"),
    "kaching": (kaching, "caisse enregistreuse : l'amende"),
    "clignotant": (clignotant, "tic-tac du clignotant, 4 cycles"),
    "moteur": (moteur, "ronronnement de moteur, boucle de 5,5 s"),
}


VOIX_RMS95_DB = -17.0  # mesuré sur voice.mp3 (Remy +5 %), 02/11/2026


def rms95_db(x):
    w = int(0.1 * SR)
    n = len(x) // w
    r = np.sqrt(np.mean(x[: n * w].reshape(n, w) ** 2, axis=1)) if n else np.array([np.sqrt(np.mean(x ** 2))])
    return 20 * np.log10(np.percentile(r, 95) + 1e-9)


def ecrire(nom, x):
    x = np.asarray(x, dtype=float)
    x = x - np.mean(x)
    x = x / (np.max(np.abs(x)) + 1e-9) * 10 ** (-3 / 20)
    with wave.open(os.path.join(SORTIE, nom + ".wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
    return x


def main():
    os.makedirs(SORTIE, exist_ok=True)
    lignes, niveaux = [], {}
    for nom, (fn, desc) in SONS.items():
        x = ecrire(nom, fn())
        niveaux[nom] = round(float(10 ** ((VOIX_RMS95_DB - rms95_db(x)) / 20)), 3)
        lignes.append(f"| `{nom}.wav` | {desc} | {len(x) / SR:.2f} s |")
        print(f"{nom}.wav  {len(x) / SR:.2f} s")
    json.dump(niveaux, open(os.path.join(SORTIE, "niveaux.json"), "w"), indent=1)
    with open(os.path.join(SORTIE, "LICENCES.md"), "w", encoding="utf-8") as f:
        f.write(
            "# Bruitages — licences\n\n"
            "**Synthèse maison, aucun droit tiers.** Tous les fichiers de ce dossier sont générés par "
            "`pipeline/sfx.py` (numpy : oscillateurs, bruit filtré, enveloppes), sans échantillon ni "
            "enregistrement extérieur. Libres d'usage commercial pour la chaîne ; régénérables à l'identique "
            "(graine fixe).\n\n"
            "Mixage : bruitages ×0,45 sous la voix (`STYLE.md` § 14), réglé dans la composition.\n\n"
            "| Fichier | Usage | Durée |\n|---|---|---|\n" + "\n".join(lignes) + "\n"
        )


if __name__ == "__main__":
    main()
