"""Analyse d'un dossier de vidéos courtes (veille) : transcription mot à mot, coupes, planche d'images, mesures du son.
Usage : outils/python/.venv-qwen-tts/bin/python -I analyse_videos.py <dossier>   (lit <dossier>/videos/*.mp4)
Écrit, par vidéo <id> : asr/<id>.json (Whisper large-v3-turbo, mots horodatés), coupes/<id>.json (temps des coupes,
ffmpeg scene > 0,32), planches/<id>.jpg (16 images + la toute première), son/<id>.json (voix / fond / silences / chocs).
Les mesures du son sont des heuristiques : « fond » = énergie hors des mots (musique, ambiance, bruitages) ;
« silences » = trous de fond de plus de 0,25 s (musique coupée net) ; « chocs » = attaques brusques hors de la voix
(bruitages : impacts, whoosh, boom). Rien n'identifie un morceau ni un mème sonore précis."""
import glob, json, os, re, subprocess, sys
import numpy as np

D = sys.argv[1].rstrip("/")
for s in ("asr", "coupes", "planches", "son"):
    os.makedirs(f"{D}/{s}", exist_ok=True)


def duree(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]))


def coupes(f):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-vf", "select='gt(scene,0.32)',showinfo", "-an", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return [round(float(x), 2) for x in re.findall(r"pts_time:([\d.]+)", out)]


def planche(f, d, sortie):
    ts = [0.05] + [d * (i + 0.5) / 16 for i in range(16)]
    tmp = sortie + ".d"; os.makedirs(tmp, exist_ok=True)
    for i, t in enumerate(ts):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", f, "-frames:v", "1", "-vf", "scale=200:-2",
                        f"{tmp}/{i:02d}.jpg"], check=False)
    from PIL import Image, ImageDraw
    ims = [Image.open(p) for p in sorted(glob.glob(f"{tmp}/*.jpg"))]
    if not ims:
        return
    w, h = ims[0].size
    P = Image.new("RGB", (w * 9, (h + 14) * 2), "white"); dr = ImageDraw.Draw(P)
    for i, (im, t) in enumerate(zip(ims, ts)):
        x, y = w * (i % 9), (h + 14) * (i // 9)
        P.paste(im.resize((w, h)), (x, y + 14)); dr.text((x + 3, y + 2), f"{t:.1f}s", fill="black")
    P.save(sortie, quality=82)
    subprocess.run(["rm", "-rf", tmp])


def son(f, mots, d):
    sr = 16000
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    if len(x) == 0:
        return {}
    hop = int(0.02 * sr); n = len(x) // hop
    e = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1)) + 1e-6
    db = 20 * np.log10(e)
    parole = np.zeros(n, bool)
    for m in mots:
        a, b = int(m["start"] / 0.02), int(m["end"] / 0.02) + 1
        parole[max(a, 0):min(b, n)] = True
    hors = ~parole
    voix_db = float(np.median(db[parole])) if parole.any() else None
    fond_db = float(np.median(db[hors])) if hors.any() else None
    # silences du fond : >= 0,25 s sous -50 dBFS hors parole
    sil, debut = [], None
    for i in range(n):
        s = hors[i] and db[i] < -50
        if s and debut is None:
            debut = i
        if (not s or i == n - 1) and debut is not None:
            if (i - debut) * 0.02 >= 0.25:
                sil.append([round(debut * 0.02, 2), round(i * 0.02, 2)])
            debut = None
    # chocs : montée de plus de 12 dB en 40 ms, hors parole, au-dessus de -30 dBFS
    chocs = []
    for i in range(2, n):
        if hors[i] and db[i] > -30 and db[i] - db[i - 2] > 12 and (not chocs or i * 0.02 - chocs[-1] > 0.3):
            chocs.append(round(i * 0.02, 2))
    # part du temps où un fond est présent hors parole (musique/ambiance continue)
    fond_present = float(np.mean(db[hors] > -45)) if hors.any() else None
    return {"voix_db": voix_db, "fond_db": fond_db, "ecart_voix_fond_db": (voix_db - fond_db) if voix_db and fond_db else None,
            "fond_present_hors_parole": fond_present, "silences": sil, "chocs": chocs,
            "parole_part": float(parole.mean())}


import mlx_whisper
MODELE = "mlx-community/whisper-large-v3-turbo"
for f in sorted(glob.glob(f"{D}/videos/*.mp4")):
    vid = os.path.basename(f)[:-4]
    if "." in vid or os.path.exists(f + ".part"):   # morceaux d'un téléchargement en cours
        continue
    if os.path.exists(f"{D}/son/{vid}.json"):
        continue
    d = duree(f)
    r = mlx_whisper.transcribe(f, path_or_hf_repo=MODELE, word_timestamps=True, condition_on_previous_text=False)
    mots = [{"w": w["word"].strip(), "start": round(w["start"], 2), "end": round(w["end"], 2)}
            for s in r["segments"] for w in s.get("words", [])]
    json.dump({"langue": r.get("language"), "texte": r["text"].strip(), "duree": d, "mots": mots,
               "segments": [{"start": round(s["start"], 2), "end": round(s["end"], 2), "text": s["text"].strip()} for s in r["segments"]]},
              open(f"{D}/asr/{vid}.json", "w"), ensure_ascii=False)
    json.dump(coupes(f), open(f"{D}/coupes/{vid}.json", "w"))
    planche(f, d, f"{D}/planches/{vid}.jpg")
    json.dump(son(f, mots, d), open(f"{D}/son/{vid}.json", "w"))
    print(vid, f"{d:.0f} s", r.get("language"), len(mots), "mots", flush=True)
