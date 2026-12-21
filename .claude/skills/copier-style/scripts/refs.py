"""Corpus de référence d'un style : télécharge, découpe en plans, extrait les images en pleine résolution.

Usage (PY = un python avec numpy et PIL ; dans le dépôt TikTok : outils/python/.venv-qwen-tts/bin/python) :
  PY -I refs.py <dossier> <url|fichier.mp4> [...]   télécharge ou copie dans <dossier>/brut/, puis analyse tout
  PY -I refs.py <dossier>                          ré-analyse <dossier>/brut/*.mp4 (sans retélécharger)
  PY -I refs.py <dossier> --instants <id> 3.2 5.04  images précises, pleine résolution -> images/<id>/t003.20.png
  PY -I refs.py <dossier> --dense <id> 2.0 4.5 [fps] toutes les images d'un intervalle (fps = celui de la vidéo
                                                   par défaut) -> dense/<id>-2.00/NNNN.png + planche numérotée
Options d'analyse : --seuil 0.32 (détection des coupes), --trois (début, milieu et fin de chaque plan au lieu du
milieu seul).

Écrit, pour chaque vidéo <id> :
  plans/<id>.json      liste des plans : numéro, début, fin, durée (s)
  images/<id>/pNNN-m.jpg  image du milieu de chaque plan (et -a / -z avec --trois), pleine résolution
  planches/<id>.jpg    planche contact : une vignette par plan, numéro et instant
et resume.json : par vidéo durée, résolution, i/s, nombre de plans, plan médian, plans par minute, 1re coupe.

Téléchargement : yt-dlp (YouTube, TikTok, Instagram), repli sur gallery-dl avec les cookies de Chrome.
yt-dlp en 403 : `brew upgrade yt-dlp`. Instagram bloque vers 150 requêtes : rester sous ~50 par passage.
"""
import glob, json, os, re, shutil, statistics as st, subprocess, sys

from PIL import Image, ImageDraw


def sh(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def sonde(f):
    out = sh(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
              "stream=width,height,r_frame_rate:format=duration", "-of", "json", f]).stdout
    d = json.loads(out)
    s = d["streams"][0]
    num, den = s["r_frame_rate"].split("/")
    return {"duree": float(d["format"]["duration"]), "w": s["width"], "h": s["height"],
            "fps": round(float(num) / float(den), 3)}


def telecharger(src, brut):
    os.makedirs(brut, exist_ok=True)
    if os.path.exists(src):
        dst = os.path.join(brut, os.path.basename(src))
        if not os.path.exists(dst):
            shutil.copy(src, dst)
        return
    r = sh(["yt-dlp", "-q", "--no-warnings", "-f", "bv*+ba/b", "--merge-output-format", "mp4",
            "-o", os.path.join(brut, "%(id)s.%(ext)s"), src])
    if r.returncode == 0:
        return
    print(f"yt-dlp a échoué ({r.stderr.strip()[-200:]}), essai avec gallery-dl…")
    r = sh(["gallery-dl", "--cookies-from-browser", "chrome", "-D", brut, src])
    if r.returncode != 0:
        print(f"ÉCHEC du téléchargement : {src}\n{r.stderr.strip()[-300:]}")


def coupes(f, seuil):
    err = sh(["ffmpeg", "-hide_banner", "-i", f, "-vf", f"select='gt(scene,{seuil})',showinfo", "-an",
              "-f", "null", "-"]).stderr
    return [float(x) for x in re.findall(r"pts_time:([\d.]+)", err)]


def image(f, t, sortie, largeur=None):
    vf = ["-vf", f"scale={largeur}:-2"] if largeur else []
    sh(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", f, "-frames:v", "1", *vf, "-q:v", "2", sortie])


def planche(vignettes, sortie, cols=10, larg=150):
    ims = [(Image.open(p), lab) for p, lab in vignettes if os.path.exists(p)]
    if not ims:
        return
    w0, h0 = ims[0][0].size
    h = round(larg * h0 / w0)
    lignes = (len(ims) + cols - 1) // cols
    P = Image.new("RGB", (cols * larg, lignes * (h + 16)), "white")
    d = ImageDraw.Draw(P)
    for i, (im, lab) in enumerate(ims):
        x, y = (i % cols) * larg, (i // cols) * (h + 16)
        P.paste(im.convert("RGB").resize((larg, h)), (x, y + 16))
        d.text((x + 3, y + 2), lab, fill="black")
    P.save(sortie, quality=88)


def analyser(D, seuil, trois):
    resume = {}
    for f in sorted(glob.glob(f"{D}/brut/*.mp4")):
        vid = os.path.splitext(os.path.basename(f))[0]
        info = sonde(f)
        cs = [c for c in coupes(f, seuil) if 0.05 < c < info["duree"] - 0.05]
        bornes = [0.0] + cs + [info["duree"]]
        plans = [{"n": i + 1, "debut": round(a, 3), "fin": round(b, 3), "duree": round(b - a, 3)}
                 for i, (a, b) in enumerate(zip(bornes, bornes[1:]))]
        os.makedirs(f"{D}/plans", exist_ok=True)
        json.dump(plans, open(f"{D}/plans/{vid}.json", "w"), indent=1)
        dimg = f"{D}/images/{vid}"
        os.makedirs(dimg, exist_ok=True)
        vign = []
        for p in plans:
            a, b = p["debut"], p["fin"]
            marge = min(0.1, (b - a) / 4)
            instants = {"m": (a + b) / 2}
            if trois:
                instants.update({"a": a + marge, "z": b - marge})
            for k, t in instants.items():
                sortie = f"{dimg}/p{p['n']:03d}-{k}.jpg"
                if not os.path.exists(sortie):
                    image(f, t, sortie)
            vign.append((f"{dimg}/p{p['n']:03d}-m.jpg", f"{p['n']} · {a:.1f}s"))
        os.makedirs(f"{D}/planches", exist_ok=True)
        planche(vign, f"{D}/planches/{vid}.jpg")
        durees = [p["duree"] for p in plans]
        resume[vid] = {**info, "plans": len(plans), "plan_median_s": round(st.median(durees), 2),
                       "plans_par_min": round(len(plans) / info["duree"] * 60, 1),
                       "premiere_coupe_s": round(cs[0], 2) if cs else None}
        r = resume[vid]
        print(f"{vid} : {r['duree']:.0f} s, {r['w']}x{r['h']} à {r['fps']} i/s, {r['plans']} plans, "
              f"plan médian {r['plan_median_s']} s, {r['plans_par_min']} plans/min")
    if resume:
        ancien = json.load(open(f"{D}/resume.json")) if os.path.exists(f"{D}/resume.json") else {}
        ancien.update(resume)
        json.dump(ancien, open(f"{D}/resume.json", "w"), indent=1)
        meds = [r["plan_median_s"] for r in resume.values()]
        print(f"Médiane des plans médians : {st.median(meds)} s sur {len(resume)} vidéo(s). "
              f"Planches : {os.path.abspath(D)}/planches/")


def fichier(D, vid):
    c = glob.glob(f"{D}/brut/{vid}*.mp4")
    if not c:
        sys.exit(f"vidéo introuvable : {D}/brut/{vid}*.mp4")
    return c[0]


def main():
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    D = a.pop(0).rstrip("/")
    seuil = 0.32
    if "--seuil" in a:
        i = a.index("--seuil"); seuil = float(a[i + 1]); del a[i:i + 2]
    trois = "--trois" in a
    a = [x for x in a if x != "--trois"]
    if a and a[0] == "--instants":
        f = fichier(D, a[1])
        dst = f"{D}/images/{a[1]}"; os.makedirs(dst, exist_ok=True)
        for t in map(float, a[2:]):
            sortie = f"{dst}/t{t:07.3f}.png"
            sh(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", f, "-frames:v", "1", sortie])
            print(os.path.abspath(sortie))
        return
    if a and a[0] == "--dense":
        f = fichier(D, a[1]); t0, t1 = float(a[2]), float(a[3])
        fps = float(a[4]) if len(a) > 4 else sonde(f)["fps"]
        dst = f"{D}/dense/{a[1]}-{t0:.2f}"; os.makedirs(dst, exist_ok=True)
        sh(["ffmpeg", "-v", "error", "-y", "-ss", f"{t0:.3f}", "-t", f"{t1 - t0:.3f}", "-i", f,
            "-vf", f"fps={fps}", f"{dst}/%04d.png"])
        imgs = sorted(glob.glob(f"{dst}/*.png"))
        planche([(p, f"{i + 1} · {t0 + i / fps:.2f}s") for i, p in enumerate(imgs)], f"{dst}/planche.jpg", cols=8, larg=200)
        print(f"{len(imgs)} images -> {os.path.abspath(dst)}/ (planche.jpg)")
        return
    for src in a:
        telecharger(src, f"{D}/brut")
    analyser(D, seuil, trois)


if __name__ == "__main__":
    main()
