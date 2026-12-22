"""Montage d'un morceau existant sous un épisode (Anime Cube, 21/12/2026, demande de Sacha : « MONTAGEM SETHRON », le son de
Moussa City, posé « tout le temps au bon endroit »).

Le morceau n'est pas joué d'un bout à l'autre : il est découpé sur ses temps et remonté pour que ses moments forts tombent
sur ceux de l'histoire :
  - l'intro (sans basse) sous la règle du monde, et le **premier drop sur le départ de l'histoire** (« jusqu'au jour où… ») ;
  - une **coupure** du morceau (quasi-silence de ~2,3 s puis retour du drop) sur chaque retournement : le silence de la
    musique tombe dans le silence de la voix, le drop repart au mot qui suit ;
  - le **passage calme** sur le moment d'émotion (si on le donne), puis le **dernier drop sur le point culminant** ;
  - la **fin du morceau** sur la dernière phrase, qui s'arrête avec la vidéo ;
  - entre ces repères, la matière des drops, enchaînée temps par temps (fondus de 25 ms sur les temps).
Mixage (modèle Moussa) : sous la voix, la musique est `sous_voix` LU sous la narration (9 par défaut) ; dans chaque trou de
voix de plus de 0,6 s elle remonte de `remontee` dB (9 par défaut : au niveau de la voix), baisse en 80 ms, remontée en 300 ms.

Usage (depuis essais/style-roblox) :
  ../../outils/python/.venv-qwen-tts/bin/python outils/musique/montage_morceau.py analyser <morceau.mp3> <structure.json>
  ../../outils/python/.venv-qwen-tts/bin/python outils/musique/montage_morceau.py monter episodes/<ep> [--structure <json>]
      [--tel-quel] [--duree S] [--depart S] [--coupures S,S] [--calme D-F] [--climax S] [--sous-voix 9] [--remontee 9] [--apercu]
Repères en secondes du temps de l'épisode ; on peut aussi les écrire dans episodes/<ep>/musique-reperes.json
({"depart": 16.2, "coupures": [41.5, 63], "calme": [70, 82], "climax": 84}). Sans repères :
  - depart  = première pause de voix ≥ 0,6 s entre 10 et 25 s (fin de l'intro) ;
  - coupures = silences de voix ≥ 1,5 s (au plus 3, espacés de 15 s), la coupure finit quand la voix reprend ;
  - climax  = dernière coupure (sinon 72 % de la durée).
Écrit episodes/<ep>/musique.wav (48 kHz stéréo, gain final compris, à mixer tel quel avec voice.mp3 et bruitages),
musique-montage.json (morceaux : temps de l'épisode, temps du morceau, rôle) ; --apercu ajoute apercu-musique.mp3 (voix +
musique, sans bruitages) pour écouter. Structure du morceau de Moussa : chaines/anime-cube/musique/montagem-sethron.json.
Droits : morceau d'un tiers, fourni par Sacha ; il n'est jamais versé dans le dépôt (*.mp3 ignoré, jamais dans un public/)."""
import json, os, subprocess, sys
import numpy as np

SR = 48000
ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, "../../../.."))
STRUCT_DEFAUT = os.path.join(RACINE, "chaines/anime-cube/musique/montagem-sethron.json")


def lire(chemin):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", chemin, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def lufs_approx(x):
    """sonie approchée (RMS pondéré K grossier) : suffit pour un écart relatif voix / musique"""
    from scipy.signal import lfilter
    m = x.mean(axis=1) if x.ndim == 2 else x
    b, a = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
    y = lfilter(b, a, m)
    b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
    y = lfilter(b2, a2, y)
    blocs = len(y) // (SR // 10)
    e = (y[: blocs * (SR // 10)].reshape(blocs, -1) ** 2).mean(axis=1)
    e = e[e > 1e-7]
    if not len(e):
        return -70.0
    l = -0.691 + 10 * np.log10(e)
    return float(-0.691 + 10 * np.log10(e[l > l.max() - 20].mean()))


# ---------------------------------------------------------------- analyse du morceau
def analyser(morceau, sortie):
    import librosa
    y, sr = librosa.load(morceau, sr=22050, mono=True)
    _, beats = librosa.beat.beat_track(y=y, sr=sr, units="time")
    S = np.abs(librosa.stft(y, n_fft=2048, hop_length=256))
    fr = librosa.fft_frequencies(sr=sr, n_fft=2048)
    t = librosa.frames_to_time(np.arange(S.shape[1]), sr=sr, hop_length=256)
    bass, tot = S[fr < 150].sum(0), S.sum(0)
    niv = []
    for i in range(len(beats) - 1):
        k = (t >= beats[i]) & (t < beats[i + 1])
        v, w = bass[k].mean(), tot[k].mean()
        niv.append("B" if v > 600 else "b" if v > 250 else "." if w > 1500 else " ")
    json.dump({"morceau": os.path.relpath(os.path.abspath(morceau), RACINE), "duree": round(len(y) / sr, 3),
               "temps": [round(float(b), 3) for b in beats], "niveaux": "".join(niv),
               "sections": "À REMPLIR À L'ÉCOUTE : intro, drops [début, fin], coupures [début, reprise], calme, fin"},
              open(sortie, "w"), ensure_ascii=False, indent=1)
    print(sortie, len(beats), "temps ; niveaux par temps :", "".join(niv))


# ---------------------------------------------------------------- repères de l'épisode
def trous_voix(mots):
    mots = sorted(mots, key=lambda m: m["debut"])
    return [(mots[i]["fin"], mots[i + 1]["debut"]) for i in range(len(mots) - 1)]


def reperes_auto(mots, duree, opts):
    tr = trous_voix(mots)
    r = {}
    r["depart"] = opts.get("depart") or next((b for a, b in tr if 10 <= b <= 25 and b - a >= 0.6), 18.0)
    if "coupures" in opts:
        r["coupures"] = opts["coupures"]
    else:
        c = []
        for a, b in sorted(tr, key=lambda x: x[0] - x[1]):          # les plus longs d'abord
            if b - a >= 1.5 and b > r["depart"] + 8 and b < duree - 12 and all(abs(b - x) > 15 for x in c):
                c.append(b)
            if len(c) == 3:
                break
        r["coupures"] = sorted(c)
    r["calme"] = opts.get("calme")
    r["climax"] = opts.get("climax") or (r["coupures"][-1] if r["coupures"] else round(0.72 * duree, 2))
    return r


# ---------------------------------------------------------------- montage
class Morceau:
    """Le morceau découpé sur sa grille de temps : tout se compte en indices de temps (coupes toujours sur un temps)."""
    def __init__(self, st):
        self.T = np.array(st["temps"] + [st["duree"]])
        self.b = float(np.median(np.diff(self.T[:-1])))
        i = self.idx
        self.drops = [(i(a), i(b)) for a, b in st["drops"]]          # matière continue avec basse
        self.coup = [(i(a), i(b)) for a, b in st["coupures"]]        # quasi-silence puis retour du drop
        self.calme = (i(st["calme"][0]), i(st["calme"][1]))         # fin = entrée du dernier drop
        self.intro = (i(st["intro"][0]), i(st["intro"][1]))         # fin = premier drop
        self.fin = (i(st["fin"][0]), len(self.T) - 1)

    def idx(self, x):
        return int(np.argmin(np.abs(self.T - x)))

    def dur(self, a, b):
        return float(self.T[b] - self.T[a])

    def drop_suivant(self, pos):
        d = next((d for d in self.drops if d[0] <= pos < d[1]), None)
        if d:
            return pos, d
        nxt = [d for d in self.drops if d[0] > pos]
        d = nxt[0] if nxt else self.drops[0]
        return d[0], d


def monter(ep, struct, opts):
    st = json.load(open(struct))
    M = Morceau(st)
    mj = json.load(open(os.path.join(ep, "mots.json")))
    mots, duree_voix = mj["mots"], mj["duree"]
    duree = float(opts.get("duree") or 0) or duree_voix
    if not opts.get("duree") and os.path.exists(os.path.join(ep, "render.mp4")):
        duree = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                               os.path.join(ep, "render.mp4")]))
    R = reperes_auto(mots, duree, opts)
    print("repères :", json.dumps(R))

    if opts.get("tel_quel"):
        # gabarit Moussa (141 s) : l'histoire est écrite sur le morceau, posé tel quel depuis 0 (pas de remontage)
        pieces = [(0.0, 0.0, min(duree, float(M.T[-1])), "tel quel")]
        return rendre(ep, st, M, R, pieces, mots, duree, opts)
    pieces = []      # [début épisode, indice de début, indice de fin, rôle]
    etat = {"t": 0.0, "pos": 0}

    def poser(a, b, role):
        if b <= a:
            return
        if pieces and pieces[-1][3] == role and pieces[-1][2] == a:
            pieces[-1][2] = b                                  # même morceau qui continue : une seule pièce
        else:
            pieces.append([etat["t"], a, b, role])
        etat["t"] += M.dur(a, b); etat["pos"] = b

    def remplir(jusqua):
        """matière de drop, temps par temps, tant que le temps suivant finit au plus près de `jusqua`"""
        while True:
            pos, d = M.drop_suivant(etat["pos"])
            L = M.dur(pos, pos + 1)
            if etat["t"] + L / 2 > jusqua:
                return
            if pos != etat["pos"]:
                etat["pos"] = pos
            poser(pos, pos + 1, "drop")

    # 1. intro : le premier drop tombe sur le départ (on coupe le début de l'intro, ou on la retarde)
    i0, i1 = M.intro
    a = i1
    while a > i0 and M.dur(a, i1) < R["depart"]:
        a -= 1
    etat["t"] = R["depart"] - M.dur(a, i1)                    # ≤ 0 : le début de la pièce est coupé (son dès la 1re image)
    poser(a, i1, "intro")

    # 2. coupures (retournements), calme, climax
    ancres = [("coupure", c) for c in R["coupures"] if c < R["climax"] - 3]
    if R["calme"]:
        ancres.append(("calme", R["calme"][0]))
    ancres.append(("climax", R["climax"]))
    ancres.sort(key=lambda x: x[1])
    nc = 0
    for role, ta in ancres:
        if role == "coupure":
            cd, cr = M.coup[nc % len(M.coup)]; nc += 1
            remplir(ta - M.dur(cd, cr))                        # la reprise du drop tombe sur ta
            poser(cd, cr, "coupure")
        elif role == "calme":
            c0, c1 = M.calme
            remplir(max(ta, R["climax"] - M.dur(c0, c1)))
            n = max(2, int(round((R["climax"] - etat["t"]) / M.b)))
            poser(max(c0, c1 - n), c1, "calme")                # le calme finit sur le climax
        else:
            if pieces[-1][3] != "calme":
                remplir(ta - 2 * M.b)
                cd, cr = M.coup[-1]
                poser(cr - 2, cr, "coupure")                   # 2 temps de quasi-silence avant le dernier drop
            etat["pos"] = M.calme[1]

    # 3. dernier drop, puis la fin du morceau sur les dernières secondes
    lfin = M.dur(*M.fin)
    remplir(duree - lfin)
    f0, f1 = M.fin
    poser(f0, f1, "fin")
    pieces = [(p[0], float(M.T[p[1]]), float(M.T[p[2]]), p[3]) for p in pieces]
    return rendre(ep, st, M, R, pieces, mots, duree, opts)


def rendre(ep, st, M, R, pieces, mots, duree, opts):

    # 4. rendu des morceaux (fondus de 25 ms sur chaque raccord)
    src = lire(os.path.join(RACINE, st["morceau"]))
    N = int(duree * SR)
    out = np.zeros((N, 2), np.float32)
    f = int(0.025 * SR)
    for i, (te, a, b, role) in enumerate(pieces):
        if te < 0:                                             # pièce qui commence avant la 1re image
            a, te = a - te, 0.0
        x = src[int(a * SR): int(b * SR)].copy()
        if not len(x):
            continue
        g = np.ones(len(x), np.float32)
        g[:f] = np.linspace(0, 1, min(f, len(x)))[: len(g[:f])]
        g[-f:] = np.minimum(g[-f:], np.linspace(1, 0, len(g[-f:])))
        x *= g[:, None]
        i0 = int(te * SR)
        x = x[: max(0, N - i0)]
        out[i0: i0 + len(x)] += x
    fo = int(0.4 * SR)
    out[-fo:] *= np.linspace(1, 0, fo)[:, None]

    # 5. niveau : sous_voix LU sous la narration, remontée dans les trous de voix
    voix = lire(os.path.join(ep, "voice.mp3"))
    Lv = lufs_approx(voix)
    Lm = lufs_approx(out)
    sous = float(opts.get("sous_voix", 9.0)); rem = float(opts.get("remontee", 9.0))
    ctrl = 1000
    nc = int(duree * ctrl) + 2
    va = np.zeros(nc)
    for w in mots:
        va[max(0, int((w["debut"] - 0.06) * ctrl)): int((w["fin"] + 0.1) * ctrl)] = 1
    # les trous de moins de 0,6 s restent « parole »
    for a, b in trous_voix(mots):
        if b - a < 0.6:
            va[int(a * ctrl): int(b * ctrl) + 1] = 1
    env = np.zeros(nc); e = 0.0
    ka, kr = 1 - np.exp(-1 / (0.08 * ctrl)), 1 - np.exp(-1 / (0.3 * ctrl))
    for i in range(nc):
        e += (va[i] - e) * (ka if va[i] > e else kr); env[i] = e
    db = (Lv - sous - Lm) + rem * (1 - env)
    gain = 10 ** (np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, db) / 20)
    out *= gain[:, None].astype(np.float32)
    pic = np.abs(out).max()
    if pic > 0.97:
        out *= 0.97 / pic
    from scipy.io import wavfile
    wavfile.write(os.path.join(ep, "musique.wav"), SR, (out * 32767).astype(np.int16))
    json.dump({"morceau": st["morceau"], "reperes": R, "sous_voix_lu": sous, "remontee_db": rem,
               "pieces": [{"t": round(te, 3), "de": round(a, 3), "a": round(b, 3), "role": r} for te, a, b, r in pieces]},
              open(os.path.join(ep, "musique-montage.json"), "w"), ensure_ascii=False, indent=1)
    for te, a, b, r in pieces:
        print(f"  {te:7.2f} s  morceau {a:6.2f} → {b:6.2f}  {r}")
    print(f"musique.wav {duree:.1f} s (voix {Lv:.1f} LUFS, musique {Lm:.1f} → −{sous} LU sous la voix, +{rem} dB dans les trous)")
    if opts.get("apercu"):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ep, "voice.mp3"), "-i", os.path.join(ep, "musique.wav"),
                        "-filter_complex", "amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5", "-b:a", "192k",
                        os.path.join(ep, "apercu-musique.mp3")], check=True)
        print("apercu-musique.mp3")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "analyser":
        analyser(a[1], a[2]); sys.exit()
    ep = a[1]
    o = {}
    i = 2
    struct = STRUCT_DEFAUT
    while i < len(a):
        k = a[i]
        if k == "--apercu":
            o["apercu"] = True; i += 1; continue
        if k == "--tel-quel":
            o["tel_quel"] = True; i += 1; continue
        v = a[i + 1]; i += 2
        if k == "--structure": struct = v
        elif k == "--duree": o["duree"] = float(v)
        elif k == "--depart": o["depart"] = float(v)
        elif k == "--coupures": o["coupures"] = [float(x) for x in v.split(",") if x]
        elif k == "--calme": o["calme"] = [float(x) for x in v.split("-")]
        elif k == "--climax": o["climax"] = float(v)
        elif k == "--sous-voix": o["sous_voix"] = float(v)
        elif k == "--remontee": o["remontee"] = float(v)
    fic = os.path.join(ep, "musique-reperes.json")
    if os.path.exists(fic):
        o = {**json.load(open(fic)), **o}
    monter(ep, struct, o)
