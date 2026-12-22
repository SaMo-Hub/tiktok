"""Planche finale a54 : une image par plan (milieu) tirée de la vidéo finale avec sous-titres.
../../outils/python/.venv-qwen-tts/bin/python outils/planche_finale_a54.py  (lit out/t4/main-vide/plans.json, sinon outils/liste_plans_a54.ts)"""
import json, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
O = "out/t4/main-vide"
P = json.load(open(f"{O}/plans.json"))
F = [round((p["t"] + (P[i + 1]["t"] if i + 1 < len(P) else 141.0)) / 2 * 60) for i, p in enumerate(P)]
W, H, C = 270, 480, 10
sel = "+".join(f"eq(n\\,{j})" for j in F)
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{O}/main-vide-v1.mp4", "-vf", f"select='{sel}',scale={W}:{H}", "-vsync", "0", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
assert len(fr) == len(P)
out = Image.new("RGB", (C * (W + 4), ((len(P) + C - 1) // C) * (H + 4)), "black")
d = ImageDraw.Draw(out)
font = ImageFont.truetype("public/Outfit-Black.ttf", 24)
for k, p in enumerate(P):
    x, y = (k % C) * (W + 4), (k // C) * (H + 4)
    out.paste(Image.fromarray(fr[k]), (x, y))
    d.rectangle((x, y, x + 64, y + 32), fill="black")
    d.text((x + 6, y + 2), p["n"], font=font, fill="yellow")
out.save(f"{O}/planche-finale.jpg", quality=90)
print(out.size, len(P), "plans")
