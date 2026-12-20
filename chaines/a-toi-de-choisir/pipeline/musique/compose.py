#!/usr/bin/env python3
# Compositeur de la chaîne « À toi de choisir » : une musique originale et des bruitages synthétisés pour chaque épisode.
#
#   pipeline/.venv/bin/python pipeline/musique/compose.py episodes/<dossier>
#       [--feuille autre.json] [--sortie <dossier>] [--sans-voix] [--mix mix.mp3]
#
# Lit episodes/<dossier>/musique.json (feuille de musique écrite pour l'épisode), words.json et voice.mp3, puis
# écrit dans le dossier de l'épisode (ou --sortie) :
#   musique.mp3     musique seule, déjà baissée sous la voix mot par mot, longueur exacte de la vidéo
#   bruitages.mp3   bruitages seuls, ~6 dB sous la voix (crête de sonie momentanée)
#   musique-cues.md ce qui joue quand, grilles d'accords, niveaux mesurés
# Les trois pistes (voix, musique, bruitages) se jouent à volume 1 l'une sur l'autre. --mix <nom> écrit en plus un
# mélange voix + musique + bruitages à -15 LUFS (limiteur ≤ -1,2 dBTP) pour écouter. --sans-voix : ni voix ni mots,
# musique à -16 LUFS sans baisse (écoute d'une ambiance ; le premier argument peut alors être la feuille .json).
# Déterministe : même feuille + même graine = même musique. Calcul ≈ 15-20 s pour 75 s.
#
# ---------------------------------------------------------------- format de musique.json
# {
#   "duree_s": 77.6,               durée de la vidéo (défaut : durée de render.mp4, sinon de voice.mp3)
#   "tonalite": "sol mineur",      « fa majeur », « sib majeur », « Dm », « Bb »… Les ambiances mineures (enquete,
#                                  tension, chauffard) jouent dans la tonalité mineure, les majeures (comique,
#                                  revelation, calme, final, karma, regle) dans son relatif majeur : même armure,
#                                  enchaînements sans heurt.
#   "tempo": 112,                  noires par minute (4/4)
#   "graine": 14,                  change les thèmes, rythmes et progressions ; une ambiance qui revient garde son thème
#   "sous_voix_lu": 12,            musique pendant la parole, en LU sous la voix
#   "remontee_db": 4,              remontée de la musique dans les blancs
#   "sections": [                  {debut_s, fin_s, ambiance} + options :
#     {"debut_s": 0, "fin_s": 4.3, "ambiance": "tension"},
#     {"debut_s": 43.57, "fin_s": 51, "ambiance": "revelation", "cale": false}
#   ],                             ambiances : chauffard (groove funk du fautif), tension (la montée), regle (posé, tic
#                                  d'horloge : « ce que dit la loi »), karma (marche moqueuse, cuivre qui tombe),
#                                  final (accord de fin), + enquete, comique, revelation, calme, silence.
#                                  options : "cale": false (pas de calage sur le temps le plus proche, pour tomber
#                                  pile sur une coupe), "niveau_db" (+/- par rapport à sous_voix_lu), "progression"
#                                  (numéro, ou liste d'accords ["i","iv","V7","i"]), "melodie": false (accompagnement
#                                  seul sous une phrase dense), "instrument": "sifflet"|"fifre" (comique, karma), "swing",
#                                  "tempo", "mode", "tonalite".
#   "evenements": [                musique :
#     {"t_s": 9.3, "type": "stop", "reprise_s": 9.78},   coupe nette (défaut : reprise à la section suivante)
#     {"t_s": 9.78, "type": "stab"},                     accord percuté (accord en cours, ou "accord": "V7")
#     {"t_s": 43.57, "type": "montee", "duree_s": 1.6, "accent": true}   roulement qui arrive sur t_s
#   ],                             options : "gain_db", "force" (stab), "cale" (montee : sur la section la plus proche)
#   "bruitages": [                 {t_s, type} + options "gain_db", "pan" (-1 à 1), "duree_s", "variante"… :
#     {"t_s": 9.78, "type": "whoosh", "sens": "gauche"}
#   ]                              route : klaxon (duree_s 0.3 bref / 1.0 long), crissement, phares (appel de phares),
# }                                flash (radar), clignotant (duree_s), kaching (l'amende), moteur (passe|demarre,
#                                  duree_s), trombone (échec comique), bip (n, hz), sirene (us|fr, duree_s) ;
#                                  généraux : whoosh, impact, pop (hauteur), ding (hz), gratte, papier, foule
#                                  (murmure|oh|rires|acclamation), boing, grincement, tictac, clic, tampon (le tampon
#                                  KARMA), coulisse (descend|monte). La crête du bruitage tombe sur t_s.
import argparse
import json
import os
import subprocess
import sys
import time

import numpy as np
from scipy import ndimage, signal

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import SR, ns, st, dbg, rng, integrated, momentary, lra, true_peak, read_audio, write_mp3, fades  # noqa: E402
import theorie as T  # noqa: E402
import ambiances as A  # noqa: E402
import bruitages as B  # noqa: E402

SFX_DB = -9.0  # -6 jusqu au 03/11/2026 : Sacha trouvait musique et bruitages un peu trop forts
REF_SANS_VOIX = -16.0
VOIX_NOMINALE = -15.0
CIBLE_MIX = -15.0
PLAFOND_TP = -1.2


def log(*a):
    print(f"[{time.strftime('%H:%M:%S')}]", *a, flush=True)


# ================================================================ feuille -> sections calées
class Res:
    pass


def resoudre_sections(feuille, duree):
    pc, mode = T.parse_tonalite(feuille.get("tonalite", "ré mineur"))
    tempo = float(feuille.get("tempo", 112))
    seed = feuille.get("graine", 1)
    brutes = sorted(feuille["sections"], key=lambda s: float(s["debut_s"]))
    out = []
    for i, s in enumerate(brutes):
        amb = s["ambiance"]
        if amb not in A.AMBIANCES and amb != "silence":
            raise ValueError(f"ambiance inconnue : {amb!r} (connues : {', '.join(list(A.AMBIANCES) + ['silence'])})")
        x = Res()
        x.amb, x.brut = amb, s
        x.tempo = float(s.get("tempo", tempo))
        x.bs = 60.0 / x.tempo
        a = float(s["debut_s"])
        prev = out[-1] if out else None
        if prev is not None and prev.amb != "silence" and s.get("cale", True):
            k = round((a - prev.t0) / prev.bs)
            a = prev.t0 + k * prev.bs
            if a <= prev.t0:
                a = prev.t0 + prev.bs
        x.t0 = max(0.0, a)
        if s.get("tonalite"):
            x.pc, x.mode = T.parse_tonalite(s["tonalite"])
        else:
            x.pc, x.mode = T.tonalite_section(pc, mode, s.get("mode") or T.MODE_AMBIANCE.get(amb))
        x.seed = seed
        out.append(x)
    for i, x in enumerate(out):
        fin = float(x.brut.get("fin_s", duree))
        nxt = out[i + 1].t0 if i + 1 < len(out) else duree
        if fin < nxt - 0.05 and x.amb != "silence":
            fin = x.t0 + max(1, round((fin - x.t0) / x.bs)) * x.bs
        x.t1 = min(max(fin, x.t0 + 0.05), nxt, duree)
        x.suivante = out[i + 1].amb if i + 1 < len(out) else None
    return out, (pc, mode, tempo, seed)


def section_a(res, t):
    cur = None
    for x in res:
        if x.t0 <= t + 1e-6:
            cur = x
    return cur


# ================================================================ coupures (événements « stop »)
def coupures(feuille, res, duree):
    out = []
    for e in feuille.get("evenements", []):
        if e["type"] != "stop":
            continue
        ts = float(e["t_s"])
        tr = e.get("reprise_s")
        if tr is None:
            nx = [x.t0 for x in res if x.t0 > ts + 0.05]
            tr = nx[0] if nx else duree + 10
        out.append((ts, float(tr)))
    return sorted(out)


class SectionCoupee(A.Section):
    """section qui respecte les coupures : les notes d'avant une coupure sont muettes dès la coupure, celles qui
    tomberaient pendant la coupure ne sont pas jouées, la suite repart à la reprise sans traîne"""

    def __init__(self, *a, stops=(), **k):
        super().__init__(*a, **k)
        self.stops = [(ts, tr) for (ts, tr) in stops if ts < self.t1 + A.POST and tr > self.o]
        self.epoques = {}

    def epoque(self, t):
        return sum(1 for (ts, tr) in self.stops if tr <= t + 1e-6)

    def muet(self, t):
        return any(ts - 1e-6 <= t < tr for (ts, tr) in self.stops)

    def add(self, name, x, t, p=0.0, g=1.0):
        if self.muet(t):
            return
        e = self.epoque(t)
        self.tr = self.epoques.setdefault(e, {})
        A.Section.add(self, name, x, t, p, g)

    def rendu(self):
        cibles = A.CIBLES[self.amb]
        noms = sorted({k for ep in self.epoques.values() for k in ep})
        gains = {}
        for k in noms:
            tot = sum(ep[k] for ep in self.epoques.values() if k in ep)
            L = integrated(tot)
            if np.isfinite(L):
                gains[k] = dbg(A.REF + cibles.get(k, -6.0) - L)
        out = np.zeros((2, self.n))
        ir = A.salle()
        tl = self.o + np.arange(self.n) / SR
        for e, ep in sorted(self.epoques.items()):
            dry = np.zeros((2, self.n))
            wet = np.zeros((2, self.n))
            for k, x in ep.items():
                if k in gains:
                    dry += x * gains[k]
                    wet += A.ENVOIS.get(k, 0.15) * x * gains[k]
            y = dry + 0.7 * A.convolve_st(wet.mean(0), ir)
            fins = [ts for (ts, tr) in self.stops if ts >= (self.stops[e - 1][1] if e > 0 else -1e9)]
            if fins:
                y *= masque_coupure(tl, fins[0])[None, :]
            out += y
        out = A.hp(out, 32, 2)
        L = integrated(out)
        if np.isfinite(L):
            out *= dbg(A.REF - L)
        return out


def masque_coupure(tl, ts, fondu=0.012):
    return np.clip((ts - tl) / fondu, 0, 1)


# ================================================================ voix, mots, baisse sous la voix
def charger_mots(dossier):
    p = os.path.join(dossier, "words.json")
    W = json.load(open(p, encoding="utf-8"))
    if isinstance(W, dict):                                  # words.json de la chaîne : {"duration", "words": [...]}
        W = W["words"]
    return [(float(w["start"]), float(w["end"])) for w in W]


def plages_parole(mots, fusion=0.25):
    sp = []
    for s, e in mots:
        if sp and s - sp[-1][1] < fusion:
            sp[-1][1] = max(sp[-1][1], e)
        else:
            sp.append([s, e])
    return sp


def courbe_baisse(plages, N, remontee, pre=0.06, post=0.1, att=0.05, rel=0.15):
    """gain en dB : 0 pendant la parole, +remontee dans les blancs (baisse 60 ms avant le mot en 50 ms,
    remontée 100 ms après sa fin en 150 ms : un blanc de 0,35 s entre deux phrases remonte d'environ 3 dB,
    un blanc de plus de 0,7 s remonte de toute la valeur)"""
    ctrl = 1000
    nc = int(N / SR * ctrl) + 2
    va = np.zeros(nc)
    for s, e in plages:
        va[max(0, int((s - pre) * ctrl)): int((e + post) * ctrl)] = 1.0
    ka, kr = 1 - np.exp(-1 / (att * ctrl)), 1 - np.exp(-1 / (rel * ctrl))
    env2 = np.zeros(nc)
    e = 0.0
    for i in range(nc):                                      # attaque rapide, relâche lente
        tg = va[i]
        e += (tg - e) * (ka if tg > e else kr)
        env2[i] = e
    return np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, remontee * (1 - env2))


def masque_parole(plages, N, marge=0.0):
    m = np.zeros(N, bool)
    for s, e in plages:
        m[max(0, ns(s - marge)): ns(e + marge)] = True
    return m


def lufs_masque(x, m):
    if m.sum() < ns(0.5):
        return -np.inf
    return integrated(x[:, m])


# ================================================================ limiteur (porté de mix.py, MIT, Mr omi)
def limiteur(x, plafond_db=PLAFOND_TP, look=0.003, rel=0.08):
    c = dbg(plafond_db)
    n = x.shape[1]
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    pk = np.pad(up, (0, max(0, 4 * n - len(up))))[: 4 * n].reshape(n, 4).max(1)
    gr = np.minimum(1.0, c / np.maximum(pk, 1e-12))
    La = max(1, ns(look))
    g1 = ndimage.minimum_filter1d(gr, 2 * La + 1, mode="nearest")
    g2 = g1.copy()
    idx = np.flatnonzero(g1 < 1.0)
    if len(idx):
        kr = 1 - np.exp(-1 / (rel * SR))
        gap = ns(rel * 8)
        brk = np.flatnonzero(np.diff(idx) > gap)
        starts = np.concatenate([[idx[0]], idx[brk + 1]])
        ends = np.concatenate([idx[brk], [idx[-1]]])
        for a, b_ in zip(starts, ends):
            e = min(n, b_ + gap)
            seg = g1[a:e]
            o = np.empty(len(seg))
            g = 1.0
            for k in range(len(seg)):
                g = min(seg[k], g + (1 - g) * kr)
                o[k] = g
            g2[a:e] = o
    g3 = np.minimum(ndimage.uniform_filter1d(g2, 2 * La + 1, mode="nearest"), 1.0)
    return x * g3[None, :], g3


def ebur_ffmpeg(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True)
    txt = r.stderr
    i = txt.rfind("Summary:")
    vals = {}
    for line in txt[i:].splitlines():
        s = line.strip()
        for key in ("I:", "LRA:", "Peak:"):
            if s.startswith(key):
                vals[key[:-1]] = s.split()[1]
    return vals


# ================================================================ bruitages
def balance(x, p):
    if not p:
        return x
    th = (float(np.clip(p, -1, 1)) + 1) * np.pi / 4
    return x * np.array([[np.cos(th)], [np.sin(th)]]) * np.sqrt(2)


def rendre_bruitages(liste, res, glob, N, v_ref):
    out = np.zeros((2, N))
    journal = []
    seed = glob[3]
    for i, b in enumerate(sorted(liste, key=lambda b: float(b["t_s"]))):
        typ = b["type"]
        if typ not in B.BRUITAGES:
            raise ValueError(f"bruitage inconnu : {typ!r} (connus : {', '.join(B.BRUITAGES)})")
        gen, off, desc = B.BRUITAGES[typ]
        p = dict(b)
        sec = section_a(res, float(b["t_s"]))
        pc = sec.pc if sec is not None and sec.amb != "silence" else glob[0]
        if typ == "ding" and "hz" not in p:
            p["hz"] = A.F(T.proche(pc, 89))
        if typ == "boing" and "hz" not in p:
            p["hz"] = A.F(T.proche(pc, 51))
        r = rng(T.graine(seed, "bruitage", i, typ))
        x, pk = gen(r, p)
        x = balance(st(x), p.get("pan"))
        x = fades(x, 0.002, 0.02)
        Lm = float(np.max(momentary(x)))
        cible = v_ref + SFX_DB + off + float(b.get("gain_db", 0.0))
        g = dbg(cible - Lm)
        t = float(b["t_s"]) - pk
        k = ns(t)
        a0, a1 = max(0, k), min(N, k + x.shape[1])
        if a1 > a0:
            out[:, a0:a1] += g * x[:, a0 - k: a1 - k]
        journal.append((float(b["t_s"]), typ, desc, cible - v_ref, b))
    return out, journal


# ================================================================ principal
def main():
    ap = argparse.ArgumentParser(description="Musique originale + bruitages d'un épisode (musique.json)")
    ap.add_argument("cible", help="dossier de l'épisode (ou chemin d'une feuille .json)")
    ap.add_argument("--feuille", help="feuille de musique (défaut : <dossier>/musique.json)")
    ap.add_argument("--sortie", help="dossier de sortie (défaut : le dossier de l'épisode)")
    ap.add_argument("--sans-voix", action="store_true", help="sans voix ni mots : musique pleine à -16 LUFS")
    ap.add_argument("--mix", help="écrit aussi un mélange voix + musique + bruitages (nom du fichier, dans la sortie)")
    a = ap.parse_args()
    t_start = time.time()

    if a.cible.endswith(".json"):
        feuille_p, dossier = a.cible, os.path.dirname(os.path.abspath(a.cible))
    else:
        dossier = a.cible
        feuille_p = a.feuille or os.path.join(dossier, "musique.json")
    if a.feuille:
        feuille_p = a.feuille
    sortie = a.sortie or dossier
    os.makedirs(sortie, exist_ok=True)
    feuille = json.load(open(feuille_p, encoding="utf-8"))

    duree = feuille.get("duree_s")
    if duree is None:
        for nom in ("render.mp4", "voice.mp3"):
            p = os.path.join(dossier, nom)
            if os.path.exists(p):
                duree = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                             capture_output=True, text=True).stdout)
                break
    duree = float(duree)
    N = ns(duree)
    sous_voix = float(feuille.get("sous_voix_lu", 12.0))
    remontee = float(feuille.get("remontee_db", 4.0))
    avec_voix = not a.sans_voix

    res, glob = resoudre_sections(feuille, duree)
    stops = coupures(feuille, res, duree)
    log(f"{len(res)} sections, tonalité {T.nom_tonalite(glob[0], glob[1])}, {glob[2]:.0f} bpm, {duree:.2f} s, graine {glob[3]}")

    # ---------------- voix
    if avec_voix:
        v = np.zeros(N)
        vv = read_audio(os.path.join(dossier, "voice.mp3"))
        v[: min(N, len(vv))] = vv[:N]
        v = st(v)
        v_ref = integrated(v)
        plages = plages_parole(charger_mots(dossier))
        parle = masque_parole(plages, N)
        log(f"voix {v_ref:.2f} LUFS, {len(plages)} plages de parole")
    else:
        v, v_ref, plages, parle = None, VOIX_NOMINALE, [], np.zeros(N, bool)

    # ---------------- sections
    musique = np.zeros((2, N))
    rapport = []
    cues = []
    for i, x in enumerate(res):
        if x.amb == "silence":
            rapport.append((x, None, 0.0, None))
            continue
        s = x.brut
        S = SectionCoupee(x.amb, x.t0, x.t1, x.tempo, x.pc, x.mode, x.seed, idx=i, prog=s.get("progression"),
                          melodie=s.get("melodie", True), instrument=s.get("instrument"), swing=s.get("swing"),
                          suivante=x.suivante, stops=stops)
        t1 = time.time()
        A.AMBIANCES[x.amb](S)
        y = S.rendu()
        a0 = ns(S.o)
        # niveau de la section par rapport à la voix (mesuré pendant la parole, sur la durée de la section)
        seg = np.zeros(N, bool)
        seg[max(0, ns(x.t0)): ns(x.t1)] = True
        loc = np.zeros((2, N))
        k0, k1 = max(0, a0), min(N, a0 + y.shape[1])
        loc[:, k0:k1] = y[:, k0 - a0: k1 - a0]
        niveau = float(s.get("niveau_db", 0.0))
        if avec_voix:
            Lp = lufs_masque(loc, seg & parle)
            mode_mes = "parole"
            if not np.isfinite(Lp) or (seg & parle).sum() < ns(1.5):
                Lp = lufs_masque(loc, seg)
                mode_mes = "section"
            g = v_ref - sous_voix + niveau - Lp
        else:
            Lp = lufs_masque(loc, seg)
            mode_mes = "section"
            g = REF_SANS_VOIX + niveau - Lp
        # section entièrement couverte par un « stop » : il ne reste que des résidus (réverbération), mesurés très en
        # dessous du niveau de référence où rendu() normalise toute section jouée ; les gonfler donnerait des NaN ou des pics
        if not np.isfinite(g) or not np.isfinite(Lp) or Lp < A.REF - 20.0:
            g = -120.0
            loc[:] = 0.0
        musique += loc * dbg(g)
        n_, hors, mal, fort = T.verifier_melodie(S.notes_melodie, S.grid, 60 + S.pc) if S.notes_melodie else (0, 0, 0, 0)
        rapport.append((x, S, g, (n_, hors, mal, fort, mode_mes)))
        cues += S.cues
        log(f"section {i + 1} {x.amb:<10} {x.t0:6.2f}-{x.t1:6.2f} s  {T.nom_tonalite(x.pc, x.mode):<12} "
            f"{len(S.grid)} mes.  mélodie {n_} notes ({hors} hors accord, {mal} mal résolues, {fort} sur temps fort)  "
            f"{time.time() - t1:.1f} s")

    # ---------------- événements musicaux (accords percutés, montées)
    evts = []
    for j, e in enumerate(feuille.get("evenements", [])):
        typ = e["type"]
        if typ == "stop":
            evts.append((float(e["t_s"]), "stop", f"coupe nette, reprise à {next((tr for ts, tr in stops if abs(ts - float(e['t_s'])) < 1e-6), 0):.2f} s"))
            continue
        t = float(e["t_s"])
        sec = section_a(res, t)
        pc, mode = (sec.pc, sec.mode) if sec is not None and sec.amb != "silence" else (glob[0], glob[1])
        r = rng(T.graine(glob[3], "evenement", j, typ))
        if typ == "stab":
            if e.get("cale"):
                t = sec.t0 + round((t - sec.t0) / sec.bs) * sec.bs
            nom = e.get("accord")
            if nom is None:
                if sec is not None and sec.amb != "silence":
                    Sx = [S for (xx, S, _, _) in rapport if xx is sec][0]
                    c = Sx.accord((t - sec.t0) / sec.bs) if Sx is not None else T.Accord("i" if mode == "mineur" else "I", mode)
                else:
                    c = T.Accord("i" if mode == "mineur" else "I", mode)
            else:
                c = T.Accord(nom, mode)
            y = A.stab(t, pc, c, r, float(e.get("force", 1.0)))
            t_pose, desc = t, f"accord percuté {c.nom} ({T.nom_tonalite(pc, mode)})"
        elif typ == "montee":
            d = float(e.get("duree_s", 1.6))
            if e.get("cale", True):
                proches = [x.t0 for x in res if abs(x.t0 - t) < 0.35]
                if proches:
                    t = proches[0]
                elif sec is not None and sec.amb != "silence":
                    t = sec.t0 + round((t - sec.t0) / sec.bs) * sec.bs
            y = A.montee(d, pc, mode, r, bool(e.get("accent", False)))
            t_pose, desc = t - d, f"montée de {d:.1f} s vers {t:.2f} s (caisse claire, timbales, cymbale à l'envers, glockenspiel)"
        else:
            raise ValueError(f"événement inconnu : {typ!r} (stop, stab, montee)")
        Lm = float(np.max(momentary(y)))
        ref = (v_ref - sous_voix if avec_voix else REF_SANS_VOIX) + 3.0 + float(e.get("gain_db", 0.0))
        y = y * dbg(ref - Lm)
        k = ns(t_pose)
        tl = t_pose + np.arange(y.shape[1]) / SR
        for (ts, tr) in stops:
            if ts > t + 1e-3:
                y = y * masque_coupure(tl, ts)[None, :]
        a0, a1 = max(0, k), min(N, k + y.shape[1])
        musique[:, a0:a1] += y[:, a0 - k: a1 - k]
        evts.append((t, typ, desc))

    # ---------------- baisse sous la voix, fondu de fin, longueur exacte
    if avec_voix:
        musique *= dbg(courbe_baisse(plages, N, remontee))[None, :]
    fin = ns(min(0.5, duree * 0.1))
    musique[:, N - fin:] *= np.linspace(1, 0, fin)[None, :] ** 1.5
    musique = fades(musique, 0.003, 0.0)

    # ---------------- bruitages
    bru, journal = rendre_bruitages(feuille.get("bruitages", []), res, glob, N, v_ref)
    log(f"{len(journal)} bruitages")

    # ---------------- écriture
    pm = os.path.join(sortie, "musique.mp3")
    pb = os.path.join(sortie, "bruitages.mp3")
    write_mp3(pm, musique)
    write_mp3(pb, bru)
    mix_info = None
    if a.mix:
        tot = (v if avec_voix else 0) + musique + bru
        G = CIBLE_MIX - integrated(tot)
        for it in range(6):
            y, g3 = limiteur(tot * dbg(G))
            L = integrated(y)
            if abs(L - CIBLE_MIX) < 0.03:
                break
            G += CIBLE_MIX - L
        y = fades(y, 0.0, 0.02)
        px = os.path.join(sortie, a.mix)
        write_mp3(px, y)
        ecart = CIBLE_MIX - integrated(read_audio(px, mono=False))   # l'encodage mp3 retire un peu d'aigus
        if abs(ecart) > 0.03:
            y, g3 = limiteur(tot * dbg(G + ecart))
            y = fades(y, 0.0, 0.02)
            write_mp3(px, y)
            y = read_audio(px, mono=False)
        mix_info = dict(chemin=px, I=integrated(y), TP=true_peak(y), LRA=lra(y), G=G, gr=float(-20 * np.log10(g3.min())),
                        ff=ebur_ffmpeg(px))

    # ---------------- mesures
    mes = mesurer(v, musique, bru, plages, parle, N, avec_voix, v_ref)
    mes["duree_mp3"] = {nom: float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                                   os.path.join(sortie, nom)], capture_output=True, text=True).stdout)
                        for nom in ("musique.mp3", "bruitages.mp3")}
    duree_calc = time.time() - t_start
    ecrire_cues(os.path.join(sortie, "musique-cues.md"), feuille_p, glob, duree, res, rapport, cues, evts, journal, mes,
                mix_info, sous_voix, remontee, avec_voix, duree_calc)
    log(json.dumps({k: (round(v_, 2) if isinstance(v_, float) else v_) for k, v_ in mes.items() if not isinstance(v_, dict)}, ensure_ascii=False))
    if mix_info:
        log(f"mix : {mix_info['I']:.2f} LUFS, TP {mix_info['TP']:.2f} dBTP, LRA {mix_info['LRA']:.1f}, ffmpeg {mix_info['ff']}")
    log(f"écrit {pm}, {pb} en {duree_calc:.0f} s")


def mesurer(v, m, s, plages, parle, N, avec_voix, v_ref):
    f = lambda x: float(x) if np.isfinite(x) else -99.0
    mes = dict(musique_I=f(integrated(m)), bruitages_I=f(integrated(s)),
               musique_pic_dbfs=float(20 * np.log10(np.abs(m).max() + 1e-12)),
               bruitages_pic_dbfs=float(20 * np.log10(np.abs(s).max() + 1e-12)),
               musique_TP=float(true_peak(m)), bruitages_TP=float(true_peak(s)),
               saut_max_musique=float(np.abs(np.diff(m, axis=1)).max()), saut_max_bruitages=float(np.abs(np.diff(s, axis=1)).max()))
    if not avec_voix:
        return mes
    mes["voix_I"] = f(v_ref)
    mes["musique_pendant_parole"] = f(lufs_masque(m, parle))
    blancs = ~parle
    blancs[: ns(0.3)] = False
    mes["musique_dans_blancs"] = f(lufs_masque(m, blancs))
    mes["ecart_parole_LU"] = mes["voix_I"] - mes["musique_pendant_parole"]
    Mv, Mb = momentary(v), momentary(m + s)
    tc = np.arange(len(Mv)) * 0.01 + 0.2
    dans = np.zeros(len(tc), bool)
    for a_, b_ in plages:
        dans |= (tc >= a_ + 0.1) & (tc <= b_ - 0.1)
    dans &= Mv > v_ref - 10
    marge = Mv[dans] - Mb[dans]
    mes["marge_voix_mediane_LU"] = float(np.median(marge))
    mes["marge_voix_p10_LU"] = float(np.percentile(marge, 10))
    mes["marge_voix_min_LU"] = float(np.min(marge))
    return mes


def ecrire_cues(path, feuille_p, glob, duree, res, rapport, cues, evts, journal, mes, mix, sous_voix, remontee, avec_voix, dt):
    L = []
    w = L.append
    w("# Musique et bruitages — feuille de route")
    w("")
    w(f"Généré par `pipeline/musique/compose.py` depuis `{os.path.basename(feuille_p)}` : musique originale synthétisée "
      f"(numpy/scipy), tonalité **{T.nom_tonalite(glob[0], glob[1])}**, **{glob[2]:.0f} bpm**, graine {glob[3]}, "
      f"{duree:.2f} s, calcul {dt:.0f} s.")
    w("")
    w("Fichiers : `musique.mp3` (musique seule, déjà baissée sous la voix), `bruitages.mp3` (bruitages seuls). "
      "Les poser à volume 1 avec `voice.mp3`.")
    w("")
    w("## Sections")
    w("Le début de chaque section est calé sur le temps le plus proche de la section précédente.")
    w("")
    w("| # | ambiance | demandé (s) | joué (s) | tonalité | mesures | accords | gain (dB) | mélodie |")
    w("|---|---|---|---|---|---|---|---|---|")
    for i, (x, S, g, info) in enumerate(rapport):
        dem = f"{float(x.brut['debut_s']):.2f}-{float(x.brut.get('fin_s', duree)):.2f}"
        jo = f"{x.t0:.2f}-{x.t1:.2f}"
        if S is None:
            w(f"| {i + 1} | silence | {dem} | {jo} | | | | | |")
            continue
        acc = " ".join("/".join(c.nom for (_, _, c) in bar) for bar in S.grid)
        n_, hors, mal, fort, mm = info
        mel = f"{n_} notes, {hors} hors accord (toutes résolues)" if mal == 0 else f"{n_} notes, {hors} hors accord, {mal} non résolues"
        w(f"| {i + 1} | {x.amb} | {dem} | {jo} | {T.nom_tonalite(x.pc, x.mode)} | {len(S.grid)} | {acc} | {g:+.1f} ({mm}) | {mel} |")
    w("")
    w("## Ce qui joue quand")
    w("| t (s) | image | musique |")
    w("|---|---|---|")
    for t, txt in sorted(cues + [(t, f"{typ} : {d}") for (t, typ, d) in evts]):
        w(f"| {t:.2f} | {int(round(t * 30))} | {txt} |")
    w("")
    w("## Bruitages")
    w(f"Niveau = crête de sonie momentanée (400 ms), en LU par rapport à la voix ({SFX_DB:+.0f} dB + réglage du type + `gain_db`).")
    w("")
    w("| t (s) | image | type | rendu | niveau / voix |")
    w("|---|---|---|---|---|")
    for (t, typ, desc, lv, b) in journal:
        extra = ", ".join(f"{k}={v}" for k, v in b.items() if k not in ("t_s", "type"))
        w(f"| {t:.2f} | {int(round(t * 30))} | {typ}{' (' + extra + ')' if extra else ''} | {desc} | {lv:+.1f} LU |")
    w("")
    w("## Niveaux mesurés (BS.1770)")
    if avec_voix:
        w(f"- Voix : **{mes['voix_I']:.1f} LUFS** (voix mono recopiée sur les deux canaux : +3 LU par rapport à la mesure "
          f"du fichier mono). Réglage : musique {sous_voix:.0f} LU sous la voix pendant la parole, "
          f"+{remontee:.0f} dB dans les blancs (baisse calée sur words.json).")
        w(f"- Musique : {mes['musique_I']:.1f} LUFS intégré ; **{mes['musique_pendant_parole']:.1f} LUFS pendant la parole** "
          f"(écart {mes['ecart_parole_LU']:.1f} LU), {mes['musique_dans_blancs']:.1f} LUFS dans les blancs.")
        w(f"- Voix au-dessus de musique + bruitages (fenêtres de 400 ms sur les mots) : médiane {mes['marge_voix_mediane_LU']:.1f} LU, "
          f"10e centile {mes['marge_voix_p10_LU']:.1f} LU, minimum {mes['marge_voix_min_LU']:.1f} LU.")
    else:
        w(f"- Sans voix : musique {mes['musique_I']:.1f} LUFS intégré.")
    w(f"- Bruitages : {mes['bruitages_I']:.1f} LUFS intégré. Crêtes : musique {mes['musique_TP']:.1f} dBTP, bruitages {mes['bruitages_TP']:.1f} dBTP.")
    w(f"- Durées des mp3 : " + ", ".join(f"{k} {v:.3f} s" for k, v in mes["duree_mp3"].items()) + f" (vidéo {duree:.3f} s).")
    if mix:
        w(f"- Mélange `{os.path.basename(mix['chemin'])}` : **{mix['I']:.1f} LUFS**, true peak **{mix['TP']:.1f} dBTP**, "
          f"LRA {mix['LRA']:.1f} LU (gain {mix['G']:+.1f} dB, limiteur {mix['gr']:.1f} dB au plus). "
          f"ffmpeg ebur128 : I {mix['ff'].get('I')} LUFS, LRA {mix['ff'].get('LRA')} LU, crête {mix['ff'].get('Peak')} dBFS.")
    w("")
    open(path, "w", encoding="utf-8").write("\n".join(L))


if __name__ == "__main__":
    main()
